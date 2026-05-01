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
- Image stamp tool (insert logo, photo)
- Freehand drawing/annotation
- Page numbers overlay
- Cloudflare R2 storage + 60-min auto-delete
- Analytics (Vercel Analytics or Plausible)
- Error monitoring (Sentry)
- Auth / subscription (Phase 2)
