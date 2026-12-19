# PLAY//GROUND — Asset Inventory

**Phase:** Phase 3 — Asset Production
**Status:** Complete & Verified (Automated + Visual QC Passed)
**Last Updated:** 2026-12-15
**Skills Applied:** `.agents/skills/svg-illustration/SKILL.md`, `.agents/skills/asset-production/SKILL.md`

---

## 1. Quality Control & Optimization Summary

- **Total Production Assets Audited:** 88 files across 7 asset categories (excluding preview sheets).
- **Automated SVG Structural Audit (60 SVGs):** **0 issues** — 100% valid XML, 100% explicit `viewBox`, 0 embedded base64 rasters, 0 expensive `<filter>` blur primitives, semantic prefixed IDs throughout.
- **Brand PNG Transparency Audit (8 wordmarks + 4 favicons):** 100% 32-bit `RGBA` verified (`cornerAlpha = 0` on all transparent wordmark PNGs).
- **Official `(Etini)²` Integrity Audit (8 files):** **100% SHA-256 bit-for-bit preserved** from `ETINI-SQUARED-BRAND\02-LOGO\`. Zero edits, zero recolouring, zero distortion.
- **Pre-Matched Morph Compatibility Audit (5 shapes / 5 loop pairs):** 100% compatible `M + 12C + Z` grammar (`12` anchors ≤ `16` spec cap, clockwise from `-90°`), zero NaN, zero clipping across `t = 0.00, 0.25, 0.50, 0.75, 1.00` (all interpolated points stay inside `[24.0, 218.5]` of `240×240`).
- **Texture Optimization Results:**
  - `pg-tex-paper-grain-tile.webp`: optimized from `61,448 B` → **`25,890 B` (`25.3 KB`)** — **58% reduction**, well under `< 40 KB` budget.
  - `pg-tex-print-grain-tile.webp`: optimized from `47,220 B` → **`16,664 B` (`16.3 KB`)** — **65% reduction**.
  - Indexed PNG fallbacks: `8.4 KB` (paper) and `6.2 KB` (print). Static SVG micro-tiles: `< 1 KB`.

---

## 2. Project Brand Assets (`03-ASSETS/brand/`)

All wordmarks are exact vector outlines extracted directly from official `Syne ExtraBold (800)` with independently grouped `<g id="...-letters">` and `<g id="...-slashes">` for kinetic animation.

| Filename | Category | Format | Dimensions / `viewBox` | Size | Variants & Usage | Animation Ready | Status |
| :--- | :--- | :---: | :---: | ---: | :--- | :---: | :---: |
| `brand/svg/pg-wordmark-primary-dark.svg` | Brand | SVG | `0 0 1332 125` | 15.0 KB | Ink + Orange `//` on Paper (`#F5F0E8`) | Yes (split `//` group) | Verified |
| `brand/svg/pg-wordmark-primary-light.svg` | Brand | SVG | `0 0 1332 125` | 15.0 KB | Paper + Orange `//` on Ink (`#171717`) | Yes | Verified |
| `brand/svg/pg-wordmark-inverted-lime.svg` | Brand | SVG | `0 0 1332 125` | 15.0 KB | Paper + Lime `//` on Ink/Purple | Yes | Verified |
| `brand/svg/pg-wordmark-mono-dark.svg` | Brand | SVG | `0 0 1332 125` | 15.0 KB | Pure monochrome Ink `#171717` | Yes | Verified |
| `brand/svg/pg-wordmark-mono-light.svg` | Brand | SVG | `0 0 1332 125` | 15.0 KB | Pure monochrome Paper `#F5F0E8` | Yes | Verified |
| `brand/svg/pg-wordmark-compact-dark.svg` | Brand | SVG | `0 0 570 125` | 6.1 KB | Mobile `PLAY//` Ink + Orange | Yes | Verified |
| `brand/svg/pg-wordmark-compact-light.svg` | Brand | SVG | `0 0 570 125` | 6.1 KB | Dark drawer `PLAY//` Paper + Lime | Yes | Verified |
| `brand/svg/pg-wordmark-compact-mono-dark.svg` | Brand | SVG | `0 0 570 125` | 6.1 KB | Monochrome compact `PLAY//` | Yes | Verified |
| `brand/png/pg-wordmark-primary-dark-1280w.png` | Brand | PNG (α) | `1280×120` | 16.2 KB | High-res transparent export | Static | Verified |
| `brand/png/pg-wordmark-primary-dark-640w.png` | Brand | PNG (α) | `640×60` | 8.1 KB | `@1x` transparent export | Static | Verified |
| `brand/png/pg-wordmark-primary-light-1280w.png` | Brand | PNG (α) | `1280×120` | 17.7 KB | Dark-surface transparent export | Static | Verified |
| `brand/png/pg-wordmark-inverted-lime-1280w.png` | Brand | PNG (α) | `1280×120` | 17.7 KB | Ink/Purple transparent export | Static | Verified |
| `brand/png/pg-wordmark-mono-dark-1280w.png` | Brand | PNG (α) | `1280×120` | 16.2 KB | Monochrome dark export | Static | Verified |
| `brand/png/pg-wordmark-mono-light-1280w.png` | Brand | PNG (α) | `1280×120` | 17.9 KB | Monochrome light export | Static | Verified |
| `brand/png/pg-wordmark-compact-dark-640w.png` | Brand | PNG (α) | `640×140` | 7.8 KB | Compact dark export | Static | Verified |
| `brand/png/pg-wordmark-compact-light-640w.png` | Brand | PNG (α) | `640×140` | 8.2 KB | Compact light export | Static | Verified |
| `brand/favicon/pg-favicon.svg` | Favicon | SVG | `0 0 32 32` | 0.3 KB | Primary `//` Lime on Ink | Static | Verified |
| `brand/favicon/pg-favicon-orange.svg` | Favicon | SVG | `0 0 32 32` | 0.3 KB | Alternate `//` Orange on Ink | Static | Verified |
| `brand/favicon/pg-favicon-{16,32,180,512}.png` | Favicon | PNG | `16`–`512px` | 0.3–3.8 KB | Browser tab, Apple touch, PWA icon | Static | Verified |

---

## 3. Official `(Etini)²` Creator Attribution Assets (`03-ASSETS/brand-attribution/`)

Staged **byte-for-byte unmodified** from owner source `ETINI-SQUARED-BRAND\02-LOGO\`. Original `-21.15°` slanted geometry, `viewBox="0 0 378 239"`, `0.44h` clear space, and `≥ 28px` min digital width strictly preserved.

| Filename | Format | Dimensions / `viewBox` | Size | SHA-256 (16-char) | Approved Surface Placement | Status |
| :--- | :---: | :---: | ---: | :---: | :--- | :---: |
| `brand-attribution/svg/E2-emblem-black.svg` | SVG | `0 0 378 239` | 602 B | `7096AE1E9877CDAC` | Paper, Orange, Lime (Poster/Promo) | Preserved |
| `brand-attribution/svg/E2-emblem-white.svg` | SVG | `0 0 378 239` | 602 B | `FFB422A7DEEA8127` | Ink, Purple (Footer/Promo) | Preserved |
| `brand-attribution/svg/E2-emblem-pure-white.svg` | SVG | `0 0 378 239` | 602 B | `18EB138D2E87D0DE` | High-contrast dark overlays/exports | Preserved |
| `brand-attribution/svg/E2-emblem-cobalt-accent.svg` | SVG | `0 0 378 239` | 602 B | `7884D550863B0BF5` | Ink `#171717` Footer/Stings only | Preserved |
| `brand-attribution/svg/Etini-Squared-wordmark-dark.svg` | SVG | `0 0 920 220` | 1.1 KB | `C82A05DB2304B531` | Dark showcase exports (`≥ 180px`) | Preserved |
| `brand-attribution/svg/Etini-Squared-wordmark-light.svg` | SVG | `0 0 920 220` | 1.1 KB | `FD8CAC641E3FABF9` | Light showcase exports (`≥ 180px`) | Preserved |
| `brand-attribution/png/E2-emblem-black-1024px.png` | PNG (α) | `1024×1024` | 17.8 KB | `B3D394FB9B88E69C` | Light raster exports/fallbacks | Preserved |
| `brand-attribution/png/E2-emblem-white-1024px.png` | PNG (α) | `1024×1024` | 17.9 KB | `73FE8FE910DAFBDD` | Dark raster exports/fallbacks | Preserved |

---

## 4. Local Typography Assets (`03-ASSETS/typography/`)

Full licensing, source URLs, and glyph coverage documented in [`03-ASSETS/typography/README.md`](./typography/README.md).

| Filename | Family | Weights & Style | Subset | Size | License | Status |
| :--- | :--- | :--- | :---: | ---: | :---: | :---: |
| `typography/syne/syne-var-400-800-latin.woff2` | Syne | Variable `400–800` upright *(no italic)* | `latin` | 33.8 KB | SIL OFL 1.1 | Verified |
| `typography/plus-jakarta-sans/plus-jakarta-sans-var-400-800-latin.woff2` | Plus Jakarta Sans | Variable `400–800` upright | `latin` | 26.7 KB | SIL OFL 1.1 | Verified |
| `typography/plus-jakarta-sans/plus-jakarta-sans-var-400-700-italic-latin.woff2` | Plus Jakarta Sans | Variable `400–700` italic | `latin` | 28.9 KB | SIL OFL 1.1 | Verified |
| `typography/space-mono/space-mono-400-latin.woff2` | Space Mono | Static `400` normal | `latin` | 16.1 KB | SIL OFL 1.1 | Verified |
| `typography/space-mono/space-mono-400-italic-latin.woff2` | Space Mono | Static `400` italic | `latin` | 17.9 KB | SIL OFL 1.1 | Verified |
| `typography/space-mono/space-mono-700-latin.woff2` | Space Mono | Static `700` bold | `latin` | 16.3 KB | SIL OFL 1.1 | Verified |
| `typography/space-mono/space-mono-700-italic-latin.woff2` | Space Mono | Static `700` bold italic | `latin` | 18.2 KB | SIL OFL 1.1 | Verified |

---

## 5. Geometric Shapes, Morphs & Compositions (`03-ASSETS/shapes/`)

### 5.1 Primitives (`shapes/primitives/`) — 8 SVGs
All `< 1 KB`, clean integer `viewBox`, Ink `#171717` `4px` outlines, approved fills:
- `pg-shape-circle.svg` (`240×240`, Orange) · `pg-shape-square.svg` (`240×240`, Lime) · `pg-shape-rounded-rect.svg` (`280×180`, Purple) · `pg-shape-triangle.svg` (`240×240`, Pink) · `pg-shape-starburst.svg` (`240×240`, Lime 12-pt) · `pg-shape-irregular-polygon.svg` (`240×240`, Purple) · `pg-shape-organic-blob.svg` (`240×240`, Orange) · `pg-shape-slash-block.svg` (`240×240`, Orange + Lime `//` custom object).

### 5.2 Pre-Matched Cubic-Bézier Morphs (`shapes/morphs/`) — 5 SVGs + JSON Manifest
All share exact `viewBox="0 0 240 240"`, **12 anchor points** (`≤ 16` max), `M + 12C + Z` clockwise from `-90°` (zero GSAP MorphSVGPlugin needed):
- `pg-morph-01-circle.svg` (Purple) · `pg-morph-02-blob.svg` (Lime) · `pg-morph-03-star.svg` (Orange) · `pg-morph-04-squircle.svg` (Pink) · `pg-morph-05-polygon.svg` (Lime) · `pg-morph-paths.json` (shared path manifest for Phase 4 interpolation).

### 5.3 Multi-Group Animation Compositions (`shapes/compositions/`) — 4 SVGs
- `pg-comp-hero-stage.svg` (`480×480` — Section 01 floating stage with 7 independent `<g>` layers)
- `pg-comp-elastic-object.svg` (`360×220` — Section 04 Study 01)
- `pg-comp-infinite-loop.svg` (`280×280` — Section 04 Study 02 with orbital & core `<g>` groups)
- `pg-comp-parallax-field.svg` (`480×260` — Section 04 Study 04 with `data-depth="0.3|0.6|1.0"` layers)

---

## 6. Graphic Motifs (`03-ASSETS/motifs/`) — 22 Independent SVGs

All `< 2.5 KB`, clean `currentColor` inheritance (except Lime/Pink/Orange-filled stickers with mandatory Ink borders):
- **Arrows (6):** `pg-arrow-right.svg`, `pg-arrow-ne.svg`, `pg-arrow-se.svg`, `pg-arrow-down.svg`, `pg-arrow-up.svg`, `pg-arrow-reset.svg` (`24×24`)
- **Viewfinders (3):** `pg-viewfinder-corners.svg` (`320×200`), `pg-viewfinder-bracket-left.svg` (`20×64`), `pg-viewfinder-bracket-right.svg` (`20×64`)
- **Stickers (4):** `pg-sticker-scallop-lime.svg` (`160×160`), `pg-sticker-scallop-pink.svg` (`160×160`), `pg-sticker-pill-frame.svg` (`200×56`), `pg-sticker-stamp-ring.svg` (`160×160`)
- **Halftone Stamps (3):** `pg-halftone-circle-stamp.svg` (`200×200`), `pg-halftone-corner-fade.svg` (`140×140`), `pg-halftone-strip.svg` (`286×40`)
- **Symbols & Dividers (6):** `pg-symbol-double-slash.svg` (`48×48`), `pg-symbol-crosshair.svg` (`32×32`), `pg-symbol-registration.svg` (`36×36`), `pg-symbol-index-marker.svg` (`28×28`), `pg-symbol-spark.svg` (`32×32`), `pg-symbol-divider-slash.svg` (`640×24`)

---

## 7. Seamless Textures (`03-ASSETS/textures/`) — 6 Assets

| Filename | Type | Format | Tile Size | File Size | Tested On | Status |
| :--- | :--- | :---: | :---: | ---: | :--- | :---: |
| `textures/paper-grain/pg-tex-paper-grain-tile.webp` | Paper Grain | WebP (α) | `192×192` seamless | 25.3 KB | Paper `#F5F0E8`, Orange `#FF4D00` | Verified |
| `textures/paper-grain/pg-tex-paper-grain-tile.png` | Paper Grain | PNG-8 (α) | `192×192` seamless | 8.4 KB | Fallback raster | Verified |
| `textures/paper-grain/pg-tex-paper-micro-tile.svg` | Paper Micro-Speckle | SVG | `128×128` seamless | 0.6 KB | Ultra-light vector paper overlay | Verified |
| `textures/print/pg-tex-print-grain-tile.webp` | Print Grain | WebP (α) | `192×192` seamless | 16.3 KB | Ink `#171717`, Paper `#F5F0E8` | Verified |
| `textures/print/pg-tex-print-grain-tile.png` | Print Grain | PNG-8 (α) | `192×192` seamless | 6.2 KB | Fallback raster | Verified |
| `textures/print/pg-tex-halftone-tile.svg` | Halftone Pattern | SVG | `120×120` seamless | 0.4 KB | Purple `#7038FF`, Paper `#F5F0E8` | Verified |

---

## 8. Interactive Poster Templates (`03-ASSETS/posters/`)

| Filename | Format | Dimensions | Palette & Contrast | Watermark Spec | Status |
| :--- | :---: | :---: | :--- | :--- | :---: |
| `posters/templates/pg-poster-01-orange-ink.svg` | SVG | `600×750` (4:5) | Orange `#FF4D00` + Ink `#171717` (`5.39:1` AA) | Official `E2-emblem-black` (`6.02:1` AA), `data-toggleable-live="true" data-export-locked="true"` | Verified |
| `posters/templates/pg-poster-02-paper-purple.svg` | SVG | `600×750` (4:5) | Paper `#F5F0E8` + Ink/Purple (`15.8:1` AAA) | Official `E2-emblem-black` (`17.64:1` AAA), `data-export-locked="true"` | Verified |
| `posters/templates/pg-poster-03-lime-ink.svg` | SVG | `600×750` (4:5) | Lime `#DFFF00` + Ink `#171717` (`15.74:1` AAA) | Official `E2-emblem-black` (`17.57:1` AAA), `data-export-locked="true"` | Verified |
| `posters/exports/README.md` | MD | — | — | Export functionality explicitly deferred | Documented |

---

## 9. Preview Sheets (`03-ASSETS/previews/`)

- `preview-01-brand-and-attribution.html` & `.png` — Brand wordmarks, favicons & official `(Etini)²` logos
- `preview-02-shapes-and-morphs.html` & `.png` — Primitives, compositions & 5-step morph compatibility strip
- `preview-03-motifs-and-textures.html` & `.png` — All 22 motifs & seamless texture contrast tests
- `preview-04-poster-templates.html` & `.png` — All 3 Interactive Poster preset templates

---

## 10. Missing / Deferred Items & Known Limitations

- **Deferred:** Interactive Poster image export functionality (`posters/exports/`) is deferred to a later development iteration per Phase 3 spec.
- **Deferred (Phase 4):** Website CSS `@font-face` declarations, React components, Vite scaffolding, and GSAP timeline implementation have not been started.
- **Note on Legacy Empty Folders:** Earlier Phase 0 scaffolding created `03-ASSETS/illustrations/` and `03-ASSETS/icons/`; all Phase 3 deliverables follow the canonical Phase 3 directory tree (`brand/`, `brand-attribution/`, `typography/`, `shapes/`, `motifs/`, `textures/`, `posters/`, `previews/`).
