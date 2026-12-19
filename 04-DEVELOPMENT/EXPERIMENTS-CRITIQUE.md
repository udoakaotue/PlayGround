# PLAY//GROUND — Section 04 Honest Critique (Before Stage 5 Follow-Up Refinements)

Audited directly from live `1920×900` (`stage5-exp-1920-sheet.png`) and `390×844` (`stage5-exp-390-sheet.png`) captures against the 8-point craft checklist (weight & timing, self-teaching, readability, contrast, no popping, transition polish, variety & rhythm, mobile ergonomics).

---

## 1. STRETCH (`01` — Elastic Soft-Body Object)
1. **Verb-vs-blob composition imbalance & passive idle presence:** At rest (`E1 STRETCH — REST`), `STRETCH` sits pinned high near the top while a single static circle sits small in the middle of a vast Orange field (`1920×900`), leaving too much empty gap and making the blob look like a flat fried-egg bullseye rather than a weighty elastic toy waiting to be stretched.
2. **Floaty spring damping & weak hover feedback:** With `stiffness: 62, damping: 7.4`, pointer follow lags gently without a crisp tactile "grab-stretch-snap" anticipation or hover squash hint when the cursor enters the blob, and on `pointerdown` it pulls linearly to the cursor without rubbery resistance or multi-lobe jiggle on rebound.
3. **Abrupt start/stop on entry & exit:** Entering from the Grid-Cell Mask (`66.5%`), the blob snaps directly to rest with minimal elastic arrival weight, and the verb only subtly scales `0.92 → 1`.

**Planned Fixes:** Enlarge and ground the soft-body blob with higher-tension spring physics (`stiffness: 110, damping: 9.5`), rubbery drag tension + impact squash/rebound harmonics, a distinct hover "swell & lean" cue on the blob itself, and tighten vertical composition so `STRETCH` + blob lock together cleanly on desktop and portrait `390×844` without ever obscuring the letters.

---

## 2. ORBIT (`02` — Harmonic Pendulum-Wave Loop)
1. **Dots visually cross behind and overlap `ORBIT` letters:** In both `1920×900` (`E2 ORBIT — REST`) and `390×844` (`E2 ORBIT — MID`), dots with `minR = 0.16` pass directly over the `O`, `R`, and `I` glyphs, muddying readability and breaking the "never covered by shapes" rule.
2. **Abrupt direction reversal on click/tap:** Clicking multiplies `orbitState.direction *= -1` instantaneously, causing dots to snap backward in a single frame instead of decelerating smoothly through zero velocity and accelerating in reverse.
3. **Weak hover affordance & untestable live clock:** Hovering gives zero visual feedback (no subtle orbital ring expansion or speed hint), and the continuously advancing clock had no test-only freeze hook for pixel-accurate state parity verification.

**Planned Fixes:** Push the inner orbital radius safely outside `ORBIT`'s letter bounding zone (using an elliptical clear-zone exclusion around `ORBIT` so dots orbit gracefully *around* the word, never over it!), ease angular velocity smoothly (`targetSpeed` damped spring) on tap reversal so direction changes feel weighty and inertial, add subtle hover radial expansion (`gsap.quickTo`), and expose a clean test-only clock freeze hook (`window.__PG_TEST_HOOK__`).

---

## 3. SHIFT (`03` — Variable-Weight Type Shift)
1. **Accent bars feel bolted-on and pointer interaction is too timid:** The two thin horizontal bars above/below `SHIFT` drift slightly sideways on pointer move, which feels generic and disconnected from the typographic weight shift itself.
2. **Weight swap pops mid-transition rather than visibly morphing:** `fontWeight` flips from `800 → 500` in a single hidden callback while `SHIFT` is clipped offscreen, wasting the locally hosted true variable `Syne` weight axis (`wght 400–800`) that could smoothly animate weight on hover and arrival!
3. **State pacing & `SNAP` pill transition feel snappy-abrupt:** Transitioning to `SNAP` (`Ink` on `Lime` pill) fades the pill background in late instead of scaling a sharp architectural Lime backing block smoothly behind the word.

**Planned Fixes:** Animate `Syne`'s real `fontWeight` axis (`400 ↔ 800`) smoothly on hover (desktop hint!) and on word arrival, animate the Lime pill block with a crisp horizontal `scaleX` wipe behind `SNAP`, tighten word pacing (`0.42s` total rhythm with clean hold), and add subtle opposing bar compression/expansion synced to weight shifts.

---

## 4. FIELD (`04` — Parallax Field + Magnetic Cursor Grid)
1. **Colour shifts pop abruptly in `pointermove`:** Setting `item.el.style.backgroundColor` and `opacity` directly inside `onFieldPointerMove` causes hard binary colour jumps as the cursor crosses the radius threshold instead of smooth easing!
2. **Weak resting contrast & subtle center overlap with `FIELD`:** Resting shapes sit at `opacity: 0.16` (almost washed-out grey) and the center grid cells sit right behind the `FIELD` verb, competing with letter legibility during bright ripples (`E4 FIELD — RIPPLE` on `390×844` shows pink shapes directly touching `F` and `D`).
3. **Monotonous pointer behaviour (feels close to MORPH):** Both `FIELD` and `MORPH` track `(nx, ny)` cursor position linearly; `FIELD` needs a much more tactile magnetic dipole feel (shapes orienting like compass needles + elastic ripple decay + smooth CSS colour/opacity transitions).

**Planned Fixes:** Add smooth CSS transitions (`background-color 0.24s ease, opacity 0.24s ease`) on `.pg-exp-field-shape` so colour activation never pops, clear a clean negative-space island behind the `FIELD` verb (dimming/parting the 2–4 centermost cells cleanly around `FIELD` so the verb stays 100% unobstructed even mid-ripple!), and use oriented elongated pill/bar needles mixed with circles so magnetic field rotation reads unmistakably!

---

## 5. FLIP (`05` — Colour Flip Grid-Cell Flood)
1. **Single-cell hover preview can feel disconnected and mid-flood transition lacked rhythm:** Before our midpoint polish, `FLIP` stayed dark Ink during the Ink flood; additionally, after clicking, all cells vanish instantaneously (`scale: 0`) on the exact frame the backdrop updates, which occasionally shows a micro-seam if the next hover cell starts immediately.
2. **Grid cell hairline seams on fractional viewports:** `width: calc(100% + 1px)` can still expose subtle Pink lines between rows during rapid stagger sweeps (visible in `E5 FLIP — MID FLOOD` on `1920×900` right side!).
3. **Lacks kinetic verb response:** Clicking floods the background, while the `FLIP` word itself stays completely static except for its colour swap — missing a crisp physical punch/squash synced to the wave passing through center!

**Planned Fixes:** Oversize `.pg-exp-flip-cell` cleanly (`inset: -1px` via `width: calc(100% + 2px); height: calc(100% + 2px)`) to eliminate every subpixel grid hairline, add a crisp `scale` punch & elastic settle on `FLIP` timed right as the flood wave crosses center, and smooth hover preview entrance/exit so hovering feels liquid and responsive.

---

## 6. MORPH (`06` — Kaleidoscopic 12-Anchor SVG Morph)
1. **Verb `MORPH` gets overlapped by the central Orange/Lime morph shape:** In both `1920×900` and `390×844` (`E6 MORPH — REST` and `6 FOLDS`), the central bright shape sits directly behind the middle `O` and `R` of `MORPH`, reducing contrast (especially when Lime `#DFFF00` or Paper `#F5F0E8` lands behind Paper `MORPH`!).
2. **Colour changes pop instantly on click:** While the SVG `d` path morphs smoothly over `0.55s`, `setAttribute('fill', centerFill)` snaps immediately on frame 0 instead of interpolating smoothly with `lerpHexColor` alongside the morph!
3. **Kaleidoscope fold arms pop in from `(0, 0)` with no radial stagger:** Changing `4 → 6 → 8` folds moves all arms simultaneously with the same delay, feeling mechanical rather than blossoming like a physical kaleidoscope.

**Planned Fixes:** Guarantee **WCAG-safe readability** for `MORPH` by framing the kaleidoscopic mandala cleanly around `MORPH` (outer ring radius clearing the verb, and replacing the bright central blob behind the letters with a subtle dark Ink halo / smaller low-contrast inner ring OR placing `MORPH` cleanly in the upper/lower anchor band with the full radiant kaleidoscope hero centered below/around it — zero bright shapes covering Paper letters!), interpolate **fill colours smoothly via `lerpHexColor`** synchronized with `proxy.t` during every morph, and stagger arm blossom (`0.03s` per arm) for liquid kaleidoscopic symmetry!

### Why the Previous Critique Missed MORPH's Core Structural & Visual Failures (Stage 5 Redesign Audit Note)
1. **Audited zoomed-out static thumbnails instead of live full-resolution geometry:** In the 23-frame contact sheet (`stage5-exp-1920-sheet.png`), `MORPH` was inspected at a single static `Circle` frame at small thumbnail scale, which hid the SVG transform-order bug (`transform="translate(-120 -120) scale(0.46)"` instead of `scale(0.46) translate(-120 -120)`). That reversed order shifted every arm `(-64.8, -64.8)` and the center shape `(-28.8, -28.8)` up and to the left of `(400, 350)` — making the entire mandala sit off-axis from `MORPH`, leaving the right side empty, and pushing the top two shapes above `y = 0` of `viewBox="0 0 800 640"` where default SVG `overflow: hidden` sliced them flat.
2. **Missed the lack of an idle morph loop and true mirror symmetry:** The critique focused on click-time colour popping and arm stagger, missing that at rest nothing was visibly morphing at all (zero continuous morph cycle) and that 1 ring of 4–8 identical un-mirrored shapes (`no scale(-1, 1)`) read as a loose scatter of stars rather than a dense, multi-ring mirrored kaleidoscope.

---

## 7. Cross-Experiment Transition Audit
1. **Transition `03 → 04` (Diagonal Polygon Wipe) looks like a small bottom-left rectangle:** In `T3->4 POLYGON WIPE`, animating `polygon(0% 100%, 0% 100%, 0% 100%, 0% 100%)` to `polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)` interpolates each corner linearly so it expands as a rigid axis-aligned rectangle from the bottom-left corner rather than a dramatic diagonal sweep! Fix: animate a true diagonal 4-point curtain (`polygon(0% 100%, 0% 100%, 0% 100%, 0% 100%)` → intermediate diagonal → full cover, OR angled diagonal wipe `polygon(-40% 100%, 0% 100%, 0% 100%, -40% 100%)` → `polygon(0% 0%, 140% 0%, 100% 100%, -40% 100%)`)!
2. **Transition `02 → 03` (Sliced Strips) starts with tiny edge peeks:** In `T2->3 SLICED STRIPS`, `yPercent: ±102` leaves 1px gaps between adjacent columns on subpixel widths. Fix: oversize `.pg-exp-slice-col` width by `+2px` (`width: calc(100% + 2px)`) and overlap outgoing `ORBIT` fade cleanly with the incoming Purple strips!
3. **Transition `04 → 05` (Grid Cells) & New `DROP` Transitions:** Adding **Experiment 05 (`DROP`)** between `FIELD` and `FLIP` introduces our new reusable **`createDropSplashTransition`** (heavy Ink circle drops from top, squashes at bottom center, and splashes Ink full-screen via expanding `clip-path`), followed by the `center-out` 2D Grid-Cell Wipe into `FLIP` — keeping every transition full-screen, overlapping, and non-repeating!
