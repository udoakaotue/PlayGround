# PLAY//GROUND — Brand Attribution & Watermark Specification

**Version:** 1.0
**Project Phase:** Phase 2 — Design (Pre-Phase 3 Sign-Off)
**Status:** Complete — Official Owner Assets Verified & Documented
**Figma Section:** `07 — CREATOR BRAND & ATTRIBUTION` in https://www.figma.com/design/46LkyQ6N1on5N7tB8skBH5

---

## 1. Identity Separation & Hierarchy

| Dimension | Project Identity | Creator & Ownership Identity |
| :--- | :--- | :--- |
| **Name** | **PLAY//GROUND** | **(Etini)²** *(pronounced "Etini Squared")* |
| **Role** | Primary project identity — hero, navigation, interactive poster headline, page experience | Creator & studio ownership attribution — footer, poster credit, exports, promo graphics |
| **Visual Weight** | Dominant, oversized, expressive (`Syne ExtraBold`, warm Paper/Orange/Lime/Purple/Pink) | Restrained, crisp, unmistakable (`E²` slanted emblem `-21.15°`, monochrome Obsidian/White + official Cobalt `#2B6CFF` accent) |
| **Relationship Rule** | **Never competes with `(Etini)²`.** The `PLAY//GROUND` wordmark remains completely unmodified and owns the top-of-page hero and navigation. | **Never competes with `PLAY//GROUND`.** Always scaled at subordinate attribution weight (`28px–44px` emblem width on web UI), cleanly separated by clear space and structural rules. |

---

## 2. Official Supplied `(Etini)²` Assets (Unmodified)

All official brand files were sourced directly from the project owner's official `(Etini)²` brand kit (local path redacted before publication) and staged **byte-for-byte unmodified** in `03-ASSETS/brand-attribution/`:

| File | Format | Native Geometry | Official Fill Colours | Supported Placement |
| :--- | :---: | :---: | :--- | :--- |
| `03-ASSETS/brand-attribution/svg/E2-emblem-black.svg` | SVG | `viewBox="0 0 378 239"` (`1.58:1`) | Obsidian `#08090B` | **Light & bright grounds:** Paper (`#F5F0E8`, **17.64:1 AAA**), Orange (`#FF4D00`, **6.02:1 AA**), Lime (`#DFFF00`, **17.57:1 AAA**) |
| `03-ASSETS/brand-attribution/svg/E2-emblem-white.svg` | SVG | `viewBox="0 0 378 239"` (`1.58:1`) | Studio White `#F5F5F2` | **Dark & deep grounds:** Ink (`#171717`, **16.43:1 AAA**), Purple (`#7038FF`, **5.21:1 AA**) |
| `03-ASSETS/brand-attribution/svg/E2-emblem-pure-white.svg` | SVG | `viewBox="0 0 378 239"` (`1.58:1`) | Pure White `#FFFFFF` | High-contrast dark overlays & promotional video/image exports |
| `03-ASSETS/brand-attribution/svg/E2-emblem-cobalt-accent.svg` | SVG | `viewBox="0 0 378 239"` (`1.58:1`) | Studio White `#F5F5F2` (`E`) + Cobalt `#2B6CFF` (`²`) | **Ink `#171717` footer or promo stings only** (per official brand guide: *"use sparingly"*). Never place on Purple or Orange. |
| `03-ASSETS/brand-attribution/svg/Etini-Squared-wordmark-dark.svg` | SVG | `viewBox="0 0 920 220"` (`4.18:1`) | `#F5F5F2`, `#2B6CFF`, `#8D929B` | Promotional dark showcase headers & case-study exports (`≥ 180px` wide) |
| `03-ASSETS/brand-attribution/svg/Etini-Squared-wordmark-light.svg` | SVG | `viewBox="0 0 920 220"` (`4.18:1`) | `#08090B`, `#525760` | Promotional light showcase headers & case-study exports (`≥ 180px` wide) |
| `03-ASSETS/brand-attribution/png/E2-emblem-black-1024px.png` | PNG (α) | `1024px` transparent | Obsidian `#08090B` | Raster poster exports / fallback where SVG rasterisation is needed |
| `03-ASSETS/brand-attribution/png/E2-emblem-white-1024px.png` | PNG (α) | `1024px` transparent | Studio White `#F5F5F2` | Dark raster poster exports / social graphics |

> **Strict Integrity Rules (From Official `(Etini)²` Brand Guidelines):**
> - **NEVER** recreate, trace approximate versions, or use AI-generated stand-ins for the `E²` emblem.
> - **NEVER** alter the **`-21.15°` italic slant**, stretch/squash proportions, replace the superscript `2`, add drop-shadow glows, or recolour the emblem into PLAY//GROUND's Orange, Lime, Purple, or Pink.
> - Only use the official supplied light (`#08090B`) and dark (`#F5F5F2` / `#FFFFFF` / Cobalt Accent) variants verified above.

---

## 3. Clear Space & Minimum Sizing

Per the official `(Etini)²` Brand Guidelines (`01-BRAND-GUIDELINES/BRAND-GUIDELINES.html`):
- **Clear Space (`X`):** Maintain unobstructed clear space around all four sides equal to at least the **height of the superscript `2`** (`87 / 199` ≈ **`0.44 × emblem height`**). For a `32px`-wide emblem (`20px` tall), minimum clear space is `9px`–`12px` on every side.
- **Minimum Digital Sizing:**
  - **`E²` Emblem (Web UI / Footer / Poster Watermark):** Minimum width **`28px`** (`18px` tall). Recommended web footer width: **`36px–44px`** desktop, **`30px–36px`** mobile. Recommended poster corner watermark width: **`32px–40px`**.
  - **Full Horizontal Lockup (`Etini-Squared-wordmark-*.svg`):** Minimum width **`180px`** so the `IBM Plex Mono` descriptor remains crisp. Below `180px`, use the `E²` emblem paired with crisp HTML attribution copy instead.

---

## 4. Approved Attribution Copy

- **Primary Copy:** `A creative experiment by (Etini)².`
- **Alternative Copy:** `Designed and developed by (Etini)².`
- **Typography for Copy:** Set in `Space Mono Regular/Bold` (`12px–13px`, tabular, subtle tracking) or `Plus Jakarta Sans Regular` (`13px–14px`) matching the surrounding section's verified WCAG AA ink colour—never competing with `Syne` display headlines.

---

## 5. Reusable Component Specification: `CreatorAttribution`

### Props / Configuration Interface (Design Contract for Phase 4)
- `variant`: `'dark-surface'` (`E2-emblem-white.svg` or `E2-emblem-cobalt-accent.svg`) | `'light-surface'` (`E2-emblem-black.svg`)
- `layout`: `'inline'` (Footer / Showcase bar) | `'compact-badge'` (Interactive Poster corner & Experiment metadata) | `'promo-lockup'` (Promotional graphics & showcase exports)
- `copy`: `'primary'` (`"A creative experiment by (Etini)²."`) | `'alternative'` (`"Designed and developed by (Etini)²."`) | `'mark-only'` (Poster compact corner with accessible `aria-label`)
- `href`: Optional confirmed creator/portfolio URL (renders as native `<a>` when provided, or static `<div>` when non-linked)

### Behaviour, Motion & Accessibility
- **Static by Default:** Zero continuous rotation, zero bouncing, zero pulsing, zero hover gimmicks that distract from interactive toys.
- **Optional Subtle Entrance:** May inherit its parent section's clean opacity/fade entrance (`350ms power2.out`), disabled cleanly to instant visibility under `prefers-reduced-motion: reduce`.
- **Interactive State (When Linked in Footer):** Smooth underline reveal on the attribution text (`150ms power2.out`) + standard `3px` high-contrast Focus Indicator around the lockup; logo geometry stays completely un-distorted.
- **Accessibility:**
  - When paired with adjacent text (`"A creative experiment by (Etini)²."`), set `alt=""` / `aria-hidden="true"` on the SVG emblem so screen readers don't announce `"(Etini)²"` twice.
  - When rendered as a mark-only corner watermark on an interactive poster, provide explicit `role="img"` and `aria-label="Created by (Etini)²"`.

---

## 6. Placement Specifications (Primary & Secondary)

### Primary Placements

#### 1. Website Footer — Section 06 (`#exit`, Ink `#171717` background)
- **Asset:** `E2-emblem-white.svg` (or `E2-emblem-cobalt-accent.svg` on pure Ink `#171717`).
- **Position:** Bottom-left credit block below the `1px` Paper divider rule (`Col 1–5` desktop; top of footer meta stack on mobile).
- **Lockup:** `[ E² emblem (36–40px wide) ]` + `12px` gap + `A creative experiment by (Etini)².` (or `Designed and developed by (Etini)².`).
- **Clearance:** Separated from `KEEP PLAYING.` by `≥ 48px` vertical space and a `1px` Paper hairline so it never visually collides with the closing PLAY//GROUND headline.

#### 2. Interactive Poster / Remix Lab — Section 05 (`#remix`)
- **Position:** Fixed bottom-right attribution safe-zone inside the HTML/SVG Poster Canvas (`16px` inset from bottom and right edges, respecting `≥ 0.44h` clear space; z-layer protected so user-dragged shapes never permanently trap the close/reset controls).
- **Dynamic Surface Matching (WCAG-Safe):**
  - **Preset 01 (Orange `#FF4D00` / Ink):** Uses **`E2-emblem-black.svg`** (`#08090B` on `#FF4D00` = `6.02:1` AA) + Ink text `BY (ETINI)²`.
  - **Preset 02 (Paper `#F5F0E8` / Purple):** Uses **`E2-emblem-black.svg`** (`#08090B` on `#F5F0E8` = `17.64:1` AAA) + Ink text `BY (ETINI)²`.
  - **Preset 03 (Lime `#DFFF00` / Ink):** Uses **`E2-emblem-black.svg`** (`#08090B` on `#DFFF00` = `17.57:1` AAA) + Ink text `BY (ETINI)²`.
  - *(If an Ink or Purple full-bleed poster background is added later, automatically swap to `E2-emblem-white.svg`.)*
- **Toggle & Export Rule:**
  - In the live Remix Lab canvas, include a subtle, clearly labeled checkbox in Section 4 (*Decorative Shapes / Attribution*): **`[✓] Show (Etini)² Watermark`** (ON by default) OR keep it fixed in the bottom-right print colophon strip—**AND** if image export (`PNG`/`SVG`) is implemented, **the official `(Etini)²` watermark is always embedded cleanly in the exported composition** using the matching high-contrast official SVG/PNG variant.

#### 3. Promotional Graphics & Social Media Assets
- **Asset:** `Etini-Squared-wordmark-dark.svg` (on Ink `#171717`) or `Etini-Squared-wordmark-light.svg` (on Paper `#F5F0E8`), or corner `E2-emblem-*.svg` (`≥ 40px` wide).
- **Placement:** Bottom-right or bottom-left attribution corner opposite the `PLAY//GROUND` project title; maintains ≥ 15% visual scale hierarchy subordination to `PLAY//GROUND`.

#### 4. Project Showcase Exports (Case Studies, Reels, Video Covers)
- **Placement:** Clean end-card or bottom colophon bar (`A creative experiment by (Etini)².` + `E2-emblem-white.svg` / `E2-emblem-cobalt-accent.svg` on dark `#171717` or `#08090B`).

### Secondary Placement

#### 5. Selected Visual Experiments (Section 04 — Motion Experiments)
- **Usage:** Subtle colophon line in the Section 04 exhibition header/sub-bar (`EXHIBITION 01–06 // BY (ETINI)²`) or micro-stamp in Study 05/06 metadata—never overlaid inside the interactive drag/morph stage where it could obstruct pointer or touch targets.
