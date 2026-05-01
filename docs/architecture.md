# SlimPDF — Architecture & Developer Guide

A complete reference for understanding how the codebase is structured, how data flows, and how to add new tools.

---

## System Architecture

SlimPDF runs on two separate services. The browser does all PDF preview work; the backend only handles final processing when the user clicks the action button.

```
┌──────────────────────────────────────────────────────────────┐
│  BROWSER                                                     │
│                                                              │
│  ┌─────────────────┐       ┌──────────────────────────────┐ │
│  │  / (Home Page)  │       │  /split-pdf   /merge-pdf     │ │
│  │                 │  nav  │                              │ │
│  │  ToolHub tabs   │──────▶│  Full tool UI                │ │
│  │  File drop zone │       │  Thumbnails rendered here    │ │
│  │                 │       │  (pdfjs — no upload needed)  │ │
│  └─────────────────┘       └──────────────┬───────────────┘ │
│                                           │ fetch() on      │
│  ══════════════ PRIVACY BOUNDARY ═════════│═════════════════ │
│              PDF never leaves browser     │ action click     │
└───────────────────────────────────────────┼──────────────────┘
                                            │ POST multipart/form-data
                              ┌─────────────▼──────────────────┐
                              │  Next.js API Routes (Vercel)   │
                              │  /api/split   /api/merge       │
                              │                                │
                              │  Thin proxy — streams body     │
                              │  straight through, no buffering│
                              └─────────────┬──────────────────┘
                                            │ POST to Railway
                              ┌─────────────▼──────────────────┐
                              │  FastAPI Backend (Railway)     │
                              │                                │
                              │  main.py  →  split.py         │
                              │             merge.py          │
                              │                                │
                              │  pikepdf  — decrypt PDFs       │
                              │  pypdf    — read / write pages │
                              │                                │
                              │  returns ZIP (split)           │
                              │          PDF (merge)           │
                              └────────────────────────────────┘
```

**Why two services?** The Next.js frontend is deployed to Vercel (edge-optimised, zero config). The Python backend is on Railway (needs pikepdf/pypdf, can't run on Vercel). The API routes act as a CORS-safe proxy — the frontend never calls Railway directly.

**Why render thumbnails in the browser?** Privacy. The PDF file stays local until the user deliberately clicks the action button. pdfjs renders page thumbnails from the in-memory `ArrayBuffer`.

---

## Repository Layout

```
slimpdf/
│
├── backend/                  Python FastAPI service
│   ├── main.py               App entry, CORS, router registration
│   ├── split.py              /split endpoint
│   └── merge.py              /merge endpoint
│
├── src/
│   ├── app/                  Next.js App Router
│   │   ├── page.tsx          Home page — composes ToolHub
│   │   ├── _components/
│   │   │   └── tool-hub.tsx  Home page tabs, file drop, handoff logic
│   │   ├── (tools)/
│   │   │   ├── split-pdf/
│   │   │   │   └── page.tsx  → renders <splitFeature.entry />
│   │   │   └── merge-pdf/
│   │   │       └── page.tsx  → renders <mergeFeature.entry />
│   │   └── api/
│   │       ├── split/route.ts   Proxy to Railway /split
│   │       └── merge/route.ts   Proxy to Railway /merge
│   │
│   ├── core/
│   │   └── features/
│   │       ├── contracts.ts  ProductFeature interface (the shared contract)
│   │       └── registry.ts   Imports all features, exports getEnabledFeatures()
│   │
│   ├── features/             One folder per tool — self-contained plugins
│   │   ├── split/
│   │   │   ├── feature.tsx           Exports splitFeature satisfying ProductFeature
│   │   │   ├── hooks/
│   │   │   │   └── useSplitMachine.ts  All state + async logic
│   │   │   └── components/
│   │   │       ├── SplitPage.tsx       Top-level UI (reads machine, renders)
│   │   │       ├── SplitModeTabs.tsx
│   │   │       ├── PagesMode.tsx
│   │   │       ├── RangeMode.tsx
│   │   │       └── SizeMode.tsx
│   │   └── merge/
│   │       ├── feature.tsx
│   │       ├── hooks/
│   │       │   └── useMergeMachine.ts
│   │       └── components/
│   │           ├── MergePage.tsx
│   │           └── MergeFileCard.tsx
│   │
│   ├── platform/
│   │   └── pdf/
│   │       ├── FileDropZone.tsx    Single-file drag+drop zone
│   │       ├── ThumbnailGrid.tsx   Grid of page thumbnails
│   │       └── PageThumbnail.tsx   Renders one page via pdfjs canvas
│   │
│   ├── shared/
│   │   └── lib/
│   │       └── pending-file.ts   Module-level file handoff mailbox
│   │
│   ├── styles/
│   │   ├── tokens.css            All CSS custom properties (colours, radii, shadows)
│   │   └── globals.css           Base reset + font stack
│   │
│   └── content/
│       └── tools.ts              Marketing copy per tool (kept out of components)
│
└── docs/
    └── architecture.md           This file
```

---

## Feature Plugin Model

Every tool is a plugin that satisfies one interface. The app shell never imports a feature directly — it goes through the registry.

```mermaid
graph LR
    registry["registry.ts\ngetEnabledFeatures()"]
    split["splitFeature\n{ key, route, entry, ... }"]
    merge["mergeFeature\n{ key, route, entry, ... }"]
    contract["ProductFeature\n(interface)"]
    home["Home page\nToolHub tabs"]
    toolpage["Tool pages\n(tools)/split-pdf"]

    split -- implements --> contract
    merge -- implements --> contract
    split --> registry
    merge --> registry
    registry --> home
    registry --> toolpage
```

The `ProductFeature` contract shape:

```typescript
interface ProductFeature {
  key: ProductFeatureKey        // 'split' | 'merge' | ...
  name: string                  // display name
  route: string                 // '/split-pdf'
  enabled: boolean              // hide without deleting
  summary: string               // one-line description for the home grid
  entry: React.ComponentType    // the page component to render
  processing: {
    endpoint: string            // '/api/split'
    acceptedMimeTypes: string[]
    maxFileSizeMb: number
  }
}
```

**To add a new tool:** create `src/features/mytool/feature.tsx`, implement the interface, add one line to `registry.ts`, create `src/app/(tools)/my-tool/page.tsx` that renders `<myFeature.entry />`. The home page tab and the tool grid card appear automatically.

---

## State Machine Pattern

Every tool manages state with `useReducer`. The phase (IDLE, LOADING_PDF, etc.) is the single source of truth. No `useState` for loading flags or error messages — they are encoded in the phase.

```mermaid
stateDiagram-v2
    direction LR
    [*] --> IDLE

    IDLE --> LOADING_PDF : FILE_SELECTED
    LOADING_PDF --> PREVIEWING : PDF_LOADED
    LOADING_PDF --> ERROR : PDF_LOAD_ERROR

    PREVIEWING --> PROCESSING : SUBMIT
    PROCESSING --> DONE : SUCCESS
    PROCESSING --> ERROR : ERROR

    ERROR --> IDLE : RESET
    DONE --> IDLE : RESET
```

**How async work gets triggered** — `useEffect` watches the phase and fires side effects:

```
Phase becomes LOADING_PDF  →  useEffect loads PDF with pdfjs  →  dispatches PDF_LOADED
Phase becomes PROCESSING   →  useEffect POSTs to /api/split   →  dispatches SPLIT_SUCCESS
Phase becomes DONE         →  useEffect clicks download link
Phase becomes ERROR        →  useEffect shows toast, resets after 100ms
```

**Rule:** The reducer is pure — no `fetch`, no `import()`. Only `useEffect` touches the outside world.

---

## Home Page → Tool Page File Handoff

A `File` object cannot be passed through a URL. Instead, a module-level singleton acts as a one-shot mailbox between the home page and the tool page.

```mermaid
sequenceDiagram
    participant User
    participant ToolHub
    participant PendingFile as pending-file.ts
    participant Router
    participant ToolMachine as useSplitMachine / useMergeMachine

    User->>ToolHub: drops file on Merge tab
    ToolHub->>PendingFile: setPendingFiles([file1, file2])
    ToolHub->>Router: router.push('/merge-pdf')
    Router->>ToolMachine: component mounts
    ToolMachine->>PendingFile: takePendingFiles()
    PendingFile-->>ToolMachine: [file1, file2]  (mailbox cleared)
    ToolMachine->>ToolMachine: dispatch ADD_FILES
```

The mailbox clears itself on read (`take` = destructive read). If the user navigates directly to `/merge-pdf`, `takePendingFiles()` returns `[]` and the page shows the empty drop zone.

---

## Component Responsibility

```mermaid
graph TD
    SplitPage["SplitPage.tsx\nOwns: layout, toasts, wiring\nReads: useSplitMachine state\nPasses: callbacks as props"]

    SplitPage --> FileDropZone["FileDropZone\nSingle PDF drop + click"]
    SplitPage --> ThumbnailGrid["ThumbnailGrid\nGrid of N page thumbnails"]
    SplitPage --> SplitModeTabs["SplitModeTabs\nControlled tab bar"]
    SplitPage --> PagesMode["PagesMode\nExtract all / select pages controls"]
    SplitPage --> RangeMode["RangeMode\nEditable range rows"]

    ThumbnailGrid --> PageThumbnail["PageThumbnail\nRenders 1 page to canvas via pdfjs\nEmits onToggle"]
    RangeMode --> RangeRow["RangeRow\nOwns local string state\nfor free-typing inputs"]
```

```mermaid
graph TD
    MergePage["MergePage.tsx\nOwns: layout, toasts, drag state\nReads: useMergeMachine state"]

    MergePage --> DropZone["Drop zone (IDLE)\nMulti-file drag + click"]
    MergePage --> FileGrid["File grid (READY)\nAuto-fill responsive grid"]
    MergePage --> ActionBar["Action bar\nFile count · page count · Merge button"]

    FileGrid --> MergeFileCard["MergeFileCard\nThumbnail · drag handle\nOrder badge · remove button"]
```

**The rule:** Components receive data and callbacks as props. They never import the machine. They never call `fetch`. They never know what phase the tool is in.

---

## API Proxy Pattern

The Next.js API routes are intentionally thin. They exist only to:
1. Keep the Railway URL out of the browser (CORS + secret hiding)
2. Forward the raw multipart body without buffering it in memory

```typescript
// Pattern used by both /api/split and /api/merge
export async function POST(req: NextRequest) {
  const upstream = await fetch(`${RAILWAY_URL}/split`, {
    method: 'POST',
    headers: { 'content-type': req.headers.get('content-type') ?? '' },
    body: req.body,
    duplex: 'half',   // required for streaming body in Node.js fetch
  });

  // Stream the response back — never buffer the ZIP/PDF in memory
  return new NextResponse(upstream.body, {
    headers: { 'content-type': '...', 'content-disposition': '...' },
  });
}
```

---

## Design System — CSS Tokens

All visual values are CSS custom properties defined in `src/styles/tokens.css`. Never hardcode hex values in component CSS.

| Token | Value | Used for |
|---|---|---|
| `--color-accent` | `#e8a020` | Primary buttons, active states, focus rings |
| `--color-accent-hover` | `#b87214` | Button hover |
| `--color-accent-light` | `#fde9c0` | Button backgrounds, selected thumbnails |
| `--color-accent-dark` | `#7a4f10` | File icon strokes |
| `--color-text-primary` | `#141412` | Headings, body text |
| `--color-text-secondary` | `#4a4842` | Subtext, descriptions |
| `--color-text-muted` | `#8e8e86` | Hints, metadata, placeholders |
| `--color-success` | `#3d9e6a` | Done states, trust strip |
| `--color-error` | *(red)* | Validation errors, remove hover |
| `--color-bg-page` | *(off-white)* | Page background |
| `--color-bg-surface` | *(white)* | Cards, panels |
| `--color-bg-overlay` | *(light grey)* | Skeleton loaders, inset areas |
| `--color-border-default` | `#e2e2de` | All borders at rest |
| `--color-border-strong` | `#c8c8c2` | Borders on hover |
| `--radius-sm/md/lg/xl/full` | — | Border radii |
| `--shadow-md/focus` | — | Card shadows, focus rings |

Interactive state pattern used everywhere:

```css
.btn { transition: background 120ms ease, transform 80ms ease; }
.btn:hover:not(:disabled) { background: var(--color-accent-hover); }
.btn:active:not(:disabled) { transform: scale(0.98); }
.btn:disabled { opacity: 0.45; cursor: default; }
.btn:focus-visible { outline: none; box-shadow: var(--shadow-focus); }
```

---

## Quick-Start Reading Order

Work through these files in order. Each one builds on the last.

| # | File | What you'll understand |
|---|---|---|
| 1 | `src/styles/tokens.css` | The visual language — colours, spacing, radii |
| 2 | `src/core/features/contracts.ts` | The shape every tool must satisfy |
| 3 | `src/core/features/registry.ts` | How tools are registered and discovered |
| 4 | `src/shared/lib/pending-file.ts` | The 12-line file handoff mailbox |
| 5 | `src/app/_components/tool-hub.tsx` | Home page — tabs, drop zone, routing |
| 6 | `src/features/split/hooks/useSplitMachine.ts` | The state machine — hardest and most important file |
| 7 | `src/features/split/components/SplitPage.tsx` | How state maps to rendered UI |
| 8 | `src/app/api/split/route.ts` | The proxy — 40 lines |
| 9 | `backend/main.py` + `backend/split.py` | The backend — straightforward FastAPI |

After step 9 you can read the merge feature in parallel with split and spot every pattern match.

---

## Adding a New Tool — Checklist

```
□  src/features/mytool/
      feature.tsx              ← implement ProductFeature, set entry: MyToolPage
      hooks/
        useMyToolMachine.ts    ← useReducer state machine
      components/
        MyToolPage.tsx         ← reads machine, renders UI
        MyToolPage.module.css

□  src/app/(tools)/my-tool/
      page.tsx                 ← return <myFeature.entry />

□  src/app/api/mytool/
      route.ts                 ← copy /api/split/route.ts, change endpoint URL

□  src/core/features/registry.ts
      ← import myFeature, add to features array

□  backend/mytool.py           ← FastAPI router with @router.post('/mytool')
□  backend/main.py             ← include_router(mytool_router)

□  src/content/tools.ts        ← add marketing copy for the home page card
```
