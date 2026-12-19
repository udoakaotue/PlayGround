# PLAY//GROUND — Stage 7 Research Note (Section 06: The Exit)

## 1. End-of-Film Design Decisions
- **Closing frame, not a footer:** Many experimental web studios (e.g., Obys, Active Theory, Studio Feixen) end scroll-driven experiences with a single calm, full-screen composition that echoes the opening frame instead of dropping into a dense corporate sitemap.
- **Circular loop with Section 01:** The prepared `createPosterFoldExitTransition` peels the Ink closing scene up over Section 05's full-screen poster, collapsing focus onto the `//` motif and re-assembling the giant **`PLAY//GROUND`** wordmark alongside the opening tagline (**`DESIGNED TO MOVE. BUILT TO PLAY.`**).
- **One restrained play layer:** Each letter of `PLAY//GROUND` sits inside its own interactive wrapper (never fighting the scrubbed entry envelope) and softly pushes away from the pointer / pops on tap, recalling Section 03's tactile typography without overwhelming the calm finale.
- **Custom 2.5s eased replay scroll:** Native `window.scrollTo({ behavior: 'smooth' })` ignores duration control across browsers. Clicking the `(Etini)²` emblem or the flat Lime replay shape runs a cancellable `2500ms` cubic ease-in-out `requestAnimationFrame` scroll back to `top: 0` (instant under `prefers-reduced-motion`).

## 2. Spec Overrides (Hard Rules Win)
`02-DESIGN/WIREFRAMES.md` listed a `[ 06 // EXIT ]` index label, a supporting sentence (*"The playground doesn't end here."*), and a horizontal divider rule with a conventional footer row. Per Stage 7 Hard Rules:
- Removed the `[ 06 // EXIT ]` technical label and Space Mono completely.
- Removed the conventional divider/footer chrome; promoted **LinkedIn**, **GitHub**, and optional **Portfolio** (`VITE_PORTFOLIO_URL`) directly into large flat typographic artwork links.
- Combined the replay trigger cleanly onto the `(Etini)²` attribution emblem and one flat Lime replay shape (`↑`).
