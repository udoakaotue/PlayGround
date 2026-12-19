# PLAY//GROUND — Stage 3 Motion Research & Architectural Decisions

**Purpose:** Concrete technical and art-direction decisions governing the rebuild of Section 02 (**Shape Laboratory**) as a continuous, full-viewport, scroll-scrubbed 2D motion-graphics film.

---

## 1. Sources Studied & Concrete Takeaways

| Reference | Technique Studied | Decision for PLAY//GROUND |
| :--- | :--- | :--- |
| **Codrops — On-Scroll Shape Morph Animations** (`tympanus.net/codrops/2023/11/16/on-scroll-shape-morph-animations`) | CSS `clip-path: circle()` / `polygon()` expanding from a small graphic element into a `100vw × 100dvh` fixed/pinned layer. | **Adopt as core full-screen transition.** Entrance's Orange circle expands on a `z-index` layer **above the navigation bar** to cover `100vw × 100dvh`, flipping the entire canvas to Orange before releasing Act 1. |
| **Awwwards — Studio Bauhaus & JR Atelier** (`awwwards.com/inspiration/svg-morphing-*`) | Flat primary-colour Bauhaus geometry with zero strokes, zero shadows, and generous negative space around one focal SVG morph. | **Adopt flat-fill purity.** Strip all strokes, drop shadows, halftones, stickers, and HUD chrome. Every shape is flat-filled from our 6-colour palette; one dominant composition per frame. |
| **Remotion — Shape to Words Transformation** (`remotion.dev/prompts/shape-to-words-transformation`) | Persistent geometric shapes jump, spin mid-air with spring-like overshoot, and morph directly into a short centered display word. | **Adopt for Act 4 (`PLAY`).** The Orange circle, Lime square, Pink triangle, and Purple morph launch upward, spin, and physically become the letters of `PLAY` (Pink triangle forms `A`, Orange circle locks `P`, Lime square builds `L`, Purple/`//` resolves `Y`), hold cleanly for reading, then spring back into shapes. |
| **GSAP Showcase & Motion Physics** (`gsap.com/showcase/`) | Classic Disney weight translated via GSAP eases: anticipation pullback (`power2.in`), stretch during fast travel, impact squash (`scaleX: 1.42, scaleY: 0.64`), and damped overshoot (`back.out` / `elastic.out`) scrubbed deterministically along one master `ScrollTrigger` timeline. | **Adopt for Act 1 (Drop & Collide).** Replace slow drifting with physical gravity, floor squash, directional stretch, and multi-shape collision rebounds with subtle ghost-trail echoes on peak velocity. |
| **QClay, Studio Feixen, Obys, Cuberto, BUCK** (`01-RESEARCH/REFERENCES.md`) | BUCK's full-bleed flat colour takeovers; Studio Feixen's ruthless restraint (no decorative HUD); Cuberto's tactile magnetic hover response. | **Adopt full-bleed colour shifts & silent stage.** Auto-hide the nav during pinned playback; keep only a minimal 6-dot clickable jump rail on the right edge (fading in after first scroll) plus subtle magnetic pointer/tap reactivity. |
| **Ordinary Folk** (`ordinaryfolk.co`) & **Studio Dumbar** (`studiodumbar.com`) | Trigonometric wave grids (`Math.sin` phase offset across 40–60 modular flat cells) and match-cut speed ramps where the outgoing colour band becomes the incoming canvas. | **Adopt for Acts 3, 5 & 6.** Act 3 concentric flat rings expand until the outermost colour band *is* Act 4's background; Act 5 multiplies one shape into a 48-cell (`6×8` desktop / `4×6` mobile) edge-to-edge trigonometric colour wave; Act 6 slices the pattern into 6 staggered flat strips that shear apart and reconstruct into the opening frame of Stage 4 (`#7038FF`). |
| **Codrops Fullscreen SVG Overlay Wipes** (`codrops/OnScrollShapeMorph`) | Reusable GSAP timeline factory functions for `clip-path` and strip-slice transitions without nested ScrollTriggers. | **Adopt.** All 4 transition presets (`expanding-shape-wipe`, `shape-to-type`, `sliced-transition`, `continuous-morph`) are pure GSAP timeline builders callable inside any master scrubbed timeline and ready for Stage 4 reuse. |

---

## 2. Chosen Morphing Strategy

- **Installed stack audit:** `04-DEVELOPMENT/package.json` runs `gsap@^3.12.7` (pre-3.13; `MorphSVGPlugin` is not bundled in `3.12.7`).
- **Selected approach:** **Pre-matched 12-anchor cubic-Bézier native SVG path interpolation** (`src/utils/morphPath.ts` + Phase 3's 5 matched `M+12C+Z` shapes in `pg-morph-paths.json`), paired with GSAP timeline scrubbing and deterministic flat-fill colour interpolation.
- **Why this wins here:**
  1. **Zero bundle bloat & zero license risk** — no third-party morph runtime (`flubber`/`KUTE`) or version upgrade churn required.
  2. **Guaranteed zero vertex twisting** — all 5 Phase 3 morph assets (`Circle`, `Blob`, `Star`, `Squircle`, `Polygon`) already share identical clockwise 12-anchor `M+12C+Z` topology.
  3. **60fps deterministic scrubbing** — pre-parsed numeric coordinate arrays interpolate directly onto `<path d>` via a single pure function of timeline progress, guaranteeing identical forward, reverse, fast-scrub, and dot-jump states.
