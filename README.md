# AI Projects

Small, practical tools built to stay useful, accessible, and under your control.

## Resume Studio

Create a polished, ATS-friendly resume with live preview, editable experience,
education and projects, three layouts, browser PDF printing, and JSON backup.
Your resume is saved only in your browser; no login or cloud service is used.

Run it locally from the repository root:

```sh
python -m http.server 8000 --directory resume-builder
```

Open `http://localhost:8000`. See [`resume-builder/README.md`](resume-builder/README.md)
for details.

## Folio — Local PDF Q&A

Folio turns text-based PDFs into a local, searchable reading room. It uses
Streamlit, Ollama, and ChromaDB; the Ollama models run on your computer.

### Run Folio on Windows

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
ollama pull qwen2.5:3b
ollama pull nomic-embed-text
streamlit run app.py
```

Choose models in the sidebar, upload a selectable-text PDF, and ask questions
with page-cited excerpts. Scanned/image-only PDFs need OCR first. Folio is a
local app, not a hosted Ollama service.

## Epoch — Study assistant

The existing browser-based study assistant lives in
[`epoch-study-assistant/`](epoch-study-assistant/). Its setup and tests are
documented in that folder.
