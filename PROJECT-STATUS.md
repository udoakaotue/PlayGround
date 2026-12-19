# PLAY//GROUND — Project Status

**Last Updated:** 2026-12-19
**Current Phase:** **ALL STAGES COMPLETE — Production Hardened & Launch Ready (Stages 1–7)**

---

## 1. Workspace & Deliverables Inventory

- `.agents/`
  - `mcp_config.json` (`adobe-express-developer`)
  - `skills/` (`creative-art-direction`, `graphic-design-system`, `svg-illustration`, `motion-design`, `asset-production`)
- `01-RESEARCH/` (**Phase 1 — Preserved Untouched**)
  - `REFERENCES.md`, `MOODBOARD.md`, `CREATIVE-DIRECTION.md`
- `02-DESIGN/` (**Phase 2 — Complete**)
  - `DESIGN-SYSTEM.md` — Visual identity, wordmark spec, 6-colour palette, complete verified 30-pair WCAG 2.2 AA contrast audit & conflict resolutions, 70/20/10 section rules, 12/8/4 grid, 4px spacing scale, borders/motifs/textures, 3-layer CSS token architecture, and all 15 component state specs.
  - `TYPOGRAPHY.md` — Verified SIL OFL licensing & weights for `Syne`, `Plus Jakarta Sans`, `Space Mono`; documented Syne no-italic conflict & resolution; fluid `clamp()` scale; semantic hierarchy & accessible kinetic typography rules.
  - `WIREFRAMES.md` — Global sticky nav + mobile drawer + Desktop (12-col), Tablet (8-col), and Mobile (4-col) layouts for all 6 sections (`01 Enter`, `02 Shape Lab`, `03 Type in Motion`, `04 Motion Experiments 01–06`, `05 Interactive Poster / Remix Lab`, `06 Exit`).
  - `MOTION-SPECIFICATIONS.md` — Timing & easing tokens, complete animation inventory (`ANIM-GLOB-*`, `ANIM-S01-*`…`ANIM-S06-*`) with triggers, durations, easings, start/end states, interaction behaviour, GPU/SVG morph budgets, offscreen pausing, and `prefers-reduced-motion` alternatives.
  - `INTERACTION-SPECIFICATIONS.md` — Mouse, touch, and keyboard parity across all 6 sections, custom cursor progressive-enhancement gate, unified reset contracts, and WCAG 2.2 AA compliance checklist.
  - `RESPONSIVE-SPECIFICATIONS.md` — 5-tier breakpoint system, fluid typography/wrapping safety, per-component breakpoint adaptations, scroll-safe mobile dragging, and QA checklist.
  - `BRAND-ATTRIBUTION.md` — Creator identity separation (`PLAY//GROUND` vs `(Etini)²`), verified official logo inventory, `-21.15°` geometry integrity rules, clear space (`0.44h`), minimum sizing (`≥ 28px`), reusable `CreatorAttribution` component spec, and primary/secondary placement guidelines (Footer, Interactive Poster, Promo Graphics, Showcase Exports, Section 04 metadata).
- `03-ASSETS/` (**Phase 3 — Complete & Verified**)
  - `brand/` — 8 exact `Syne ExtraBold` SVG wordmarks (`PLAY//GROUND`, `PLAY//`, dark/light/mono/lime variants), 8 transparent RGBA PNG exports (`640w`/`1280w`), 2 `//` SVG favicons + 4 PNG favicons (`16–512px`).
  - `brand-attribution/` — **8 byte-for-byte unmodified official `(Etini)²` owner logos** (`svg/` + `png/`), SHA-256 verified against baseline.
  - `typography/` — 7 verified official SIL OFL 1.1 Google Fonts `latin` WOFF2 files (`Syne` variable upright, `Plus Jakarta Sans` variable upright + italic, `Space Mono` 400/700 normal + italic; `158 KB` total) + `typography/README.md`.
  - `shapes/` — 8 geometric primitives, 5 pre-matched 12-anchor cubic-Bézier morph SVGs (`M+12C+Z`, zero-twist verified) + `pg-morph-paths.json`, and 4 multi-group compositions.
  - `motifs/` — 22 standalone reusable vector motifs (`arrows/`, `viewfinders/`, `stickers/`, `halftone/`, `symbols/`).
  - `textures/` — Seamless optimized paper grain (`25.3 KB` WebP / `8.4 KB` PNG / `0.6 KB` SVG), print grain (`16.3 KB` WebP / `6.2 KB` PNG), and vector halftone tile (`0.4 KB` SVG).
  - `posters/` — 3 approved 4:5 Interactive Poster templates (`01 Orange/Ink`, `02 Paper/Purple`, `03 Lime/Ink`) with safe zones and export-locked official `(Etini)²` attribution; `exports/` deferred per spec.
  - `previews/` — 4 HTML + rendered PNG visual QA sheets (`preview-01` through `preview-04`).
  - `ASSET-INVENTORY.md` — Complete asset manifest, QC audit, morph verification, and optimization log.
- `04-DEVELOPMENT/` (**Phase 4 — ALL STAGES 1–7 COMPLETE & HARDENED**)
  - **Stage 6 (Section 05 — Merged `RemixLab`):** Full-screen `100vw × 100dvh` living generative poster driven by the in-memory `playLog` (`src/state/playLog.ts`), merged from Variant B & Variant C (`variants/press/` and `?remix=` switcher deleted). Single visible folded-corner `SAVE` control with lazy-loaded 2× PNG export (`posterExporter.ts`).
  - **Stage 7 (Section 06 — `TheExit` & Launch Prep):** Calm full-screen closing frame (`PLAY//GROUND` pointer-reactive wordmark, tagline, LinkedIn/GitHub + optional `VITE_PORTFOLIO_URL` links, unmodified `(Etini)²` logo + attribution, 2.5s eased replay scroll), revealed via `createPosterFoldExitTransition`. Hardened with `vercel.json`, `.env.example`, `.nvmrc`, `engines`, `robots.txt`, `LICENSE`, `THIRD-PARTY-NOTICES.md`, `README.md`, and gated E2E hooks (`import.meta.env.DEV || import.meta.env.VITE_E2E === '1'`).
  - Research notes: `04-DEVELOPMENT/MOTION-RESEARCH-STAGE3.md` and `04-DEVELOPMENT/MOTION-RESEARCH-STAGE4.md`.
  - Stacked Single-Stage Section Architecture (`src/components/layout/MasterStage.tsx` + `src/animations/transitions/`): ONE pinned `100vw × 100dvh` stacked-layer container (`Entrance z:10`, `Navigation z:30/70`, `ShapeLaboratory z:50`, `TypeInMotion z:55`) driven by one GSAP ScrollTrigger (`scrub: 1.8`, `anticipatePin: 1`, `ScrollTrigger.refresh()` after fonts/load). Eliminates straight horizontal seams across Sections 01–03.
  - Section 03 — Type in Motion (`src/sections/TypeInMotion/`): Mounted on top of Shape Lab via the live responsive Codrops SVG sliced mask (`createSvgSlicedMaskTransition`: 12 desktop / 8 tablet / 6 mobile `crispEdges` strips with `+0.05` width overlap opening L→R while Shape Lab's Orange Circle glides into the `O` of `MOVE IT.`). Five kinetic typography beats in pure upright variable `Syne` (weight 400–800, no Space Mono, flat palette fills only):
    1. `MOVE IT.` (SlowMo vertical arrival & scale `0.3 → 1`, Orange circle `O`, clean readable hold)
    2. `BREAK IT.` (crisp hold on Paper, then 5 horizontal `clip-path` bands displaced on a sine wave)
    3. `PLAY WITH IT.` (spring overshoot + landing squash on Purple, cast circle dots)
    4. `MOTION` (4 capped flat-filled palette echoes driven by `ScrollTrigger.getVelocity()`, collapsing to 1 crisp word at rest)
    5. `TYPE` Window (SVG `<mask>` knockout revealing moving flat colour shapes -> expands into clean Paper `#F5F0E8` opening canvas for Section 04)
  - Interactivity & Navigation: `03 / TYPE` enabled in `ACTIVE_SECTION_IDS`, direct `/#type` & mid-transition reload settlement, minimal 5-dot clickable progress rail, `prefers-reduced-motion` 5-panel interactive static gallery, and typed/exported `createGridCellRevealTransition` prepared for Stage 5 (not built yet).
  - Stage 4 Addition — Beat-Specific Kinetic Interactions (`src/sections/TypeInMotion/TypeInMotionInteractions.ts`, `Draggable` + `InertiaPlugin` registered in `src/animations/gsap.ts`):
    - Separate inner interaction wrapper layers so scroll-scrubbed timelines and user interactions never write to the same DOM node; strictly gated to each beat's live readable window (`is-live-beat`) with clean `0.4s` exit resets and one-time-per-visit idle nudges (zero text labels).
    - **Beat 1 (`MOVE IT.`):** GSAP `Draggable` + `InertiaPlugin` drag-and-throw with viewport-edge bounce physics and 3s idle elastic return (`touch-action: none` scoped to letters only).
    - **Beat 2 (`BREAK IT.`):** Independent click/tap letter shattering into 6 on-demand clip-path polygon shards (rapid clicks supported, DOM removed on complete, spring re-form) + hover hairline crack & micro-shake.
    - **Beat 3 (`PLAY WITH IT.`):** Toy letters jump/spin/cycle palette colours with jelly hover wobble; cast circles (`I` dots + `.`) flick with elastic viewport-wall bounce physics and elastic return.
    - **Beat 4 (`MOTION`):** Drag/swipe sideways (`touch-action: pan-y`) with directional pointer-velocity flat colour echoes composed alongside scroll velocity; elastic spring-back collapses echoes to `opacity: 0`.
    - **Beat 5 (`TYPE` Window):** Pointer parallax/attraction on inner shape layers + click/tap shape spawner behind the knockout letters (hard cap `12`, auto-drift/fade cleanup); mobile `390×844` dot-rail clearance fixed (`font-size: 62px`, `-14px` X offset, centered mobile background shapes).
  - Stage 5 + Follow-Up — Section 04: Motion Experiments (`src/sections/MotionExperiments/`, `04-DEVELOPMENT/MOTION-RESEARCH-STAGE5.md`, `04-DEVELOPMENT/EXPERIMENTS-CRITIQUE.md`):
    - Extended `MasterStage` with Layer 4 (`.pg-stage-layer--experiment`, `z:60`) revealed by the live responsive 2D SVG Grid-Cell Mask (`createGridCellRevealTransition`, `column-wave`, `8×5` desktop / `6×4` tablet / `4×6` mobile `crispEdges` cells with `+0.05` overlap). Activated `04 / EXPERIMENT` (`#experiments` & `#experiment` direct hash landings + mid-transition reload settlement) with 7-dot progress rail while preserving Sections 01–03 (`0.000 → 0.635`) untouched.
    - Built and refined all **7 interactive motion experiments** (zero HUD/cards/strokes/Space Mono; one oversized upright Syne verb per screen; strictly additive inner interaction wrappers; `±0.006` live-window hysteresis; `document.visibilitychange` auto-pause; `touch-action: pan-y` on playfields):
      1. `STRETCH` (2D soft-body spring blob: `172/142` radius, higher-tension spring `k:110, d:9.5`, hover swell `1.09×`, verb ceiling `y >= 230`, drag stretch, click jump)
      2. `ORBIT` (16/10-dot harmonic pendulum-wave ring with elliptical clear-zone around `ORBIT`, damped inertial angular velocity reversal on tap, hover ring swell `1.06×`)
      3. `SHIFT` (Flat-fill upright variable Syne `420↔800` weight sweep + `SHIFT → MOVE → SNAP` vertical clip-wipe, `scaleX` Lime backing pill on `SNAP`, opposing accent bars)
      4. `FIELD` (3 depth planes `0.3×/0.6×/1.0×`, smooth `0.22s` colour/opacity transitions, center `.is-verb-island` clear-zone keeping `FIELD` unobstructed, oriented compass needles + tap ripple)
      5. `DROP` (7th experiment — real **Matter.js** 2D rigid-body physics dynamically imported lazily via `DropPhysicsEngine.ts` only when approaching `DROP`, seeded Mulberry32 PRNG opening, `enableSleeping: true`, `34` desktop / `20` mobile flat-fill palette bodies on DPR-capped `<canvas>`, static `DROP` verb collider, grab/drag/throw, tap pile-shake + 340ms gravity flip, 3s idle return, clean World/Engine teardown on exit)
      6. `FLIP` (Interactive polarity flood toy with `+2px` cell overlap eliminating hairlines, midpoint high-contrast verb colour swap + elastic punch across `column-wave`, `center-out`, `random`)
      7. `MORPH` (8-arm 12-anchor cubic-Bézier kaleidoscopic morph with upper verb anchor band, smooth `lerpHexColor` interpolation synced to morph `t`, staggered arm blossom, blooming onto Paper `#F5F0E8` exit canvas)
    - Non-repeating full-screen transitions across all 7 experiments (Grid-Cell Reveal → Circle Wipe → 6 Vertical Sliced Strips with `+2px` overlap → Angled Diagonal Curtain Sweep → new typed reusable **`createDropSplashTransition`** `'drop-splash'` → 2D Center-Out Grid Cells → Continuous 12-Anchor Morph Scale-In → Paper Exit Bloom), plus typed/exported Stage 6 preset `createPosterCurtainTransition` (unmounted).
    - Bundle split & lazy loading (`vite.config.ts` Rollup `manualChunks` + dynamic `import('matter-js')`): Reduced monolithic `index-*.js` from `519.94 kB` (`171.34 kB` gz, chunk warning) to `84.93 kB` (`24.20 kB` gz) entry + `vendor-react` (`223.28 kB`), `vendor-gsap` (`168.79 kB`), `section-experiments` (`54.55 kB`), and lazy async `vendor-matter` (`85.97 kB`, verified `matterLoadedOnBoot: false`, `matterLoadedAtDrop: true`, 0 Vite warnings).
    - Verification on production build (`dist/`, `tsc --noEmit` 0 errors, `vite build` `5.58s`): 4 viewports (`1920`, `1440`, `768`, `390`, `overflowX: false`, `verbClipped: false`, `expDots: 7`), `dropBodies` (`34` desktop / `20` mobile), real main-thread `ms/frame` (`0.16–0.84 ms` avg at `1×` across continuous tickers, `1` total long task across 7 transitions; `0.70–3.70 ms` avg at `4×` CPU throttle), 35/35 1%-increment state parity stops (`66%–100%`, **0 exclusions**, `ORBIT` & `DROP` tested via `window.__PG_TEST_HOOK__`, `maxDiffPct: 0.674%`), Section 03 `BREAK IT.` regression pass, 40/40 randomized stress runs (`0` blank/stuck states), fast-flick teardown (`dropBodyCount: 0`), `/#experiments` direct reload, `prefers-reduced-motion` 7 static interactive panels, and `0` console/page/network errors.

### Documented Implementation Deviation (Stage 3 Creative Direction Correction)

- **Previous Implementation (Removed):** Earlier Stage 3 built a sidebar geometry-editor interface (shape selector chips, colour swatches, position/rotation readouts, morph preset buttons) aligned with the original Phase 2 wireframe.
- **Reason Replaced:** A geometry editor conflicts with PLAY//GROUND's core identity as an experimental 2D motion-design showcase where **motion is the content and scroll is the primary interaction**.
- **Controlling Direction Applied:** Redesigned Section 02 as a continuous 5-beat scroll-driven motion sequence (`Introduction → Formation → Transformation → Composition → Resolution`) where the artwork dominates the viewport and Phase 1–3 source documents remain untouched.

## 2. Figma Master File Status

- **File Created:** `PLAY//GROUND — Master Design File`
- **URL:** https://www.figma.com/design/46LkyQ6N1on5N7tB8skBH5
- **Plan Limitation Encountered & Handled:** Your Figma account is on the **Starter plan**, which enforces a **3-page maximum per file** (`createPage` rejected creating pages 4–7). Rather than failing or inventing pages, all 7 requested areas (`00 — COVER` through `06 — PROTOTYPE`) were created cleanly across the 3 allowed pages using bound Figma Variables (32 variables across `PLAY//GROUND Primitives`, `PLAY//GROUND Semantic`, and `PLAY//GROUND Spacing`) and verified Google Fonts (`Syne`, `Plus Jakarta Sans`, `Space Mono`):
  1. `00–02 — COVER, DIRECTION & FOUNDATIONS` (`00 — COVER`, `01 — CREATIVE DIRECTION`, `02 — FOUNDATIONS`)
  2. `03 & 05 — COMPONENTS & MOTION STUDIES` (`03 — COMPONENTS` reusable Figma components + showcase instances, `05 — MOTION STUDIES`, and **`07 — CREATOR BRAND & ATTRIBUTION`** with exact unmodified official `(Etini)²` SVG emblems, clear-space diagram, light/dark variants, and Footer/Poster/Promo placement previews)
  3. `04 & 06 — WIREFRAMES & PROTOTYPE` (`04 — WIREFRAMES` Desktop 1440px & Mobile 390px stacks for all 6 sections, `06 — PROTOTYPE` anchor flow)

## 3. MCP Integration Status

| Integration | Server Name | Status | Role in Phase 2 |
| :--- | :--- | :--- | :--- |
| **Figma MCP** | `figma_figma` | Connected & Verified | Created Master Design File, 32 design token variables, reusable components, and 6-section wireframes |
| **Canva MCP** | `canva_canva` | Connected & Verified | Available for optional poster visual explorations in Phase 3 if desired |
| **Adobe Express Developer MCP** | `adobe-express-developer` | Configured & STDIO-verified | Add-on docs/SDK reference only (not used for general graphic design) |

## 4. Phase Checklist

- [x] **Phase 0:** Creative Workflow & MCP Tooling Setup
- [x] **Phase 1:** Creative Research (`01-RESEARCH/`)
- [x] **Phase 2:** Design System, Typography, Wireframes, Motion, Interaction & Responsive Specs + Figma File (`02-DESIGN/`)
- [x] **Phase 3:** Vector & Asset Production (`03-ASSETS/` — wordmarks, favicons, verified WOFF2 fonts, primitives, 12-anchor matched morphs, 22 motifs, seamless textures, 3 poster templates, 4 visual previews & `ASSET-INVENTORY.md`) — **Complete.**
- [x] **Phase 4 — Stage 1:** Project Scaffolding & Design-System Setup — **Complete.**
- [x] **Phase 4 — Stage 2:** Navigation and Hero / The Entrance (`src/components/navigation/` & `src/sections/Entrance/`) — **Complete & Verified.**
- [x] **Phase 4 — Stage 3:** Shape Laboratory (`src/sections/ShapeLaboratory/` + Navigation `02 / PLAY` integration) — **Complete & Verified.**
- [x] **Phase 4 — Stage 4:** Type in Motion (`src/sections/TypeInMotion/` + live SVG sliced mask in `MasterStage` + `03 / TYPE` nav) — **Complete & Verified.**
- [x] **Phase 4 — Stage 5 + Follow-Up:** Motion Experiments (7 studies incl. lazy Matter.js `DROP`, `createDropSplashTransition`, refined 6 studies, bundle split & 35-stop parity) — **Complete & Verified.**
- [ ] **Phase 4 — Stage 6:** Interactive Poster / Remix Lab, Exit & Final Polish — **Next Milestone (Awaiting Approval)**

## 5. Outstanding Decisions & Technical Questions Before Phase 3

1. **WCAG Contrast Resolutions Approval:** Confirm acceptance of the documented fixes for:
   - Never placing Paper `#F5F0E8` text directly on Orange `#FF4D00` (`2.93:1` fail) — using Ink `#171717` (`5.39:1` AA) directly on Orange and Paper inside Ink-framed panels.
   - Optional accessible ink companions (`#B83700` Orange-Ink `5.16:1`, `#B81E68` Pink-Ink `5.41:1`) if small accent text is ever needed directly on Paper.
2. **Syne Italic Resolution:** Confirm using upright `Syne` (`font-synthesis: none`) with weight/outline/kinetic-skew contrast rather than faux italics (since `Syne` has no native italic cut), reserving true italics for `Plus Jakarta Sans Italic` / `Space Mono Italic`.
3. **Section 06 Confirmed External Links:** Provide the real Creator/Portfolio URL, LinkedIn URL, and GitHub URL (none have been invented).
4. **Optional Interactive Poster Export:** Confirm whether "export poster as PNG/SVG" stays deferred as a post-v1 enhancement or enters v1 scope.
5. **Custom Cursor Scope:** Confirm whether the progressive-enhancement custom cursor (desktop fine-pointer only) is in scope for v1.
6. **GSAP MorphSVG Plugin Strategy:** GSAP's `MorphSVGPlugin` is now free under GSAP's updated license (or pure matched-cubic SVG interpolation can be used cleanly without extra bundle weight); confirm preference before Phase 3/4.
