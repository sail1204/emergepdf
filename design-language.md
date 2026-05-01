# Design Language — PDF Tool
*Warm. Minimal. Robust.*

---

## Philosophy

This product is built on one principle: **get out of the user's way.**

Every design decision must pass a single test — *does this help the user complete their task, or does it serve us?* If it serves us (branding, upsell, decoration), it doesn't ship.

Inspired by WhatsApp's discipline: fewer elements, each earning its place. Speed is design. Clarity is design. Trust is design.

> "Perfection is achieved not when there is nothing more to add, but when there is nothing left to take away." — Antoine de Saint-Exupéry

---

## Colour Palette

### Core Tokens

```css
:root {
  /* Backgrounds */
  --color-bg-page:       #FDFCF9;  /* Warm off-white — main canvas */
  --color-bg-surface:    #F5F3EE;  /* Cards, upload zone, inputs */
  --color-bg-overlay:    #E8E5DC;  /* Hover states, dividers */

  /* Accent — Amber */
  --color-accent:        #E8A020;  /* Primary buttons, CTAs, active states */
  --color-accent-hover:  #B87214;  /* Button hover */
  --color-accent-light:  #FDE9C0;  /* Accent backgrounds, badges */
  --color-accent-dark:   #7A4F10;  /* Text on light amber bg */

  /* Text */
  --color-text-primary:   #141412;  /* Headings, body copy */
  --color-text-secondary: #4A4842;  /* Subtext, descriptions */
  --color-text-muted:     #8E8E86;  /* Captions, hints, placeholders */

  /* Borders */
  --color-border-default: #E2E2DE;  /* Standard borders */
  --color-border-strong:  #C8C8C2;  /* Focused inputs, emphasis */

  /* Semantic */
  --color-success:        #3D9E6A;  /* Upload complete, file ready */
  --color-success-light:  #E4F5ED;  /* Success backgrounds */
  --color-error:          #C94040;  /* Errors, failed states */
  --color-error-light:    #FCEAEA;  /* Error backgrounds */
}
```

### Usage Rules

- **One accent colour.** Amber is used exclusively for interactive elements — buttons, links, progress fills. Never decoratively.
- **Never pure white** (`#FFFFFF`) as a background. Always use `--color-bg-page`. The warmth is intentional.
- **Amber on dark only.** White text on `--color-accent` for buttons. Never dark text on amber — insufficient contrast.
- **Semantic colours are functional, not decorative.** Green means done. Red means error. Never use them for style.

---

## Typography

### Font Stack

```css
:root {
  --font-sans: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', monospace;
}
```

**Why Plus Jakarta Sans:** Warm, humanist geometry. Friendly without being playful. Professional without being cold. Distinct from the Inter/Roboto landscape every competitor uses.

### Scale

```css
:root {
  --text-xs:   12px;  /* Captions, timestamps, micro-labels */
  --text-sm:   14px;  /* Secondary labels, helper text */
  --text-base: 16px;  /* Body copy, UI labels */
  --text-lg:   18px;  /* Section headings */
  --text-xl:   24px;  /* Page headings */
  --text-2xl:  32px;  /* Hero headings */

  --weight-regular: 400;
  --weight-medium:  500;
  --weight-bold:    600;

  --leading-tight:  1.2;
  --leading-normal: 1.6;
  --leading-loose:  1.8;
}
```

### Rules

- **Two weights only** in any single view: regular (400) and medium (500). Bold (600) reserved for hero text only.
- **No uppercase text** except for micro-labels with letter-spacing (e.g. section categories).
- **Sentence case always.** Never title case in UI elements.
- Line length capped at **60–70 characters** for body text. Never let prose span full width.
- Minimum font size: **12px**. Nothing smaller reaches production.

---

## Spacing

### Base Unit: 4px

All spacing is a multiple of 4.

```css
:root {
  --space-1:   4px;
  --space-2:   8px;
  --space-3:  12px;
  --space-4:  16px;
  --space-5:  20px;
  --space-6:  24px;
  --space-8:  32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
  --space-20: 80px;
  --space-24: 96px;
}
```

### Rhythm Rules

- **Page padding:** `--space-6` on mobile, `--space-10` on desktop.
- **Section gaps:** `--space-16` between major sections.
- **Component internal padding:** `--space-4` to `--space-6`.
- **Whitespace is not waste.** Generous space around the upload zone communicates confidence. Crowded UI communicates anxiety.

---

## Border Radius

```css
:root {
  --radius-sm:   6px;   /* Badges, chips, small inputs */
  --radius-md:   10px;  /* Buttons, input fields */
  --radius-lg:   16px;  /* Cards, panels */
  --radius-xl:   24px;  /* Upload zone, modal containers */
  --radius-full: 9999px; /* Pills, avatars */
}
```

---

## Shadows & Elevation

Shadows are functional, not decorative. They communicate elevation and focus.

```css
:root {
  --shadow-sm:  0 1px 3px rgba(20, 20, 18, 0.06);   /* Default card */
  --shadow-md:  0 4px 12px rgba(20, 20, 18, 0.08);  /* Elevated card, dropdown */
  --shadow-lg:  0 8px 32px rgba(20, 20, 18, 0.10);  /* Modal, drag overlay */
  --shadow-focus: 0 0 0 3px rgba(232, 160, 32, 0.25); /* Focus ring — amber */
}
```

**Rules:**
- No decorative shadows. Every shadow has a reason (elevation, focus, drag state).
- Focus rings use amber tint — consistent with accent colour, accessible, on-brand.
- No `box-shadow` on flat/inline elements (labels, icons, plain text).

---

## Components

### Upload Zone

The hero element. The first thing every user interacts with. Must feel generous and inviting.

```css
.upload-zone {
  background: var(--color-bg-surface);
  border: 1.5px dashed var(--color-border-strong);
  border-radius: var(--radius-xl);
  padding: var(--space-12) var(--space-10);
  text-align: center;
  transition: border-color 150ms ease, background 150ms ease;
  cursor: pointer;
}

.upload-zone:hover,
.upload-zone.drag-over {
  border-color: var(--color-accent);
  background: var(--color-accent-light);
}
```

**Rules:**
- Dashed border signals "drop here" — a universal convention. Never a solid border on the upload zone.
- On drag-over, border transitions to amber and background to light amber. Immediate, satisfying feedback.
- Never show an error state inside the upload zone itself — use a toast below.

### Primary Button

```css
.btn-primary {
  background: var(--color-accent);
  color: #ffffff;
  border: none;
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-6);
  font-family: var(--font-sans);
  font-size: var(--text-base);
  font-weight: var(--weight-medium);
  cursor: pointer;
  transition: background 120ms ease, transform 80ms ease;
}

.btn-primary:hover {
  background: var(--color-accent-hover);
}

.btn-primary:active {
  transform: scale(0.98);
}

.btn-primary:focus-visible {
  outline: none;
  box-shadow: var(--shadow-focus);
}

.btn-primary:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
```

**Rules:**
- Only one primary button visible at a time per screen. If two amber buttons exist, one is wrong.
- Button text is always a verb: "Compress", "Download", "Merge". Never "OK", "Submit", "Continue".
- Minimum tap target: 44×44px (mobile accessibility standard).

### Secondary Button

```css
.btn-secondary {
  background: transparent;
  color: var(--color-text-primary);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-6);
  font-family: var(--font-sans);
  font-size: var(--text-base);
  font-weight: var(--weight-regular);
  cursor: pointer;
  transition: background 120ms ease, border-color 120ms ease;
}

.btn-secondary:hover {
  background: var(--color-bg-overlay);
  border-color: var(--color-text-muted);
}
```

### Progress Bar

```css
.progress-track {
  width: 100%;
  height: 4px;
  background: var(--color-bg-overlay);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--color-accent);
  border-radius: var(--radius-full);
  transition: width 200ms ease;
}
```

**Rule:** Progress bar is the only amber element visible during processing. Everything else recedes. The user's eye follows the bar.

### Toast / Notification

```css
.toast {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-5);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  box-shadow: var(--shadow-md);
  pointer-events: none;
}

.toast-success {
  background: var(--color-success-light);
  color: var(--color-success);
  border: 1px solid var(--color-success);
}

.toast-error {
  background: var(--color-error-light);
  color: var(--color-error);
  border: 1px solid var(--color-error);
}
```

**Rules:**
- Toasts appear at the bottom-centre of the screen. Never top-right (that's a dev convention, not a user convention).
- Auto-dismiss after 4 seconds. No manual close required for success. Error toasts persist until dismissed.
- Maximum one toast visible at a time.

### Input Field

```css
.input {
  width: 100%;
  background: var(--color-bg-page);
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-4);
  font-family: var(--font-sans);
  font-size: var(--text-base);
  color: var(--color-text-primary);
  transition: border-color 120ms ease, box-shadow 120ms ease;
}

.input:focus {
  outline: none;
  border-color: var(--color-accent);
  box-shadow: var(--shadow-focus);
}

.input::placeholder {
  color: var(--color-text-muted);
}
```

---

## Motion & Animation

### Principles

- **Functional motion only.** Animations communicate state change — never run for decoration.
- **Duration discipline:** Micro-interactions 80–150ms. State transitions 200–300ms. Page transitions 300–400ms. Nothing above 400ms.
- **Ease curves:** `ease` for most transitions. `ease-out` for elements entering the screen. `ease-in` for elements leaving.

### Standard Transitions

```css
:root {
  --transition-fast:   80ms ease;
  --transition-base:   150ms ease;
  --transition-slow:   300ms ease;
  --transition-enter:  250ms ease-out;
  --transition-leave:  200ms ease-in;
}
```

### Key Moments

**File drop** — border and background transition to amber in 150ms. Immediate, satisfying.

**Processing** — smooth progress bar fill. No spinning loaders unless network request > 2s. Spinning loaders create anxiety.

**Download ready** — success green replaces amber. File name appears with a subtle fade-in (250ms ease-out). Download button pulses once (scale 1.0 → 1.03 → 1.0 over 300ms).

**Page load** — hero content fades in with a 20px upward translate over 300ms. Staggered: heading first, then upload zone 80ms later. No other animation on load.

---

## Layout

### Grid

```css
.container {
  width: 100%;
  max-width: 720px;       /* Intentionally narrow — focus over breadth */
  margin: 0 auto;
  padding: 0 var(--space-6);
}
```

**Rule:** Maximum content width is 720px. Not 1200px. Not full-bleed. The constraint creates focus. Users should never have to scan left-to-right to use this product.

### Page Structure

```
┌─────────────────────────────────┐
│  Nav — logo left, nothing right │  48px height
├─────────────────────────────────┤
│  80px top padding               │
│  Page heading                   │
│  Subheading (muted)             │
│  40px gap                       │
│  Upload Zone                    │
│  24px gap                       │
│  [Tool-specific controls]       │
│  24px gap                       │
│  Primary button                 │
│  80px bottom padding            │
├─────────────────────────────────┤
│  Ad zone — 1 unit, centred      │  Only during processing
├─────────────────────────────────┤
│  Footer — minimal, text only    │  40px height
└─────────────────────────────────┘
```

### Responsive Breakpoints

```css
/* Mobile first */
/* Base styles:          0px → 639px  */
/* Tablet:             640px → 1023px */
/* Desktop:           1024px+         */

@media (min-width: 640px) { ... }
@media (min-width: 1024px) { ... }
```

---

## Navigation

**Desktop nav:** Logo (left). Nothing else. No navigation links on tool pages — there is only one task per page and nothing should compete with it.

**Mobile nav:** Same. Logo only. Hamburger menus don't exist on this product.

**Between tools:** Homepage grid only. Simple text links, no mega-menus, no dropdowns.

**Rule:** If the user is on the compress page, they are compressing a PDF. The nav should not tempt them elsewhere until they're done.

---

## Ad Placement

Ads are part of the product, not a compromise of it. They must be placed with the same care as every other element.

**The only permitted placement:** Horizontally centred below the progress bar, visible only while the file is processing.

```
[  Progress bar — 60% complete  ]
                                    ← 24px gap
[ ─────── Ad unit (728×90) ─────── ]
                                    ← 24px gap
  "Your file will be ready shortly"
```

**Forbidden placements:**
- Never over or near the upload zone
- Never between the button and the result
- Never as a popup or interstitial
- Never on mobile as a sticky banner blocking content
- Never auto-playing video or audio

**The principle:** The ad occupies dead time, not task time. The user is waiting — that is the only moment we have.

---

## Trust Signals

Trust is built through behaviour, not badges.

### File Deletion Notice

Shown on every tool page, below the upload zone. Always visible, never hidden.

```
🔒  Your files are deleted automatically after 60 minutes.
    We never read or store your document contents.
```

- Font size: `--text-sm` (14px)
- Colour: `--color-text-muted`
- No icon animation. No tooltip. Plain statement.

### Rules

- No ISO/certification badges at launch — earn them when enterprises ask.
- No "trusted by X users" counters until the number is real and large.
- No stock photos of smiling professionals.
- Trust comes from the product working, not from claiming it works.

---

## Iconography

- **Line icons only.** 1.5px stroke weight. Never filled icons.
- **Size:** 20px in UI, 24px in empty states, 16px inline with text.
- **Recommended library:** Lucide Icons (MIT licence, consistent style, tree-shakeable).
- **Amber icons only for interactive/active states.** All other icons use `--color-text-muted`.
- **Never use icons as decoration.** Every icon must communicate function or state.

---

## Empty & Loading States

### Empty State (no file uploaded)

```
[ Upload icon — 48px, muted ]

  Drop your PDF here
  or click to browse

  [ Supported: PDF up to 50MB ]
```

Clean. No illustration. No marketing copy. No "Getting started" heading.

### Loading State

- Progress bar (amber fill) with percentage.
- File name visible above the bar.
- "Processing your file…" in muted text below.
- No spinner. No skeleton loader. Progress bar only.

### Error State

- Red toast at bottom-centre.
- Specific message: "File too large (max 50MB)" not "An error occurred".
- Upload zone resets immediately — user can try again without refreshing.

---

## Writing Style

Design language extends to copy.

**Tone:** Direct. Warm. No filler.

| Instead of | Use |
|---|---|
| "Please upload your file to get started" | "Drop your PDF here" |
| "Your file has been successfully processed" | "Done. Your file is ready." |
| "An unexpected error has occurred" | "Something went wrong. Try again." |
| "Click the button below to download" | "Download" |
| "We value your privacy" | "Files deleted after 60 minutes." |

**Rules:**
- No exclamation marks in UI copy.
- No passive voice.
- Error messages say what happened and what to do. Never just what went wrong.
- Button labels are verbs. Always.

---

## What We Never Do

This list is as important as everything above.

- No gradients on backgrounds or buttons
- No illustrations or stock photography
- No modal popups interrupting the task flow
- No upsell prompts mid-task
- No auto-playing anything
- No confetti or celebratory animations on task completion
- No skeleton loaders (use progress bars)
- No tooltips that appear on hover over plain text
- No cookie consent banners that take up 30% of the screen
- No "Rate your experience" prompts immediately after task completion
- No dark patterns of any kind

---

## Design Checklist (before shipping any screen)

- [ ] Is there only one primary action visible?
- [ ] Does every element earn its place — or is something decorative?
- [ ] Is the upload zone the most prominent element on tool pages?
- [ ] Is amber used only for interactive elements?
- [ ] Is the file deletion notice visible without scrolling?
- [ ] Does the page work at 390px width (iPhone SE)?
- [ ] Is the ad placement only in dead time?
- [ ] Does every button label start with a verb?
- [ ] Are all error messages specific and actionable?
- [ ] Is page load under 2 seconds on a 4G connection?

---

*Last updated: April 2026*
*This document is the source of truth. When in doubt, remove rather than add.*
