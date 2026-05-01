# EmergePDF — Feature Backlog

## Shipped features (as of May 2026)

### Infrastructure & Platform
- Next.js 15 App Router frontend with CSS Modules + design token system (`tokens.css`)
- FastAPI backend (Python) with streaming proxy via Next.js `/api/*` routes
- Feature plugin model — `ProductFeature` contract, `featureRegistry`, `DEDICATED_PAGES`
- `FileDropZone` — shared drag-and-drop + file picker component with MIME/size validation
- `PageThumbnail` + `ThumbnailGrid` — pdfjs-based page preview primitives
- `pending-file.ts` — module-level mailbox for passing File objects between pages
- `TopNav` — sticky global navigation bar rendered from root layout
- Leave-page warning — `beforeunload` + `popstate` when a file is loaded
- 50MB / 200-page limits enforced on all tools (frontend + backend)
- Trust strip on all pages: "Files deleted automatically after 60 minutes. We never read your documents." (green)
- Vercel deployment (auto-deploy on git push)
- Render deployment (auto-deploy on git push, FastAPI backend)

### Home Page
- `ToolHub` — interactive tab hub with per-tool file drop, processing states, and simulated previews
- All-tools grid below the hub
- Dedicated page routing via `DEDICATED_PAGES` map

### Split PDF (`/split-pdf`)
- Three split modes: Pages (extract all / select specific pages), Ranges (multi-range with color-coded thumbnails), Size (KB/MB threshold)
- Two-panel layout: pdfjs thumbnail grid left, controls sidebar right
- Range color map — 6-color cycling palette, per-range colored thumbnails
- ZIP download of split pages

### Merge PDF (`/merge-pdf`)
- Multi-file upload and reorder
- Single merged PDF download

### Compress PDF (`/compress-pdf`)
- Three quality levels: Highest compression, Medium, Low compression (Ghostscript)
- Shows original vs. compressed file size
- Page title shown in PREVIEWING state

### PDF to Word (`/pdf-to-word`)
- Converts PDF to `.docx` using pdf2docx on the backend
- Layout-preserving conversion

### Fill PDF (`/edit-pdf`) — 100% client-side, files never leave browser
- **Text tool** — click to place inline text input; confirms on Enter/blur
- **Sign tool** — freehand signature draw pad (mouse + touch), place on page
- **Whiteout tool** — click-drag to draw white rectangle over content
- **Tick tool** — click to stamp a black checkmark (✓)
- **Cross tool** — click to stamp a black X mark (✗)
- **Move** — drag any annotation to reposition it
- **Resize** — bottom-right handle on sign, whiteout, tick, cross annotations
- **Undo** — removes last annotation one at a time (unlimited depth), shows count in button
- **Clear All** — removes all annotations at once
- **Download** — pdf-lib stamps all annotations into the original PDF bytes, triggers download
- Sticky toolbar — stays visible while scrolling through all pages

---

## Up next / ideas

### High impact, low effort
- **Rotate pages** — single-page or bulk rotate before download; pure client-side with pdf-lib
- **Delete pages** — select and remove pages from a PDF; client-side, reuses pdfjs thumbnail grid
- **Page numbering** — stamp page numbers (position, font, format) via pdf-lib in Fill PDF
- **Dark mode** — CSS tokens already set up; needs a `prefers-color-scheme` pass + toggle
- **Thumbnail preview on hover** — popover with first page rendered as mini canvas on `mouseenter`; pdfjs renders at ~200px into an offscreen canvas

### High impact, medium effort
- **PDF to Image** — export pages as PNG/JPG; pdfjs renders to canvas client-side already
- **Image to PDF** — drag in JPGs/PNGs, combine into a PDF; pdf-lib supports this client-side
- **Password protect / unlock** — set or remove a PDF password; pdf-lib has encryption support
- **Word to PDF** — reverse of PDF to Word; needs LibreOffice on the Render backend

### Fill PDF enhancements
- **Image stamp tool** — insert logo or photo onto a page; pdf-lib embedPng/embedJpg
- **Freehand drawing** — free-draw on a canvas overlay, flatten to image, stamp with pdf-lib
- **Keyboard shortcuts** — Ctrl+Z undo, Ctrl+S download, Escape deselect tool in Fill PDF editor

### Growth / monetisation
- **SEO pages** — unique `<title>`, `<meta description>`, Open Graph tags, HowTo schema, keyword copy per tool route; Next.js `generateMetadata`
- **Batch processing** — process multiple files at once (e.g. compress 10 PDFs in one go)
- **Share link** — short URL to processed file (needs Cloudflare R2 + expiry)
- **Browser extension** — right-click any PDF link → open in EmergePDF

### Infrastructure
- **Cloudflare R2 storage + 60-min auto-delete** — store processed files, cron job deletes after 60 min
- **Analytics** — Vercel Analytics or Plausible
- **Error monitoring** — Sentry
- **Auth / subscription** — Phase 2
