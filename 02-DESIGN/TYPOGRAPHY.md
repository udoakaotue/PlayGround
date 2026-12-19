# PLAY//GROUND — Typography System

**Version:** 1.0
**Project Phase:** Phase 2 — Design
**Status:** Specification Complete (Pending Review before Phase 3/4 Font Embedding)
**Skills Applied:** `.agents/skills/graphic-design-system/SKILL.md`, `.agents/skills/motion-design/SKILL.md`

---

## 1. Selected Typefaces, Licensing & Verified Font Audit

All three proposed typefaces have been verified against Google Fonts and Figma's font catalog:

| Role | Font Family | License | Format / Variable Support | Verified Weights | Verified Italic Support |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Primary Display** | **Syne** | SIL Open Font License 1.1 (Free for commercial & self-hosted WOFF2) | Variable (`wght: 400..800`) + static cuts | `400`, `500`, `600`, `700`, `800` | **NONE** *(Upright only — see Conflict Note below)* |
| **Supporting UI & Body** | **Plus Jakarta Sans** | SIL Open Font License 1.1 (Free for commercial & self-hosted WOFF2) | Variable (`wght: 200..800`) + static cuts | `200`, `300`, `400`, `500`, `600`, `700`, `800` | **Yes** (Full matching `200..800` Italic cuts) |
| **Technical & HUD** | **Space Mono** | SIL Open Font License 1.1 (Free for commercial & self-hosted WOFF2) | Static only | `400`, `700` | **Yes** (`400 Italic`, `700 Italic`) |

### Documented Font Conflict & Proposed Resolution

> **Conflict (Master Spec Section 04):** Section 04 specifies `Syne` as the primary display typeface and notes *"Display typography: Occasionally italicised where appropriate."* However, verified Google Fonts and Figma inventories confirm that **Syne has no native italic font cut**. Relying on browser faux-italic (`font-style: italic` synthesis) distorts Syne's distinctive wide geometric bowls.
>
> **Proposed Resolution:**
> 1. Set `font-synthesis: none;` on `Syne` so browsers never generate ugly faux italics.
> 2. Achieve expressive display contrast in `Syne` through **weight jumps (`500` vs `800`)**, **hollow stroke/outline treatments** (`-webkit-text-stroke: 2px`), **inverted highlight pills**, or **kinetic skew (`transform: skewX(-8deg)`)** used exclusively as a dynamic motion state inside Section 03 (*Type in Motion*).
> 3. Where genuine static editorial italics are desired in subheadings, callouts, or annotations, use **`Plus Jakarta Sans Italic`** or **`Space Mono Italic`**.

---

## 2. Font Roles & Usage Discipline

### 2.1 Syne — Primary Display (`--pg-font-display`)
- **Use for:** `PLAY//GROUND` wordmark, Hero statements (`DESIGNED TO MOVE. BUILT TO PLAY.`), Section headings (`SHAPE LABORATORY`, `TYPE IN MOTION`, `KEEP PLAYING.`), Section 03 kinetic words (`MOVE.`, `BREAK.`, `PLAY.`, `CREATE.`, `REPEAT.`), Interactive Poster default display text.
- **Approved Weights:** `700` (Bold) for section titles & poster headlines; `800` (ExtraBold) for Hero wordmark, Section 03 kinetic words, and Exit closing headline; `600` (SemiBold) sparingly for mid-scale kinetic contrasts.
- **Avoid:** Never use `Syne` below `20px` or for multi-sentence body paragraphs (its wide display geometry reduces long-form scanning speed).

### 2.2 Plus Jakarta Sans — Supporting UI & Body (`--pg-font-body`)
- **Use for:** Supporting descriptions, experiment explanations, instructions, navigation labels (when not indexed), buttons, poster editor controls, accessible helper text.
- **Approved Weights:** `400` (Regular) for body copy; `500` (Medium) for lead descriptions and subtitles; `700` (Bold) for buttons, interactive subheadings, and emphasis; `500 Italic` for subtle editorial notes.
- **Discipline:** Clean, neutral legibility—must support Syne without competing visually.

### 2.3 Space Mono — Technical & Structural Metadata (`--pg-font-mono`)
- **Use for:** Navigation anchor indices (`01 / ENTER`–`06 / EXIT`), section index brackets (`[ 01 // ENTER ]`), live coordinates (`X: 0420 · Y: 0180`), animation status/duration badges (`350ms · power2.out`), sticker micro-labels, viewfinder metadata.
- **Approved Weights:** `400` (Regular) for coordinates & metadata; `700` (Bold) for indices, controls (`RESET`, `RANDOMISE`), and stickers.
- **Required Feature:** Enable `font-variant-numeric: tabular-nums;` on all counters, indices, and coordinate readouts so numbers never jitter horizontally during updates.

---

## 3. Fluid Type Scale (`clamp()`)

All text scales smoothly across viewports using CSS `clamp()`—no rigid fixed pixel jumps between breakpoints.

| Role | CSS Token | Font & Weight | `clamp(min, preferred, max)` | Line-Height | Letter-Spacing | Max Line Length |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| **Hero Display** | `--pg-type-hero` | `Syne 800` | `clamp(3.25rem, 8.5vw, 9rem)` *(52px–144px)* | `0.92` | `-0.035em` | 12–16 ch |
| **Section Heading** | `--pg-type-h2` | `Syne 800/700` | `clamp(2.25rem, 6vw, 6rem)` *(36px–96px)* | `0.98` | `-0.025em` | 18–24 ch |
| **Subheading** | `--pg-type-h3` | `Plus Jakarta Sans 700` | `clamp(1.375rem, 2.8vw, 2.75rem)` *(22px–44px)* | `1.18` | `-0.015em` | 36–48 ch |
| **Lead / Intro Copy** | `--pg-type-lead` | `Plus Jakarta Sans 500` | `clamp(1.125rem, 1.5vw, 1.5rem)` *(18px–24px)* | `1.45` | `-0.01em` | 50–60 ch |
| **Body Copy** | `--pg-type-body` | `Plus Jakarta Sans 400` | `clamp(1rem, 1.1vw, 1.25rem)` *(16px–20px)* | `1.60` | `0em` | 55–68 ch |
| **UI Button / Control** | `--pg-type-ui` | `Plus Jakarta Sans 700` | `clamp(0.875rem, 0.95vw, 1rem)` *(14px–16px)* | `1.10` | `0.02em` | Single line |
| **Technical Label** | `--pg-type-mono` | `Space Mono 700/400` | `clamp(0.75rem, 0.8vw, 0.875rem)` *(12px–14px)* | `1.30` | `0.08em` (uppercase) | Single line |

> **Mobile Wrapping Adjustment Note:** Master Spec Section 04 suggested a `3.5rem` (`56px`) Hero minimum and `0.7rem` (`11.2px`) small label minimum. At `320px–375px` viewports, `PLAY//GROUND` at `56px` in ultra-wide `Syne ExtraBold` overflows horizontally! Lowering the Hero minimum slightly to `3.25rem` (`52px`)—or allowing an intentional line break `PLAY//` + `GROUND` below `420px`—prevents horizontal overflow, while keeping small labels at `≥ 0.75rem` (`12px`) protects mobile readability.

---

## 4. Responsive Wrapping & Hierarchy Rules

1. **Heading Hierarchy (Strict Semantic HTML):**
   - Exactly **one `<h1>`** on the page (`PLAY//GROUND` + Hero statement in Section 01).
   - Each major section (Sections 02–06) uses an **`<h2>`** display title.
   - Individual experiments (01–06 in Section 04) and control panels use **`<h3>`**.
   - Never choose heading tags (`<h1>`–`<h4>`) purely for visual size; decouple semantic tags from CSS type utility classes.
2. **Deliberate Line Breaks:**
   - Hero tagline breaks deliberately across two lines: `DESIGNED TO MOVE.` / `BUILT TO PLAY.`
   - Use `text-wrap: balance;` on multi-word section headings and `text-wrap: pretty;` on body copy to avoid single-word orphans.
3. **Viewport Safety:**
   - All display headings use `max-width: 100%; overflow-wrap: break-word;` (with explicit `<wbr>` after `PLAY//` so narrow screens break cleanly at `PLAY//` / `GROUND` rather than mid-word).

---

## 5. Kinetic Typography Rules & Accessibility

### 5.1 Approved Kinetic Treatments
1. **Masked Line/Word Reveals (Sections 01, 03, 06):** Wrap visual lines in `overflow: hidden` mask containers; animate inner spans from `translateY(110%)` → `translateY(0%)` (`550ms power4.out`, `40ms` line stagger).
2. **Variable Weight & Stretch Shifts (Section 03 — *Type in Motion*):** Animate `Syne`'s variable `wght` axis (`500 → 800`) or horizontal `scaleX(1 → 1.14)` on hover/focus/click/scroll without shifting surrounding document flow (reserve box dimensions or animate GPU `transform`).
3. **Interactive Split-Word / Alternate Style States (Section 03 & Study 03 — *Type Shift*):** Hovering, focusing, or clicking `MOVE.`, `BREAK.`, `PLAY.`, `CREATE.`, `REPEAT.` toggles between filled Paper, hollow Lime stroke (`-webkit-text-stroke: 2px #DFFF00; color: transparent`), rotated/staggered glyph bounce, or kinetic slant (`skewX(-8deg)`).
4. **Scroll-Linked Horizontal Drift (Section 03):** Subtle opposite-direction horizontal parallax (`±4%` to `±8%` viewport width) on alternating display rows (`MOVE. BREAK.` ← / → `PLAY. CREATE. REPEAT.`), scrubbed gently on scroll.

### 5.2 Strict Accessibility Requirements for Kinetic Text
- **Never break the accessibility tree:** Whenever text is visually split into character/word `<span>` nodes for kinetic animation:
  - Place `aria-hidden="true"` on the decorative split-letter wrapper.
  - Keep the full, unsplit semantic phrase in an adjacent visually hidden `<span class="sr-only">` (or on the heading via `aria-label` when appropriate) so screen readers announce `"MOVE. BREAK. PLAY."` smoothly instead of spelling `"M O V E"`.
- **No unreadable motion:** Never animate display typography so continuously or rapidly that a visitor cannot read the headline at rest.
- **Reduced Motion (`prefers-reduced-motion: reduce`):** Disable scroll-linked horizontal drift, letter bounces, and skews; render headlines at their final legible state (or a subtle `180ms` opacity fade only).

---

## 6. Performance & Self-Hosting Guidelines (For Phase 4)

- **Format:** Self-host subsetted **WOFF2** files (`Syne` variable, `Plus Jakarta Sans` variable, `Space Mono` static 400/700) in `03-ASSETS/typography/` during Phase 3/4 to eliminate external font latency and ensure offline/deterministic rendering.
- **Loading Strategy:** Preload `Syne` WOFF2 (Hero display) and `Plus Jakarta Sans` WOFF2; apply `font-display: swap;` with calibrated metric-matched fallback stacks to keep Cumulative Layout Shift (CLS) `< 0.05`.
