---
name: svg-illustration
description: >-
  Create original, clean, animation-ready SVG illustrations, geometric objects,
  abstract shapes, and organic blobs for PLAY//GROUND. Activate when designing
  vector compositions, building the geometric shape library, or preparing
  grouped, optimized SVG assets for 2D web animation.
---

# SVG Illustration — PLAY//GROUND

## Purpose

Design and author original, editable, and animation-ready 2D SVG illustrations and geometric vector libraries for **PLAY//GROUND**, engineered for crisp rendering at any resolution and seamless manipulation by CSS, GSAP, or SVG morphing pipelines.

## When to Activate

Activate this skill when:
- Creating original vector illustrations, poster graphics, icons, or abstract geometric compositions for `03-ASSETS/illustrations/`, `03-ASSETS/shapes/`, or `03-ASSETS/icons/`.
- Building reusable geometric primitives, organic blobs, and morphable vector paths.
- Refactoring or optimizing raw/exported SVGs (e.g., from Figma) into clean, semantic, animation-friendly markup.

Do **not** activate this skill to generate random unbriefed illustrations before Phase 2 design direction and graphic language are approved.

## Detailed Workflow

### 1. Review Design & Motion Brief
- Confirm the asset's purpose, placement, and visual style against `02-DESIGN/DESIGN-SYSTEM.md` and `02-DESIGN/WIREFRAMES.md`.
- Check `motion-design` specifications to understand **how** the SVG will animate (e.g., independent rotating sub-parts, path morphing, stroke-draw, parallax depth layers, squash-and-stretch pivot points).

### 2. Establish Canvas & Geometry System
- Choose a clean, integer-based `viewBox` (e.g., `0 0 800 600` or `0 0 240 240`) with explicit aspect ratio intent and omit hardcoded pixel `width`/`height` when responsive fluid sizing is needed (or pair with responsive container rules).
- Align key coordinates to a consistent numeric grid so transforms, rotations, and morphs stay mathematically predictable.
- Use approved palette tokens or `currentColor` / CSS custom properties where dynamic colour theming is required.

### 3. Construct Semantic, Animation-Friendly Markup
- Organize elements into logical `<g>` layers ordered back-to-front with descriptive, kebab-case `id`s (e.g., `id="poster-bg"`, `id="orbit-ring-outer"`, `id="eye-pupil-left"`).
- Place shared gradients, clip paths, masks, and reusable symbols inside `<defs>` with unique, asset-prefixed IDs to prevent DOM ID collisions when multiple SVGs are inlined on the same page.
- For **morphing shapes**: match anchor point counts and path command structures across start/end keyframes whenever possible to guarantee smooth interpolation without twisting.
- Set deliberate transform origins by positioning sub-elements cleanly around known pivot coordinates.

### 4. Optimize & Clean Vector Code
- Strip editor metadata, empty groups, redundant transforms, invisible layers, and excessive decimal precision (round coordinates to 1–2 decimal places unless micro-detail requires more).
- Prefer clean geometric primitives (`<circle>`, `<rect>`, `<polygon>`, `<line>`) over bloated `<path>` strings when not morphing.
- Avoid heavy SVG `<filter>` primitives (e.g., large Gaussian blurs or turbulence filters) that cause frame drops during 60fps animation.

### 5. Validate & Register the Asset
- Verify valid XML/SVG syntax, proper `viewBox` framing (no accidental clipping of strokes or animated overflow), and accessibility attributes (`role="img"`, `<title>`, or `aria-hidden="true"` for purely decorative shapes).
- Hand off to `asset-production` for final naming, inventory logging, and placement in `03-ASSETS/`.

## Rules & Constraints

- **Original work only**: All illustrations and geometric compositions must be bespoke to PLAY//GROUND's graphic language.
- **Responsive `viewBox`**: Every SVG must declare an accurate `viewBox` and scale cleanly across viewports.
- **Clean, readable markup**: Indented, human-editable SVG source—never minified spaghetti in editable source files.
- **Meaningful IDs**: Use semantic, prefixed IDs (`pg-shape-blob-01`, `pg-hero-star`)—never `Layer_1` or `Path_42`.
- **No excessive complexity**: Keep node counts lean; avoid unnecessary filters, raster embeds inside SVGs, or overly dense path points.
- **Animation-first grouping**: Every independently moving element must live in its own clearly named `<g>` wrapper.

## Quality-Control Checklist

- [ ] SVG has a clean, responsive `viewBox` with no clipped strokes.
- [ ] All moving or interactive sub-parts are isolated in meaningfully named `<g>` groups.
- [ ] All `<defs>` IDs are prefixed to prevent cross-SVG DOM ID collisions.
- [ ] No editor bloat, empty groups, unused defs, or unnecessary `<filter>` elements remain.
- [ ] Morphable paths have compatible structure/point counts where morphing is planned.
- [ ] Colours strictly follow the approved PLAY//GROUND design system palette.
- [ ] Accessibility attributes (`aria-hidden="true"` or `<title>` + `role="img"`) are applied appropriately.

## Expected Deliverables

- `03-ASSETS/illustrations/*.svg` — Original, animation-ready SVG illustrations.
- `03-ASSETS/shapes/*.svg` — Reusable geometric primitives, abstract forms, and morphable organic blobs.
- `03-ASSETS/icons/*.svg` — Consistent vector icon set aligned to the graphic system.
- Reusable vector component specifications documented for Phase 4 integration.
