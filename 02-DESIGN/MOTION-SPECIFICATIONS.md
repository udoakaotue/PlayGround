# PLAY//GROUND — Motion Design Specifications

**Version:** 1.0
**Project Phase:** Phase 2 — Design
**Status:** Specification Complete (Ready for Phase 3 SVG Prep & Phase 4 GSAP Implementation)
**Skill Applied:** `.agents/skills/motion-design/SKILL.md`
**Figma Reference:** Page `03 & 05 — COMPONENTS & MOTION STUDIES` in https://www.figma.com/design/46LkyQ6N1on5N7tB8skBH5

---

## 1. Motion Philosophy & Governance

**Core Rule:** Every animation in PLAY//GROUND must justify **why it exists** before being implemented—directing attention, explaining spatial relationships, giving tactile feedback, or demonstrating an interactive 2D craft experiment.

### Approved Animation Engine (Phase 4 Technical Direction)
- **Primary Engine:** **GSAP + GSAP ScrollTrigger** (single animation owner per element; never animate the same DOM node with both CSS transitions and GSAP simultaneously).
- **Optional UI Transitions:** Framer Motion *only* for isolated React mount/unmount transitions (e.g., mobile menu drawer) if it adds measurable clarity—never competing with GSAP timelines.
- **Strict 2D Boundary:** No WebGL / Three.js unless a formally justified requirement emerges.

---

## 2. Timing & Easing Token System

### 2.1 Duration Tokens (Starting Reference Scale)

| Token | CSS / JS Constant | Duration | Typical Application |
| :--- | :--- | ---: | :--- |
| **Micro** | `--pg-dur-micro` | `120ms` | Button fill inversions, colour swatch select, active scale press |
| **Fast** | `--pg-dur-fast` | `200ms` | Hover badge pops, viewfinder corner expansions, menu item highlights |
| **Standard** | `--pg-dur-standard` | `350ms` | Card/study reveals, elastic sticker bounce, reset icon spin, Colour Flip |
| **Emphasised** | `--pg-dur-emphasised` | `550ms` | Masked display line reveals, SVG Shape Morph transitions, FLIP layout shift |
| **Expressive** | `--pg-dur-expressive` | `800ms` | Section 01 Hero choreography, full section panel transitions |
| **Dramatic** | `--pg-dur-dramatic` | `1100ms` | Section 06 closing `KEEP PLAYING.` display reveal |

### 2.2 Easing Curve Tokens

| Token | GSAP Curve | CSS Equivalent | Personality & Usage |
| :--- | :--- | :--- | :--- |
| **Standard** | `power2.out` | `cubic-bezier(0.25, 0.46, 0.45, 0.94)` | Crisp UI feedback, hover/focus, toggles |
| **Expressive** | `power3.out` | `cubic-bezier(0.215, 0.61, 0.355, 1)` | Kinetic typography shifts, morph settling, canvas snap |
| **Entrance** | `power4.out` | `cubic-bezier(0.165, 0.84, 0.44, 1)` | Hero wordmark, masked section headings, Exit closing statement |
| **Elastic** | `elastic.out(1, 0.55)` | Spring fallback (`back.out(1.5)`) | Restrained playful overshoot—use **sparingly** on Shape Lab bounce, Study 01 (*Elastic Object*), and sticker clicks only |
| **Continuous** | `none` (`linear`) | `linear` | Seamless infinite loops (Study 02) & scroll-scrubbed timelines |

---

## 3. Complete Animation Inventory (Sections 01–06 + Global Systems)

Every major animation below documents **ID, Purpose, Trigger, Duration, Easing, Start State, End State, Interaction Behaviour, and Reduced-Motion Alternative**.

### Global Systems

#### `ANIM-GLOB-01` — Custom Morphing Cursor *(Desktop Fine Pointer Only)*
- **Purpose:** Turn pointer movement into a tactile graphic signal without cluttering canvases with persistent buttons.
- **Trigger:** `pointermove` inside `@media (hover: hover) and (pointer: fine)` + entering `[data-cursor]` zones.
- **Duration / Easing:** Continuous `gsap.quickTo` (`180ms power3.out` position lag; `200ms power2.out` badge morph).
- **Start State:** Minimal `10px` solid Ink/Lime dot (`•`) aligned to pointer coordinates (`translate3d`).
- **End State:** Expands to `56px` circular badge (`PLAY`, `DRAG`, `MORPH`, `↗`) over interactive targets; collapses to `scale(0.85)` on `pointerdown`.
- **Interaction Behaviour:** Never hides native cursor unless custom cursor is verified active; never obscures text inputs or clickable labels; completely unmounted on touch/coarse devices.
- **Reduced Motion:** Disabled entirely; native browser cursor used.

#### `ANIM-GLOB-02` — Section Polarity Transition Seam
- **Purpose:** Visually connect Paper → Ink → Purple → Paper → Orange → Ink chapters into one continuous playground.
- **Trigger:** ScrollTrigger (`start: "top 88%"`, `once: true` for header reveals; optional gentle `clip-path` or rising edge scrub).
- **Duration / Easing:** `550ms` · `power3.out`.
- **Start State:** Section index `[ 0X // NAME ]` at `opacity: 0; translateY(16px)` and heading masked `translateY(105%)`.
- **End State:** `opacity: 1; translateY(0)` cleanly settled without shifting document flow.
- **Interaction Behaviour:** Non-blocking; anchor jumps (`#play`, `#type`, etc.) immediately complete reveal on target section.
- **Reduced Motion:** Rendered immediately in final visible state (`duration: 0`).

---

### Section 01 — The Entrance (`#enter`)

#### `ANIM-S01-01` — Hero Wordmark & Tagline Entrance
- **Purpose:** Establish PLAY//GROUND's bold graphic identity immediately on load without delaying legibility.
- **Trigger:** Page load (after critical font paint / DOM ready; zero artificial preloader delay).
- **Duration / Easing:** `800ms` total sequence (`550ms` per masked line, `50ms` stagger) · `power4.out`.
- **Start State:** `PLAY//GROUND` lines masked below baseline (`translateY(110%)`); `//` double-slash rotated `-12deg, scale(0.8), opacity: 0`; CTAs `translateY(20px), opacity: 0`.
- **End State:** All text crisp at `translateY(0), opacity: 1`; `//` settles to `0deg, scale(1)`.
- **Interaction Behaviour:** Interruptible immediately—user can scroll or click `Explore Playground` at any millisecond.
- **Reduced Motion:** Instant final state or gentle `180ms` opacity fade (`0 → 1`) with zero translation.

#### `ANIM-S01-02` — Floating Geometric Shapes & Pointer Drift
- **Purpose:** Signal interactively that 2D objects on the page are alive and responsive.
- **Trigger:** Entering viewport (idle float) + `pointermove` across Hero (desktop fine pointer only).
- **Duration / Easing:** Idle float `4.5s–6.5s` sine-like `power1.inOut` yoyo (`±8px` vertical, `±3deg` rotation); pointer drift `gsap.quickTo` (`400ms power2.out`, capped at `±14px`).
- **Start State:** Shapes enter asymmetrically from right/top (`translateX(40px), scale(0.85), opacity: 0`) during load.
- **End State:** Gentle resting orbit inside `Col 9–12` (never crossing over headline copy).
- **Interaction Behaviour:** Auto-pauses via `IntersectionObserver` when Section 01 leaves viewport; clicking any Hero shape triggers a playful `350ms` elastic squish (`scaleX(1.15) scaleY(0.85) → 1`).
- **Reduced Motion:** Idle loop and pointer drift disabled; shapes sit statically in balanced asymmetric composition.

---

### Section 02 — Shape Laboratory (`#play`)

#### `ANIM-S02-01` — Shape Drag, Drop & Elastic Settle
- **Purpose:** Provide tactile physical responsiveness when users drag, rotate, scale, or click Bounce on 2D shapes.
- **Trigger:** Pointer drag (`pointerdown` → `pointermove` → `pointerup`), keyboard nudge (`Arrow` keys), or `[⚡ BOUNCE]` button.
- **Duration / Easing:** Drag tracking immediate (`0ms` lag via `translate3d`); drop/bounce settle `350ms–450ms` · `elastic.out(1, 0.55)`.
- **Start State:** Picked shape scales to `1.05` with elevated `z-index` and crisp Lime dashed outline.
- **End State:** Settles smoothly at new `(x, y)` bounded strictly inside canvas walls (`scale: 1`).
- **Interaction Behaviour:** Re-dragging mid-settle cleanly kills prior tween (`overwrite: "auto"`).
- **Reduced Motion:** Immediate crisp position updates (`120ms power2.out`, zero elastic overshoot).

#### `ANIM-S02-02` — Randomise & Reset Choreography
- **Purpose:** Make batch composition changes feel orchestrated rather than jarring teleports.
- **Trigger:** Click/Enter on `RANDOMISE` or `↺ RESET`.
- **Duration / Easing:** `420ms` (`35ms` stagger across 4–5 shapes) · `power3.out` (Reset) / `back.out(1.4)` (Randomise).
- **Start State:** Current user positions, scales, rotations, and fills.
- **End State:** Valid bounded random layout (Randomise) or canonical initial grid coordinates (Reset); Reset icon spins `-360deg`.
- **Interaction Behaviour:** Spam-clickable safely via `overwrite: "auto"`; announces state change via `aria-live="polite"`.
- **Reduced Motion:** Instant (`0ms`) or `150ms` opacity cross-fade to target layout.

---

### Section 03 — Type in Motion (`#type`)

#### `ANIM-S03-01` — Scroll-Linked Kinetic Word Drift
- **Purpose:** Turn scrolling into a physical typographic experience while keeping words 100% readable.
- **Trigger:** ScrollTrigger scrubbed across Section 03 (`start: "top bottom"`, `end: "bottom top"`, `scrub: 0.6`).
- **Duration / Easing:** Scroll-bound · `linear` scrub.
- **Start State:** Odd rows (`MOVE.`, `PLAY.`, `REPEAT.`) offset `-3vw`; even rows (`BREAK.`, `CREATE.`) offset `+3vw`.
- **End State:** Odd rows travel to `+3vw`; even rows travel to `-3vw` (desktop only; `±1.5vw` tablet; `0` mobile).
- **Interaction Behaviour:** Purely `translateX` on GPU compositor; zero horizontal scrollbar (`overflow-x: clip`).
- **Reduced Motion:** Completely disabled; rows stay statically anchored in asymmetric composition.

#### `ANIM-S03-02` — Interactive Word Transformations (Hover / Focus / Click)
- **Purpose:** Let visitors actively test five kinetic typography techniques on `MOVE.`, `BREAK.`, `PLAY.`, `CREATE.`, `REPEAT.`.
- **Trigger:** Hover, keyboard `:focus-visible`, or Click/Tap on each word button.
- **Duration / Easing:** `350ms` · `power3.out` (`elastic.out(1, 0.6)` on `PLAY.` hop).
- **Start State:** Solid Paper (`#F5F0E8`) `Syne ExtraBold` upright display word.
- **End State (per word):**
  - `MOVE.` → Horizontal kinetic stretch (`scaleX(1.12)`) + Lime outline accent.
  - `BREAK.` → Dual-layer split offset (upper/lower clip slices shift `±8px` horizontally revealing Lime).
  - `PLAY.` → Staggered upward glyph wave (`translateY(-14px)`, `30ms` letter stagger, decorative `aria-hidden` spans).
  - `CREATE.` → Variable weight morph (`wght: 500 → 800`) + scale bump (`1.06`).
  - `REPEAT.` → Kinetic shear (`skewX(-8deg)`) + crisp staggered echo trail.
- **Interaction Behaviour:** Click locks/toggles active state on touch & keyboard; `↺ RESET TYPE STATES` clears all locked states.
- **Reduced Motion:** Clicking/hovering swaps visual colour/stroke contrast (`Paper ↔ Lime` solid/outline badge) with zero motion/skew/bounce.

---

### Section 04 — Motion Experiments (`#experiment` — Studies 01–06)

| ID | Study | Trigger | Duration & Easing | Start → End State | Reduced-Motion Alternative |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `ANIM-S04-01` | **01 — Elastic Object** | Pointer pull/click or `TRIGGER` button | `550ms` · `elastic.out(1, 0.45)` | Stretches `scaleX(1.35) scaleY(0.72)` → snaps back to `(1, 1)` | Instant/short `150ms` scale pulse (`1.04 → 1`) with active border badge |
| `ANIM-S04-02` | **02 — Infinite Loop** | Auto-starts when visible + `PAUSE/PLAY` toggle | `3.2s` seamless · `linear` / `power1.inOut` | Orbiting geometric satellites & rotating inner square (`0° → 360°`) | Starts **paused** by default; user can step frames or press Play intentionally |
| `ANIM-S04-03` | **03 — Type Shift** | Click/hover or `SHIFT TYPE` button | `350ms` · `power3.out` | Cycles `MOVE` → `SHIFT` → `SNAP` via vertical mask wipe + weight/outline swap | Instant word/style swap (`150ms` cross-fade, zero vertical slide) |
| `ANIM-S04-04` | **04 — Parallax Field** | Pointer move (desktop) or Depth Slider (touch/kbd) | `250ms` `quickTo` · `power2.out` | 3 layered 2D SVG planes translate at `0.3×`, `0.6×`, `1.0×` (`max ±24px`) | Pointer parallax off; slider steps layers cleanly with zero smooth swing |
| `ANIM-S04-05` | **05 — Colour Flip** | Click/Enter on `FLIP COLOURS` | `300ms` · `power2.inOut` | Circular clip-path expansion flips frame polarity (`Paper/Ink` ↔ `Ink/Lime` ↔ `Purple/Paper`) | Instant high-contrast polarity swap (`150ms` fade, no clip expansion) |
| `ANIM-S04-06` | **06 — Shape Morph** | Click/Enter on `MORPH NEXT` | `550ms` · `power3.inOut` | Low-complexity SVG `<path>` morphs across 4 pre-matched anchor shapes (Circle → Blob → Star → Squircle) | Instant SVG path swap (`duration: 0`) with crisp shape label update |

---

### Section 05 — Interactive Poster / Remix Lab (`#remix`)

#### `ANIM-S05-01` — Palette Preset Switch & Element Transform Feedback
- **Purpose:** Make poster remixing feel snappy and print-shop tactile.
- **Trigger:** Selecting Preset (`01 Orange/Ink`, `02 Paper/Purple`, `03 Lime/Ink`), toggling decorative shapes, or clicking Transform/Reset.
- **Duration / Easing:** `250ms–350ms` · `power2.out` (colour/transform); `200ms back.out(1.6)` when toggling a new sticker/shape on.
- **Start State:** Previous poster preset / element transform.
- **End State:** New preset palette applied cleanly with verified WCAG-compliant ink/background pairing; newly toggled shapes pop in cleanly.
- **Interaction Behaviour:** Live drag updates at `0ms` latency; keyboard nudge (`Arrow` keys) moves by `8px` (`24px` with `Shift`).
- **Reduced Motion:** `120ms` opacity/colour transition; zero pop overshoot.

---

### Section 06 — The Exit (`#exit`)

#### `ANIM-S06-01` — Closing Statement & Back-to-Top Return
- **Purpose:** Deliver a memorable, poised graphic finale and effortless return to the top of the playground.
- **Trigger:** ScrollTrigger (`start: "top 80%"`, `once: true`) for `KEEP PLAYING.`; Click on `↑ BACK TO TOP`.
- **Duration / Easing:** `1100ms` (`700ms` masked display reveal + `400ms` Lime period & CTA reveal) · `power4.out`.
- **Start State:** `KEEP` / `PLAYING.` masked below baseline (`translateY(110%)`); Lime accent period `scale(0)`.
- **End State:** Full giant closing lockup settled cleanly; `↑ BACK TO TOP` triggers native smooth scroll to `#enter` and moves keyboard focus cleanly to the top landmark.
- **Reduced Motion:** Immediate visible closing lockup; `↑ BACK TO TOP` performs instant scroll (`behavior: 'auto'`).

---

## 4. Performance & Accessibility Guardrails

1. **Compositor-Only Priority:** Animate `transform` (`translate3d`, `scale`, `rotate`, `skewX`), `opacity`, and lightweight `clip-path` only. Never animate `width`, `height`, `top`, `left`, `margin`, or large blurred `box-shadow`/`filter: blur()`.
2. **SVG Morphing Constraints:** Every morphable SVG in Study 06 and Shape Lab must use **matched low anchor counts (≤ 16 cubic Bezier points)** authored during Phase 3 (`svg-illustration` skill) so CPU path interpolation holds 60fps on mobile.
3. **Offscreen Pausing:** Use `IntersectionObserver` to automatically pause Study 02 (*Infinite Loop*) and Section 01 idle floating shapes whenever their section is outside the viewport.
4. **Sparse `will-change`:** Apply `will-change: transform` only to actively animating elements and clear it on completion.
5. **Universal Reduced-Motion Gate:** Wrap **all** JS-driven GSAP timelines inside `gsap.matchMedia()` checking `(prefers-reduced-motion: no-preference)` vs. `(prefers-reduced-motion: reduce)`, and pair with CSS `@media (prefers-reduced-motion: reduce)` fallbacks.
