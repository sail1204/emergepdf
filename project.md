# SlimPDF — Project Handover

**Last updated:** April 2026
**Status:** Split PDF feature built. Merge, Compress, PDF-to-Word are scaffolded (UI shells only).

---

## What Is This

SlimPDF is a privacy-first, ad-supported PDF tools web app. The positioning is "PDF tools that actually work." It competes with iLovePDF, Smallpdf, and PDF24 by being genuinely free with no dark patterns, better output quality, and non-intrusive ads (one banner during processing only).

**Revenue model:**
- Phase 1: Ad-supported (one ad shown during file processing)
- Phase 2: $3–4/month subscription to remove ads
- Phase 3: B2B API for bulk processing

**Traffic strategy:** Pure SEO. One landing page per tool optimised for exact-match queries. No paid ads.

---

## Tech Stack

| Layer | Technology | Cost |
|---|---|---|
| Frontend | Next.js 15 (App Router) on Vercel | Free tier |
| Backend | FastAPI on Railway | Free tier |
| Merge / Split | pypdf (Python, pure library) | Free |
| Compress | Ghostscript (to be added) | Free |
| PDF → Word | CloudConvert API | ~$0.01–0.02/conversion |
| File storage | Cloudflare R2 (to be added) | Free up to 10GB |
| Auto-delete | Cron job, 1 hour TTL (to be added) | Free |

---

## Repository Structure

```
SlimPDF/
├── src/
│   ├── app/                          Next.js App Router
│   │   ├── (tools)/                  Route group — tool pages
│   │   │   ├── compress-pdf/page.tsx  Shell only (not implemented)
│   │   │   ├── merge-pdf/page.tsx     Shell only (not implemented)
│   │   │   ├── pdf-to-word/page.tsx   Shell only (not implemented)
│   │   │   └── split-pdf/page.tsx     ✅ Implemented
│   │   ├── _components/
│   │   │   └── tool-hub.tsx           Home page interactive hub (tabs, upload, processing, done)
│   │   ├── api/
│   │   │   └── split/route.ts         ✅ Proxy to Railway backend
│   │   ├── layout.tsx                 Root layout, Plus Jakarta Sans font, globals.css
│   │   ├── page.tsx                   Home page (server component)
│   │   └── page.module.css            All home page styles
│   ├── content/
│   │   └── tools.ts                   SEO copy for each tool
│   ├── core/
│   │   ├── config/app-metadata.ts     Next.js metadata object
│   │   └── features/
│   │       ├── contracts.ts           ProductFeature + ProcessingConfig types
│   │       ├── registry.ts            Feature registry + getEnabledFeatures()
│   │       └── index.ts               Re-exports
│   ├── features/
│   │   ├── README.md                  How to add a new tool
│   │   ├── compress/                  Shell (not implemented)
│   │   ├── merge/                     Shell (not implemented)
│   │   ├── pdf-to-word/               Shell (not implemented)
│   │   └── split/                     ✅ Fully implemented
│   │       ├── feature.tsx            ProductFeature registration, entry = SplitPage
│   │       ├── index.ts               Re-export
│   │       ├── presets.ts             Extensible preset system + parseCustomRange()
│   │       ├── hooks/
│   │       │   └── useSplitMachine.ts State machine: IDLE→LOADING_PDF→PREVIEWING→PROCESSING→DONE→ERROR
│   │       └── components/
│   │           ├── SplitPage.tsx      Top-level composition, renders each state phase
│   │           ├── SplitPage.module.css
│   │           ├── FileDropZone.tsx   Upload zone (drag/drop + click)
│   │           ├── FileDropZone.module.css
│   │           ├── PageThumbnail.tsx  Single page rendered via pdfjs → img + checkbox
│   │           ├── PageThumbnail.module.css
│   │           ├── ThumbnailGrid.tsx  CSS Grid of all page thumbnails (max 200)
│   │           ├── ThumbnailGrid.module.css
│   │           ├── PresetBar.tsx      Preset pills + custom range input
│   │           ├── PresetBar.module.css
│   │           ├── SplitActionBar.tsx Sticky bottom bar with Split CTA
│   │           └── SplitActionBar.module.css
│   ├── shared/
│   │   ├── lib/routes.ts
│   │   ├── types/index.ts
│   │   └── ui/
│   │       ├── index.ts
│   │       └── tool-page-shell.tsx    Basic title+description wrapper (used by unimplemented tools)
│   └── styles/
│       ├── globals.css                Reset, base body styles, prefers-reduced-motion
│       └── tokens.css                 All CSS design tokens (colours, spacing, typography, shadows)
├── backend/                           Railway Python service
│   ├── main.py                        FastAPI app + CORS
│   ├── split.py                       POST /split endpoint
│   └── requirements.txt               pypdf, fastapi, uvicorn, python-multipart
├── public/
│   └── pdf.worker.min.mjs             pdfjs-dist worker (copied from node_modules at install)
├── docs/
│   └── architecture.md                Feature plugin model documentation
├── design-language.md                 Complete design system spec (colours, typography, components)
├── Requirement.txt                    Product vision, revenue model, SEO strategy
├── next.config.ts
├── tsconfig.json
└── package.json
```

---

## Design System

Defined in `design-language.md` and implemented in `src/styles/tokens.css`.

**Key tokens:**
- Background: `--color-bg-page` (#FDFCF9 warm off-white), `--color-bg-surface` (#F5F3EE)
- Accent: `--color-accent` (#E8A020 amber) — used ONLY for interactive elements
- Font: Plus Jakarta Sans (loaded via `next/font/google`)
- Max content width: 720px (intentionally narrow)
- Base spacing unit: 4px

**Rules:**
- Never pure white backgrounds — always warm off-white
- One primary action visible at a time
- Amber only on interactive elements, never decorative
- Line icons only, 1.5px stroke (Lucide Icons recommended)
- No gradients, no illustrations, no modal popups mid-task

---

## Split PDF Feature — How It Works

### User Flow
1. User visits `/split-pdf`
2. Uploads a PDF (drag/drop or file picker)
3. pdfjs renders every page as a thumbnail grid client-side (file stays in browser)
4. User selects pages individually by clicking thumbnails, or uses a preset:
   - All pages / Odd pages / Even pages / Custom range (e.g. `1-3, 5, 7-10`)
5. Clicks "Split N pages" → file + page list sent to `/api/split`
6. Next.js route proxies to Railway backend
7. Railway extracts pages with pypdf, returns ZIP
8. Browser auto-downloads the ZIP

### State Machine (`useSplitMachine.ts`)
```
IDLE → LOADING_PDF → PREVIEWING → PROCESSING → DONE
                  ↘ ERROR ←────────────────────────┘
```
- File never leaves browser until PROCESSING
- Each phase renders a different UI in SplitPage.tsx

### Adding New Presets
Edit `src/features/split/presets.ts` — add one object to `PAGE_PRESETS`:
```typescript
{
  id: "first-half",
  label: "First half",
  resolve: (n) => new Set(Array.from({ length: Math.ceil(n / 2) }, (_, i) => i + 1)),
}
```
Nothing else needs to change.

---

## Adding a New Tool (e.g. Merge PDF)

1. Create `src/features/merge/feature.tsx` — export `mergeFeature: ProductFeature` with `entry` pointing to your page component
2. Add subfolders as needed: `components/`, `hooks/`, `server/`
3. Tool is already registered in `src/core/features/registry.ts` (merge is in the registry)
4. Add API route at `src/app/api/merge/route.ts` (thin proxy to Railway)
5. Add Railway endpoint in `backend/merge.py`
6. Update `backend/main.py` to include the new router

---

## Environment Variables

| Variable | Where | Description |
|---|---|---|
| `RAILWAY_API_URL` | Vercel + `.env.local` | Full URL of Railway service, e.g. `https://slimpdf-api.up.railway.app` |

Set locally: add `RAILWAY_API_URL=http://localhost:8000` to `.env.local`
Set on Vercel: `vercel env add RAILWAY_API_URL`

---

## Running Locally

**Frontend:**
```bash
npm install
cp node_modules/pdfjs-dist/build/pdf.worker.min.mjs public/
npm run dev        # http://localhost:3000
```

**Backend:**
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Add to `.env.local`:
```
RAILWAY_API_URL=http://localhost:8000
```

---

## Deploying

**Frontend:** Push to GitHub → Vercel auto-deploys. Set `RAILWAY_API_URL` env var in Vercel project settings.

**Backend:** Connect the `backend/` folder (or a separate repo) to Railway. Railway auto-detects Python and runs `uvicorn main:app --host 0.0.0.0 --port $PORT`.

---

## What's Not Built Yet

| Feature | Notes |
|---|---|
| Merge PDF | UI shell exists. Needs `useMergeMachine`, file reordering UI, `backend/merge.py` |
| Compress PDF | UI shell exists. Needs Ghostscript on Railway, quality slider UI |
| PDF → Word | UI shell exists. Needs CloudConvert API integration |
| Cloudflare R2 storage | Files currently not persisted — add for async processing |
| 60-minute auto-delete | Needs cron + R2 lifecycle policy |
| Real ads | Ad slot placeholder exists in processing state. Wire up Google AdSense |
| Auth / subscription | Phase 2. $3–4/month to remove ads |
| Analytics | Not set up. Add Vercel Analytics or Plausible |
| Error monitoring | Not set up. Add Sentry |

---

## Key Architectural Decisions

**Why feature plugin model?**
Each tool is isolated in `src/features/<tool>/`. Adding a tool doesn't touch shared code. The `ProductFeature` contract (in `contracts.ts`) is the only coupling point.

**Why pdfjs-dist for thumbnails?**
Renders PDF pages client-side without a server round-trip. The file stays in the browser until the user explicitly clicks Split — this is the core privacy promise.

**Why Railway for backend instead of Vercel serverless?**
pypdf and Ghostscript require persistent process memory and binary system deps. Vercel functions are stateless and have limited execution time. Railway runs a persistent FastAPI server with no such constraints.

**Why Next.js proxy route instead of calling Railway directly from browser?**
The Railway URL is kept secret (never exposed to the client). Rate limiting, auth tokens, and other server-side controls can be added in the proxy layer without touching the Railway service.

**Why no Tailwind?**
The design system uses CSS custom properties (tokens.css) and CSS modules. This keeps the bundle minimal and makes the design language explicit and auditable. Each component owns its own `.module.css`.
