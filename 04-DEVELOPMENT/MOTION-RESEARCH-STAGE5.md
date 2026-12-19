# PLAY//GROUND — Stage 5 Motion Research & Technical Decisions (Section 04: Motion Experiments)

## 1. Specification Reconciliation (Spec-First + Hard-Rule Overrides)
`02-DESIGN/MOTION-SPECIFICATIONS.md` (§3, `ANIM-S04-01`–`06`) and `02-DESIGN/WIREFRAMES.md` (§04) already define **six specific experiments** for Section 04. Per Stage 5 rules, we build those **six spec studies** (preserving their exact creative intent) and elevate them with the Stage 5 motion techniques, overriding every spec element that conflicts with Section 1's Hard Rules:

| # | Spec Study (`MOTION-SPECIFICATIONS.md`) | Artwork Verb | Hard-Rule & Polish Upgrades Applied |
|---|---|---|---|
| **01** | **Elastic Object** (`ANIM-S04-01`) | `STRETCH` | Full-viewport flat Orange/Ink stage (no card/HUD/button); upgraded into a **soft-body spring elastic blob** that chases the pointer with lag/overshoot, drags & stretches with volume-preserving squash-and-stretch, bounces off viewport edges, and jumps on click/tap. |
| **02** | **Infinite Loop** (`ANIM-S04-02`) | `ORBIT` | Full-viewport Ink/Lime stage; upgraded into a **harmonic pendulum-wave orbital ring** (12/16 satellites cycling at stepped harmonic frequencies between order and chaos). Pauses when inactive or tab-hidden; click/tap toggles/reverses pulse; horizontal drag scrubs phase. |
| **03** | **Type Shift** (`ANIM-S04-03`) | `SHIFT` | Full-viewport Purple stage; **removed outline strokes** (Hard Rule 4: flat fills, zero strokes) and replaced with flat high-contrast palette flips + true upright variable Syne weight (`400 ↔ 800`) + vertical clip-path mask wipes cycling `SHIFT` → `MOVE` → `SNAP`. |
| **04** | **Parallax Field** (`ANIM-S04-04`) | `FIELD` | Full-viewport Paper stage; replaced `<input type="range">` slider & card chrome with **3 depth-layered 2D parallax planes** (`0.3× / 0.6× / 1.0×` via `gsap.quickTo`) fused with a **magnetic cursor-reactive geometric grid** (flat shapes rotate/scale/colour-shift around pointer; click/tap radiates an outward ripple wave). |
| **05** | **Colour Flip** (`ANIM-S04-05`) | `FLIP` | Full-viewport polarity-flip toy powered directly by our exported **`createGridCellRevealTransition`** (plus circular wipe option), flooding the screen into verified WCAG-safe palette pairs (`Paper/Ink`, `Ink/Lime`, `Purple/Paper`, `Pink/Ink`, `Orange/Ink`) using alternating `column-wave`, `center-out`, and `random` patterns on every click/tap. |
| **06** | **Shape Morph** (`ANIM-S04-06`) | `MORPH` | Full-viewport stage fusing our verified **12-anchor cubic-Bézier morphs** (`Circle → Blob → Star → Squircle → Polygon`) with **kaleidoscopic radial symmetry** around center. Pointer rotates/scales the composition; click/tap morphs to the next shape and cycles fold symmetry (`1 → 4 → 6 → 8` mirrored copies). Ends by blooming cleanly onto a full-screen **Paper `#F5F0E8`** canvas for Section 05. |

**Spec conflicts resolved in favour of Hard Rules:** Replaced the 3×2 asymmetric card grid, `[ 04 // EXPERIMENT ]` Space Mono header/indices, per-card `TRIGGER`/`PAUSE`/`SHIFT`/`FLIP`/`MORPH`/`↺` button bars, card borders, and Depth Slider with one pinned `100vw × 100dvh` sequential layer (`MasterStage` Layer 4, `z-index: 60`), zero HUD chrome, flat palette fills only, one dominant experiment per screen, and one keyboard-only focusable trigger per live experiment.

## 2. Research Takeaways Applied
- **GSAP 2D Grid Stagger & Codrops Pixel Page Transitions:** Pre-create a compact `crispEdges` SVG `<mask>` cell grid once (`8×5` desktop / `6×4` tablet / `4×6` mobile, `+0.05` width/height overlap), and animate `attr: { width, height }` or `scale` via GSAP `stagger: { grid: [rows, cols], from }` (`column-wave`, `center-out`, `random`). Reuse the exact same engine for **Section 03 → 04 entry** and **Experiment 05 (`FLIP`)**.
- **Hand-Written 2D Spring Soft-Body & Harmonic Pendulum Math (Zero Extra Runtime Weight):** Because the six spec studies centre on elastic soft-body deformation, harmonic loops, and SVG morphing rather than rigid-body stacking, a dedicated 60fps damped spring-mass solver (Study 01) + stepped-frequency trigonometric pendulum ring (Study 02) avoids adding ~90 KB of `matter-js` while delivering crisp lag, overshoot, squash/stretch, and viewport-edge rebound even under 4× CPU throttling.
- **Create Once, Mutate Only Transforms/Opacity/Attributes:** All grid cells, orbital satellites, kaleidoscope arms, and morph paths are mounted once on initial render; interaction loops never rebuild DOM or read layout inside `pointermove` (rects cached on experiment activation + `resize` only).
- **Two-Phase Overlapping Full-Screen Transitions (Zero Repeated Presets Back-to-Back):**
  - `Type → Exp 01 (STRETCH)`: **Grid-Cell Reveal** (`column-wave` live SVG mask on Layer 4)
  - `Exp 01 → Exp 02 (ORBIT)`: **Expanding Circle Wipe** (Ink `#171717` circular `clip-path` grow)
  - `Exp 02 → Exp 03 (SHIFT)`: **Vertical Sliced Strips** (6 full-height Purple `#7038FF` strips shearing open via `createSlicedTransition`)
  - `Exp 03 → Exp 04 (FIELD)`: **Diagonal / Expanding Shape Wipe** (Paper `#F5F0E8` polygon/circle sweep)
  - `Exp 04 → Exp 05 (FLIP)`: **Grid-Cell Wipe** (`center-out` 2D cell flood)
  - `Exp 05 → Exp 06 (MORPH)`: **Continuous 12-Anchor SVG Morph Scale-In** (cast shape grows to frame the kaleidoscope)
  - `Exp 06 → Exit Canvas`: **Expanding Circle Bloom** into clean full-screen Paper `#F5F0E8` (plus typed, exported, unmounted `createPosterCurtainTransition` prepared for Stage 6).
- **Strict Scroll/Interaction Separation & Hysteresis (Stage 4 Post-Mortem Guard):**
  - Scroll timeline owns ONLY outer experiment plates & wrappers (`tl.set(plate, { autoAlpha: 1 })` + separate `clipPath` tweens — never `autoAlpha` in `fromVars` alone!).
  - Interactions write ONLY to inner wrappers (`data-exp-interact`), never call `clearProps`/`killTweensOf` on scroll-owned elements, gate behind live windows with `±0.006` hysteresis against wheel jitter, pause all tickers when inactive or `document.hidden`, and self-heal on beat-boundary crossing & `ScrollTrigger.refresh()`.
