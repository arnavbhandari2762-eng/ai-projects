# Resume Studio

A polished, responsive, browser-only resume builder. Edit your details and see
the print-ready preview update as you type. Choose a layout and accent color,
add experience, education, and projects, and save a PDF from your browser's
print dialog.

## Run locally

From the repository root:

```powershell
py -m http.server 8000 --directory resume-builder
```

Open `http://localhost:8000` in your browser. No Python packages, Node
dependencies, API keys, or backend are needed.

## Features

- Live resume preview with modern, classic, and compact layouts.
- Editable work history, education, skills, projects, and contact details.
- Browser print styles for saving a clean PDF.
- Automatic local saving, plus JSON backup import and export.
- Input validation and HTML escaping; resume content is not sent to a server.
- Responsive editing experience and keyboard-accessible controls.

The starter content is fictional sample data. Replace it with your own before
exporting. Clearing the resume removes it from this browser only.
