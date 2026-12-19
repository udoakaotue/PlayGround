# PLAY//GROUND — Responsive Design Specifications

**Version:** 1.0
**Project Phase:** Phase 2 — Design
**Status:** Specification Complete (Mobile-First Adaptation Strategy)
**Skills Applied:** `.agents/skills/graphic-design-system/SKILL.md`, `.agents/skills/motion-design/SKILL.md`

---

## 1. Breakpoint System (Layout Adaptation Points)

Breakpoints act as fluid layout adaptation thresholds rather than rigid device stereotypes:

| Tier | Viewport Range | Grid Columns | Max Content Width | Outer Gutters | Column Gap | Navigation Pattern |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **Small Mobile** | `≤ 479px` | 4 | `100%` | `18px–20px` | `16px` | Compact `56px` bar (`PLAY//` + `[ MENU ]` drawer) |
| **Large Mobile** | `480px–767px` | 4 | `100%` | `20px–24px` | `16px` | Compact `56px` bar (`PLAY//GROUND` + `[ MENU ]` drawer) |
| **Tablet** | `768px–1023px` | 8 | `100%` | `28px–36px` | `20px` | `60px` bar (compact inline anchors or toggle `< 860px`) |
| **Desktop** | `1024px–1439px` | 12 | `1440px` | `48px–64px` | `20px–24px` | `64px` sticky bar (wordmark + 6 inline indexed links) |
| **Large Desktop** | `≥ 1440px` | 12 | `1440px` *(centered)* | `72px` | `28px` | `64px` sticky bar with generous breathing room |

> **Core Principle:** Never simply scale desktop compositions down proportionally. Each tier restructures overlaps, control density, typography wrapping, and touch ergonomics deliberately.

---

## 2. Typography & Fluid Scaling Behaviour

- **Fluid `clamp()` Sizing:** All display, heading, body, and technical text uses `clamp()` (defined in `02-DESIGN/TYPOGRAPHY.md`) so transitions across viewports are seamless with zero awkward mid-tablet jumps.
- **Wordmark Overflow Protection:**
  - Above `480px`: `PLAY//GROUND` stays on one line inside the Hero (`clamp(3.25rem, 8.5vw, 9rem)`).
  - Below `420px`: An intentional `<wbr>` break point after `PLAY//` allows `PLAY//` + `GROUND` to stack cleanly across two bold lines rather than overflowing horizontally or shrinking too small.
- **Kinetic Type Adaptation (Section 03):**
  - Desktop (`≥ 1024px`): Full asymmetrical left/right offset lines with gentle scroll-linked horizontal drift (`±6%` vw).
  - Tablet (`768px–1023px`): Reduced horizontal drift (`±3%` vw) so glyphs never clip viewport edges.
  - Mobile (`≤ 767px`): Zero horizontal overflow; words stack cleanly at full width (`overflow-x: clip`) and respond to **tap** rather than hover.

---

## 3. Component Adaptations Across Breakpoints

| Component | Desktop (`≥ 1024px`) | Tablet (`768px–1023px`) | Mobile (`≤ 767px`) |
| :--- | :--- | :--- | :--- |
| **Global Navigation** | Inline 6-item bar (`01 / ENTER`…`06 / EXIT`) | Condensed inline links or toggle below `860px` | `56px` bar + high-contrast slide-down drawer (`48px` tap rows + visible `[ × CLOSE ]`) |
| **Custom Cursor** | Active *only* under `@media (hover: hover) and (pointer: fine)` | Disabled on touch tablets; enabled only if fine mouse connected | Completely unmounted / disabled (`display: none`, JS listener not attached) |
| **Hero Geometric Stage (Sec 01)** | Right `Col 9–12` floating shapes + subtle pointer parallax | `Col 6–8`, simplified to 3 shapes, no overlap on headline | Moves below CTAs as compact `180px` graphic band; zero pointer parallax |
| **Shape Laboratory (Sec 02)** | Side-by-side: `Col 1–9` Canvas (`540px`+) + `Col 10–12` Control Rail | Stacked: Full-width Canvas (`460px`) + 2-row control bar below | Stacked: Bounded Canvas (`340px`, edge scroll lanes) + touch dock (`44×44px` controls + stepper buttons) |
| **Motion Experiments (Sec 04)** | 3 asymmetric exhibition rows (`7/5`, `5/7`, `6/5 + empty Col 12`) | 3 asymmetric rows (`5/3`, `3/5`, `4/4`) | Single-column exhibition stack (`Col 1–4`), `220px` stage + explicit tap `PLAY / TRIGGER` bar |
| **Interactive Poster (Sec 05)** | Side-by-side: `Col 1–7` Live Poster + `Col 8–12` Control Deck | Stacked: Centered Poster (`max-w: 520px`) + 2-column controls below | Stacked: Live Poster (`4:5`) + tabbed control bar (`Presets` / `Text` / `Transform` / `Shapes`) + persistent `Reset` |
| **Viewfinder `[ ]` Brackets** | `20×20px` corners, `2px` stroke | `16×16px` corners | `12×12px` corners so framing never crowds narrow viewports |
| **Buttons & Swatches** | `min-height: 44px`, inline horizontal groups | `min-height: 44px` | `min-height: 48px` primary buttons, `44×44px` minimum swatches/icon targets, `≥ 8px` gap between adjacent targets |

---

## 4. Mobile Interaction & Motion Simplifications

1. **Zero Hover Dependency:** Every hover effect on Desktop (Section 03 kinetic type alternate state, Section 04 experiment activation, Section 02 shape hints) has an explicit **tap** or **button toggle** equivalent on Mobile.
2. **Scroll-Safe Touch Dragging (Sections 02 & 05):**
   - Apply `touch-action: none;` **only on the draggable shape object itself**, NOT on the entire section or outer page wrapper—so visitors can always scroll naturally past Shape Laboratory and Interactive Poster without getting trapped!
   - Always provide tap-to-select + discrete `+ / −` Scale, Rotate, and directional nudge buttons so precision finger-dragging is never required.
3. **Reduced Parallax & Decorative Complexity:**
   - Section 01 pointer-responsive float and Section 04 Study 04 (*Parallax Field*) pointer-tracking deactivate on coarse pointers (`(pointer: coarse)`); Study 04 automatically presents its interactive depth slider on touch devices.
   - Non-essential ambient loops pause via `IntersectionObserver` whenever a section leaves the viewport, protecting mid-range mobile battery and frame rate.
4. **Safe-Area & Dynamic Viewport Units:**
   - Use `100svh` (not `100vh`) for Hero/Exit sizing so mobile browser address bars never cause jarring layout jumps.
   - Respect `env(safe-area-inset-top)` / `env(safe-area-inset-bottom)` on sticky navigation and mobile drawers.

---

## 5. Responsive Verification Checklist (For Phase 4 QA)

- [ ] Zero horizontal scrollbars (`overflow-x`) across `320px`, `390px`, `480px`, `768px`, `1024px`, `1280px`, and `1440px` viewports.
- [ ] Hero `PLAY//GROUND` wordmark and `KEEP PLAYING.` Exit headline never clip or overflow on `320px` screens.
- [ ] All interactive targets meet `≥ 44×44px` touch size (WCAG 2.2 Target Size).
- [ ] Users can scroll cleanly past Sections 02 and 05 on mobile without getting trapped inside draggable canvases.
- [ ] Custom cursor code is never instantiated on touch-only devices.
- [ ] Mid-range mobile devices sustain smooth 60fps interaction with zero layout thrashing.
