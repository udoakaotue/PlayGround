# PLAY//GROUND

**DESIGNED TO MOVE. BUILT TO PLAY.**

An experimental 2D interactive motion-design website exploring kinetic typography, flat vector geometry, scroll-driven choreography, physics toys, and a live generative poster built from your own play.

A creative experiment by **(Etini)²**.

---

## Sections

| # | Route | Section | Highlights |
|---|---|---|---|
| 01 | `/#enter` | **The Entrance** | Editorial hero, Syne wordmark, flat geometric composition |
| 02 | `/#play` | **Shape Laboratory** | Scroll-scrubbed motion film with persistent cast & 12-anchor morphs |
| 03 | `/#type` | **Type in Motion** | Interactive kinetic beats (`MOVE IT.`, `BREAK IT.`, `PLAY WITH IT.`, `MOTION`, `TYPE`) |
| 04 | `/#experiment` | **Motion Experiments** | Seven tactile studies (`STRETCH`, `ORBIT`, `SHIFT`, `FIELD`, `DROP` w/ lazy Matter.js, `FLIP`, `MORPH` kaleidoscope) |
| 05 | `/#remix` | **Remix Lab** | Full-screen generative poster assembled from your in-memory `playLog`, hold-to-grow, morph, fling, freeze, folded-corner 2× PNG export |
| 06 | `/#exit` | **The Exit** | Closing `PLAY//GROUND` wordmark, profile links, `(Etini)²` attribution & 2.5s replay-to-top |

## Stack

- **React 19 + TypeScript + Vite 6**
- **GSAP 3.15.1** (`ScrollTrigger`, `SplitText`, `EasePack`, `Draggable`, `InertiaPlugin`)
- **Matter.js** (lazily imported only in Section 04's `DROP` experiment)
- **Self-hosted `.woff2` fonts** (`Syne`, `Plus Jakarta Sans`, `Space Mono`) — zero external requests

## Local Development

```bash
cd 04-DEVELOPMENT
npm ci
npm run dev      # http://localhost:5173/
npm run typecheck
npm run build    # Type-checks and builds production bundle into dist/
npm run preview  # Serves dist/ locally for final verification
```

## Environment Variables

Copy `.env.example` to `.env` if needed. The site works cleanly with all variables unset:

- `VITE_SITE_URL` — Public site URL (no trailing slash) for metadata.
- `VITE_PORTFOLIO_URL` — Optional creator portfolio URL shown in Section 06 (omitted when unset).
- `VITE_E2E` — Set to `1` only for automated E2E test runs to enable in-memory `playLog` hooks.

## Privacy & Attribution

- All interactions and the in-memory `playLog` stay strictly inside the visitor's browser tab (zero cookies, zero analytics, zero network uploads).
- Original unmodified **(Etini)²** branding and attribution appear on the site and exported posters.

## License

All rights reserved — © (Etini)². See `LICENSE` and `THIRD-PARTY-NOTICES.md`.
