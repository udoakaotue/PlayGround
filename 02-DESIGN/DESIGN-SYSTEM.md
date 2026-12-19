# PLAY//GROUND — Graphic Design System

**Version:** 1.0
**Project Phase:** Phase 2 — Design
**Status:** Specification Complete (Pending Phase 2 Review before Asset Production / Development)
**Skills Applied:** `.agents/skills/graphic-design-system/SKILL.md`, `.agents/skills/creative-art-direction/SKILL.md`, `.agents/skills/svg-illustration/SKILL.md`
**Figma Master File:** https://www.figma.com/design/46LkyQ6N1on5N7tB8skBH5 *(Starter plan 3-page layout; see `PROJECT-STATUS.md` for page mapping)*

---

## 1. Visual Identity & Brand Philosophy

- **Project Name:** `PLAY//GROUND`
- **Tagline:** `DESIGNED TO MOVE. BUILT TO PLAY.`
- **Supporting Phrase:** `MOVE IT. BREAK IT. PLAY WITH IT.`
- **Central Principle:** **DISCIPLINED STRUCTURE. UNPREDICTABLE EXPRESSION.**
- **Creative Direction:** **Kinetic Print Lab × Swiss Kinetic Machine**
  - **Kinetic Print Lab:** Warm uncoated paper surfaces (`#F5F0E8`), risograph multiply overprints, vector halftone dots, oversized display typography, scalloped stickers, tactile graphic personality.
  - **Swiss Kinetic Machine:** 12/8/4 asymmetrical grids, `1px` structural hairline dividers, `Space Mono` tabular indices, `[ ]` viewfinder brackets, monochrome structural framing, and controlled colour activation.
- **Explicit Anti-Patterns:** No childish cartoon styling, generic agency tropes, symmetrical SaaS bento grids, excessive blurred gradients, generic AI glow styling, or unmotivated decorative animation.

---

## 2. Logo & Wordmark Specification (Exploratory — Finalised After Type Sign-Off)

> **Status Note:** Per Master Spec Section 02, final vector logo lockups are produced in Phase 3 after typography sign-off. Below are the structural design rules.

- **Primary Wordmark:** `PLAY//GROUND` set in `Syne ExtraBold (800)`, uppercase, tight tracking (`-0.03em`). The double slash `//` is treated as a distinctive geometric motif (optional Orange `#FF4D00` or Lime `#DFFF00` highlight on Dark grounds, keeping Ink `#171717` on Paper if contrast requires).
- **Compact Wordmark:** `PLAY//` (used in mobile top bars `≤ 479px` and tight UI badges).
- **Monochrome Version:** Pure Ink `#171717` on Paper `#F5F0E8` (zero accent fill).
- **Inverted Version:** Pure Paper `#F5F0E8` on Ink `#171717` or Purple `#7038FF` (optional Lime `#DFFF00` double slash).
- **Favicon / Symbol:** Standalone `//` double-slash geometric monogram inside a sharp square (`0px` radius) Ink `#171717` frame with Lime `#DFFF00` or Orange `#FF4D00` slashes (`viewBox="0 0 32 32"`, crisp legibility at `16×16px`).
- **Rule:** Never attach unrelated mascots or extra icons to the wordmark.

---

## 3. Core Colour System & Verified WCAG 2.2 AA Contrast Matrix

### 3.1 Core Palette

| Token | Hex | Hierarchy | Intended Role |
| :--- | :--- | :--- | :--- |
| **Paper** | `#F5F0E8` | Primary Surface | Main warm light canvas; light text on Ink/Purple |
| **Ink** | `#171717` | Primary Surface / Structure | Main text, borders, hairlines, dark canvases |
| **Orange** | `#FF4D00` | Primary Expressive Accent | Hero graphics, Remix Lab canvas, active fills |
| **Lime** | `#DFFF00` | Primary Interactive Highlight | Dark-mode highlights, interactive stickers (with Ink text/border), focus cues |
| **Purple** | `#7038FF` | Secondary Expressive Surface | Section 03 canvas, interactive poster preset, morphing graphics |
| **Pink** | `#FF4FA3` | Occasional Visual Accent | Motion study highlights, risograph overprints, dark-mode accents |

### 3.2 Complete Verified WCAG 2.2 Contrast Audit (All 30 Directed Pairs)

Every foreground/background pair below was calculated directly using WCAG 2.2 relative luminance ($L = 0.2126R + 0.7152G + 0.0722B$). Thresholds: **AAA ≥ 7.0:1**, **AA Normal Text ≥ 4.5:1**, **AA Large Text (≥24px / ≥18.67px bold) & Non-Text UI ≥ 3.0:1**.

| Background | Foreground | Ratio | WCAG 2.2 Verdict | Usage Policy |
| :--- | :--- | ---: | :--- | :--- |
| **Paper (`#F5F0E8`)** | Ink (`#171717`) | **15.80:1** | **AAA** | Approved for all text, borders, icons |
| **Paper (`#F5F0E8`)** | Purple (`#7038FF`) | **5.01:1** | **AA (Normal+Large)** | Approved for all text & UI on Paper |
| **Paper (`#F5F0E8`)** | Orange (`#FF4D00`) | **2.93:1** | **FAIL** *(0.07 below 3:1)* | **CONFLICT — Decorative fills only.** Never use for text or sole UI border on Paper |
| **Paper (`#F5F0E8`)** | Pink (`#FF4FA3`) | **2.68:1** | **FAIL** | **Decorative fills only.** Never use for text or UI indicators on Paper |
| **Paper (`#F5F0E8`)** | Lime (`#DFFF00`) | **1.00:1** | **FAIL** | **STRICTLY FORBIDDEN** for text or borderless UI on Paper |
| **Ink (`#171717`)** | Paper (`#F5F0E8`) | **15.80:1** | **AAA** | Approved for all text, borders, icons |
| **Ink (`#171717`)** | Lime (`#DFFF00`) | **15.74:1** | **AAA** | Approved for all text, highlights, focus rings |
| **Ink (`#171717`)** | Pink (`#FF4FA3`) | **5.89:1** | **AA (Normal+Large)** | Approved for all text & accents on Ink |
| **Ink (`#171717`)** | Orange (`#FF4D00`) | **5.39:1** | **AA (Normal+Large)** | Approved for all text & accents on Ink |
| **Ink (`#171717`)** | Purple (`#7038FF`) | **3.16:1** | **AA Large/UI Only** | Large display text (`≥24px`) & graphic fills only; avoid body text |
| **Orange (`#FF4D00`)** | Ink (`#171717`) | **5.39:1** | **AA (Normal+Large)** | **Mandatory foreground** for all text & UI borders on Orange |
| **Orange (`#FF4D00`)** | Paper (`#F5F0E8`) | **2.93:1** | **FAIL** | **CONFLICT — Never place Paper text directly on Orange.** Wrap in Ink container |
| **Orange (`#FF4D00`)** | Lime (`#DFFF00`) | **2.92:1** | **FAIL** | Decorative or Ink-outlined badge only; never raw text |
| **Orange (`#FF4D00`)** | Purple (`#7038FF`) | **1.71:1** | **FAIL** | Forbidden directly without Ink framing |
| **Orange (`#FF4D00`)** | Pink (`#FF4FA3`) | **1.09:1** | **FAIL** | Forbidden |
| **Lime (`#DFFF00`)** | Ink (`#171717`) | **15.74:1** | **AAA** | **Mandatory foreground** for text on Lime stickers/buttons |
| **Lime (`#DFFF00`)** | Purple (`#7038FF`) | **4.99:1** | **AA (Normal+Large)** | Approved for text & graphic elements on Lime |
| **Lime (`#DFFF00`)** | Orange / Pink / Paper | **1.00–2.92:1** | **FAIL** | Forbidden for text or UI controls |
| **Purple (`#7038FF`)** | Paper (`#F5F0E8`) | **5.01:1** | **AA (Normal+Large)** | Approved for all text & UI on Purple |
| **Purple (`#7038FF`)** | Lime (`#DFFF00`) | **4.99:1** | **AA (Normal+Large)** | Approved for highlights, labels, & kinetic accents on Purple |
| **Purple (`#7038FF`)** | Ink (`#171717`) | **3.16:1** | **AA Large/UI Only** | Large display text & borders only; avoid small Ink copy on Purple |
| **Purple (`#7038FF`)** | Pink / Orange | **1.71–1.87:1** | **FAIL** | Forbidden for text |
| **Pink (`#FF4FA3`)** | Ink (`#171717`) | **5.89:1** | **AA (Normal+Large)** | Approved foreground on Pink fills |
| **Pink (`#FF4FA3`)** | Paper / Lime / Purple / Orange | **1.09–2.68:1** | **FAIL** | Forbidden for text |

### 3.3 Documented Accessibility Conflicts & Proposed Corrections

> Per Master Spec Section 15, the following exact contrast conflicts were caught during verification and resolved without altering the 6 core brand hex values:

1. **Conflict 1 — Section 05 (`Interactive Poster`: Orange `#FF4D00` canvas + Paper `#F5F0E8` details):**
   - *Finding:* Paper (`#F5F0E8`) on Orange (`#FF4D00`) measures **2.93:1**, failing both WCAG AA normal text (`4.5:1`) and large/UI contrast (`3.0:1`).
   - *Proposed Correction:* Use **Ink (`#171717`)** (`5.39:1` AA) for all direct typography, labels, and `2px` outlines on the Orange canvas. Use **Paper (`#F5F0E8`)** inside crisp **Ink (`#171717`)** pills/control panels (`15.80:1` AAA) or as large Paper poster cards bordered with `2px` Ink strokes (where text on the Paper card is Ink `#171717`).
2. **Conflict 2 — Section 01 (`Hero`: Paper `#F5F0E8` + Orange `#FF4D00`) & Section 04 (`Motion Experiments`):**
   - *Finding:* Orange (`#FF4D00`) directly on Paper (`#F5F0E8`) measures **2.93:1** (just short of `3.0:1`), and Pink (`#FF4FA3`) on Paper measures **2.68:1**.
   - *Proposed Correction:* On Paper surfaces, keep `#FF4D00` and `#FF4FA3` strictly for **decorative 2D graphic fills** and **Ink-bordered filled buttons/badges containing Ink `#171717` text** (`5.39:1` / `5.89:1`). If small accent-tinted text is ever required directly on Paper, introduce optional accessible ink-companion tokens: `--pg-color-orange-ink: #B83700` (**5.16:1 AA**) and `--pg-color-pink-ink: #B81E68` (**5.41:1 AA**).
3. **Conflict 3 — Lime (`#DFFF00`) Stickers or Highlights on Paper (`#F5F0E8`) or Orange (`#FF4D00`):**
   - *Finding:* Lime vs. Paper is **1.00:1** and Lime vs. Orange is **2.92:1**.
   - *Proposed Correction:* Every Lime sticker, pill, or interactive control appearing on Paper or Orange **must** carry a `2px` **Ink (`#171717`)** outer stroke and **Ink (`#171717`)** inner label (`15.74:1` AAA).

### 3.4 Composition Distribution (Flexible 70 / 20 / 10 Guideline) & Section Assignments

- **70% Neutral / Primary Surface**, **20% Structural Contrast**, **10% Expressive Accent** (visual guideline, not rigid math; avoid displaying all 4 accents simultaneously except inside deliberate colour experiments).

| Section | Surface (70%) | Structure / Text (20%) | Expressive Accent (10%) | Verified Safe Text Pairs |
| :--- | :--- | :--- | :--- | :--- |
| **01 — The Entrance** | Paper `#F5F0E8` | Ink `#171717` | Orange `#FF4D00` (shapes, Ink-text CTAs) | Ink on Paper (15.80:1), Ink on Orange (5.39:1) |
| **02 — Shape Laboratory** | Ink `#171717` | Paper `#F5F0E8` | Lime `#DFFF00` (controls, active states) | Paper on Ink (15.80:1), Lime on Ink (15.74:1), Ink on Lime (15.74:1) |
| **03 — Type in Motion** | Purple `#7038FF` | Paper `#F5F0E8` | Lime `#DFFF00` (kinetic highlights) | Paper on Purple (5.01:1), Lime on Purple (4.99:1) |
| **04 — Motion Experiments** | Paper `#F5F0E8` | Ink `#171717` | 1 accent per study (Orange / Lime+Ink / Purple / Pink+Ink) | Ink on Paper (15.80:1), Purple on Paper (5.01:1), Ink on Accent fills |
| **05 — Interactive Poster** | Orange `#FF4D00` | Ink `#171717` | Paper cards (Ink-bordered) + optional Lime/Purple presets | Ink on Orange (5.39:1), Paper inside Ink badges (15.80:1) |
| **06 — The Exit** | Ink `#171717` | Paper `#F5F0E8` | Lime `#DFFF00` (Back-to-Top, hover underlines) | Paper on Ink (15.80:1), Lime on Ink (15.74:1) |

---

## 4. Grid, Spacing, Borders & Surface Language

### 4.1 Responsive Grid Specifications
- **Desktop (`≥ 1024px`, max-width `1440px`):** 12 columns · Fluid outer gutters `clamp(48px, 5vw, 72px)` · Fluid column gap `clamp(16px, 2vw, 28px)`.
- **Tablet (`768px–1023px`):** 8 columns · Fluid outer gutters `clamp(28px, 4vw, 36px)` · Column gap `20px`.
- **Mobile (`≤ 767px`):** 4 columns · Fluid outer gutters `clamp(18px, 5vw, 24px)` · Column gap `16px`.

### 4.2 Spacing Scale (4px Base Unit)

| Token | Value | Primary Usage |
| :--- | ---: | :--- |
| `--pg-space-1` | `4px` | Micro offsets, focus ring offset, tight badge gap |
| `--pg-space-2` | `8px` | Icon-to-label gap, small pill vertical padding |
| `--pg-space-3` | `12px` | Compact control padding, grid micro-rhythm |
| `--pg-space-4` | `16px` | Standard button padding, mobile column gap, card internal gap |
| `--pg-space-5` | `24px` | Component group gap, mobile outer margin |
| `--pg-space-6` | `32px` | Panel padding, tablet outer margin, sub-block spacing |
| `--pg-space-7` | `48px` | Desktop minimum outer gutter, inter-block rhythm |
| `--pg-space-8` | `64px` | Major component spacing, desktop vertical padding (mobile sections) |
| `--pg-space-9` | `96px` | Tablet section vertical padding, large asymmetric offsets |
| `--pg-space-10` | `128px` | Desktop standard section vertical padding |
| `--pg-space-11` | `160px` | Hero / Exit dramatic breathing space (`clamp(64px, 10vw, 160px)`) |

### 4.3 Borders, Corners & Elevation
- **Structural Borders:** `1px solid` (`--pg-border-structural` / `--pg-border-inverted`) for grid hairlines, nav bars, section seams.
- **Graphic Outlines:** `2px–3px solid` (`#171717` or `#DFFF00` on Ink) for primary buttons, stickers, active frames, viewfinder edges.
- **Corner Radius Policy:**
  - `--pg-radius-none: 0px` — Default for architectural panels, experiment frames, poster canvas, structural buttons.
  - `--pg-radius-sm: 4px` — Small technical tags/inputs only where softened touch target is needed.
  - `--pg-radius-pill: 9999px` — Reserved strictly for interactive pills, colour swatches, and sticker badges.
  - *Rule:* Avoid universal `12px`/`16px` rounded SaaS cards—the tension between `0px` Swiss architecture and `9999px`/scalloped playful motifs defines the aesthetic.
- **Shadow Policy:** Zero blurry drop shadows. Use **hard graphic offset shadows** only on active/hovered tactile controls (`4px 4px 0 0 #171717` on light grounds; `4px 4px 0 0 #DFFF00` on Ink grounds).

### 4.4 Shape Language, Graphic Motifs & Textures
- **Coherent Visual Motif Kit (SVG vector assets planned for Phase 3):**
  - `//` Double-slash divider & wordmark accent
  - `[ ]` Corner viewfinder brackets framing interactive stages
  - `+` Crosshair registration marks at grid intersections
  - `01`–`06` Tabular section & study indices
  - `→` / `↗` / `↘` / `↓` Bold geometric directional arrows
  - Circular studio stamps & scalloped/starburst sticker silhouettes
  - Vector halftone dot clusters & coordinate readouts (`X: 0420 // Y: 0180`)
- **Texture Policy:**
  - Allowed: Static lightweight paper grain tile (`< 40 KB` WebP or static SVG pattern at `3%–5%` opacity), crisp vector halftone dots, CSS `mix-blend-mode: multiply` risograph overprints on Paper `#F5F0E8`.
  - Forbidden: Full-screen per-frame animated SVG `<feTurbulence>` noise or heavy blurred overlays that impair legibility or 60fps performance.

---

## 5. Three-Layer Design Token Architecture

```css
/* LAYER 1 — PRIMITIVES (Raw values, never referenced directly in components) */
:root {
  --pg-color-paper: #F5F0E8;
  --pg-color-ink: #171717;
  --pg-color-orange: #FF4D00;
  --pg-color-orange-ink: #B83700; /* Accessible AA text companion on Paper (5.16:1) */
  --pg-color-lime: #DFFF00;
  --pg-color-purple: #7038FF;
  --pg-color-pink: #FF4FA3;
  --pg-color-pink-ink: #B81E68;   /* Accessible AA text companion on Paper (5.41:1) */

  --pg-font-display: 'Syne', sans-serif;
  --pg-font-body: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  --pg-font-mono: 'Space Mono', ui-monospace, monospace;

  --pg-space-1: 4px;   --pg-space-2: 8px;   --pg-space-3: 12px;  --pg-space-4: 16px;
  --pg-space-5: 24px;  --pg-space-6: 32px;  --pg-space-7: 48px;  --pg-space-8: 64px;
  --pg-space-9: 96px;  --pg-space-10: 128px; --pg-space-11: 160px;

  --pg-radius-none: 0px;
  --pg-radius-sm: 4px;
  --pg-radius-pill: 9999px;

  --pg-border-thin: 1px;
  --pg-border-thick: 2px;
  --pg-border-heavy: 3px;
}

/* LAYER 2 — SEMANTIC TOKENS */
:root {
  --pg-surface-paper: var(--pg-color-paper);
  --pg-surface-ink: var(--pg-color-ink);
  --pg-surface-purple: var(--pg-color-purple);
  --pg-surface-orange: var(--pg-color-orange);

  --pg-text-on-paper: var(--pg-color-ink);
  --pg-text-on-ink: var(--pg-color-paper);
  --pg-text-on-purple: var(--pg-color-paper);
  --pg-text-on-orange: var(--pg-color-ink);

  --pg-accent-expressive: var(--pg-color-orange);
  --pg-accent-interactive: var(--pg-color-lime);
  --pg-accent-secondary: var(--pg-color-pink);

  --pg-border-structural: var(--pg-color-ink);
  --pg-border-inverted: var(--pg-color-paper);
  --pg-focus-ring-light: var(--pg-color-ink);
  --pg-focus-ring-dark: var(--pg-color-lime);
}

/* LAYER 3 — COMPONENT TOKENS (Sample) */
:root {
  --pg-btn-primary-bg: var(--pg-surface-ink);
  --pg-btn-primary-fg: var(--pg-text-on-ink);
  --pg-btn-primary-hover-bg: var(--pg-accent-expressive);
  --pg-btn-primary-hover-fg: var(--pg-text-on-orange);
  --pg-btn-padding-y: var(--pg-space-3);
  --pg-btn-padding-x: var(--pg-space-5);
  --pg-nav-height-desktop: 64px;
  --pg-nav-height-mobile: 56px;
}
```

---

## 6. Design System Components (All 15 Specifications)

Every interactive component enforces a minimum **`44×44px`** touch target on mobile, never conveys state by colour alone (pairs colour change with border, icon shift, or hard offset shadow), and uses the standardised **Focus Indicator**.

| # | Component | Default | Hover | Focus (`:focus-visible`) | Active / Pressed | Disabled | Mobile & Motion Behaviour |
| :- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 01 | **Primary Button** | Ink `#171717` bg, Paper `#F5F0E8` text, `2px` Ink border, `0px` radius | Orange `#FF4D00` bg, Ink `#171717` text, `4px 4px 0 #171717` hard offset, arrow shifts `+3px` | `3px` double-ring Focus Indicator (`offset: 3px`) | Translates `(2px, 2px)`, shadow collapses to `2px 2px 0`, `scale(0.98)` | `40%` opacity, `cursor: not-allowed`, no shadow | Full-width or `min-h: 48px`; `120ms power2.out` colour/transform |
| 02 | **Secondary Button** | Paper `#F5F0E8` (or transparent on Ink), `2px` structural border, matching ink text | Inverts to Ink bg + Paper text (or Lime bg + Ink text on dark) | `3px` double-ring Focus Indicator | `scale(0.98)`, subtle border thicken | `40%` opacity, dashed border | `min-h: 48px`; `120ms power2.out` inversion |
| 03 | **Text Link** | Inherited body font, `1.5px` underline (`text-underline-offset: 4px`) + directional arrow | Background highlight sweep (Lime `#DFFF00` + Ink text, or underline thickens to `3px`) | `3px` Focus Indicator + background box | Brief `opacity: 0.75` press | N/A | `min-h: 44px` tap area via padding; `200ms power2.out` |
| 04 | **Navigation Item** | `Space Mono` `12–13px` uppercase (`02 / PLAY`), subtle muted border-bottom `transparent` | Crisp `2px` bottom rule + Lime/Orange dot marker | High-contrast Focus Indicator box | Active section indicator: solid pill/underline + `aria-current="location"` | N/A | Stacks inside compact mobile drawer (`48px` row height); `150ms` indicator slide |
| 05 | **Section Index** | `Space Mono` Bold `12px` framed as `[ 01 // ENTER ]`, `1px` border | Non-interactive (static orienting badge) | N/A | Highlights when section active | N/A | Wraps cleanly above headline; subtle entrance fade (`350ms`) |
| 06 | **Viewfinder Frame** | Corner-only `2px` `[ ]` L-brackets (`20×20px` corners) framing interactive stages | Brackets expand outward `+4px` when canvas hovered/engaged | Brackets turn Lime/Ink + `3px` ring when canvas focused | Subtle corner pulse on interaction trigger | Dimmed brackets (`50%`) | Tighter `12px` corner brackets on mobile; `200ms power2.out` |
| 07 | **Graphic Sticker** | Scalloped SVG or pill (`9999px`), Lime `#DFFF00` or Pink `#FF4FA3`, mandatory `2px` Ink border + Ink text | Rotates `+4deg` & lifts `-3px` with hard Ink shadow | `3px` Focus Indicator (only if interactive) | Scales `0.94` then elastic settle (`350ms`) | N/A | Static or tap-to-bounce on mobile; `elastic.out(1, 0.55)` |
| 08 | **Shape Object** | SVG primitive/polygon inside Shape Lab or Remix Lab; crisp `2px` border | Cursor changes to `grab`; corner selection handles appear | `3px` dashed Lime/Ink selection box + keyboard nudge hint | `grabbing` cursor, `scale(1.04)`, elevated `z-index` | Locked state (optional pin) | Touch drag + tap-to-select + stepper controls; spring settle (`350ms`) |
| 09 | **Interactive Canvas** | `1px` structural grid background + `[ ]` Viewfinder corners + coordinate readout | Subtle crosshair coordinate update | Visible outer focus border + keyboard instructions banner | Active manipulation state (`touch-action: none` during active shape drag only) | N/A | Bounded height (`340–420px`) on mobile so page scroll stays effortless |
| 10 | **Experiment Preview** | Asymmetric `2px`-bordered Paper/Ink frame containing index, title, live 2D stage, & replay/activate bar | Border shifts / hard shadow appears; preview activates on hover (desktop) | Focuses internal Activate/Replay button cleanly | Immediate motion replay or toggle state | N/A | Single-column stack on mobile; explicit tap `PLAY / TRIGGER` button always visible |
| 11 | **Poster Control** | Compact Ink/Paper toolbar group (segmented buttons, steppers `- / +`, text input) | Individual button inverts fill | `3px` Focus Indicator on active control | Pressed state with `aria-pressed="true"` toggle badge | `40%` opacity when no element selected | Collapses into scrollable horizontal pill strip or 2-row panel below poster |
| 12 | **Colour Selector** | `36×36px` circular/square swatch (`44×44px` hit target) with `2px` Ink/Paper border | Scales `1.08` + tooltip label | `3px` outer ring | Inner checkmark/ring (`✓`) so active swatch never relies on colour alone | N/A | `44×44px` minimum touch buttons; `120ms` crisp transition |
| 13 | **Reset Control** | `Space Mono` Bold `↺ RESET`, `2px` border (Lime on Ink, Ink on Paper/Orange) | Icon rotates `-90deg`, fill inverts | `3px` Focus Indicator | Icon spins `-360deg` (`350ms power3.out`), announces `"Canvas reset"` via `aria-live="polite"` | Disabled when canvas is already in default state | Always visible in top-right or bottom bar of Lab/Poster |
| 14 | **Footer Link** | Large `Plus Jakarta Sans` / `Syne` label on Ink `#171717` with Paper text + `↗` arrow | Turns Lime `#DFFF00` + underline + arrow shifts `(+3px, -3px)` | `3px` Lime Focus Indicator | `scale(0.98)` | N/A | `min-h: 48px` stacked list on mobile; `150ms power2.out` |
| 15 | **Focus Indicator** | Invisible at rest (`:focus-visible` only) | N/A | **Global Standard:** `outline: 3px solid` + `outline-offset: 3px` + `box-shadow: 0 0 0 5px` contrasting backing (Ink+Paper on light; Lime+Ink on dark) | Remains visible during keyboard activation | N/A | Identical across all viewports; zero animation delay (`0ms`) |
| 16 | **Creator Attribution / Watermark** | Static official `(Etini)²` SVG emblem (`E2-emblem-black.svg` on Paper/Orange/Lime; `E2-emblem-white.svg` or `E2-emblem-cobalt-accent.svg` on Ink) + `Space Mono` credit copy (`A creative experiment by (Etini)².`). Preserves `-21.15°` slant & `≥ 0.44h` clear space. | Text underline reveal (`150ms power2.out`) when linked; emblem stays undistorted | `3px` double-ring Focus Indicator (when linked) | Subtle opacity press (when linked) | N/A | `≥ 28px` min emblem width (`30–36px` mobile, `36–44px` desktop); static by default, optional parent fade entrance; zero bounce/rotation. Full spec in `02-DESIGN/BRAND-ATTRIBUTION.md`. |
