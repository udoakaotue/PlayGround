import { gsap, REDUCED_MOTION_QUERY } from '@/animations/gsap';
import {
  createContinuousMorphTransition,
  createDropSplashTransition,
  createGridCellRevealTransition,
} from '@/animations/transitions';
import type { MorphShapeSpec } from '@/sections/ShapeLaboratory/morphData';
import { createExperimentsInteractions } from './ExperimentsInteractions';

export interface ExperimentsSubTimeline {
  readonly timeline: gsap.core.Timeline;
  readonly updateFrame: (localP: number) => void;
  readonly cleanup: () => void;
}

/**
 * Builds Section 04 (Seven Motion Experiments) as a pure composable GSAP Timeline
 * spanning local progress `0.00 -> 1.00` (mapped to `0.665 -> 1.000` in MasterStage).
 *
 * Non-repeating overlapping full-screen transitions:
 *   Entry (Master 0.635->0.665): Live 2D SVG Grid-Cell Reveal (`column-wave`)
 *   Exp 01 STRETCH -> 02 ORBIT:  Expanding Ink Circle Wipe
 *   Exp 02 ORBIT   -> 03 SHIFT:  6 Vertical Sliced Purple Strips (+2px overlap)
 *   Exp 03 SHIFT   -> 04 FIELD:  True Angled Diagonal Paper Curtain Sweep
 *   Exp 04 FIELD   -> 05 DROP:   NEW `createDropSplashTransition` (heavy weight + floor splash)
 *   Exp 05 DROP    -> 06 FLIP:   2D Grid-Cell Wipe (`center-out` via `createGridCellRevealTransition`)
 *   Exp 06 FLIP    -> 07 MORPH:  Continuous 12-Anchor SVG Morph Scale-In
 *   Exp 07 MORPH   -> Exit:      Full-Screen Paper `#F5F0E8` Circular Bloom (ready for Section 05)
 */
export function buildExperimentsSubTimeline(
  stageEl: HTMLElement,
  morphPaths: readonly MorphShapeSpec[],
): ExperimentsSubTimeline {
  const q = (sel: string) => stageEl.querySelector<HTMLElement>(sel);
  const qa = (sel: string) => Array.from(stageEl.querySelectorAll<HTMLElement>(sel));

  const scene0 = q('[data-exp-scene="0"]');
  const scene1 = q('[data-exp-scene="1"]');
  const scene2 = q('[data-exp-scene="2"]');
  const scene3 = q('[data-exp-scene="3"]');
  const scene4 = q('[data-exp-scene="4"]');
  const scene5 = q('[data-exp-scene="5"]');
  const scene6 = q('[data-exp-scene="6"]');
  const scenes = [scene0, scene1, scene2, scene3, scene4, scene5, scene6];

  const scroll0 = q('[data-exp-scroll="0"]');
  const scroll1 = q('[data-exp-scroll="1"]');
  const scroll2 = q('[data-exp-scroll="2"]');
  const scroll3 = q('[data-exp-scroll="3"]');
  const scroll4 = q('[data-exp-scroll="4"]');
  const scroll5 = q('[data-exp-scroll="5"]');
  const scroll6 = q('[data-exp-scroll="6"]');
  const scrolls = [scroll0, scroll1, scroll2, scroll3, scroll4, scroll5, scroll6];

  const plateInk = q('[data-exp-plate="1"]');
  const platePaper = q('[data-exp-plate="3"]');
  const plateDropInk = q('[data-exp-plate="4"]');
  const plateExitPaper = q('[data-exp-plate="exit"]');

  const dropWeight = q('[data-exp-trans="drop-weight"]');

  const transSlicesWrap = q('[data-exp-trans="slices"]');
  const sliceCols = qa('[data-exp-slice-col]');

  const transGridWrap = q('[data-exp-trans="grid"]');
  const transGridCells = qa('[data-exp-tgrid-cell]');

  const transMorphWrap = q('[data-exp-trans="morph"]');
  const transMorphSvg = stageEl.querySelector<SVGSVGElement>('.pg-exp-trans-morph-svg');
  const transMorphPath = stageEl.querySelector<SVGPathElement>('[data-exp-trans-morph-path="true"]');

  // ------------------------------------------------------------------
  // Deterministic Initial State
  // ------------------------------------------------------------------
  gsap.set([plateInk, platePaper, plateDropInk, plateExitPaper], { autoAlpha: 0 });
  gsap.set(dropWeight, { autoAlpha: 0 });
  gsap.set(scenes, { autoAlpha: 0 });
  gsap.set(scrolls, { scale: 0.94, opacity: 0 });
  gsap.set(transSlicesWrap, { autoAlpha: 0 });
  gsap.set(sliceCols, { yPercent: -102 });
  gsap.set(transGridWrap, { autoAlpha: 0 });
  gsap.set(transGridCells, { scale: 0 });
  gsap.set(transMorphWrap, { autoAlpha: 0 });
  if (transMorphSvg) gsap.set(transMorphSvg, { scale: 0.01, rotation: -30 });

  const tl = gsap.timeline({ defaults: { ease: 'none' } });

  // ======================================================================
  // EXP 01 — STRETCH (0.000 -> 0.138) on Orange #FF4D00
  // ======================================================================
  tl.set(scene0, { autoAlpha: 1 }, 0);
  tl.fromTo(
    scroll0,
    { scale: 0.92, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.02, ease: 'power3.out', immediateRender: false },
    0,
  );
  tl.to(scroll0, { scale: 0.94, opacity: 0.25, duration: 0.024, ease: 'power2.in' }, 0.114);
  tl.set(scene0, { autoAlpha: 0 }, 0.144);

  // TRANSITION 01 -> 02: Expanding Ink Circle Wipe (0.114 -> 0.144)
  tl.set(plateInk, { autoAlpha: 1 }, 0.114);
  tl.fromTo(
    plateInk,
    { clipPath: 'circle(0% at 50% 50%)' },
    { clipPath: 'circle(155% at 50% 50%)', duration: 0.03, ease: 'power2.inOut', immediateRender: false },
    0.114,
  );

  // ======================================================================
  // EXP 02 — ORBIT (0.138 -> 0.276) on Ink #171717
  // ======================================================================
  tl.set(scene1, { autoAlpha: 1 }, 0.136);
  tl.fromTo(
    scroll1,
    { scale: 0.9, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.022, ease: 'power3.out', immediateRender: false },
    0.136,
  );
  tl.to(scroll1, { scale: 0.94, opacity: 0.25, duration: 0.024, ease: 'power2.in' }, 0.252);
  tl.set(scene1, { autoAlpha: 0 }, 0.282);

  // TRANSITION 02 -> 03: 6 Vertical Sliced Purple Strips (+2px overlap, 0.252 -> 0.282)
  tl.set(transSlicesWrap, { autoAlpha: 1 }, 0.252);
  tl.fromTo(
    sliceCols,
    { yPercent: (i: number) => (i % 2 === 0 ? -102 : 102) },
    {
      yPercent: 0,
      duration: 0.022,
      stagger: 0.0016,
      ease: 'power3.inOut',
      immediateRender: false,
    },
    0.252,
  );

  // ======================================================================
  // EXP 03 — SHIFT (0.276 -> 0.414) on Purple #7038FF
  // ======================================================================
  tl.set(scene2, { autoAlpha: 1 }, 0.274);
  tl.fromTo(
    scroll2,
    { scale: 0.92, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.022, ease: 'power3.out', immediateRender: false },
    0.274,
  );
  tl.to(scroll2, { scale: 0.94, opacity: 0.25, duration: 0.024, ease: 'power2.in' }, 0.39);
  tl.set(scene2, { autoAlpha: 0 }, 0.42);

  // TRANSITION 03 -> 04: True Angled Diagonal Paper Curtain Sweep (0.390 -> 0.420)
  tl.set(platePaper, { autoAlpha: 1 }, 0.39);
  tl.fromTo(
    platePaper,
    { clipPath: 'polygon(-45% 0%, 0% 0%, -45% 100%, -90% 100%)' },
    {
      clipPath: 'polygon(0% 0%, 145% 0%, 100% 100%, -45% 100%)',
      duration: 0.03,
      ease: 'power3.inOut',
      immediateRender: false,
    },
    0.39,
  );

  // ======================================================================
  // EXP 04 — FIELD (0.414 -> 0.552) on Paper #F5F0E8
  // ======================================================================
  tl.set(scene3, { autoAlpha: 1 }, 0.412);
  tl.fromTo(
    scroll3,
    { scale: 0.92, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.022, ease: 'power3.out', immediateRender: false },
    0.412,
  );
  tl.to(scroll3, { scale: 0.94, opacity: 0.25, duration: 0.024, ease: 'power2.in' }, 0.528);
  tl.set(scene3, { autoAlpha: 0 }, 0.562);

  // ======================================================================
  // TRANSITION 04 -> 05: NEW `createDropSplashTransition` (0.528 -> 0.562)
  // Heavy Ink weight drops, squashes on floor impact, splashes Ink full-screen!
  // ======================================================================
  if (dropWeight && plateDropInk) {
    tl.add(
      createDropSplashTransition({
        weightEl: dropWeight,
        splashPlateEl: plateDropInk,
        duration: 0.034,
        splashOriginYPct: 84,
      }),
      0.528,
    );
  }

  // ======================================================================
  // EXP 05 — DROP (0.552 -> 0.690) on Ink #171717 (Lazy Matter.js Physics)
  // ======================================================================
  tl.set(scene4, { autoAlpha: 1 }, 0.554);
  tl.fromTo(
    scroll4,
    { scale: 0.96, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.02, ease: 'power3.out', immediateRender: false },
    0.554,
  );
  tl.to(scroll4, { scale: 0.94, opacity: 0.25, duration: 0.024, ease: 'power2.in' }, 0.666);
  tl.set(scene4, { autoAlpha: 0 }, 0.696);

  // TRANSITION 05 -> 06: 2D Grid-Cell Wipe (`center-out` into Pink #FF4FA3, 0.666 -> 0.696)
  tl.set(transGridWrap, { autoAlpha: 1 }, 0.666);
  tl.add(
    createGridCellRevealTransition({
      maskCells: transGridCells,
      cols: 6,
      rows: 4,
      duration: 0.018,
      staggerEach: 0.001,
      pattern: 'center-out',
      reveal: true,
    }),
    0.666,
  );

  // ======================================================================
  // EXP 06 — FLIP (0.690 -> 0.828) starting Pink #FF4FA3 / Ink #171717
  // ======================================================================
  tl.set(scene5, { autoAlpha: 1 }, 0.69);
  tl.fromTo(
    scroll5,
    { scale: 0.95, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.02, ease: 'power3.out', immediateRender: false },
    0.69,
  );
  tl.to(scroll5, { scale: 0.94, opacity: 0.25, duration: 0.024, ease: 'power2.in' }, 0.804);
  tl.set(scene5, { autoAlpha: 0 }, 0.834);

  // TRANSITION 06 -> 07: Continuous 12-Anchor SVG Morph Scale-In (0.804 -> 0.834)
  tl.set(transMorphWrap, { autoAlpha: 1 }, 0.804);
  if (transMorphPath && transMorphSvg && morphPaths.length >= 3) {
    tl.add(
      createContinuousMorphTransition({
        pathEl: transMorphPath,
        wrapEl: transMorphSvg as unknown as HTMLElement,
        fromD: morphPaths[1]!.d,
        toD: morphPaths[0]!.d,
        fromColor: '#7038FF',
        toColor: '#171717',
        duration: 0.03,
        scale: 6.2,
        rotation: 90,
      }),
      0.804,
    );
  } else if (transMorphSvg) {
    tl.to(transMorphSvg, { scale: 6.2, rotation: 90, duration: 0.03, ease: 'power2.inOut' }, 0.804);
  }

  // ======================================================================
  // EXP 07 — MORPH (0.828 -> 1.000) on Ink #171717 -> Full-Screen Paper Exit
  // ======================================================================
  tl.set(scene6, { autoAlpha: 1 }, 0.828);
  tl.fromTo(
    scroll6,
    { scale: 0.92, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.02, ease: 'power3.out', immediateRender: false },
    0.828,
  );
  // Clean Exit Bloom into full-screen Paper #F5F0E8 (0.948 -> 0.992)
  tl.set(plateExitPaper, { autoAlpha: 1 }, 0.948);
  tl.fromTo(
    plateExitPaper,
    { clipPath: 'circle(0% at 50% 50%)' },
    {
      clipPath: 'circle(155% at 50% 50%)',
      duration: 0.044,
      ease: 'power2.inOut',
      immediateRender: false,
    },
    0.948,
  );
  tl.to(scroll6, { scale: 0.92, opacity: 0, duration: 0.026, ease: 'power2.in' }, 0.95);
  tl.set(plateExitPaper, { autoAlpha: 1 }, 1);

  // ------------------------------------------------------------------
  // Live-Gated Interactions & Self-Healing Boundary Sync
  // ------------------------------------------------------------------
  const prefersReducedMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;
  const interactions = createExperimentsInteractions(stageEl, morphPaths, prefersReducedMotion);

  let lastBucket = -1;

  const updateFrame = (localP: number) => {
    const clampedP = Math.max(0, Math.min(1, localP));
    const bucket =
      clampedP < 0.114
        ? 0
        : clampedP < 0.252
          ? 1
          : clampedP < 0.39
            ? 2
            : clampedP < 0.528
              ? 3
              : clampedP < 0.666
                ? 4
                : clampedP < 0.804
                  ? 5
                  : clampedP < 0.948
                    ? 6
                    : 7;

    if (bucket !== lastBucket) {
      lastBucket = bucket;
      tl.progress(clampedP, true);
    }

    interactions.updateProgress(clampedP);
  };

  return {
    timeline: tl,
    updateFrame,
    cleanup: () => {
      interactions.cleanup();
    },
  };
}
