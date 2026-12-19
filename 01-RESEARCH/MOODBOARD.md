# PLAY//GROUND — Moodboard

**Phase:** Phase 1 — Creative Research
**Status:** Complete (Exploratory — Not Locked for Production)
**Skills Applied:** `.agents/skills/creative-art-direction/SKILL.md`, `.agents/skills/graphic-design-system/SKILL.md`
**Last Updated:** 2026-12-15

---

## 1. Starting Reference Palette Analysis (Non-Immutable)

The proposed starting palette provides high-energy graphic tension between warm editorial neutrals and saturated neon/risograph accents:

| Token (Tentative) | Hex | Visual Character | Preliminary Role & Contrast Caution |
| :--- | :--- | :--- | :--- |
| **Cream** | `#F5F0E8` | Warm uncoated paper stock | Primary light canvas; softens stark digital white into tactile editorial warmth. |
| **Dark** | `#171717` | Rich carbon ink | Primary dark canvas & primary body/display ink on Cream (high contrast ~16.5:1). |
| **Orange** | `#FF4D00` | Electric vermilion / signal ink | Primary kinetic energy accent, poster blocks, hero punch, active highlights. *Caution:* Use `#171717` ink on `#FF4D00` for large display/UI; verify body text contrast in Phase 2. |
| **Lime** | `#DFFF00` | Fluorescent highlighter / chartreuse | Sticker badges, hover states, cursor accents, dark-mode pop. **Strict Contrast Rule:** Never use `#DFFF00` text on `#F5F0E8` Cream (fails WCAG). Pair `#DFFF00` with `#171717` Dark or `#7038FF` Purple. |
| **Purple** | `#7038FF` | Vivid electric violet | Full-bleed experimental zone/overlay ground, morphing shapes, contrast partner to Lime (`#DFFF00`) and Cream (`#F5F0E8`). |
| **Pink** | `#FF4FA3` | Hot risograph magenta | Playful secondary graphic accent, interactive stickers, overprint/multiply pairings with Orange and Purple. |

**Preliminary Palette Observation:** All four saturated accents (`#FF4D00`, `#DFFF00`, `#7038FF`, `#FF4FA3`) are loud simultaneously. To prevent visual chaos, Phase 2 should establish a **strict 70 / 20 / 10 surface-to-accent ratio per section**—letting Cream (`#F5F0E8`) and Dark (`#171717`) carry 70%+ of each viewport while spotlighting **1–2 accents per section** (and unlocking all 4 in dedicated interactive playground experiments).

---

## 2. Thematic Moodboard Clusters

### Cluster A — Experimental & Kinetic Typography
- **Visual References:**
  - [QClay Design](https://qclay.design/) & [QClay LinkedIn Showcase](https://lnkd.in/p/e4gSkysY): Oversized geometric sans headlines punctured by italicized serif phrases (`"you can't simply copy"`) and tabular live clocks.
  - [Obys Agency](https://obys.agency/): Giant corner-pinned brand wordmark (`OBYS®`) paired with disciplined two-digit tabular indices (`02`–`65`).
  - [Studio Feixen](https://www.studiofeixen.ch/): Heavy, tightly tracked geometric grotesk display lockups juxtaposed with tiny utility metadata.
- **Typography Pairing Candidates to Explore in Phase 2:**
  1. **Option 1 (Playful & Expressive Geometric):** `Bricolage Grotesque` (variable width/weight, wonky ink-trap character) + `Space Grotesk` or `DM Sans` (clean UI/body) + `JetBrains Mono` / `Space Mono` (indices, HUD labels, motion telemetry).
  2. **Option 2 (Avant-Garde Art Direction):** `Syne` (ultra-wide artistic ExtraBold display) + `Plus Jakarta Sans` or `Inter` (readable body) + `Space Mono` (metadata).
  3. **Option 3 (Sharp Editorial Kinetic — closest to QClay's tension):** `Clash Display` (punchy geometric display) + expressive editorial italic serif accent (e.g., `Instrument Serif` or `Newsreader` italic for kinetic emphasis words) + `Satoshi` / `DM Sans` (body).
- **Key Treatment:** Treat headlines as **architectural 2D objects**—splitting lines/words for masked baseline reveals, scaling dynamically with scroll, and mixing oversized display scale (`clamp(3.5rem, 10vw, 9rem)`) with crisp `11px–13px` tracked mono indices.

---

### Cluster B — Bold Graphic Compositions & Asymmetrical Grids
- **Visual References:**
  - [Studio Feixen](https://www.studiofeixen.ch/): Deliberate 4-column grid with column 4 left empty as negative space; poster-first framing.
  - [BUCK](https://buck.co/): Alternating 35%/65% two-column rows flipping left-to-right; unrounded sharp frames; full-bleed colour takeovers (`#004E38`, `#FF2B1A`).
  - [Cuberto](https://cuberto.com/): Full-bleed dark sections with oversized top `border-radius` curves sliding up over light canvases; offset 2-column masonry.
- **Graphic Treatments to Explore:**
  - Poster-frame sections with visible `1px–2px` `#171717` structural grid hairlines.
  - Intentional empty columns and staggered vertical offsets so the eye travels dynamically rather than scanning uniform 3-card rows.
  - Dramatic contrast between **sharp architectural containers** (`0px` radius) and **playful organic/pill badges** (`999px` radius or scalloped contours).

---

### Cluster C — Geometric & Irregular Shapes (2D Vector Vocabulary)
- **Visual References:**
  - [Studio Feixen](https://www.studiofeixen.ch/): Wireframe geometric category symbols (`Space`, `Surface`, `Time`) with bold uniform strokes.
  - [Cuberto](https://cuberto.com/): Subtle geometric prism and circle accents anchored behind interactive cards.
  - [BUCK](https://buck.co/): Scalloped/ticket-shaped floating menu silhouette.
- **Shape Vocabulary for PLAY//GROUND:**
  - **Hard Primitives:** Crisp circles, rounded pills, bold stars/asterisks, checker strips, notched rectangles, and diagonal slashes (`//` echoing `PLAY//GROUND`).
  - **Organic Morphables:** Low-point-count SVG blobs, squircles, and elastic wave dividers engineered with matched anchor counts for smooth 60fps morphing.
  - **Rule:** Every shape should be either **interactive** (morphs, bounces, drags, or reacts to pointer/scroll) or **structural** (frames content, directs the eye, marks a section transition).

---

### Cluster D — Print-Inspired Textures & Halftone Patterns
- **Visual References:**
  - Risograph & Swiss screenprint graphic tradition (translating tactile ink on warm Cream `#F5F0E8` paper into lightweight web surfaces).
- **Web-Safe Lightweight Treatments to Explore:**
  - **Subtle Paper Grain:** Ultra-light tileable monochrome noise texture (`< 40 KB` WebP or static tiny SVG noise pattern applied at `3%–6%` opacity) over Cream (`#F5F0E8`) and Dark (`#171717`) grounds—never animated per-frame SVG turbulence filters (which cause GPU/CPU frame drops).
  - **Graphic Halftone Dots:** Crisp vector halftone dot clusters or radial dot accents used sparingly as graphic stamps/stickers or corner fades.
  - **Risograph Overprint Effect:** Layered 2D vector shapes using CSS `mix-blend-mode: multiply` on Cream `#F5F0E8` (e.g., Pink `#FF4FA3` overlapping Lime `#DFFF00` or Orange `#FF4D00` overlapping Purple `#7038FF`) to produce rich third-colour print overlaps dynamically when shapes move past each other!

---

### Cluster E — Stickers, Arrows, Reticles & Graphic Symbols
- **Visual References:**
  - [QClay Design](https://qclay.design/): Corner `[ ]` reticles, hairline framing rules, directional pill arrows (`↘`).
  - [Obys Agency](https://obys.agency/): Central curved-bracket `[ ]` focal viewfinder and tabular two-digit indices.
  - [BUCK](https://buck.co/): Floating scalloped/ticket-shaped badge and tabular location arrows (`LA →`).
  - [Studio Feixen](https://www.studiofeixen.ch/): High-contrast hover-only white title pills and wireframe symbol toggles.
- **Graphic Symbol Kit to Develop in Phase 2:**
  - `[ ]` Viewfinder / corner reticles for framing interactive canvas experiments.
  - `//` Double-slash motif derived directly from the `PLAY//GROUND` name (dividers, kinetic tickers, button prefixes).
  - Scalloped/starburst sticker badges (`EXPERIMENT 01`, `DRAG ME`, `CLICK TO MORPH`) in Lime `#DFFF00` or Pink `#FF4FA3` with `#171717` ink and crisp `2px` outlines.
  - Bold geometric arrows (`→`, `↗`, `↘`) inside circular or pill interaction targets.

---

## 3. Anti-References (What PLAY//GROUND Must Explicitly Avoid)

- **Generic SaaS / AI Startup Slop:** No purple-blue blurred mesh glows, no frosted glassmorphism cards stacked in symmetrical 3-column bento grids, no generic `"Unlock the future ✨"` marketing clichés.
- **Unmotivated Rainbow Clutter:** Never dump all four neon accents (`#FF4D00`, `#DFFF00`, `#7038FF`, `#FF4FA3`) into a single dense paragraph or button cluster without clear hierarchy.
- **Heavy 3D WebGL Bloat:** PLAY//GROUND is an **experimental 2D motion-design website**—avoid heavy 3D meshes or shader-dependent layouts that fight the crisp graphic vector identity.
- **Static "Decorated" Templates:** Stickers, arrows, and blobs must never feel pasted onto a boring Bootstrap-style grid; the layout and typography themselves must carry experimental energy.
- **Low-Contrast Accessibility Failures:** Never place Lime (`#DFFF00`) or Pink (`#FF4FA3`) text directly on Cream (`#F5F0E8`).
