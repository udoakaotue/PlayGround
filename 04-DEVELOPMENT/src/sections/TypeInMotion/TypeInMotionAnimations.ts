import { gsap, REDUCED_MOTION_QUERY } from '@/animations/gsap';
import {
  createTypeInteractions,
  type PointerEchoSignal,
} from './TypeInMotionInteractions';

export interface TypeInMotionSubTimeline {
  readonly timeline: gsap.core.Timeline;
  readonly updateFrame: (localP: number, scrollVelocity: number) => void;
  readonly cleanup: () => void;
}

/**
 * Builds Section 03 (Type in Motion) as a pure composable GSAP Timeline spanning
 * local progress `0.00 -> 1.00` (mapped to `0.545 -> 1.000` in MasterStage).
 *
 * Separation guarantee:
 * - This timeline ONLY animates outer scroll-owned elements (`moveWord`, `.pg-t-char-wrap`,
 *   `beatBreak`, `.pg-t-break-band`, `echoWrap`, `.pg-t-wshape`, `windowLetters`, `windowOpener`).
 * - Beat-specific user interactions live in `TypeInMotionInteractions.ts` and ONLY write to
 *   dedicated inner interaction layers, strictly gated to each beat's live readable window.
 */
export function buildTypeInMotionSubTimeline(
  stageEl: HTMLElement,
  compactScale: number,
): TypeInMotionSubTimeline {
  const q = (sel: string) => stageEl.querySelector<HTMLElement>(sel);
  const qa = (sel: string) => Array.from(stageEl.querySelectorAll<HTMLElement>(sel));

  const surfacePaper = q('[data-t="surface-paper"]');
  const surfacePurple = q('[data-t="surface-purple"]');
  const surfaceInkEcho = q('[data-t="surface-ink-echo"]');

  const beatMove = q('[data-t="beat-move"]');
  const beatBreak = q('[data-t="beat-break"]');
  const beatPlay = q('[data-t="beat-play"]');
  const beatEcho = q('[data-t="beat-echo"]');
  const beatWindow = q('[data-t="beat-window"]');

  const moveWord = q('[data-t="move-word"]');
  const moveChars = qa('[data-t-char="move"]');
  const breakBandsWrap = q('[data-t="break-bands"]');
  const breakInteractive = q('[data-t="break-interactive"]');
  const breakBands = qa('[data-break-band]');
  const playChars = qa('[data-t-char="play"]');
  const echoWrap = q('[data-t="echo-wrap"]');
  const echoLayers = qa('[data-echo-layer]');
  const windowLetters = stageEl.querySelector<SVGGElement>('[data-t="window-letters"]');
  const windowOpener = stageEl.querySelector<SVGCircleElement>('[data-t="window-opener"]');
  const windowShapes = qa('[data-wshape]');

  const s = compactScale;

  // ------------------------------------------------------------------
  // Deterministic Initial State (unchanged scroll choreography)
  // ------------------------------------------------------------------
  gsap.set([surfacePaper, surfacePurple, surfaceInkEcho], { autoAlpha: 0 });
  gsap.set([beatMove, beatBreak, beatPlay, beatEcho, beatWindow], { autoAlpha: 0 });
  gsap.set(moveWord, { scale: 0.34, y: '34vh' });
  gsap.set(moveChars, { y: '18vh', autoAlpha: 0 });
  gsap.set(breakBands, { xPercent: 0, yPercent: 0 });
  gsap.set(playChars, { y: '36vh', scaleX: 0.72, scaleY: 1.28, autoAlpha: 0 });
  gsap.set(echoWrap, { scale: 0.72, y: '18vh', autoAlpha: 0 });
  gsap.set(echoLayers, { x: 0, y: 0, opacity: 0 });
  if (windowOpener) windowOpener.setAttribute('r', '0');

  const tl = gsap.timeline({ defaults: { ease: 'none' } });

  // ======================================================================
  // BEAT 1 — MOVE IT. (0.00 -> 0.20)
  // ======================================================================
  tl.set(beatMove, { autoAlpha: 1 }, 0);
  tl.to(
    moveWord,
    {
      scale: 1,
      y: 0,
      duration: 0.065,
      ease: 'power3.out',
    },
    0,
  );
  tl.to(
    moveChars,
    {
      y: 0,
      autoAlpha: 1,
      duration: 0.06,
      stagger: 0.004,
      ease: 'slow(0.55, 0.72, false)',
    },
    0.004,
  );
  tl.to(
    moveChars,
    {
      y: '-34vh',
      autoAlpha: 0,
      duration: 0.045,
      stagger: 0.003,
      ease: 'power3.in',
    },
    0.148,
  );
  tl.set(beatMove, { autoAlpha: 0 }, 0.198);

  // ======================================================================
  // BEAT 2 — BREAK IT. (0.20 -> 0.40) on Paper #F5F0E8
  // Separate `set(autoAlpha: 1)` + `fromTo(clipPath)` guarantees reversible
  // opacity/visibility across unlimited forward/reverse scrub passes!
  // ======================================================================
  tl.set(surfacePaper, { autoAlpha: 1 }, 0.185);
  tl.fromTo(
    surfacePaper,
    { clipPath: 'circle(0% at 50% 50%)' },
    {
      clipPath: 'circle(155% at 50% 50%)',
      duration: 0.036,
      ease: 'power2.inOut',
      immediateRender: false,
    },
    0.185,
  );
  tl.fromTo(
    beatBreak,
    { autoAlpha: 0, scale: 0.88, y: '10vh' },
    {
      autoAlpha: 1,
      scale: 1,
      y: 0,
      duration: 0.036,
      ease: 'power3.out',
      immediateRender: false,
    },
    0.202,
  );
  tl.to(beatBreak, { autoAlpha: 0, duration: 0.018 }, 0.384);

  // ======================================================================
  // BEAT 3 — PLAY WITH IT. (0.40 -> 0.60) on Purple #7038FF
  // ======================================================================
  tl.set(surfacePurple, { autoAlpha: 1 }, 0.388);
  tl.fromTo(
    surfacePurple,
    { clipPath: 'circle(0% at 50% 50%)' },
    {
      clipPath: 'circle(155% at 50% 50%)',
      duration: 0.036,
      ease: 'power2.inOut',
      immediateRender: false,
    },
    0.388,
  );
  tl.set(beatPlay, { autoAlpha: 1 }, 0.4);
  tl.to(
    playChars,
    {
      y: '-4vh',
      scaleX: 0.86,
      scaleY: 1.18,
      autoAlpha: 1,
      duration: 0.036,
      stagger: 0.0028,
      ease: 'power2.out',
    },
    0.405,
  )
    .to(
      playChars,
      {
        y: '1.5vh',
        scaleX: 1.24,
        scaleY: 0.78,
        duration: 0.014,
        stagger: 0.0024,
        ease: 'power2.in',
      },
      0.44,
    )
    .to(
      playChars,
      {
        y: 0,
        scaleX: 1,
        scaleY: 1,
        duration: 0.032,
        stagger: 0.0024,
        ease: 'back.out(2.2)',
      },
      0.454,
    );
  tl.to(
    playChars,
    {
      y: '-30vh',
      autoAlpha: 0,
      duration: 0.032,
      stagger: 0.002,
      ease: 'power2.in',
    },
    0.562,
  );
  tl.set(beatPlay, { autoAlpha: 0 }, 0.6);

  // ======================================================================
  // BEAT 4 — MOTION (0.60 -> 0.80) on Ink #171717
  // ======================================================================
  tl.set(surfaceInkEcho, { autoAlpha: 1 }, 0.588);
  tl.fromTo(
    surfaceInkEcho,
    { clipPath: 'circle(0% at 50% 50%)' },
    {
      clipPath: 'circle(155% at 50% 50%)',
      duration: 0.034,
      ease: 'power2.inOut',
      immediateRender: false,
    },
    0.588,
  );
  tl.set(beatEcho, { autoAlpha: 1 }, 0.6);
  tl.to(
    echoWrap,
    {
      scale: 1,
      y: 0,
      autoAlpha: 1,
      duration: 0.048,
      ease: 'power3.out',
    },
    0.606,
  );
  tl.to(echoWrap, { scale: 1.05, duration: 0.11, ease: 'none' }, 0.654);
  tl.to(
    echoWrap,
    {
      scale: 1.18,
      y: '-18vh',
      autoAlpha: 0,
      duration: 0.036,
      ease: 'power2.in',
    },
    0.764,
  );
  tl.set(beatEcho, { autoAlpha: 0 }, 0.802);

  // ======================================================================
  // BEAT 5 — WINDOW (0.80 -> 1.00)
  // ======================================================================
  tl.fromTo(
    beatWindow,
    { autoAlpha: 0 },
    { autoAlpha: 1, duration: 0.024, immediateRender: false },
    0.796,
  );

  if (windowShapes[0]) {
    tl.fromTo(
      windowShapes[0],
      { xPercent: -15, yPercent: 18, scale: 1 },
      { xPercent: 32, yPercent: -14, scale: 1.12, duration: 0.14, ease: 'none', immediateRender: false },
      0.8,
    ).to(windowShapes[0], { xPercent: -35, yPercent: -32, scale: 0.72, duration: 0.06, ease: 'power2.out' }, 0.94);
  }
  if (windowShapes[1]) {
    tl.fromTo(
      windowShapes[1],
      { xPercent: 18, yPercent: -22, scale: 1 },
      { xPercent: -24, yPercent: 12, scale: 1.08, duration: 0.14, ease: 'none', immediateRender: false },
      0.8,
    ).to(windowShapes[1], { xPercent: 62, yPercent: -34, scale: 0.68, duration: 0.06, ease: 'power2.out' }, 0.94);
  }
  if (windowShapes[2]) {
    tl.fromTo(
      windowShapes[2],
      { xPercent: 12, yPercent: 24, rotation: -18 },
      { xPercent: -30, yPercent: -10, rotation: 32, duration: 0.14, ease: 'none', immediateRender: false },
      0.8,
    ).to(windowShapes[2], { xPercent: 42, yPercent: 44, rotation: 14, scale: 0.65, duration: 0.06, ease: 'power2.out' }, 0.94);
  }
  if (windowShapes[3]) {
    tl.fromTo(
      windowShapes[3],
      { xPercent: -24, yPercent: -10, scale: 0.95 },
      { xPercent: 22, yPercent: 8, scale: 1.14, duration: 0.14, ease: 'none', immediateRender: false },
      0.8,
    ).to(windowShapes[3], { xPercent: -52, yPercent: 42, scale: 0.68, duration: 0.06, ease: 'power2.out' }, 0.94);
  }

  if (windowLetters) {
    tl.fromTo(
      windowLetters,
      { scale: 0.92, transformOrigin: '600px 350px' },
      { scale: 1.06, duration: 0.13, ease: 'none', immediateRender: false },
      0.805,
    );
  }

  if (windowOpener) {
    const openProxy = { r: 0 };
    tl.to(
      openProxy,
      {
        r: 920,
        duration: 0.095,
        ease: 'power2.inOut',
        onUpdate: () => {
          windowOpener.setAttribute('r', openProxy.r.toFixed(1));
        },
      },
      0.89,
    );
  }

  // ------------------------------------------------------------------
  // Beat 4 Unified Echo Composer (Scroll Velocity + Pointer Drag/Swipe Velocity)
  // ------------------------------------------------------------------
  const echoQuick = echoLayers.map((el) => ({
    depth: Number(el.dataset.echoDepth ?? 1),
    qy: gsap.quickTo(el, 'y', { duration: 0.24, ease: 'power3.out' }),
    qx: gsap.quickTo(el, 'x', { duration: 0.24, ease: 'power3.out' }),
    qop: gsap.quickTo(el, 'opacity', { duration: 0.22, ease: 'power2.out' }),
  }));

  let lastLocalP = 0;
  let lastScrollVel = 0;
  let scrollIdleTimer: number | null = null;

  const applyEchoTrails = (
    localP: number,
    scrollVelocity: number,
    ptr: PointerEchoSignal,
  ) => {
    const inEchoBeat = localP >= 0.6 && localP <= 0.8;
    if (!inEchoBeat) {
      for (const eq of echoQuick) {
        eq.qy(0);
        eq.qx(0);
        eq.qop(0);
      }
      return;
    }

    // 1. Scroll velocity contribution (existing behaviour preserved)
    const clampedVel = Math.max(-2200, Math.min(2200, scrollVelocity));
    const velNorm = clampedVel / 950;
    const movePhase =
      localP < 0.652
        ? (0.652 - localP) / 0.052
        : localP > 0.76
          ? -((localP - 0.76) / 0.04)
          : 0;
    const combinedScroll = Math.abs(velNorm) > 0.08 ? velNorm : movePhase * 0.55;
    const scrollIntensity = Math.min(1, Math.abs(combinedScroll));

    // 2. Pointer drag / swipe contribution (trails opposite to drag direction & velocity)
    const clampedPtrVx = Math.max(-1800, Math.min(1800, ptr.velX));
    const clampedPtrVy = Math.max(-1200, Math.min(1200, ptr.velY));
    const ptrIntensity = ptr.active
      ? Math.min(
          1,
          Math.max(
            Math.hypot(ptr.dragX, ptr.dragY) / 140,
            Math.hypot(clampedPtrVx, clampedPtrVy) / 900,
          ),
        )
      : 0;

    const totalIntensity = Math.min(1, Math.max(scrollIntensity, ptrIntensity));

    for (const eq of echoQuick) {
      const scrollX = -combinedScroll * eq.depth * 9 * s;
      const scrollY = combinedScroll * eq.depth * 18 * s;

      // Each echo trails smoothly behind the dragged primary word
      const lagFactor = eq.depth * 0.2;
      const ptrX = ptr.active
        ? ptr.dragX * (1 - lagFactor) - clampedPtrVx * 0.015 * eq.depth * s
        : 0;
      const ptrY = ptr.active
        ? ptr.dragY * (1 - lagFactor) - clampedPtrVy * 0.012 * eq.depth * s
        : 0;

      eq.qx(scrollX + ptrX);
      eq.qy(scrollY + ptrY);
      eq.qop(totalIntensity > 0.03 ? Math.min(0.95, 0.36 + totalIntensity * 0.6) : 0);
    }
  };

  // ------------------------------------------------------------------
  // Beat-Specific Kinetic Interactions (strictly gated to live readable windows)
  // ------------------------------------------------------------------
  const prefersReducedMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;
  const interactions = createTypeInteractions(
    stageEl,
    prefersReducedMotion,
    (signal) => {
      applyEchoTrails(lastLocalP, lastScrollVel, signal);
    },
  );

  // ------------------------------------------------------------------
  // Deterministic Per-Frame Evaluator (Self-Healing + Boundary Synced)
  // ------------------------------------------------------------------
  let lastBeatBucket = -1;

  const updateFrame = (localP: number, scrollVelocity: number) => {
    lastLocalP = localP;
    lastScrollVel = scrollVelocity;

    // Self-heal: whenever localP crosses a beat bucket boundary, re-render
    // the scrubbed sub-timeline at its exact progress so no timeline-owned
    // property can ever drift or stay stale.
    const beatBucket =
      localP < 0.185 ? 0 : localP < 0.388 ? 1 : localP < 0.588 ? 2 : localP < 0.796 ? 3 : 4;
    if (beatBucket !== lastBeatBucket) {
      lastBeatBucket = beatBucket;
      tl.progress(Math.max(0, Math.min(1, localP)), true);
    }

    // Collapse scroll-velocity echoes cleanly to 0 once scrolling stops
    if (scrollIdleTimer !== null) {
      window.clearTimeout(scrollIdleTimer);
    }
    if (Math.abs(scrollVelocity) > 2) {
      scrollIdleTimer = window.setTimeout(() => {
        scrollIdleTimer = null;
        lastScrollVel = 0;
        applyEchoTrails(lastLocalP, 0, interactions.getPointerEchoSignal());
      }, 180);
    }

    // 1. Determine which beat is currently in its resting, readable LIVE window.
    //    Outside these exact windows: pointer-events: none + clean 0.4s reset!
    //    (Beat 3 starts at 0.492 once playChars' back.out(2.2) settle is nearly flat.)
    const nextLiveBeat: number | null =
      localP >= 0.066 && localP <= 0.146
        ? 0
        : localP >= 0.238 && localP < 0.304
          ? 1
          : localP >= 0.49 && localP <= 0.56
            ? 2
            : localP >= 0.652 && localP <= 0.76
              ? 3
              : localP >= 0.82 && localP <= 0.945
                ? 4
                : null;

    interactions.setLiveBeat(nextLiveBeat);

    // 2. Beat 2: hand off seamlessly from interactive individual letters to 5 sine-wave bands at 0.304
    const isSlicingBreak = localP >= 0.304 && localP < 0.42;
    breakBandsWrap?.classList.toggle('is-slicing', isSlicingBreak);
    breakInteractive?.classList.toggle('is-hidden-for-slice', isSlicingBreak);

    if (breakBands.length > 0) {
      if (!isSlicingBreak) {
        for (let i = 0; i < breakBands.length; i++) {
          breakBands[i]!.style.transform = 'translate3d(0, 0, 0)';
        }
      } else {
        const bt = Math.max(0, Math.min(1, (localP - 0.305) / 0.082));
        const envelope = Math.sin(bt * Math.PI);
        for (let i = 0; i < breakBands.length; i++) {
          const phase = i * 1.15 + bt * Math.PI * 1.8;
          const dir = i % 2 === 0 ? 1 : -1;
          const xPct = (Math.sin(phase) * 18 + dir * bt * 24) * envelope * s;
          const yPx = (i - 2) * bt * 14 * envelope;
          breakBands[i]!.style.transform = `translate3d(${xPct.toFixed(2)}%, ${yPx.toFixed(1)}px, 0)`;
        }
      }
    }

    // 3. Beat 4: compose scroll velocity + live pointer swipe echoes
    applyEchoTrails(localP, scrollVelocity, interactions.getPointerEchoSignal());
  };

  return {
    timeline: tl,
    updateFrame,
    cleanup: () => {
      if (scrollIdleTimer !== null) {
        window.clearTimeout(scrollIdleTimer);
        scrollIdleTimer = null;
      }
      interactions.cleanup();
    },
  };
}
