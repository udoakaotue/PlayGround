# PLAY//GROUND — Wireframes & Page Architecture

**Version:** 1.0
**Project Phase:** Phase 2 — Design
**Status:** Specification Complete (Desktop 12-col, Tablet 8-col, Mobile 4-col)
**Skills Applied:** `.agents/skills/graphic-design-system/SKILL.md`, `.agents/skills/motion-design/SKILL.md`
**Figma Wireframes:** Page `04 & 06 — WIREFRAMES & PROTOTYPE` in https://www.figma.com/design/46LkyQ6N1on5N7tB8skBH5

---

## 1. Site Architecture & Global Navigation Flow

**Architecture:** Single-page scrolling experience using semantic anchor navigation (`#enter`, `#play`, `#type`, `#experiment`, `#remix`, `#exit`) with smooth, accessible scrolling (`scroll-behavior: smooth` gated by `prefers-reduced-motion: no-preference`). Native browser scroll is **never** hijacked.

### Global Sticky Navigation Bar
- **Desktop (`≥ 1024px`, height `64px`):**
  - Left (`Col 1–3`): `PLAY//GROUND` wordmark link (`#enter`).
  - Right (`Col 4–12`, right-aligned): Compact inline `Space Mono` anchor links:
    `01 / ENTER` · `02 / PLAY` · `03 / TYPE` · `04 / EXPERIMENT` · `05 / REMIX` · `06 / EXIT`
  - Bottom edge: `1px solid` structural hairline (`#171717` on light sections, adapts cleanly with high-contrast Paper/Ink sticky surface).
  - Includes a visually hidden **"Skip to main content"** link that reveals cleanly on keyboard `Tab`.
- **Tablet (`768px–1023px`, height `60px`):**
  - Compact single row with `PLAY//GROUND` left and abbreviated or evenly spaced `01`–`06` anchors (or menu toggle if crowded below `860px`).
- **Mobile (`≤ 767px`, height `56px`):**
  - Left: Compact `PLAY//` wordmark (`44×44px` tap area).
  - Right: `[ MENU ]` toggle button (`44×44px` minimum target, `aria-expanded`, `aria-controls`).
  - Expanding `[ MENU ]` opens a compact, high-contrast **Ink (`#171717`)** slide-down panel (not blocking the top close trigger) displaying all 6 anchor links (`48px` row height) + an explicit `[ × CLOSE ]` button. Closes on link select, outside tap, or `Escape`.

---

## 2. Section-by-Section Wireframes

### SECTION 01 — THE ENTRANCE (`#enter`)
- **Surface / Palette:** Paper `#F5F0E8` (70%) · Ink `#171717` (20%) · Orange `#FF4D00` (10% expressive shapes & CTA hover/accent).
- **Hierarchy:**
  1. Technical index & live status strip (`[ 01 // ENTER ]` + optional live coordinate/motion badge)
  2. Giant `<h1>` `PLAY//GROUND` wordmark + `DESIGNED TO MOVE. BUILT TO PLAY.`
  3. Supporting copy: *"An interactive space for movement, typography and visual experimentation."*
  4. Primary CTA (`Explore the playground ↗` → `#play`) + Secondary CTA (`Scroll to begin ↓`)
  5. Floating 2D geometric shapes + animated `//` double-slash motif + subtle pointer-responsive layer

#### Desktop Wireframe (12 Columns · max `1440px` · `min-height: calc(100svh - 64px)`)
```text
+---------------------------------------------------------------------------------+
| [ 01 // ENTER ]  (Col 1-4)                         [ X:0000 // Y:0000 ] (10-12) |
+---------------------------------------------------+-----------------------------+
|  COLS 1-8 (Asymmetric Display Anchor)             | COLS 9-12 (Kinetic Stage)   |
|                                                   |                             |
|  PLAY//GROUND                                     |   [  (Orange Circle)     ]  |
|  (Syne ExtraBold, clamp 3.25-9rem)                |       //   (Animated //)    |
|                                                   |    [  (Ink Triangle)  + ]   |
|  DESIGNED TO MOVE.                                |       ✦ SCALLOPED STICKER   |
|  BUILT TO PLAY.                                   |         (Lime + 2px Ink)    |
|                                                   |                             |
|  An interactive space for movement, typography    |                             |
|  and visual experimentation. (Col 1-6)            |                             |
|                                                   |                             |
|  [ EXPLORE PLAYGROUND ↗ ]  [ SCROLL TO BEGIN ↓ ]  |   (Halftone corner stamp)   |
+---------------------------------------------------+-----------------------------+
```
- **Tablet (8 Columns):** Display block spans `Col 1–6`; floating geometric stage shifts to `Col 6–8` with reduced overlap and fewer floating shapes (3 instead of 5).
- **Mobile (4 Columns):** Vertical stack: `[ 01 // ENTER ]` → `PLAY//` `<wbr>` `GROUND` → Tagline → Supporting copy → Full-width stacked Primary + Secondary buttons (`48px` height) → Compact 2D geometric motif strip (`180px` tall) below fold anchor. Zero pointer parallax.

---

### SECTION 02 — SHAPE LABORATORY (`#play`)
- **Surface / Palette:** Ink `#171717` (70%) · Paper `#F5F0E8` (20% text/grid) · Lime `#DFFF00` (10% interactive highlights & active controls).
- **Hierarchy:**
  1. Section index `[ 02 // PLAY ]` + `<h2>` `SHAPE LABORATORY` + 1-sentence instruction (*"Drag, rotate, scale, or colour 2D forms—or use keyboard controls below."*)
  2. Large central **Viewfinder Interactive Canvas** (`[ ]` corner brackets, faint `1px` structural grid, live coordinate readout) containing manipulable 2D SVG objects: **Circle**, **Square**, **Triangle**, **Irregular Polygon**, and optional **Custom SVG** (Starburst / Double-Slash).
  3. Tactile Control Rail: **SHAPE SELECTOR** · **COLOUR** · **TRANSFORM (Scale −/+, Rotate −/+)** · **RANDOMISE** · **↺ RESET**.

#### Desktop Wireframe (12 Columns)
```text
+---------------------------------------------------------------------------------+
| [ 02 // PLAY ]  SHAPE LABORATORY  (Col 1-7)     [ ACTIVE: CIRCLE · 45° ] (8-12) |
+--------------------------------------------------------+------------------------+
|  COLS 1-9: VIEWFINDER INTERACTIVE CANVAS (min-h 540px) | COLS 10-12: CONTROLS   |
|  ┌                                                  ┐  | +--------------------+ |
|    +          (Lime Circle)                         |  | | SHAPE SELECTOR     | |
|                                                     |  | | ○  □  △  ⬠  ✦     | |
|             [ Selected: ▲ Triangle ]     (Orange □) |  | +--------------------+ |
|                                                     |  | | COLOUR SWATCHES    | |
|       (Purple Polygon)          (Pink Custom SVG)   |  | | [●][●][●][●][●]   | |
|  └                                                  ┘  | +--------------------+ |
|  Keyboard hint: Tab to select · Arrows move · R rotate | | SCALE [-] [+]      | |
|                                                        | | ROTATE [↺] [↻]     | |
|                                                        | | [⚡ BOUNCE / MORPH] | |
|                                                        | +--------------------+ |
|                                                        | | [ 🔀 RANDOMISE ]   | |
|                                                        | | [ ↺ RESET ]        | |
|                                                        | +--------------------+ |
+--------------------------------------------------------+------------------------+
```
- **Tablet (8 Columns):** Canvas spans full `Col 1–8` (`460px` tall); Control Rail sits directly below in a clean 2-row horizontal toolbar (`Col 1–8`).
- **Mobile (4 Columns):** Compact header → Bounded Interactive Canvas (`340px` tall, clear outer page-scroll margin on edges so vertical scrolling isn't trapped) → 2-row touch-friendly Control Dock (`44×44px` minimum buttons: Shape Selector strip + Colour/Scale/Rotate/Randomise/Reset controls).

---

### SECTION 03 — TYPE IN MOTION (`#type`)
- **Surface / Palette:** Purple `#7038FF` (70%) · Paper `#F5F0E8` (20% display text, `5.01:1` AA) · Lime `#DFFF00` (10% highlights/strokes, `4.99:1` AA).
- **Hierarchy:**
  1. Section index `[ 03 // TYPE ]` + `<h2>` `TYPE IN MOTION` + short interaction prompt (*"Hover, focus, click, or scroll to warp and transform display typography."*)
  2. Oversized kinetic word stage showcasing the five core action words:
     `MOVE.` · `BREAK.` · `PLAY.` · `CREATE.` · `REPEAT.`
  3. Subtle mode/trigger indicator pills (`STRETCH` · `SPLIT` · `STROKE` · `SCROLL`) showing active kinetic state + keyboard-focusable word buttons.

#### Desktop Wireframe (12 Columns)
```text
+---------------------------------------------------------------------------------+
| [ 03 // TYPE ]  TYPE IN MOTION (Col 1-6)         [ INTERACT: HOVER / CLICK ]    |
+---------------------------------------------------------------------------------+
|  FULL-WIDTH ASYMMETRIC KINETIC STAGE (Col 1-12, alternating scroll drift)       |
|                                                                                 |
|  (Col 1-9)    M O V E .    //  [hover: stretch + Lime stroke]                   |
|  (Col 4-12)              B R E A K .   //  [click: split-layer offset]          |
|  (Col 2-10)      P L A Y .    ✦  [hover: staggered elastic glyph hop]           |
|  (Col 5-12)                 C R E A T E .  //  [click: variable wght 500→800]   |
|  (Col 1-8)    R E P E A T .   //  [scroll-linked scale & kinetic skew]          |
|                                                                                 |
|  [ ↺ RESET TYPE STATES ]   (Col 1-3)     Accessible sr-only text preserved      |
+---------------------------------------------------------------------------------+
```
- **Tablet (8 Columns):** Alternating left/right offsets compressed (`Col 1–7` / `Col 2–8`); fluid `clamp()` keeps every word single-line without overflow.
- **Mobile (4 Columns):** Each word becomes a full-width, tappable kinetic band (`min-height: 76px`) with clear visual tap badge (`TAP ↗`); scroll drift disabled or reduced to subtle reveal; `↺ RESET` button below.

---

### SECTION 04 — MOTION EXPERIMENTS (`#experiment`)
- **Surface / Palette:** Paper `#F5F0E8` (70%) · Ink `#171717` (20% borders/text) · Individual study accent (10% per frame: Orange, Lime+Ink, Purple, Pink+Ink).
- **Exhibition Layout Principle:** Intentionally **asymmetrical** (alternating `7/5`, `5/7`, and `8/4` rows with open negative space)—never a flat 3×2 uniform SaaS card grid.
- **All Six Required Studies:**
  1. **`01 — ELASTIC OBJECT`** *(Orange accent)*: Click/drag/press shape stretches with volume-preserving squash-and-stretch and snaps back elastically.
  2. **`02 — INFINITE LOOP`** *(Lime + Ink accent)*: Seamless orbital/geometric vector loop with Play/Pause toggle (auto-pauses offscreen).
  3. **`03 — TYPE SHIFT`** *(Purple accent)*: Click/hover cycles typographic word & style treatments (`MOVE` → `SHIFT` → `SNAP`, solid ↔ outline ↔ variable weight).
  4. **`04 — PARALLAX FIELD`** *(Ink + Paper + Orange accent)*: Layered 2D geometric cut-outs responding to pointer position (desktop) or interactive tilt slider (keyboard/mobile).
  5. **`05 — COLOUR FLIP`** *(Pink + Ink + Lime accent)*: Toggle interaction that dramatically flips foreground/background polarity with verified WCAG-safe paired states.
  6. **`06 — SHAPE MORPH`** *(Purple + Lime accent)*: Controlled SVG path morph cycling between compatible low-point-count shapes (Circle ↔ Blob ↔ Star ↔ Squircle).

#### Desktop Wireframe (12 Columns — Exhibition Rhythm)
```text
+---------------------------------------------------------------------------------+
| [ 04 // EXPERIMENT ]  MOTION EXPERIMENTS (Col 1-7)    06 STUDIES · EXHIBITION   |
+--------------------------------------------+------------------------------------+
| ROW 1: COLS 1-7 (Wide Featured Frame)      | COLS 8-12 (Tall Vertical Frame)    |
| [ 01 ] ELASTIC OBJECT                      | [ 02 ] INFINITE LOOP               |
| (Interactive elastic SVG canvas)           | (Seamless 2D geometric loop)       |
| [ TRIGGER / STRETCH ]  [ ↺ ]               | [ ⏸ PAUSE / ▶ PLAY ]               |
+------------------------+-------------------+------------------------------------+
| ROW 2: COLS 1-5        | COLS 6-12 (Wide Typographic Frame)                     |
| [ 03 ] TYPE SHIFT      | [ 04 ] PARALLAX FIELD                                  |
| (Word/style morph)     | (Multi-layer 2D depth canvas + slider fallback)        |
| [ SHIFT TYPE ] [ ↺ ]   | [ DEPTH: ◀──●──▶ ] [ ↺ ]                               |
+------------------------+-------------------+------------------------------------+
| ROW 3: COLS 1-6        | COLS 7-11 (Offset, Col 12 open negative space!)        |
| [ 05 ] COLOUR FLIP     | [ 06 ] SHAPE MORPH                                     |
| (Instant polarity flip)| (Compatible SVG path morph stage)                      |
| [ FLIP COLOURS ] [ ↺ ] | [ MORPH NEXT ] [ ↺ ]                                   |
+------------------------+------------------------------------+-------------------+
```
- **Tablet (8 Columns):** Pairs into alternating `5/3` and `3/5` asymmetrical rows (3 rows × 2 studies).
- **Mobile (4 Columns):** Clean vertical exhibition stack (1 study per row, `Col 1–4`), each with its `Space Mono` index, title, 1-line description, bounded live preview (`220px` tall), and explicit `44px` Activation + Reset controls.

---

### SECTION 05 — INTERACTIVE POSTER / REMIX LAB (`#remix`)
- **Surface / Palette:** Orange `#FF4D00` (70%) · Ink `#171717` (20% — **mandatory WCAG AA text & borders at `5.39:1`**) · Paper `#F5F0E8` (inside Ink-bordered poster cards & Ink control pills) + optional Lime/Purple accents via presets.
- **Hierarchy:**
  1. Section index `[ 05 // REMIX ]` + `<h2>` `INTERACTIVE POSTER` (Ink on Orange).
  2. Left Stage: Live HTML/SVG **Remix Poster Canvas** (`3:4` or `4:5` poster aspect ratio, crisp `3px` Ink border + hard offset shadow) pre-loaded with the immediately usable default composition:
     `PLAY//GROUND` / `MOVE IT.` / `BREAK IT.` / `PLAY WITH IT.`
  3. Right Control Deck (Ink-framed Paper control panel for maximum readability):
     - **Presets:** `01: Orange / Ink` · `02: Paper / Purple` · `03: Lime / Ink`
     - **Text Editor:** Select text block / edit copy / `+ Add Text` (capped at lightweight max e.g. 5 blocks)
     - **Element Transform:** Move (`← ↑ ↓ →` or drag), Rotate (`-15° / +15°`), Resize (`− / +`)
     - **Decorative Shapes Toggle:** Toggle `//` Slash, Halftone Dot, Scalloped Sticker, Viewfinder Grid
     - **Palette Swatches** + **`↺ RESET POSTER`**

#### Desktop Wireframe (12 Columns)
```text
+---------------------------------------------------------------------------------+
| [ 05 // REMIX ]  INTERACTIVE POSTER // REMIX LAB (Col 1-8)    [ 3 PRESETS ]     |
+-------------------------------------------+-------------------------------------+
| COLS 1-7: LIVE HTML/SVG POSTER CANVAS     | COLS 8-12: REMIX CONTROL PANEL      |
| ┌───────────────────────────────────────┐ | (Paper bg + 2px Ink border)         |
| │ [ 05 ]                         // //  │ |                                     |
| │                                       │ | 1. PRESETS                          |
| │   PLAY//GROUND                        │ | [01 Orange/Ink][02 Paper/Purp][03]  |
| │                                       │ |                                     |
| │   MOVE IT.            (● Halftone)    │ | 2. TEXT BLOCKS                      |
| │   BREAK IT.                           │ | [ Input: Edit selected text...    ] |
| │   PLAY WITH IT.       ✦ STICKER       │ | [ + ADD TEXT ]  [ DELETE ]          |
| │                                       │ |                                     |
| │  (Draggable/Selectable SVG + Text)    │ | 3. TRANSFORM SELECTED ELEMENT       |
| │                       [ E² (Etini)² ] │ | Move [←][↑][↓][→] · Rot [-][+]      |
| └───────────────────────────────────────┘ | Size [-][+] · Colour [●][●][●][●]   |
|                                           |                                     |
|                                           | 4. DECORATIVE SHAPES & ATTRIBUTION  |
|                                           | [✓] Slashes [✓] Halftone [ ] Grid   |
|                                           | [✓] (Etini)² Watermark (export lock)|
|                                           | [ ↺ RESET POSTER ]                  |
+-------------------------------------------+-------------------------------------+
```
- **Tablet (8 Columns):** Poster canvas centered `Col 1–8` (max-width `520px`); Control panel below in a 2-column horizontal grid (`Col 1–8`).
- **Mobile (4 Columns):** Live Poster Canvas first (`Col 1–4`, `4:5` ratio, tap to select elements) → Tabbed lightweight control drawer below (`PRESETS` | `TEXT` | `TRANSFORM` | `SHAPES`) + always-visible `↺ RESET POSTER` button so mobile stays uncluttered without endless scrolling.

---

### SECTION 06 — THE EXIT (`#exit`)
- **Surface / Palette:** Full Ink `#171717` (70%) · Paper `#F5F0E8` (20%, `15.80:1` AAA) · Lime `#DFFF00` (10% closing highlight & Back-to-Top control, `15.74:1` AAA).
- **Hierarchy:**
  1. Section index `[ 06 // EXIT ]`
  2. Oversized closing headline (`<h2>`): **`KEEP PLAYING.`**
  3. Supporting line: *"The playground doesn't end here."*
  4. Prominent Lime **`↑ BACK TO TOP`** control (`#enter`)
  5. Footer credits & owner links row (Creator / Portfolio · LinkedIn · GitHub — **explicit placeholders pending confirmed owner URLs; never invented**).

#### Desktop Wireframe (12 Columns)
```text
+---------------------------------------------------------------------------------+
| [ 06 // EXIT ]                                          [ ↑ BACK TO TOP ] (Lime)|
|                                                                                 |
|  KEEP                                                                           |
|  PLAYING.   (Syne ExtraBold, giant masked reveal, Lime "." accent)              |
|                                                                                 |
|  The playground doesn't end here.  (Plus Jakarta Sans Lead, Col 1-6)            |
|                                                                                 |
| ------------------------------------------------------------------------------- |
| [ E² ] A creative experiment by (Etini)². (Col 1-5)   PORTFOLIO ↗ LINKEDIN ↗ GH |
+---------------------------------------------------------------------------------+
```
- **Tablet (8 Columns):** Same layout; credits and links split cleanly across 2 columns below the `1px` Paper hairline.
- **Mobile (4 Columns):** Vertical stack: `[ 06 // EXIT ]` → `KEEP PLAYING.` → Supporting line → Full-width Lime `↑ BACK TO TOP` button (`48px` height) → `1px` divider → Stacked `48px` accessible footer links + credits.
