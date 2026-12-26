# Folio — Local PDF Q&A

Folio turns your PDFs into a private, searchable reading room. Ask questions in
natural language, get streamed answers grounded in your document, and open the
page references behind each answer.

The app uses Streamlit, Ollama for local language models and embeddings, and
ChromaDB for a local vector index. Your documents and prompts are processed on
your computer; no API key or hosted AI service is required.

## Prerequisites

- **Python 3.11** (recommended for smooth `chromadb` installation)
- **Ollama** installed locally: [https://ollama.com/download](https://ollama.com/download)

## Setup and run (Windows PowerShell)

Open PowerShell in the folder containing `app.py`, then run:

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

If PowerShell blocks activation, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

Install [Ollama](https://ollama.com/download), start it, and download one chat
model plus the embedding model:

```powershell
ollama pull qwen2.5:3b
ollama pull nomic-embed-text
```

Then start the app:

```powershell
streamlit run app.py
```

Open `http://localhost:8501` if your browser does not open automatically.

Choose your chat and embedding models in the sidebar, upload a text-based PDF,
and ask a question. Answers stream as they are generated, with expandable
source excerpts and page numbers.

## Notes

- **Local-only runtime:** This project requires Ollama running on the same
  computer as the app. It is not a hosted web deployment as-is.
- **Scanned PDFs:** Image-only PDFs need OCR before upload; Folio reports when
  it cannot find selectable text.
- **Performance:** Model discovery is cached briefly, the ChromaDB client is
  reused across Streamlit reruns, and files are indexed only when the PDF or
  embedding settings change.
- **Storage:** The local `chroma_db/` folder contains the index. Use
  **Clear document & conversation** in the sidebar to remove it and reset chat.
