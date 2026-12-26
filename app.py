import hashlib
import re
from pathlib import Path
from typing import Dict, List, Tuple

import chromadb
import ollama
import streamlit as st
from pypdf import PdfReader

CHROMA_DIR = Path(__file__).parent / "chroma_db"
COLLECTION_NAME = "pdf_rag"
EMBED_BATCH_SIZE = 32


@st.cache_data(ttl=15, show_spinner=False)
def get_available_models() -> Tuple[List[str], str]:
    """Return locally installed Ollama model names and an optional error string."""
    try:
        response = ollama.list()
        models = getattr(response, "models", None)
        if models is None and isinstance(response, dict):
            models = response.get("models", [])
        names: List[str] = []
        for m in models or []:
            name = getattr(m, "model", None) or (m.get("model") if isinstance(m, dict) else None)
            if not name:
                name = getattr(m, "name", None) or (m.get("name") if isinstance(m, dict) else None)
            if name:
                names.append(name)
        return sorted(set(names)), ""
    except Exception as exc:
        return [], str(exc)


def extract_pdf_pages(uploaded_file) -> List[Tuple[int, str]]:
    """Extract cleaned text per page as (1-based page_number, text) pairs."""
    reader = PdfReader(uploaded_file)
    pages: List[Tuple[int, str]] = []
    for idx, page in enumerate(reader.pages, start=1):
        text = page.extract_text() or ""
        text = re.sub(r"\s+", " ", text).strip()
        if text:
            pages.append((idx, text))
    return pages


def chunk_pages(
    pages: List[Tuple[int, str]], chunk_size: int = 500, chunk_overlap: int = 50
) -> List[Dict[str, object]]:
    """Split each page's text into overlapping chunks with page metadata."""
    if chunk_size <= 0 or chunk_overlap < 0 or chunk_overlap >= chunk_size:
        raise ValueError("Chunk overlap must be non-negative and smaller than chunk size.")

    chunks: List[Dict[str, object]] = []
    step = chunk_size - chunk_overlap
    for page_num, text in pages:
        start = 0
        while start < len(text):
            end = start + chunk_size
            piece = text[start:end].strip()
            if piece:
                chunks.append({"text": piece, "page": page_num})
            if end >= len(text):
                break
            start += step
    return chunks


@st.cache_resource(show_spinner=False)
def get_chroma_client():
    """Reuse the persistent local ChromaDB client across Streamlit reruns."""
    CHROMA_DIR.mkdir(parents=True, exist_ok=True)
    return chromadb.PersistentClient(path=str(CHROMA_DIR))


def get_chroma_collection(reset: bool = False):
    """Get (or reset) the persistent local ChromaDB collection."""
    client = get_chroma_client()
    if reset:
        collections = client.list_collections()
        if any(
            (item.name if hasattr(item, "name") else item) == COLLECTION_NAME
            for item in collections
        ):
            client.delete_collection(COLLECTION_NAME)
    return client.get_or_create_collection(name=COLLECTION_NAME)


def embed_texts(texts: List[str], model: str) -> List[List[float]]:
    """Generate embeddings locally using Ollama."""
    embeddings: List[List[float]] = []
    for i in range(0, len(texts), EMBED_BATCH_SIZE):
        batch = texts[i : i + EMBED_BATCH_SIZE]
        response = ollama.embed(model=model, input=batch)
        batch_embeddings = (
            getattr(response, "embeddings", None)
            if not isinstance(response, dict)
            else response.get("embeddings")
        )
        if not batch_embeddings:
            raise ValueError(f"Ollama returned no embeddings for model '{model}'.")
        if len(batch_embeddings) != len(batch):
            raise ValueError(
                f"Ollama returned {len(batch_embeddings)} embeddings for "
                f"{len(batch)} input texts."
            )
        embeddings.extend(batch_embeddings)
    return embeddings


def index_pdf(
    file_bytes: bytes,
    file_name: str,
    embed_model: str,
    chunk_size: int,
    chunk_overlap: int,
) -> Tuple[int, int]:
    """Extract, chunk, embed, and store a PDF inside ChromaDB."""
    import io

    pages = extract_pdf_pages(io.BytesIO(file_bytes))
    if not pages:
        raise ValueError(
            "No selectable text was found in this PDF. Scanned/image-only PDFs require OCR."
        )

    chunks = chunk_pages(pages, chunk_size=chunk_size, chunk_overlap=chunk_overlap)
    texts = [c["text"] for c in chunks]
    embeddings = embed_texts(texts, model=embed_model)

    doc_hash = hashlib.sha256(file_bytes).hexdigest()
    ids = [f"{doc_hash}_{idx}" for idx in range(len(chunks))]
    metadatas = [{"source": file_name, "page": int(c["page"])} for c in chunks]

    collection = get_chroma_collection(reset=True)
    collection.add(ids=ids, documents=texts, embeddings=embeddings, metadatas=metadatas)
    return len(chunks), len(pages)


def retrieve_context(question: str, embed_model: str, top_k: int) -> List[Dict[str, object]]:
    """Embed the question and query ChromaDB for the closest chunks."""
    collection = get_chroma_collection(reset=False)
    document_count = collection.count()
    if document_count == 0:
        return []

    query_embedding = embed_texts([question], model=embed_model)[0]
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=min(top_k, document_count),
        include=["documents", "metadatas"],
    )

    docs = results.get("documents", [[]])[0]
    metas = results.get("metadatas", [[]])[0]
    return [{"text": doc, "page": meta.get("page", "?"), "source": meta.get("source", "")} for doc, meta in zip(docs, metas)]


def stream_answer(question: str, contexts: List[Dict[str, object]], chat_model: str):
    """Stream an answer from the local Ollama chat model grounded in retrieved context."""
    formatted_context = "\n\n".join(
        f"[Page {item['page']}]\n{item['text']}" for item in contexts
    )
    system_prompt = (
        "You are a helpful assistant that answers questions strictly using the provided PDF excerpts. "
        "If the answer is not in the excerpts, say you don't know based on the document. "
        "Cite page numbers (e.g., [Page 3]) when relevant."
    )
    user_prompt = f"PDF excerpts:\n{formatted_context}\n\nQuestion: {question}"

    stream = ollama.chat(
        model=chat_model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        options={
            "num_ctx": 2048,
            "num_predict": 350,
            "temperature": 0.3,
            "top_p": 0.9,
        },
        stream=True,
    )
    for chunk in stream:
        message = getattr(chunk, "message", None) if not isinstance(chunk, dict) else chunk.get("message")
        content = getattr(message, "content", "") if not isinstance(message, dict) else message.get("content", "")
        if content:
            yield content


def main() -> None:
    st.set_page_config(page_title="Folio | Local PDF AI", page_icon="✳️", layout="wide")
    st.markdown(
        """
        <style>
        :root { --ink:#f4f1ff; --muted:#a19bb6; --violet:#a88bff; --mint:#84f0c2; }
        .stApp { background: radial-gradient(ellipse at 70% -15%, #342454 0, transparent 42%), #111018; color:var(--ink); }
        [data-testid="stHeader"] { background:transparent; }
        [data-testid="stSidebar"] { background:#17151f; border-right:1px solid #2b2737; }
        .block-container { max-width:1100px; padding-top:2.5rem; padding-bottom:4rem; }
        h1,h2,h3 { font-family:'Manrope',sans-serif; letter-spacing:-.04em; }
        p, label, li, [data-testid="stMarkdownContainer"] { font-family:'DM Sans',sans-serif; }
        .folio-kicker { color:var(--mint); font:500 .72rem 'DM Mono',monospace; letter-spacing:.16em; text-transform:uppercase; }
        .folio-title { margin:.35rem 0 .4rem; color:var(--ink); font:800 clamp(2.6rem,6vw,4.4rem)/1.02 'Manrope',sans-serif; letter-spacing:-.075em; }
        .folio-title span { color:var(--violet); }
        .folio-subtitle { color:var(--muted); font-size:1.04rem; max-width:42rem; }
        div[data-testid="stFileUploader"] { background:linear-gradient(145deg,#211d2b,#191720); border:1px dashed #66568b; border-radius:20px; padding:1rem; }
        div[data-testid="stFileUploader"] section { border:0; }
        div[data-testid="stButton"] > button { border-radius:12px; border:1px solid #393347; background:#211e2b; color:var(--ink); transition:all .18s ease; }
        div[data-testid="stButton"] > button:hover { border-color:var(--violet); color:#fff; transform:translateY(-1px); }
        div[data-testid="stChatMessage"] { background:#1b1924; border:1px solid #2d2939; border-radius:18px; padding:1rem 1.15rem; }
        div[data-testid="stChatInput"] { border-color:#4b4066; }
        div[data-testid="stMetric"] { background:#1b1924; border:1px solid #302b3c; border-radius:15px; padding:1rem; }
        div[data-testid="stMetricLabel"] { color:var(--muted); }
        hr { border-color:#302b3c; }
        code { font-family:'DM Mono',monospace; }
        @media (max-width:700px) { .block-container { padding:1.25rem 1rem 3rem; } }
        </style>
        """,
        unsafe_allow_html=True,
    )
    st.markdown(
        '<div class="folio-kicker">Private by design · Runs on your machine</div>'
        '<div class="folio-title">Read between<br>the <span>pages.</span></div>'
        '<div class="folio-subtitle">A thoughtful AI reading room for your PDFs. Ask naturally, '
        'get grounded answers, and follow every idea back to its page.</div>',
        unsafe_allow_html=True,
    )
    st.write("")

    if "messages" not in st.session_state:
        st.session_state.messages = []
    if "indexed_key" not in st.session_state:
        st.session_state.indexed_key = None
    if "chunk_count" not in st.session_state:
        st.session_state.chunk_count = 0
    if "page_count" not in st.session_state:
        st.session_state.page_count = 0
    if "suggested_question" not in st.session_state:
        st.session_state.suggested_question = ""

    with st.sidebar:
        st.markdown("### ✳️ Folio")
        st.caption("Your documents stay on this device.")
        st.divider()
        st.markdown("#### Model studio")
        available_models, ollama_error = get_available_models()

        if ollama_error:
            st.error("Ollama is offline. Start it, then refresh.")
            st.code("ollama serve", language="bash")
            chat_model = st.text_input("Chat model", value="qwen2.5:3b")
            embed_model = st.text_input("Embedding model", value="nomic-embed-text")
        elif available_models:
            embed_candidates = [m for m in available_models if "embed" in m.lower()]
            default_embed = embed_candidates[0] if embed_candidates else available_models[0]
            chat_candidates = [m for m in available_models if "embed" not in m.lower()]
            if "qwen2.5:3b" in available_models:
                default_chat = "qwen2.5:3b"
            else:
                default_chat = chat_candidates[0] if chat_candidates else available_models[0]

            chat_model = st.selectbox(
                "Chat model",
                options=available_models,
                index=available_models.index(default_chat),
            )
            embed_model = st.selectbox(
                "Embedding model",
                options=available_models,
                index=available_models.index(default_embed),
            )
        else:
            st.warning("No Ollama models found locally. Pull a chat and embedding model:")
            st.code("ollama pull qwen2.5:3b\nollama pull nomic-embed-text", language="bash")
            chat_model = st.text_input("Chat model", value="qwen2.5:3b")
            embed_model = st.text_input("Embedding model", value="nomic-embed-text")

        with st.expander("Indexing & retrieval", expanded=False):
            chunk_size = st.slider("Chunk size (characters)", 300, 2000, 500, step=100)
            chunk_overlap = st.slider(
                "Chunk overlap (characters)", 0, min(500, chunk_size - 50), 50, step=50
            )
            top_k = st.slider("Retrieved chunks (top-k)", 1, 8, 3)

        if st.button("Clear document & conversation", use_container_width=True):
            get_chroma_collection(reset=True)
            st.session_state.messages = []
            st.session_state.indexed_key = None
            st.session_state.chunk_count = 0
            st.session_state.page_count = 0
            st.rerun()

    st.markdown("### Your reading room")
    uploaded_file = st.file_uploader(
        "Drop a PDF here or browse your files",
        type=["pdf"],
        help="Text-based PDFs work best. Scanned documents need OCR first.",
    )

    if uploaded_file is not None:
        if uploaded_file.size > 50 * 1024 * 1024:
            st.error("This PDF is larger than the 50 MB upload limit.")
            st.stop()
        file_bytes = uploaded_file.getvalue()
        file_hash = hashlib.sha256(file_bytes).hexdigest()
        current_key = f"{file_hash}:{embed_model}:{chunk_size}:{chunk_overlap}"

        if st.session_state.indexed_key != current_key:
            with st.spinner(f"Indexing '{uploaded_file.name}' locally..."):
                try:
                    num_chunks, page_count = index_pdf(
                        file_bytes=file_bytes,
                        file_name=uploaded_file.name,
                        embed_model=embed_model,
                        chunk_size=chunk_size,
                        chunk_overlap=chunk_overlap,
                    )
                    st.session_state.indexed_key = current_key
                    st.session_state.chunk_count = num_chunks
                    st.session_state.page_count = page_count
                    st.session_state.messages = []
                except Exception as exc:
                    st.error(f"Failed to index PDF: {exc}")
                    st.stop()

        st.success(f"Ready to explore **{uploaded_file.name}**")
        metric_columns = st.columns(3)
        metric_columns[0].metric("Pages with text", st.session_state.page_count)
        metric_columns[1].metric("Knowledge chunks", st.session_state.chunk_count)
        metric_columns[2].metric("AI processing", "On-device")
    else:
        st.info("Add a PDF to create your private, searchable reading room.")

    st.divider()

    for msg in st.session_state.messages:
        with st.chat_message(msg["role"]):
            st.markdown(msg["content"])
            if msg.get("sources"):
                with st.expander("Sources"):
                    for src in msg["sources"]:
                        st.markdown(f"**Page {src['page']}**")
                        st.caption(src["text"])

    if uploaded_file is not None and not st.session_state.messages:
        st.caption("A few ways to get started")
        suggestion_columns = st.columns(3)
        suggestions = (
            "Give me the main ideas",
            "What should I remember?",
            "Find the most important details",
        )
        for column, suggestion in zip(suggestion_columns, suggestions):
            if column.button(suggestion, use_container_width=True):
                st.session_state.suggested_question = suggestion

    typed_prompt = st.chat_input("Ask a question about your PDF...")
    prompt = typed_prompt or st.session_state.suggested_question
    st.session_state.suggested_question = ""
    if prompt:
        if uploaded_file is None or st.session_state.indexed_key is None:
            st.warning("Please upload and index a PDF first.")
            st.stop()

        st.session_state.messages.append({"role": "user", "content": prompt})
        with st.chat_message("user"):
            st.markdown(prompt)

        with st.chat_message("assistant"):
            try:
                contexts = retrieve_context(prompt, embed_model=embed_model, top_k=top_k)
                if not contexts:
                    answer = "I couldn't find any indexed content for this PDF. Try re-uploading it."
                    st.markdown(answer)
                    sources = []
                else:
                    answer = st.write_stream(
                        stream_answer(prompt, contexts=contexts, chat_model=chat_model)
                    )
                    sources = contexts
                    with st.expander("Sources"):
                        for src in sources:
                            st.markdown(f"**Page {src['page']}**")
                            st.caption(src["text"])

                st.session_state.messages.append(
                    {"role": "assistant", "content": answer, "sources": sources}
                )
            except Exception as exc:
                st.error(f"Error generating answer: {exc}")


if __name__ == "__main__":
    main()
