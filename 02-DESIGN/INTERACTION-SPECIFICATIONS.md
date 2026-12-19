# PLAY//GROUND — Interaction & Accessibility Specifications

**Version:** 1.0
**Project Phase:** Phase 2 — Design
**Status:** Specification Complete (Targeting WCAG 2.2 AA)
**Skills Applied:** `.agents/skills/graphic-design-system/SKILL.md`, `.agents/skills/motion-design/SKILL.md`

---

## 1. Interaction Design Principles

Every interactive control and playground toy in PLAY//GROUND must satisfy four non-negotiable criteria:
1. **Clear Purpose:** Visitors immediately understand what can be manipulated without reading a manual.
2. **Discoverable Affordance:** Visual cues (borders, `[ ]` brackets, directional arrows, cursor badges, explicit buttons) clearly signal interactivity—never relying on colour alone.
3. **Immediate Feedback:** Every click, tap, hover, drag, or key press yields a crisp, visible response within `≤ 120ms`.
4. **Safe Reset / Exit:** Every stateful experiment (Shape Lab, Type in Motion, Motion Studies, Interactive Poster, Mobile Menu) provides an unmistakable Reset or Close control.

---

## 2. Complete Interaction Inventory (Mouse, Touch & Keyboard Parity)

| Section / Feature | Desktop Pointer (Mouse) | Mobile / Touch | Keyboard (`Tab` / Keys) | Reset & Status Feedback |
| :--- | :--- | :--- | :--- | :--- |
| **Global Sticky Nav & Mobile Drawer** | Click anchor links (`01 / ENTER`…`06 / EXIT`); hover reveals `2px` underline | Tap `[ MENU ]` to toggle compact drawer; tap link or `[ × CLOSE ]` | `Tab` through links (starting with `"Skip to main content"`); `Enter` jumps & moves focus to target section; `Escape` closes mobile drawer & returns focus to `[ MENU ]` | Active section marked via `aria-current="location"` |
| **Sec 01 — Hero CTAs & Floating Shapes** | Click `Explore Playground` (`#play`) or `Scroll to Begin`; subtle pointer drift; click floating shapes for elastic squish | Tap CTAs (`48px` height); tap shapes for bounce; no pointer drift | `Tab` to CTAs; `Enter`/`Space` activates anchor scroll | Native scroll; shapes self-settle after `350ms` |
| **Sec 02 — Shape Laboratory** | Click shape to select; drag freely inside canvas (`grab` / `grabbing`); click Shape Selector, Colour, Scale `−/+`, Rotate `↺/↻`, Bounce, Randomise, Reset | Tap shape to select; single-finger drag on shape (`touch-action: none` on object only); tap controls (`44×44px`) so precision dragging is never required | `Tab` to shape (`role="button"`, `aria-pressed`) or Shape Selector; `Arrow` keys nudge `12px` (`Shift+Arrow` `32px`); `[` / `]` or `R` rotate `±15°`; `+` / `−` scale `±10%`; `C` cycles colour; `Space` bounces | Explicit **`↺ RESET`** restores initial shapes, positions, angles, and colours; `aria-live="polite"` announces `"Shape canvas reset"` |
| **Sec 03 — Type in Motion** | Hover reveals alternate kinetic treatment; click locks/toggles transformation on each word (`MOVE.`, `BREAK.`, `PLAY.`, `CREATE.`, `REPEAT.`) | Tap any word band to toggle its kinetic transformation | `Tab` to each word button (`aria-pressed`); `Enter`/`Space` toggles kinetic state | Explicit **`↺ RESET TYPE STATES`** clears all toggled words |
| **Sec 04 — Motion Experiments (01–06)** | Hover previews activate subtle cue; click/drag/toggle activates each study directly (`01` pull/click, `02` play/pause, `03` cycle word, `04` pointer parallax, `05` flip polarity, `06` morph next) | Tap explicit `TRIGGER` / `PLAY-PAUSE` / `SHIFT` / `FLIP` / `MORPH` buttons (`≥ 44px`); Study `04` uses accessible horizontal Depth Slider | Every study has focusable native `<button>` or `<input type="range">` controls; `Enter`/`Space` triggers; `Arrow` keys adjust Study `04` depth slider | Per-study **`↺`** replay/reset button + `aria-live="polite"` state readout (e.g., `"Shape morphed to Star"`) |
| **Sec 05 — Interactive Poster / Remix Lab** | Click element on poster to select; drag to move; edit text input; click `+ Add Text`, Palette Presets (`01`–`03`), Rotate/Resize steppers, Shape checkboxes, optional `(Etini)²` watermark toggle | Tap poster element to select; touch-drag element OR use tabbed `Transform` steppers (`← ↑ ↓ →`, `− / +`, `↺ / ↻`) | Full keyboard parity: `Tab` through poster elements & control deck; `Arrow` keys nudge selected element `8px` (`Shift+Arrow` `24px`); `Delete`/`Backspace` (when button focused) removes custom added text block | Explicit **`↺ RESET POSTER`** restores default Preset 01 (`PLAY//GROUND · MOVE IT. BREAK IT. PLAY WITH IT.`), default shapes, and `(Etini)²` watermark (watermark always embedded in future image exports) |
| **Sec 06 — The Exit** | Click `↑ BACK TO TOP`, `(Etini)²` attribution link (if linked), or confirmed creator/portfolio/LinkedIn/GitHub links | Tap `48px` stacked buttons & links | `Tab` + `Enter`; `↑ BACK TO TOP` scrolls to `#enter` and shifts focus to Skip Link / Header | Returns cleanly to page top; `(Etini)²` emblem uses `aria-hidden="true"` beside visible credit text to prevent duplicate announcement |

---

## 3. Custom Cursor Specification (Optional Progressive Enhancement)

- **Activation Gate:** Mount and execute **strictly** when `window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches`.
- **Visual States:**
  - `default`: `10px` solid high-contrast circle (`#171717` on light, `#DFFF00` on dark) with `1.5px` contrasting ring so it stays visible across colour seams.
  - `interactive` (`a`, `button`, `[data-cursor="link"]`): Expands to `44px` circular badge showing `↗` or short verb (`PLAY`, `DRAG`, `MORPH`, `FLIP`).
  - `grabbing`: Contracts to `32px` solid Lime/Orange ring while dragging in Shape Lab or Remix Lab.
  - `text-input` (`input`, `textarea`): Automatically hides custom badge and restores native `text` I-beam cursor so typing in Remix Lab is never obscured.
- **Safety Rule:** Never set `cursor: none` globally in static CSS—only apply a `.has-custom-cursor` class dynamically after JS confirms pointer activity, and immediately remove it if `touchstart` fires or JS fails.

---

## 4. Reset Mechanism Standards

Every resettable workspace (Sections 02, 03, 04, 05) follows a unified reset contract:
- **Label:** `↺ RESET` (plus context in `aria-label`, e.g., `aria-label="Reset Shape Laboratory to default layout"`).
- **Disabled / Clean State:** Optionally disabled (`aria-disabled="true"` or subtle state) when already at default so users know whether changes exist—or always clickable with clear `"Already at default"` / `"Reset complete"` polite announcement.
- **Non-Destructive Speed:** Single click/tap resets immediately (no intrusive browser `confirm()` dialog for lightweight creative toys; Poster Reset restores default preset cleanly).

---

## 5. WCAG 2.2 AA Accessibility Compliance Requirements

1. **Semantic Landmarks & Native Controls:**
   - Use `<header>`, `<nav aria-label="Primary">`, `<main>`, `<section aria-labelledby="...">`, and `<footer>`.
   - Use native `<button type="button">` for every action (Randomise, Reset, Morph, Flip, Menu Toggle) and `<a href="...">` exclusively for navigation and external links.
2. **Keyboard Navigation & Focus Management:**
   - Logical DOM order matching visual reading order across all breakpoints.
   - Standardised high-contrast `:focus-visible` **double-ring Focus Indicator** (`3px` solid + `3px` offset + contrasting backing ring) that never disappears on Paper, Ink, Purple, Orange, or Lime backgrounds.
   - Mobile menu traps or manages focus cleanly and closes on `Escape`.
   - Skip link (`Skip to main content`) as the very first focusable element.
3. **Screen Reader & SVG Accessibility:**
   - Purely decorative SVGs (floating ambient shapes, halftone stamps, corner `[ ]` brackets, split-letter animation clones): `aria-hidden="true"` and `focusable="false"`.
   - Meaningful/interactive SVGs (Shape Lab objects, Morph study preview): Explicit `role="img"` or interactive button wrapper with `aria-label` describing current state (e.g., `"Orange Triangle, rotated 45 degrees, scale 110%"`).
   - Live regions (`aria-live="polite"`) announce dynamic state transitions (Reset, Randomise, Preset switch, Shape Morph) concisely without spamming during continuous dragging.
4. **Target Size & Contrast (WCAG 2.2 AA):**
   - All interactive controls maintain **`≥ 44×44px`** hit areas (exceeding WCAG 2.2 SC 2.5.8's `24×24px` minimum for comfortable mobile play).
   - Every foreground/background text pair adheres strictly to the verified contrast matrix in `02-DESIGN/DESIGN-SYSTEM.md` (`≥ 4.5:1` normal text, `≥ 3.0:1` large text & non-text UI boundaries).
   - Zero autoplay audio anywhere on the site.
   - Never communicate active/selected/error states by colour alone (always pair with `✓`, border weight, label, or icon change).
