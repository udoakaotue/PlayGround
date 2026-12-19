---
name: asset-production
description: >-
  Produce, organize, optimize, name, and document visual assets for PLAY//GROUND
  from approved designs. Activate during Phase 2/3 asset production when exporting
  SVGs, textures, typography assets, icons, or raster imagery into 03-ASSETS/ and
  preparing web-ready production files.
---

# Asset Production — PLAY//GROUND

## Purpose

Transform approved designs from Phase 2 (Figma, Canva, or authored vector sources) into a clean, lightweight, consistently named, and well-documented web production asset library inside `03-ASSETS/`.

## When to Activate

Activate this skill when:
- Exporting or finalizing approved illustrations, geometric shapes, textures, icons, or typography assets into `03-ASSETS/`.
- Optimizing SVG or raster file sizes for fast web delivery.
- Auditing asset naming conventions, directory placement, responsive resolutions, or asset dependencies before Phase 4 development.

Do **not** activate this skill to invent unapproved visuals or before Phase 2 designs are signed off.

## Detailed Workflow

### 1. Verify Design Approval & Source Integrity
- Confirm each asset maps directly to an approved wireframe, design system element, or motion spec in `02-DESIGN/`.
- Preserve editable source files (Figma links, Canva IDs, or clean unminified SVG master files) alongside or referenced from production exports so assets remain revisable.

### 2. Enforce Directory Structure & Naming Conventions
Place every asset into its designated `03-ASSETS/` subdirectory:
- `03-ASSETS/illustrations/` — Hero artwork, interactive poster illustrations, editorial scenes
- `03-ASSETS/shapes/` — Reusable geometric primitives, abstract forms, morphable blobs
- `03-ASSETS/textures/` — Subtle grain, halftone, paper, or noise overlays
- `03-ASSETS/typography/` — Custom display letterforms, SVG wordmarks, licensed webfont assets/subsets
- `03-ASSETS/icons/` — UI and interactive control icons

Use strict **kebab-case** naming with a predictable pattern:
`pg-<category>-<subject>-<variant>.<ext>`
Examples:
- `pg-illus-hero-stage.svg`
- `pg-shape-blob-morph-a.svg`
- `pg-tex-paper-grain-tile.webp`
- `pg-icon-arrow-ne.svg`

### 3. Select Optimal Formats & Export Resolutions
- **SVG**: Mandatory for vector illustrations, geometric shapes, logos, wordmarks, and icons. Ensure clean `viewBox`, prefixed IDs, and animation-ready grouping (per `svg-illustration`).
- **WebP or AVIF**: Default for all raster imagery and photographic/textured assets.
- **PNG**: Use **only** when lossless transparency or strict compatibility requires it and WebP/AVIF is unsuitable.
- **Responsive variants**: Generate `@1x` and `@2x` (or width-suffixed `-800w`, `-1600w`) raster variants only where needed for large hero/background visuals; avoid shipping oversized rasters for small slots.

### 4. Optimize File Sizes & Performance Budgets
- Audit every file against web performance targets:
  - Icons: `< 5 KB`
  - Reusable geometric shapes: `< 15 KB`
  - Complex SVG illustrations: `< 50 KB` (flag and simplify paths if larger)
  - Tileable textures: `< 40 KB`
  - Large raster graphics (if any): `< 200 KB` in WebP/AVIF
- Verify no accidental embedded base64 rasters inside SVGs, no unused metadata, and no uncropped empty canvas margins.

### 5. Maintain the Asset Inventory & Dependency Map
- Document every produced asset in an inventory table (e.g., `03-ASSETS/ASSET-INVENTORY.md`) listing:
  - Asset filename & path
  - Category & format
  - Dimensions / `viewBox` & file size
  - Source reference (Figma node/frame, Canva ID, or hand-authored master)
  - Target section(s) & linked animation ID(s)
  - License / attribution status (for fonts or external textures)

## Rules & Constraints

- **Approved designs only**: Never populate `03-ASSETS/` with placeholder or unapproved artwork during setup.
- **Vector-first**: Never rasterize artwork that should be an editable, scalable SVG.
- **No bloated images**: Reject unoptimized multi-megabyte PNGs or JPEGs.
- **Consistent naming**: No spaces, uppercase letters, version junk (`final_v2_FINAL.svg`), or generic names (`image1.png`).
- **Editable masters**: Always retain or link to the editable source asset.

## Quality-Control Checklist

- [ ] Every asset corresponds to an approved Phase 2 design or wireframe.
- [ ] All files are placed in the correct `03-ASSETS/` subdirectory.
- [ ] All filenames follow lowercase kebab-case naming conventions (`pg-<category>-<subject>[-<variant>].<ext>`).
- [ ] Vector graphics are exported as clean, optimized SVGs; raster assets use WebP/AVIF (PNG only when strictly justified).
- [ ] File sizes meet performance budgets with no oversized assets or embedded rasters in SVGs.
- [ ] Editable source files/references are preserved.
- [ ] Asset inventory and section/animation dependencies are documented accurately.

## Expected Deliverables

- Organized `03-ASSETS/` library (`illustrations/`, `shapes/`, `textures/`, `typography/`, `icons/`).
- `03-ASSETS/ASSET-INVENTORY.md` — Complete asset manifest with sizes, formats, sources, and dependencies.
- Web-optimized production exports ready for Phase 4 development.
