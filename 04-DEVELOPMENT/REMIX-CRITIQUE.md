# PLAY//GROUND — Section 05 RemixLab Critique (Variants B & C)

Honest ranked critique of the three weakest issues observed in the built screenshots and code of **Variant B ("The Whole Screen Is the Poster")** and **Variant C ("Your Play, Printed")**, and how the merged implementation fixes each.

---

## Variant B — "The Whole Screen Is the Poster"

1. **Broken narrow-mobile paint (`390×844`) & overlapping attribution** *(Severity: Critical)*  
   In `s6v3-screen-390.png`, the bottom attribution and folded-corner `SAVE` triangle rendered, while the headline and vector pieces failed to appear cleanly inside the `390×844` frame. Additionally, the fixed-size `112px` folded-corner triangle collided with the end of `"A creative experiment by (Etini)²."` on narrow widths.  
   *How the merge fixes it:* Re-computes the viewBox and composition deterministically from real viewport dimensions (with an immediate resize sync and SVG-local `useLayoutEffect`/state guard so nothing mounts blank at `390×844`), scales the folded-corner triangle and bottom-left attribution proportionally for narrow viewports, and reserves a dedicated safe bottom strip so attribution and `SAVE` never collide.

2. **Empty voids and weak hierarchy on wide viewports (`1920×900`)** *(Severity: High)*  
   In `s6v3-screen-1920.png` (`PULSE FORM`), the dominant orange squircle sits near the right edge behind the headline while the upper-left and middle-left quadrants are mostly bare dark Ink. Two small yellow shapes cluster low-center with loose visual tension.  
   *How the merge fixes it:* Replaces pure random column sampling with **balanced quadrant distribution** (dominant piece placed on the opposite horizontal third from any cluster, headline centered vertically or anchored to a clear band, supporting shapes sized relative to `Math.hypot(vw, vh)` so the whole viewport feels intentionally art-directed on both `1920×900` landscape and `390×844` portrait).

3. **Uninformed re-composition & flat single-circle flood** *(Severity: Medium)*  
   Double-clicking re-composed to an unrelated random seed, losing the emotional thread of the rest of PLAY//GROUND. The flood wipe was a single plain expanding circle rather than a rhythmic transition, and holding still on empty space triggered both grow and freeze timers without clearly separating quick tap, grow-hold, and still-freeze.  
   *How the merge fixes it:* Re-composes from the **live `playLog`** (and records Section 05's own grows, morphs, and flings back into the log so the poster literally learns from play). Separates pointer-down hold-to-grow from calm hover-still freeze cleanly, and upgrades the re-compose wipe to a crisp flat **grid-cell flood** paired with staggered elastic piece springs.

---

## Variant C — "Your Play, Printed"

1. **Card-in-a-box silhouette felt small & quiet** *(Severity: High)*  
   In `s6v3-play-1920.png`, the `3:4` Lime sheet sat centered inside large empty dark Ink sidebars. Compared with the full-bleed energy of Sections 02–04, the poster looked like a framed preview rather than a living full-screen scene.  
   *How the merge fixes it:* Discards the boxed `3:4` sheet completely in favor of Variant B's **edge-to-edge `100vw × 100dvh` full-bleed poster canvas**.

2. **Sparse zero-play fallback lacked visual energy** *(Severity: High)*  
   When a visitor scrolled straight down without clicking earlier sections, Variant C dropped to only 6 small scattered shapes on flat Lime (`PLAY//GROUND` at top, huge empty middle third).  
   *How the merge fixes it:* Raises the visual floor for low/zero-play logs: even a calm fallback poster gets a bold scaled dominant mass (`>= 1.8×`), balanced supporting shapes + motifs spanning the screen, and continuous gentle breathing motion at rest so it never looks barren.

3. **Static after entry & shallow feedback loop** *(Severity: Medium)*  
   Once the debris flew in, Variant C only let the dominant shape rock gently; dragging or morphing pieces never fed back into the `playLog`, so re-rolling produced similar feeling posters with no "it is listening to me" loop.  
   *How the merge fixes it:* Merges Variant B's full live toybox (continuous multi-piece drift, press-and-hold grow, click morph, fling off edge, still-freeze shutter flash) AND feeds every Section 05 action (`grow`, `morph`, `fling`) back into the in-memory `playLog` for subsequent re-composes.
