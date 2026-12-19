# PLAY//GROUND — Stage 4 Motion Research & Architectural Decisions
**Section 03: Type in Motion (Kinetic Typography & Text Animation)**

---

## 1. Local Font & GSAP Capabilities Audit

- **Syne (`public/assets/typography/syne/syne-var-400-800-latin.woff2`, 34.6 KB, SIL OFL 1.1):** True **variable font on the weight axis (`wght 400–800`)**, **upright only**. It has **no width (`wdth`) axis** and **no italic/slant axis**. Decision: lock display beats at `font-weight: 800` with `font-synthesis: none` and drive all motion through GPU-composited `transform`, `clip-path`, and `opacity` (zero layout thrash, zero fake italics or fake width distortion).
- **Space Mono:** Excluded completely from Section 03 per hard rule 6.
- **Installed GSAP (`3.15.1`):** Official `gsap/SplitText` and `gsap/EasePack` (`SlowMo`) are bundled natively in `node_modules/gsap` — zero extra dependencies needed.

---

## 2. References Studied & Concrete Decisions

| Reference | Technique Studied | Decision for Type in Motion |
| :--- | :--- | :--- |
| **Codrops — Choreographing Kinetic Typography on Scroll with GSAP** (Antoine Wodniack) | Character-level splitting after `document.fonts.ready`, centered transform origins, and scroll-scrubbed timelines driving staggered flying/reactive letters. | **Adopt.** Register official `SplitText` after `document.fonts.ready`; set `aria-label` on the parent word and `aria-hidden="true"` on split `inline-block` chars so screen readers hear natural words while characters animate independently. |
| **Codrops — Typography That Leaves a Trace: Scroll-Driven Ghost Trails** (Robert Aperios) | Velocity-reactive offset copies trailing moving letters and collapsing back to zero when scrolling stops. | **Adopt for Beat 4 (`MOTION`).** Render 4 capped flat-filled palette echo layers (`Orange`, `Pink`, `Lime`, `Paper` — zero outlines, zero blur) offset dynamically from `ScrollTrigger.getVelocity()` via `gsap.quickTo`, stretching on fast scroll and collapsing cleanly into one sharp word at rest. |
| **Codrops — Experimental On-Scroll Text Animations with SVG Clip-Path** (`TextClipScroll`) | SVG `<mask>` / `<clipPath>` text knockouts revealing moving colour fields and geometric layers directly inside letterforms. | **Adopt for Beat 5 (`WINDOW`).** Use an SVG `<mask>` where crisp bold Syne letters punch a live window through a flat Ink `#171717` plate onto moving flat palette shapes underneath, then expand the window full-screen into the opening colour field for Section 04. |
| **GSAP SplitText & SlowMo Ease** (`gsap.com/docs/v3/Plugins/SplitText/`) | `slow(0.55, 0.72, false)` ease: fast arrival, near-still readable plateau while centered, fast exit — guaranteeing every word can be read aloud. | **Adopt for Beat 1 (`MOVE IT.`).** Letters arrive vertically with `scale: 0.3 → 1` using `SlowMo`, pause completely legible center-screen, then exit upward cleanly. |
| **Kiel Mutschelknaus — Space Type Generator / DIA Studio** (`spacetypegenerator.com`) | Horizontal band slicing of oversized poster typography displaced along a sine wave before snapping back into alignment. | **Adopt for Beat 2 (`BREAK IT.`).** Hold `BREAK IT.` fully readable first, then split into 5 horizontal `clip-path: inset()` bands shifting on opposite sine trajectories before snapping back into Beat 3's first frame. |
| **Codrops SVG Mask Blinds** (prepared in Stage 3) | 12-strip (`8` tablet / `6` mobile) `viewBox="0 0 100 100"` `shape-rendering="crispEdges"` SVG `<mask>` with `+0.05` width overlap opening left-to-right (`stagger: 0.02`). | **Mount live as Section 02 → Section 03 entry transition.** Replaces any cut between Shape Lab's Purple `MOVE.` and Type in Motion's Ink/Paper canvas while Shape Lab's Orange Circle travels directly into the `O` of `MOVE IT.`. |
| **Kinetic Poster Physics & Tactile Letters** | Spring overshoot + landing squash (`scaleX: 1.28, scaleY: 0.74` → `elastic.out`) paired with pointer magnetic repel & click/tap pop. | **Adopt for Beat 3 (`PLAY WITH IT.`) & global letter interactivity.** Characters bounce in with spring squash; cast circles replace round counters/accents (`O`/`dot`), and every active beat's characters react gently to pointer proximity (desktop) and click/tap pop (desktop & touch). |

---

## 3. Architecture & Chosen Stack Summary

- **Single Stacked Pinned `MasterStage` (`100vw × 100dvh`):** Mount Section 03 (`#type`, `z-index: 55`) directly on top of Section 02 (`#play`, `z-index: 50`) inside `MasterStage`, masked by our live responsive **SVG Sliced Mask** (`createSvgSlicedMaskTransition`). Zero horizontal seams between Sections 01, 02, and 03 at any scroll position.
- **Modular Paused Sub-Timelines:** One master scrubbed `ScrollTrigger` (`scrub: 1.8`, `anticipatePin: 1`) drives Entrance → Shape Lab → SVG Sliced Mask Entry → Type in Motion's 5 beats seamlessly forward and backward.
- **Accessibility & Performance:** Real semantic text in HTML (`aria-label` on words, `aria-hidden` on decorative split spans/echoes), pre-measured bounds on setup/resize only (never inside scroll ticks), `transform`/`clip-path`/`opacity` only, 5-dot clickable progress rail, safe `/#type` direct landing & mid-scroll reload settlement, and a 5-panel static crossfaded exhibition under `prefers-reduced-motion: reduce`.
