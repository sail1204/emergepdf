# EmergePDF

A free, no-account PDF toolkit: merge, split, compress, convert to Word, and fill and sign.

**Live:** https://www.emergepdf.com

![EmergePDF home page](docs/images/home.jpg)

## The idea

Fewer tools, done properly. The established PDF sites are broad and push people towards paid plans; EmergePDF keeps to a short list, asks for no account and adds no watermark. Growth is meant to come from search, with one page and guide for each job.

## The tools

| Tool | What it does | Where the file is processed |
|---|---|---|
| Merge | Combine PDFs in a chosen order | Server |
| Split | Extract pages, cut by ranges, or split by size | Server |
| Compress | Three levels of compression | Server |
| PDF to Word | Convert to an editable `.docx` | Server |
| Fill PDF | Add text, a signature, whiteout, ticks and crosses | **In the browser only** |

| Merge | Compress | Fill PDF |
|---|---|---|
| ![Merge page](docs/images/merge-pdf.jpg) | ![Compress page](docs/images/compress-pdf.jpg) | ![Fill PDF page](docs/images/edit-pdf.jpg) |

## How it works

```mermaid
flowchart LR
    N[Next.js on Vercel<br/>pages] --> B[Browser<br/>page previews, Fill PDF]
    B -->|file, on action| P[Python service on Render<br/>FastAPI]
    P --> L[pikepdf, pypdf,<br/>pdf2docx]
    P -->|result| B
```

- **Previews are drawn in the browser** with pdf.js, so a file is only uploaded when someone asks for an action.
- **Fill PDF never uploads.** Annotations are written into the file in the browser with pdf-lib.
- **Each tool is a plug-in** that follows one shared contract, so adding a tool does not change the rest of the app.

## Choices and trade-offs

| Choice | Why | Cost |
|---|---|---|
| Python service for heavy PDF work | Mature libraries for merge, split and conversion | A second service to deploy and watch |
| Upload straight to the Python service | The web host caps uploads at about 4.5 MB | The service has to accept calls from the browser directly |
| Free hosting for the Python service | No running cost while traffic is small | The first request after a quiet spell is slow, so opening a page wakes it |
| Fill PDF in the browser | Forms and signatures stay private | Limited to what the browser can do |

## Privacy

Fill PDF keeps the file on the device. The other four tools upload it, process it and return the result without saving it to any storage; PDF to Word uses temporary files that are deleted after conversion.

## What testing found

The first version sent every upload through the web app, so files above about 4.5 MB failed although the pages promised far more. The first request after an idle spell could also time out. Both were fixed on 30 December 2026: a 6 MB test file now works in all four server tools.

**Still open:** very large or complex files have not been tested against the free service's limited memory, and there are no automated tests.

## Run it locally

```bash
pip install -r backend/requirements.txt
(cd backend && uvicorn main:app --port 8765)   # in one terminal
npm ci
BACKEND_URL=http://localhost:8765 npm run dev  # in another
```

Open http://localhost:3000. More detail on the code is in [docs/architecture.md](docs/architecture.md), written for an earlier version.

## Built with

Next.js 15, React 19, TypeScript, pdf.js, pdf-lib, Python, FastAPI, pikepdf, pypdf, pdf2docx. Built with help from Claude Code.

© Sailendra Kumar. All rights reserved.
