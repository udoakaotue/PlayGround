# PLAY//GROUND — Typography Assets Documentation

**Phase:** Phase 3 — Asset Production
**Status:** Verified Local WOFF2 Font Package (Ready for Phase 4 Integration)
**Source Specification:** `02-DESIGN/TYPOGRAPHY.md`

---

## 1. Hosted Font Files & Licensing

All three font families are licensed under the **SIL Open Font License, Version 1.1** (free for personal, commercial, and self-hosted web use). All files were obtained directly from Google Fonts' official `fonts.gstatic.com` CDN using `latin` subset WOFF2 compression and verified for valid `wOF2` headers.

| Family | Local File | Format | Weight(s) | Style | Subset | Size | License | Official Source URL |
| :--- | :--- | :---: | :--- | :--- | :---: | ---: | :---: | :--- |
| **Syne** | `syne/syne-var-400-800-latin.woff2` | WOFF2 (Variable) | `400–800` | `normal` *(upright only)* | `latin` | 33.8 KB (34,608 B) | SIL OFL 1.1 | `https://fonts.gstatic.com/s/syne/v24/8vIH7w4qzmVxm2BL9A.woff2` |
| **Plus Jakarta Sans** | `plus-jakarta-sans/plus-jakarta-sans-var-400-800-latin.woff2` | WOFF2 (Variable) | `400–800` | `normal` | `latin` | 26.7 KB (27,348 B) | SIL OFL 1.1 | `https://fonts.gstatic.com/s/plusjakartasans/v12/LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko20yw.woff2` |
| **Plus Jakarta Sans** | `plus-jakarta-sans/plus-jakarta-sans-var-400-700-italic-latin.woff2` | WOFF2 (Variable) | `400–700` | `italic` | `latin` | 28.9 KB (29,600 B) | SIL OFL 1.1 | `https://fonts.gstatic.com/s/plusjakartasans/v12/LDIuaomQNQcsA88c7O9yZ4KMCoOg4Koz4y6qhA.woff2` |
| **Space Mono** | `space-mono/space-mono-400-latin.woff2` | WOFF2 (Static) | `400` | `normal` | `latin` | 16.1 KB (16,520 B) | SIL OFL 1.1 | `https://fonts.gstatic.com/s/spacemono/v17/i7dPIFZifjKcF5UAWdDRYEF8RQ.woff2` |
| **Space Mono** | `space-mono/space-mono-400-italic-latin.woff2` | WOFF2 (Static) | `400` | `italic` | `latin` | 17.9 KB (18,300 B) | SIL OFL 1.1 | `https://fonts.gstatic.com/s/spacemono/v17/i7dNIFZifjKcF5UAWdDRYERMR3K_.woff2` |
| **Space Mono** | `space-mono/space-mono-700-latin.woff2` | WOFF2 (Static) | `700` | `normal` | `latin` | 16.3 KB (16,724 B) | SIL OFL 1.1 | `https://fonts.gstatic.com/s/spacemono/v17/i7dMIFZifjKcF5UAWdDRaPpZUFWaHg.woff2` |
| **Space Mono** | `space-mono/space-mono-700-italic-latin.woff2` | WOFF2 (Static) | `700` | `italic` | `latin` | 18.2 KB (18,640 B) | SIL OFL 1.1 | `https://fonts.gstatic.com/s/spacemono/v17/i7dSIFZifjKcF5UAWdDRYERE_FeqHCSR.woff2` |

**Total Font Payload (All 3 Families Combined):** `158.0 KB` (`161,740 bytes`).

---

## 2. Verified Glyph & Character Coverage

Every WOFF2 file covers the official Google Fonts `latin` Unicode range:
`U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD`

Confirmed coverage for project-critical glyphs:
- **Project Wordmark:** `PLAY//GROUND` (`U+0041–U+005A`, solidus `/` `U+002F`)
- **Creator Attribution:** `(Etini)²` (`(` `U+0028`, `)` `U+0029`, superscript two `²` `U+00B2`)
- **Typography & Punctuation:** En/em dashes (`–`, `—`), middle dot (`·` `U+00B7`), brackets (`[`, `]`), ellipsis (`…`), degree (`°` `U+00B0`), multiplication (`×` `U+00D7`), minus (`−` `U+2212`), up/down arrows (`↑`, `↓`).
- **Directional & UI Icons (`↗`, `↘`, `→`, `↺`, `✦`):** Supplied as crisp standalone vector SVGs under `03-ASSETS/motifs/arrows/` and `03-ASSETS/motifs/symbols/` so rendering never depends on system fallback fonts.

---

## 3. Compliance Notes (For Phase 4 Implementation)

1. **No Fabricated Syne Italic:** `Syne` does not publish a native italic cut. Phase 4 CSS must apply `font-synthesis: none;` on `Syne` and use weight shifts (`500 → 800`), stroke outlines, or dynamic `skewX(-8deg)` kinetic states per `02-DESIGN/TYPOGRAPHY.md`.
2. **Tabular Numerals:** Apply `font-variant-numeric: tabular-nums;` on `Space Mono` indices, timers, and coordinate readouts.
3. **Preload Priority:** Preload `syne-var-400-800-latin.woff2` and `plus-jakarta-sans-var-400-800-latin.woff2` with `font-display: swap;` during Phase 4 setup (CSS `@font-face` implementation is deferred to Phase 4).
