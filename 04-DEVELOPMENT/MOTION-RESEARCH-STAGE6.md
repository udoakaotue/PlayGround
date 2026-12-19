# PLAY//GROUND — Stage 6 Redo Research Note (Three Switchable Concepts)

The first Section 05 build was rejected for feeling like a mini Canva form (small boxed poster card + 4-button stack). Below are the concrete art-direction and engineering decisions behind the three full-screen, film-first replacements.

## Shared Foundation (All Three Variants)
- **Palette purity:** Opaque flat brand fills only (`#F5F0E8`, `#171717`, `#FF4D00`, `#DFFF00`, `#7038FF`, `#FF4FA3`). **Zero `mix-blend-mode`**, zero strokes on shapes, zero gradients, zero drop shadows, zero CSS filters.
- **Generator rules:** Deterministic Mulberry32 PRNG on a 6-column Swiss grid with `60px` outer margins (`900×1200` sheet for Press/Play; responsive full-bleed viewBox matching viewport for Screen). Always 1 dominant focal piece, 1 WCAG-safe headline (`≥ 4.5:1`), `≤ 12` total pieces, headline overlap capped below `25%`, and locked bottom-right `(Etini)²` emblem + `"A creative experiment by (Etini)²."` attribution.
- **One visible control max:** Zero toolbars or button stacks. Each variant exposes at most **one** visible artwork-integrated `SAVE` control; all other gestures have visually-hidden focusable keyboard/screen-reader equivalents plus an `aria-live="polite"` region.
- **Lazy loading:** Active variant is dynamically imported via `?remix=press|screen|play` (default `press`). The pure flat-SVG → `2×` PNG exporter (`posterExporter.ts`) is dynamically imported only on the first `SAVE` click, inlining local `Syne` + `Plus Jakarta Sans` `.woff2` fonts and the byte-exact unmodified `(Etini)²` SVG emblem.

---

## Variant A — "The Press" (Risograph / Screen-Print Mechanics)
- **Reference principle:** Risograph drum passes lay down one colour at a time with physical **misregistration** shifts (`±6–14px`). Unlike translucent soy inks (which rely on `multiply`), our hard palette rule forbids blend modes — so we simulate registration through **opaque stacked colour plates** (`Orange → Lime → Purple → Pink → Ink type`) separated into clean horizontal wipe masks.
- **Scroll choreography:** As the visitor scrolls across Section 05's envelope, a blank Paper sheet feeds in, a flat print-head registration bar sweeps horizontally across each pass, and each opaque colour plate prints cleanly in order. Scrolling back reverses (un-prints) every pass cleanly.
- **Direct manipulation at rest:**
  - Dragging any shape drags **its entire colour plate together**, letting visitors deliberately push the print out of register or pull it flush. Double-tap snaps that colour plate back to exact `(0, 0)` register.
  - Tapping a shape reprints it in the next palette colour with a crisp horizontal stripe wipe.
  - **Drag-to-save:** Pulling the finished sheet past the edge threshold slides it off-screen, triggers the `1800×2400` PNG download, and feeds a fresh blank sheet for the next seed. Scrolling back above Section 05 and re-entering prints the next seed.
  - One visible control: a small flat stamped **`SAVE`** mark in the sheet margin.

## Variant B — "The Whole Screen Is the Poster" (Generative Full-Bleed Canvas)
- **Reference principle:** Full-viewport kinetic posters (Space Type Generator / generative exhibition screens) where the artwork itself *is* the canvas and continuously breathes at rest.
- **No card, no frame:** The SVG spans `100vw × 100dvh` edge-to-edge. Headline, dominant shape, supporting morphable shapes, and motifs gently drift on transform-only loops (paused when frozen or under `prefers-reduced-motion`).
- **Direct manipulation:**
  - Press-and-hold on empty space grows a new flat shape at the pointer (radius scales with hold duration); release springs it onto the 6-column grid.
  - Click/tap a piece to morph its form and palette colour.
  - Double-click (or two-finger tap on touch) / fast pointer flick re-composes the entire screen to the next seed with a staggered spring + flat grid-cell flood.
  - Dragging a piece off any screen edge flings it away and removes it cleanly from the live frame.
  - Holding still on empty space (`~1s` without moving) freezes the frame with a quick flat shutter flash; moving or clicking resumes.
- **Export decision (full viewport `2×`):** Exports the **actual current full-screen composition** at `2×` viewport resolution (capped safely at `2560px` max side) so "what you see on the whole screen is exactly what you download." A cropped `3:4` export would chop off edge-anchored pieces the visitor placed.
- **One visible control:** A flat **folded-corner paper triangle (`SAVE`)** at the bottom-right corner of the viewport.

## Variant C — "Your Play, Printed" (Telemetry-Driven Personalised Poster)
- **Reference principle:** Personalised "year in review" generative artifacts built from real visitor interaction rather than random noise.
- **Zero-impact logging (`src/state/playLog.ts`):** Pure in-memory array of normalised `(x, y)` coordinates, section/beat/experiment verbs, palette colours, fold counts, and timestamps. Hooked via **window-level passive event delegation** (`pointerdown`, `click`, `scroll`) so Sections 01–04 code and GSAP timelines stay 100% untouched and their state parity/stress tests remain identical. Never persisted, never sent over the network, cleared on reload.
- **Mapping rules:**
  - **Headline:** Verb of the beat or experiment with the highest interaction weight (e.g. `BREAK IT.`, `STRETCH.`, `MORPH.`, or a calm curated default if the visitor scrolled straight down with zero play).
  - **Palette & density:** Colour weights follow the colours the visitor interacted with; shape count (`5–9`) and scatter energy follow total play intensity; piece anchors derive from normalised interaction coordinates snapped to the 6-column grid.
  - **Zero-play fallback:** Always falls back to a calm, balanced seeded composition (`seed: 2048`) so the poster never looks empty or broken.
- **Entry & interaction:** Pieces fly in from the normalised positions where the visitor interacted. After assembly: drag with `liveSnap`, tap to morph, double-tap/flick to re-roll from the same `playLog` with a new seed.
- **One visible control:** A flat stamped **`SAVE`** mark styled into the poster margin.
