import {
  gsap,
  ScrollTrigger,
  MOTION_DURATION,
  MOTION_EASE,
  REDUCED_MOTION_QUERY,
} from '@/animations/gsap';
import {
  computeCircleRevealGeometry,
  createCircleRevealTransition,
  createGridCellRevealTransition,
  createPosterCurtainTransition,
  createPosterFoldExitTransition,
  createShapeToTypeTransition,
  createSlicedTransition,
  createSvgSlicedMaskTransition,
  lerpHexColor,
} from '@/animations/transitions';
import { interpolateParsedCubicPath, parsePathNumbers } from '@/utils/morphPath';
import {
  buildExperimentsSubTimeline,
  MOTION_EXPERIMENTS,
} from '@/sections/MotionExperiments';
import { buildRemixLabSubTimeline } from '@/sections/RemixLab';
import { buildExitSubTimeline } from '@/sections/TheExit';
import { TYPE_BEATS } from '@/sections/TypeInMotion/typeData';
import { buildTypeInMotionSubTimeline } from '@/sections/TypeInMotion/TypeInMotionAnimations';
import { FILM_ACTS, type MorphShapeSpec } from './morphData';

export interface FilmController {
  revert: () => void;
  jumpToAct: (actIndex: number) => void;
  jumpToTypeBeat: (beatIndex: number) => void;
  jumpToExp: (expIndex: number) => void;
  jumpToSection: (
    sectionId: 'enter' | 'play' | 'type' | 'experiment' | 'remix' | 'exit',
    smooth?: boolean,
  ) => void;
}

export interface MasterStageFilmParams {
  masterStageEl: HTMLElement;
  entranceLayerEl: HTMLElement;
  playLayerEl: HTMLElement;
  typeLayerEl: HTMLElement;
  expLayerEl: HTMLElement;
  remixLayerEl: HTMLElement;
  exitLayerEl: HTMLElement;
  stageEl: HTMLElement;
  typeStageEl: HTMLElement;
  expStageEl: HTMLElement;
  remixStageEl: HTMLElement;
  exitStageEl: HTMLElement;
  sliceMaskRects: SVGRectElement[];
  gridMaskRects: SVGRectElement[];
  gridMaskCols: number;
  gridMaskRows: number;
  heroPathEl: SVGPathElement;
  purplePathEl: SVGPathElement;
  morphPaths: readonly MorphShapeSpec[];
  onActChange: (actIndex: number, railVisible: boolean) => void;
  onTypeBeatChange: (beatIndex: number, railVisible: boolean) => void;
  onExpChange: (expIndex: number, railVisible: boolean) => void;
  onRemixLiveChange: (isLive: boolean) => void;
  onExitLiveChange: (isLive: boolean) => void;
}

export interface FilmNavStateDetail {
  readonly activeSection: 'enter' | 'play' | 'type' | 'experiment' | 'remix' | 'exit';
  readonly phase: 'entrance' | 'transitioning' | 'playing' | 'finale';
  readonly progress: number;
}

const MASTER_TOTAL_T = 1.34;

const WAVE_PALETTE = [
  '#FF4D00',
  '#DFFF00',
  '#FF4FA3',
  '#7038FF',
  '#F5F0E8',
] as const;

function emitNavState(detail: FilmNavStateDetail): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<FilmNavStateDetail>('pg:film-nav-state', { detail }),
  );
}

/**
 * Unified Master ScrollTrigger Controller for the Single Pinned 100vw x 100dvh Stage.
 *
 * Unified 4-Section Timeline Budget (master progress p in [0.000, 1.000], scrub: 1.8):
 *   0.000–0.318  SECTION 01 -> SECTION 02 (Entrance -> Circle Reveal -> Shape Lab Acts 1–6)
 *   0.318–0.346  TRANSITION: Live Responsive 12/8/6-Strip SVG Sliced Mask (Shape Lab -> Type)
 *   0.346–0.635  SECTION 03: Type in Motion (Beats 1–5: MOVE IT / BREAK IT / PLAY WITH IT / MOTION / WINDOW)
 *   0.635–0.665  TRANSITION: Live Responsive 2D SVG Grid-Cell Reveal (`column-wave`, Type -> Experiments)
 *   0.665–1.000  SECTION 04: Motion Experiments (Exp 01–06: STRETCH / ORBIT / SHIFT / FIELD / FLIP / MORPH -> Paper)
 */
export function initMasterStageFilm({
  masterStageEl,
  entranceLayerEl,
  playLayerEl,
  typeLayerEl,
  expLayerEl,
  remixLayerEl,
  exitLayerEl,
  stageEl,
  typeStageEl,
  expStageEl,
  remixStageEl,
  exitStageEl,
  sliceMaskRects,
  gridMaskRects,
  gridMaskCols,
  gridMaskRows,
  heroPathEl,
  purplePathEl,
  morphPaths,
  onActChange,
  onTypeBeatChange,
  onExpChange,
  onRemixLiveChange,
  onExitLiveChange,
}: MasterStageFilmParams): FilmController {
  const mm = gsap.matchMedia();
  let activeTrigger: ScrollTrigger | null = null;
  let activeMasterTl: gsap.core.Timeline | null = null;
  let lastReportedAct = -1;
  let lastPlayRailVisible = false;
  let lastReportedTypeBeat = -1;
  let lastTypeRailVisible = false;
  let lastReportedExp = -1;
  let lastExpRailVisible = false;
  let lastNavPhase: FilmNavStateDetail['phase'] | null = null;
  let lastNavSection: FilmNavStateDetail['activeSection'] | null = null;

  // Pre-parse all 5 verified 12-anchor paths once
  const parsed = morphPaths.map((m) => parsePathNumbers(m.d));
  const pCircle = parsed[0]!;
  const pBlob = parsed[1]!;
  const pStar = parsed[2]!;
  const pSquircle = parsed[3]!;
  const pPolygon = parsed[4]!;

  // Pure deterministic frame evaluator covering Sections 01–05 (timeline time p in [0.000, 1.180])
  const evaluateDeterministicFrame = (
    p: number,
    scrollVelocity: number,
    matrixCells: HTMLElement[],
    matrixGlyphs: SVGGElement[],
    updateTypeFrame: (localP: number, vel: number) => void,
    updateExpFrame: (localP: number) => void,
    updateRemixLive: (localP: number) => void,
    updateExitLive: (localP: number) => void,
  ) => {
    // 1. Layer interactivity & SVG mask completion toggles (zero overhead once open)
    const inPlay = p >= 0.028 && p < 0.332;
    const inType = p >= 0.34 && p < 0.648;
    const inExp = p >= 0.658 && p < 1.016;
    const inRemix = p >= 1.03 && p < 1.196;
    const inExit = p >= 1.21;
    playLayerEl.classList.toggle('is-interactive', inPlay);
    typeLayerEl.classList.toggle('is-interactive', inType);
    typeLayerEl.classList.toggle('is-mask-open', p >= 0.348);
    expLayerEl.classList.toggle('is-interactive', inExp);
    expLayerEl.classList.toggle('is-mask-open', p >= 0.667);
    remixLayerEl.classList.toggle('is-interactive', inRemix);
    exitLayerEl.classList.toggle('is-interactive', inExit);

    // 2. Shape Lab normalized local progress sP in [0, 1] across master [0.000, 0.318]
    const sP = Math.max(0, Math.min(1, p / 0.318));

    // Hero 12-Anchor Morph Path & Flat Fill
    let heroD = morphPaths[0]!.d;
    let heroFill = '#FF4D00';

    if (sP < 0.315) {
      heroD = morphPaths[0]!.d;
      heroFill = '#FF4D00';
    } else if (sP < 0.352) {
      const t = (sP - 0.315) / 0.037;
      heroD = interpolateParsedCubicPath(pCircle, pBlob, t);
      heroFill = lerpHexColor('#FF4D00', '#DFFF00', t);
    } else if (sP < 0.39) {
      const t = (sP - 0.352) / 0.038;
      heroD = interpolateParsedCubicPath(pBlob, pStar, t);
      heroFill = lerpHexColor('#DFFF00', '#FF4FA3', t);
    } else if (sP < 0.428) {
      const t = (sP - 0.39) / 0.038;
      heroD = interpolateParsedCubicPath(pStar, pPolygon, t);
      heroFill = lerpHexColor('#FF4FA3', '#F5F0E8', t);
    } else if (sP < 0.465) {
      const t = (sP - 0.428) / 0.037;
      heroD = interpolateParsedCubicPath(pPolygon, pCircle, t);
      heroFill = lerpHexColor('#F5F0E8', '#DFFF00', t);
    } else {
      heroD = morphPaths[0]!.d;
      heroFill = '#FF4D00';
    }

    heroPathEl.setAttribute('d', heroD);
    heroPathEl.setAttribute('fill', heroFill);

    // Persistent Purple Cast Shape Morph
    if (sP < 0.282) {
      purplePathEl.setAttribute('d', morphPaths[2]!.d);
      purplePathEl.setAttribute('fill', '#7038FF');
    } else if (sP < 0.315) {
      const t = (sP - 0.282) / 0.033;
      purplePathEl.setAttribute('d', interpolateParsedCubicPath(pStar, pCircle, t));
      purplePathEl.setAttribute('fill', '#7038FF');
    } else if (sP < 0.58) {
      purplePathEl.setAttribute('d', morphPaths[2]!.d);
      purplePathEl.setAttribute('fill', '#7038FF');
    } else if (sP < 0.72) {
      const t = (sP - 0.58) / 0.14;
      purplePathEl.setAttribute('d', interpolateParsedCubicPath(pStar, pSquircle, t));
      purplePathEl.setAttribute('fill', '#7038FF');
    } else {
      const t = Math.min(1, (sP - 0.72) / 0.28);
      purplePathEl.setAttribute('d', interpolateParsedCubicPath(pSquircle, pBlob, t));
      purplePathEl.setAttribute('fill', lerpHexColor('#7038FF', '#F5F0E8', t));
    }

    // Act 5 48-Cell Trigonometric Wave
    if (sP >= 0.74 && sP <= 0.885 && matrixCells.length > 0) {
      const wT = Math.max(0, Math.min(1, (sP - 0.748) / 0.128));
      for (let i = 0; i < matrixCells.length; i++) {
        const cell = matrixCells[i]!;
        const glyph = matrixGlyphs[i];
        const row = Number(cell.dataset.row ?? 0);
        const col = Number(cell.dataset.col ?? 0);

        const distFromCenter = Math.hypot(col - 3.5, row - 2.5) / 4.5;
        const entry = Math.max(0, Math.min(1, wT * 3.4 - distFromCenter * 0.75));
        const wave = Math.sin(wT * Math.PI * 4.5 - (col * 0.6 + row * 0.45));
        const scale = entry * (0.78 + wave * 0.34);
        const rot = wT * 240 + (row * 18 + col * 22);
        cell.style.transform = `scale(${scale.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;

        if (glyph) {
          const cPos = (wT * 5 + col * 0.32 + row * 0.28) % WAVE_PALETTE.length;
          const iA = Math.floor(cPos);
          const iB = (iA + 1) % WAVE_PALETTE.length;
          glyph.setAttribute(
            'fill',
            lerpHexColor(WAVE_PALETTE[iA]!, WAVE_PALETTE[iB]!, cPos - iA),
          );
        }
      }
    }

    // 3. Type in Motion local progress tP in [0, 1] across master [0.346, 0.635]
    const tP = p <= 0.342 ? 0 : Math.min(1, (p - 0.346) / 0.289);
    updateTypeFrame(tP, scrollVelocity);

    // 3b. Motion Experiments local progress eP in [0, 1] across master [0.665, 1.000]
    const eP = p <= 0.66 ? 0 : Math.min(1, (p - 0.665) / 0.335);
    updateExpFrame(eP);

    // 3c. Interactive Poster / Remix Lab local progress rP in [0, 1] across master [1.032, 1.180]
    const rP = p <= 1.03 ? 0 : Math.min(1, (p - 1.032) / 0.148);
    updateRemixLive(rP);

    // 3d. Section 06 (The Exit) local progress xP in [0, 1] across master [1.215, 1.340]
    const xP = p <= 1.21 ? 0 : Math.min(1, (p - 1.215) / 0.125);
    updateExitLive(xP);

    // 4. Minimal right-edge dot rails (Shape Lab 6-dot, Type 5-dot, Motion Experiments 6-dot)
    const actIdx =
      sP < 0.315 ? 0 : sP < 0.46 ? 1 : sP < 0.59 ? 2 : sP < 0.745 ? 3 : sP < 0.875 ? 4 : 5;
    const showPlayRail = p >= 0.036 && p < 0.32;
    if (actIdx !== lastReportedAct || showPlayRail !== lastPlayRailVisible) {
      lastReportedAct = actIdx;
      lastPlayRailVisible = showPlayRail;
      onActChange(actIdx, showPlayRail);
    }

    const typeBeatIdx =
      tP < 0.2 ? 0 : tP < 0.4 ? 1 : tP < 0.6 ? 2 : tP < 0.8 ? 3 : 4;
    const showTypeRail = p >= 0.344 && p < 0.636;
    if (typeBeatIdx !== lastReportedTypeBeat || showTypeRail !== lastTypeRailVisible) {
      lastReportedTypeBeat = typeBeatIdx;
      lastTypeRailVisible = showTypeRail;
      onTypeBeatChange(typeBeatIdx, showTypeRail);
    }

    const expIdx =
      eP < 0.138
        ? 0
        : eP < 0.276
          ? 1
          : eP < 0.414
            ? 2
            : eP < 0.552
              ? 3
              : eP < 0.69
                ? 4
                : eP < 0.828
                  ? 5
                  : 6;
    const showExpRail = p >= 0.664 && p < 1.002;
    if (expIdx !== lastReportedExp || showExpRail !== lastExpRailVisible) {
      lastReportedExp = expIdx;
      lastExpRailVisible = showExpRail;
      onExpChange(expIdx, showExpRail);
    }

    // 5. Coordinated Navigation visibility & active section
    const activeSection: FilmNavStateDetail['activeSection'] =
      p < 0.028
        ? 'enter'
        : p < 0.332
          ? 'play'
          : p < 0.648
            ? 'type'
            : p < 1.016
              ? 'experiment'
              : p < 1.196
                ? 'remix'
                : 'exit';
    const inTransition =
      (p > 0.002 && p < 0.038) ||
      (p >= 0.316 && p < 0.347) ||
      (p >= 0.633 && p < 0.667) ||
      (p >= 0.998 && p < 1.034) ||
      (p >= 1.178 && p < 1.218);
    const phase: FilmNavStateDetail['phase'] =
      p <= 0.002
        ? 'entrance'
        : inTransition
          ? 'transitioning'
          : p >= 1.25
            ? 'finale'
            : 'playing';

    if (phase !== lastNavPhase || activeSection !== lastNavSection) {
      lastNavPhase = phase;
      lastNavSection = activeSection;
      emitNavState({ activeSection, phase, progress: p });
    }
  };

  const buildMasterFilm = (opts: {
    end: string;
    scrub: number;
    spreadScale: number;
  }) => {
    const q = (sel: string) => stageEl.querySelector<HTMLElement>(sel);
    const qa = (sel: string) => Array.from(stageEl.querySelectorAll<HTMLElement>(sel));

    const heroAnchorEl = entranceLayerEl.querySelector<HTMLElement>(
      '[data-hero-anchor="orange-circle"]',
    );

    const getCircleMetrics = () =>
      computeCircleRevealGeometry(heroAnchorEl, masterStageEl);

    const getHeroStartOffset = () => {
      const m = getCircleMetrics();
      const stageRect = masterStageEl.getBoundingClientRect();
      return {
        dx: m.x - stageRect.width * 0.5,
        dy: m.y - stageRect.height * 0.5,
      };
    };

    const fieldPurple = q('[data-film="field-purple"]');
    const fieldInkAct5 = q('[data-film="field-ink-act5"]');
    const fieldPurpleAct6 = q('[data-film="field-purple-act6"]');
    const floorLine = q('[data-film="act1-floor"]');
    const ghost1 = q('[data-film="ghost-1"]');
    const ghost2 = q('[data-film="ghost-2"]');

    const hero = q('[data-cast="hero"]');
    const square = q('[data-cast="square"]');
    const triangle = q('[data-cast="triangle"]');
    const purple = q('[data-cast="purple"]');
    const slashes = q('[data-cast="slashes"]');
    const castAll = [hero, square, triangle, purple, slashes].filter(
      (el): el is HTMLElement => el !== null,
    );

    const radialWrap = q('[data-film="radial-bands"]');
    const bands = [1, 2, 3, 4, 5]
      .map((n) => q(`[data-band="${n}"]`))
      .filter((el): el is HTMLElement => el !== null);

    const act4Wrap = q('[data-film="act4-type"]');
    const act4Letters = qa('[data-type-letter]');
    const act5Matrix = q('[data-film="act5-matrix"]');
    const matrixCells = qa('[data-matrix-cell]');
    const matrixGlyphs = Array.from(
      stageEl.querySelectorAll<SVGGElement>('[data-matrix-glyph]'),
    );
    const act6Slices = q('[data-film="act6-slices"]');
    const sliceCols = qa('[data-slice-col]');
    const act6Finale = q('[data-film="act6-finale"]');
    const act6Word = q('[data-film="act6-word"]');

    const s = opts.spreadScale;
    const initOffset = getHeroStartOffset();

    // ------------------------------------------------------------------
    // Initial Resting States (Entrance at p=0; Type & Exp SVG Masks Closed)
    // ------------------------------------------------------------------
    gsap.set(entranceLayerEl, { scale: 1, opacity: 1 });
    gsap.set(sliceMaskRects, { attr: { width: 0 } });
    gsap.set(gridMaskRects, {
      attr: {
        x: (_i: number, el: SVGRectElement) => Number(el.dataset.cx ?? 0),
        y: (_i: number, el: SVGRectElement) => Number(el.dataset.cy ?? 0),
        width: 0,
        height: 0,
      },
    });
    gsap.set([fieldPurple, fieldInkAct5, fieldPurpleAct6], { autoAlpha: 0 });
    gsap.set(floorLine, { scaleX: 0, autoAlpha: 0 });
    gsap.set([ghost1, ghost2], { autoAlpha: 0, x: 0, y: '-48vh', scale: 0.9 });

    gsap.set(hero, {
      x: initOffset.dx,
      y: initOffset.dy,
      scaleX: 0.56,
      scaleY: 0.56,
      rotation: 0,
      autoAlpha: 1,
    });
    gsap.set(square, { x: `${-64 * s}vw`, y: '6vh', scaleX: 1, scaleY: 1, rotation: -24, autoAlpha: 0 });
    gsap.set(triangle, { x: `${64 * s}vw`, y: '6vh', scaleX: 1, scaleY: 1, rotation: 24, autoAlpha: 0 });
    gsap.set(purple, { x: `${-48 * s}vw`, y: '-48vh', scale: 0.4, rotation: -45, autoAlpha: 0 });
    gsap.set(slashes, { x: `${46 * s}vw`, y: '-46vh', scale: 0.5, rotation: 18, autoAlpha: 0 });

    gsap.set(radialWrap, { autoAlpha: 0 });
    gsap.set(bands, { scale: 0 });
    gsap.set(act4Wrap, { autoAlpha: 0 });
    gsap.set(act4Letters, { autoAlpha: 0 });
    gsap.set(act5Matrix, { autoAlpha: 0 });
    gsap.set(act6Slices, { autoAlpha: 0 });
    gsap.set(sliceCols, { yPercent: 0 });
    gsap.set(act6Finale, { autoAlpha: 0 });
    gsap.set(act6Word, { scale: 0.82, yPercent: 18, autoAlpha: 0 });

    // Build Section 03 (Type in Motion), Section 04 (Motion Experiments) & Section 05 (Interactive Poster)
    const typeSub = buildTypeInMotionSubTimeline(typeStageEl, s);
    const expSub = buildExperimentsSubTimeline(expStageEl, morphPaths);
    const remixSub = buildRemixLabSubTimeline(remixStageEl, onRemixLiveChange);
    const exitSub = buildExitSubTimeline(exitStageEl, onExitLiveChange);

    evaluateDeterministicFrame(
      0,
      0,
      matrixCells,
      matrixGlyphs,
      typeSub.updateFrame,
      expSub.updateFrame,
      remixSub.updateFrame,
      exitSub.updateFrame,
    );

    // Master Timeline spanning 0.000 -> 1.340 (Sections 01–05 stay 0.000..1.180 unchanged)
    const masterTl = gsap.timeline({
      defaults: { ease: 'none' },
      onUpdate: () => {
        evaluateDeterministicFrame(
          masterTl.time(),
          activeTrigger?.getVelocity() ?? 0,
          matrixCells,
          matrixGlyphs,
          typeSub.updateFrame,
          expSub.updateFrame,
          remixSub.updateFrame,
          exitSub.updateFrame,
        );
      },
      scrollTrigger: {
        id: 'pg-master-stage-film',
        trigger: masterStageEl,
        start: 'top top',
        end: opts.end,
        scrub: opts.scrub,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onRefresh: (self) => {
          // Self-heal: re-apply exact timeline state on ScrollTrigger refresh
          masterTl.progress(self.progress, false);
          evaluateDeterministicFrame(
            masterTl.time(),
            0,
            matrixCells,
            matrixGlyphs,
            typeSub.updateFrame,
            expSub.updateFrame,
            remixSub.updateFrame,
            exitSub.updateFrame,
          );
        },
      },
    });

    activeTrigger = masterTl.scrollTrigger ?? null;
    activeMasterTl = masterTl;

    // ======================================================================
    // PART 1: SHAPE LAB SUB-TIMELINE (Normalized 0 -> 1, scaled to 0.000 -> 0.500)
    // Exact approved Entrance -> Circle Reveal -> Shape Lab Acts 1–6 preserved!
    // ======================================================================
    const shapeTl = gsap.timeline({ defaults: { ease: 'none' } });

    const circleRevealTl = createCircleRevealTransition({
      incomingLayer: playLayerEl,
      outgoingLayer: entranceLayerEl,
      getMetrics: getCircleMetrics,
      duration: 0.115,
      outgoingScale: 0.94,
      outgoingOpacity: 0.28,
    });
    shapeTl.add(circleRevealTl, 0);

    shapeTl.fromTo(
      hero,
      {
        x: () => getHeroStartOffset().dx,
        y: () => getHeroStartOffset().dy,
        scaleX: 0.56,
        scaleY: 0.56,
      },
      { x: 0, y: '-34vh', scaleX: 0.82, scaleY: 1.24, duration: 0.112, ease: 'power2.inOut' },
      0.003,
    );

    // Act 1 — Drop & Collide
    shapeTl.to(floorLine, { scaleX: 1, autoAlpha: 1, duration: 0.03, ease: 'power2.out' }, 0.115);
    shapeTl.to(ghost1, { autoAlpha: 0.28, y: '-14vh', scaleX: 0.8, scaleY: 1.25, duration: 0.025 }, 0.118);
    shapeTl.to(ghost2, { autoAlpha: 0.16, y: '-28vh', scaleX: 0.78, scaleY: 1.28, duration: 0.025 }, 0.118);
    shapeTl.to(hero, { y: '12vh', scaleX: 0.82, scaleY: 1.28, duration: 0.036, ease: 'power3.in' }, 0.116);
    shapeTl.to([ghost1, ghost2], { autoAlpha: 0, duration: 0.012 }, 0.152);
    shapeTl
      .to(hero, { y: '15vh', scaleX: 1.48, scaleY: 0.58, duration: 0.016, ease: 'power2.out' }, 0.152)
      .to(hero, { y: '-14vh', scaleX: 0.82, scaleY: 1.24, duration: 0.024, ease: 'power2.out' }, 0.168)
      .to(hero, { y: '4vh', scaleX: 1.06, scaleY: 0.94, duration: 0.018, ease: 'power2.inOut' }, 0.192);

    shapeTl.to(square, { x: `${-11 * s}vw`, y: '4vh', autoAlpha: 1, rotation: 8, scaleX: 1.26, scaleY: 0.78, duration: 0.032, ease: 'power3.in' }, 0.188);
    shapeTl.to(triangle, { x: `${11 * s}vw`, y: '4vh', autoAlpha: 1, rotation: -12, scaleX: 1.24, scaleY: 0.8, duration: 0.032, ease: 'power3.in' }, 0.188);
    shapeTl.to(hero, { scaleX: 0.62, scaleY: 1.44, y: '0vh', duration: 0.014, ease: 'power2.out' }, 0.22);
    shapeTl.to(square, { scaleX: 0.66, scaleY: 1.36, rotation: -18, duration: 0.014, ease: 'power2.out' }, 0.22);
    shapeTl.to(triangle, { scaleX: 0.68, scaleY: 1.34, rotation: 20, duration: 0.014, ease: 'power2.out' }, 0.22);

    shapeTl.to(hero, { scaleX: 1.15, scaleY: 1.15, y: '0vh', duration: 0.044, ease: 'back.out(2.2)' }, 0.234);
    shapeTl.to(square, { x: `${-30 * s}vw`, y: '-18vh', scaleX: 1, scaleY: 1, rotation: -52, duration: 0.044, ease: 'back.out(1.9)' }, 0.234);
    shapeTl.to(triangle, { x: `${30 * s}vw`, y: '18vh', scaleX: 1, scaleY: 1, rotation: 46, duration: 0.044, ease: 'back.out(1.9)' }, 0.234);
    shapeTl.to(purple, { x: `${-26 * s}vw`, y: '22vh', scale: 0.85, rotation: 14, autoAlpha: 1, duration: 0.042, ease: 'back.out(1.7)' }, 0.234);
    shapeTl.to(slashes, { x: `${28 * s}vw`, y: '-22vh', scale: 0.9, rotation: 0, autoAlpha: 1, duration: 0.042, ease: 'back.out(1.7)' }, 0.234);
    shapeTl.to(floorLine, { scaleX: 0, autoAlpha: 0, duration: 0.022 }, 0.255);

    // Act 1 -> Act 2 Continuous Vector Purple Expansion
    shapeTl.to([square, triangle, slashes], { scale: 0.15, autoAlpha: 0, duration: 0.026, ease: 'power2.in' }, 0.28);
    shapeTl.to(purple, { x: 0, y: 0, scale: 3.2, rotation: 90, duration: 0.028, ease: 'power2.inOut' }, 0.282);
    shapeTl.fromTo(
      fieldPurple,
      { autoAlpha: 1, clipPath: 'circle(0% at 50% 50%)' },
      { clipPath: 'circle(155% at 50% 50%)', duration: 0.032, ease: 'power2.inOut', immediateRender: false },
      0.284,
    );
    shapeTl.set(purple, { autoAlpha: 0, scale: 0.65, rotation: 0 }, 0.316);

    // Act 2 — Solo Liquid Morph
    shapeTl.to(hero, { x: 0, y: 0, scaleX: 1.55 * (s < 0.7 ? 0.82 : 1), scaleY: 1.55 * (s < 0.7 ? 0.82 : 1), rotation: 165, duration: 0.115, ease: 'none' }, 0.315);
    shapeTl.to(hero, { scaleX: 0.22, scaleY: 0.22, rotation: 200, duration: 0.032, ease: 'power3.in' }, 0.43);

    // Act 3 — Radial Expansion
    shapeTl.to(hero, { scaleX: 0.36, scaleY: 0.36, duration: 0.014, ease: 'power2.out' }, 0.462)
      .to(hero, { scaleX: 0.16, scaleY: 0.16, autoAlpha: 0, duration: 0.014, ease: 'power2.in' }, 0.476);
    shapeTl.set(radialWrap, { autoAlpha: 1 }, 0.472);
    bands.forEach((band, idx) => {
      shapeTl.to(band, { scale: 1.12, duration: 0.06, ease: 'power2.inOut' }, 0.474 + idx * 0.015);
    });

    // Act 4 — Shape Becomes Type ("PLAY.")
    shapeTl.set(hero, { x: `${-22 * s}vw`, y: '28vh', scaleX: 0.52, scaleY: 0.52, rotation: 0, autoAlpha: 1 }, 0.588);
    shapeTl.set(square, { x: `${-8 * s}vw`, y: '28vh', scaleX: 0.68, scaleY: 0.68, rotation: 0, autoAlpha: 1 }, 0.588);
    shapeTl.set(triangle, { x: `${8 * s}vw`, y: '28vh', scaleX: 0.72, scaleY: 0.72, rotation: 0, autoAlpha: 1 }, 0.588);
    shapeTl.set(purple, { x: `${22 * s}vw`, y: '28vh', scaleX: 0.68, scaleY: 0.68, rotation: 0, autoAlpha: 1 }, 0.588);
    shapeTl.set(act4Wrap, { autoAlpha: 1 }, 0.59);
    shapeTl.add(
      createShapeToTypeTransition({
        shapes: [hero, square, triangle, purple].filter((el): el is HTMLElement => el !== null),
        letters: act4Letters,
        duration: 0.056,
        holdDuration: 0.052,
      }),
      0.592,
    );

    // Act 4 -> Act 5 Centered Ink Circle Grow
    shapeTl.set(act4Wrap, { autoAlpha: 0 }, 0.728);
    shapeTl.fromTo(
      fieldInkAct5,
      { autoAlpha: 1, clipPath: 'circle(0% at 50% 50%)' },
      { clipPath: 'circle(155% at 50% 50%)', duration: 0.032, ease: 'power2.inOut', immediateRender: false },
      0.72,
    );

    // Act 5 — Multiplication
    shapeTl.to(act5Matrix, { autoAlpha: 1, duration: 0.018 }, 0.748);
    shapeTl.to(act5Matrix, { autoAlpha: 0, duration: 0.012 }, 0.875);

    // Act 6 — Slice & Reconstruct -> Living "MOVE." Finale
    shapeTl.set(fieldPurpleAct6, { autoAlpha: 1 }, 0.873);
    shapeTl.to(act6Slices, { autoAlpha: 1, duration: 0.012 }, 0.873);
    shapeTl.add(
      createSlicedTransition({
        strips: sliceCols,
        axis: 'vertical',
        maxOffsetPercent: 118,
        splitDuration: 0.075,
        reconstructDuration: 0,
        directionSign: 1,
      }),
      0.88,
    );
    shapeTl.set(act6Finale, { autoAlpha: 1 }, 0.91);
    shapeTl.to(act6Word, { autoAlpha: 1, scale: 1, yPercent: 0, duration: 0.048, ease: 'back.out(1.6)' }, 0.914);
    shapeTl.to(act6Word, { scale: 1.06, duration: 0.038, ease: 'none' }, 0.962);

    shapeTl.fromTo(hero, { x: `${-46 * s}vw`, y: '-42vh', scaleX: 0.56, scaleY: 0.56, rotation: 0, autoAlpha: 0 }, { x: `${-36 * s}vw`, y: '-30vh', scaleX: 0.64, scaleY: 0.64, rotation: 40, autoAlpha: 1, duration: 0.078, ease: 'power2.out', immediateRender: false }, 0.922);
    shapeTl.fromTo(square, { x: `${46 * s}vw`, y: '-42vh', scaleX: 0.62, scaleY: 0.62, rotation: -30, autoAlpha: 0 }, { x: `${36 * s}vw`, y: '-30vh', scaleX: 0.74, scaleY: 0.74, rotation: 24, autoAlpha: 1, duration: 0.078, ease: 'power2.out', immediateRender: false }, 0.922);
    shapeTl.fromTo(triangle, { x: `${-46 * s}vw`, y: '44vh', scaleX: 0.62, scaleY: 0.62, rotation: 20, autoAlpha: 0 }, { x: `${-36 * s}vw`, y: '31vh', scaleX: 0.74, scaleY: 0.74, rotation: -18, autoAlpha: 1, duration: 0.078, ease: 'power2.out', immediateRender: false }, 0.922);
    shapeTl.fromTo(slashes, { x: `${46 * s}vw`, y: '44vh', scale: 0.64, rotation: 16, autoAlpha: 0 }, { x: `${36 * s}vw`, y: '31vh', scale: 0.78, rotation: 0, autoAlpha: 1, duration: 0.078, ease: 'power2.out', immediateRender: false }, 0.922);

    // Mount Shape Lab across master [0.000 -> 0.318]
    shapeTl.duration(0.318);
    masterTl.add(shapeTl, 0);

    // ======================================================================
    // PART 2: LIVE SVG SLICED MASK TRANSITION (Shape Lab -> Type in Motion)
    // Master [0.318 -> 0.346]: 12/8/6 crispEdges vertical blinds open L->R
    // while Shape Lab's Orange Circle travels toward center into Beat 1's "O".
    // ======================================================================
    const svgMaskTl = createSvgSlicedMaskTransition({
      maskRects: sliceMaskRects,
      duration: 0.016,
      stagger: 0.0011,
      reveal: true,
    });
    masterTl.add(svgMaskTl, 0.318);
    masterTl.to(
      hero,
      {
        x: `${-8 * s}vw`,
        y: '0vh',
        scaleX: 0.42,
        scaleY: 0.42,
        duration: 0.025,
        ease: 'power2.inOut',
      },
      0.318,
    );

    // ======================================================================
    // PART 3: SECTION 03 — TYPE IN MOTION (Master [0.346 -> 0.635])
    // Five beats: MOVE IT / BREAK IT / PLAY WITH IT / MOTION / WINDOW -> Paper
    // ======================================================================
    typeSub.timeline.duration(0.289);
    masterTl.add(typeSub.timeline, 0.346);

    // ======================================================================
    // PART 4: LIVE 2D SVG GRID-CELL REVEAL (Type in Motion -> Motion Experiments)
    // Master [0.635 -> 0.665]: `column-wave` crispEdges grid mask opens over
    // Section 03's full-screen Paper canvas onto Experiment 01 (STRETCH).
    // ======================================================================
    const expGridMaskTl = createGridCellRevealTransition({
      maskCells: gridMaskRects,
      cols: gridMaskCols,
      rows: gridMaskRows,
      duration: 0.016,
      staggerEach: 0.0018,
      pattern: 'column-wave',
      reveal: true,
    });
    masterTl.add(expGridMaskTl, 0.635);

    // ======================================================================
    // PART 5: SECTION 04 — MOTION EXPERIMENTS (Master [0.665 -> 1.000])
    // Seven studies: STRETCH / ORBIT / SHIFT / FIELD / DROP / FLIP / MORPH -> Paper Exit
    // ======================================================================
    expSub.timeline.duration(0.335);
    masterTl.add(expSub.timeline, 0.665);

    // ======================================================================
    // PART 6: POSTER CURTAIN TRANSITION (Motion Experiments -> Remix Lab)
    // Master [1.000 -> 1.032]: Mounted `createPosterCurtainTransition` opens
    // Section 05 from a centered 3:4 portrait poster frame out to full viewport.
    // ======================================================================
    gsap.set(remixLayerEl, {
      autoAlpha: 0,
      clipPath: 'inset(40% 44% 40% 44%)',
    });
    const posterCurtainTl = createPosterCurtainTransition({
      incomingLayer: remixLayerEl,
      outgoingLayer: expLayerEl,
      frameInsetPct: 40,
      duration: 0.032,
    });
    masterTl.add(posterCurtainTl, 1.0);

    // ======================================================================
    // PART 7: SECTION 05 — INTERACTIVE POSTER / REMIX LAB (Master [1.032 -> 1.180])
    // Poster sheet + pieces fly in from edges and settle into live remix window.
    // ======================================================================
    remixSub.timeline.duration(0.148);
    masterTl.add(remixSub.timeline, 1.032);

    // ======================================================================
    // PART 8: POSTER FOLD EXIT TRANSITION (Remix Lab -> Section 06: The Exit)
    // Master [1.180 -> 1.215]: Full-screen vertical clip-path peel reveals
    // the calm Ink closing scene beneath the outgoing poster.
    // ======================================================================
    gsap.set(exitLayerEl, {
      autoAlpha: 0,
      clipPath: 'inset(100% 0% 0% 0%)',
    });
    const foldExitTl = createPosterFoldExitTransition({
      outgoingLayer: remixLayerEl,
      incomingLayer: exitLayerEl,
      posterSheetEl: remixStageEl,
      duration: 0.035,
    });
    masterTl.add(foldExitTl, 1.18);

    // ======================================================================
    // PART 9: SECTION 06 — THE EXIT (Master [1.215 -> 1.340])
    // PLAY//GROUND closing wordmark, tagline, links, attribution & replay.
    // ======================================================================
    exitSub.timeline.duration(0.125);
    masterTl.add(exitSub.timeline, 1.215);

    // Magnetic Pointer Repel for Shape Lab cast on fine-pointer desktops
    let pointerMove: ((e: PointerEvent) => void) | null = null;
    let pointerLeave: (() => void) | null = null;

    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const magnets = castAll
        .map((outer) => outer.querySelector<HTMLElement>('[data-magnet="true"]'))
        .filter((el): el is HTMLElement => el !== null)
        .map((el) => ({
          el,
          qx: gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' }),
          qy: gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' }),
        }));

      pointerMove = (e: PointerEvent) => {
        for (const m of magnets) {
          const rect = m.el.getBoundingClientRect();
          if (rect.width < 8) continue;
          const cx = rect.left + rect.width * 0.5;
          const cy = rect.top + rect.height * 0.5;
          const dx = cx - e.clientX;
          const dy = cy - e.clientY;
          const dist = Math.hypot(dx, dy);
          const radius = 210;
          if (dist < radius && dist > 1) {
            const strength = (1 - dist / radius) * 26;
            m.qx((dx / dist) * strength);
            m.qy((dy / dist) * strength);
          } else {
            m.qx(0);
            m.qy(0);
          }
        }
      };

      pointerLeave = () => {
        for (const m of magnets) {
          m.qx(0);
          m.qy(0);
        }
      };

      stageEl.addEventListener('pointermove', pointerMove, { passive: true });
      stageEl.addEventListener('pointerleave', pointerLeave, { passive: true });
    }

    return () => {
      typeSub.cleanup();
      expSub.cleanup();
      remixSub.cleanup();
      exitSub.cleanup();
      if (pointerMove) stageEl.removeEventListener('pointermove', pointerMove);
      if (pointerLeave) stageEl.removeEventListener('pointerleave', pointerLeave);
      activeTrigger = null;
      activeMasterTl = null;
    };
  };

  // Desktop (>= 1024px): Unified pinned 100dvh stage (`3300%` total across 5 sections), scrub: 1.8
  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () =>
    buildMasterFilm({
      end: '+=3300%',
      scrub: 1.8,
      spreadScale: 1,
    }),
  );

  // Tablet (768–1023px): Unified pinned 100dvh stage, scrub: 1.6
  mm.add('(min-width: 768px) and (max-width: 1023px) and (prefers-reduced-motion: no-preference)', () =>
    buildMasterFilm({
      end: '+=2740%',
      scrub: 1.6,
      spreadScale: 0.78,
    }),
  );

  // Mobile (<= 767px): Unified pinned 100dvh stage, scrub: 1.5
  mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () =>
    buildMasterFilm({
      end: '+=2400%',
      scrub: 1.5,
      spreadScale: 0.58,
    }),
  );

  // Reduced Motion: Zero pinning, clean unstacked static gallery with short CSS crossfades
  mm.add(REDUCED_MOTION_QUERY, () => {
    gsap.set([entranceLayerEl, playLayerEl, typeLayerEl, expLayerEl, remixLayerEl, exitLayerEl], {
      clearProps: 'all',
    });
    playLayerEl.classList.add('is-interactive');
    typeLayerEl.classList.add('is-interactive', 'is-mask-open');
    expLayerEl.classList.add('is-interactive', 'is-mask-open');
    remixLayerEl.classList.add('is-interactive');
    exitLayerEl.classList.add('is-interactive');
    onRemixLiveChange(true);
    onExitLiveChange(true);
    emitNavState({ activeSection: 'enter', phase: 'entrance', progress: 0 });
    activeTrigger = null;
  });

  // Refresh ScrollTrigger after fonts & images load
  const refreshAll = () => {
    ScrollTrigger.refresh();
  };
  if (document.fonts?.ready) {
    document.fonts.ready.then(refreshAll).catch(() => {});
  }
  window.addEventListener('load', refreshAll, { once: true });

  const scrollToTimelineTime = (timelineTime: number, smooth: boolean) => {
    if (!activeTrigger) return;
    const progress = Math.max(0, Math.min(1, timelineTime / MASTER_TOTAL_T));
    const targetY =
      activeTrigger.start + (activeTrigger.end - activeTrigger.start) * progress;
    window.scrollTo({
      top: Math.round(targetY),
      behavior: smooth ? 'smooth' : 'auto',
    });
  };

  const jumpToAct = (actIndex: number) => {
    const act = FILM_ACTS[actIndex];
    if (!act) return;
    if (activeTrigger) {
      scrollToTimelineTime(act.jumpProgress, true);
      return;
    }
    const staticPanel = playLayerEl.querySelector<HTMLElement>(
      `[data-reduced-act="${actIndex}"]`,
    );
    staticPanel?.scrollIntoView({ behavior: 'auto', block: 'start' });
  };

  const jumpToTypeBeat = (beatIndex: number) => {
    const beat = TYPE_BEATS[beatIndex];
    if (!beat) return;
    if (activeTrigger) {
      scrollToTimelineTime(beat.jumpProgress, true);
      return;
    }
    const staticPanel = typeLayerEl.querySelector<HTMLElement>(
      `[data-reduced-type="${beatIndex}"]`,
    );
    staticPanel?.scrollIntoView({ behavior: 'auto', block: 'start' });
  };

  const jumpToExp = (expIndex: number) => {
    const exp = MOTION_EXPERIMENTS[expIndex];
    if (!exp) return;
    if (activeTrigger) {
      scrollToTimelineTime(exp.jumpProgress, true);
      return;
    }
    const staticPanel = expLayerEl.querySelector<HTMLElement>(
      `[data-reduced-exp="${expIndex}"]`,
    );
    staticPanel?.scrollIntoView({ behavior: 'auto', block: 'start' });
  };

  const jumpToSection = (
    sectionId: 'enter' | 'play' | 'type' | 'experiment' | 'remix' | 'exit',
    smooth = true,
  ) => {
    if (sectionId === 'enter') {
      window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
      return;
    }
    if (sectionId === 'play') {
      if (activeTrigger) {
        scrollToTimelineTime(0.051, smooth);
        return;
      }
      playLayerEl.scrollIntoView({ behavior: 'auto', block: 'start' });
      return;
    }
    if (sectionId === 'type') {
      if (activeTrigger) {
        scrollToTimelineTime(0.375, smooth);
        return;
      }
      typeLayerEl.scrollIntoView({ behavior: 'auto', block: 'start' });
      return;
    }
    if (sectionId === 'experiment') {
      if (activeTrigger) {
        scrollToTimelineTime(0.688, smooth);
        return;
      }
      expLayerEl.scrollIntoView({ behavior: 'auto', block: 'start' });
      return;
    }
    if (sectionId === 'remix') {
      if (activeTrigger) {
        scrollToTimelineTime(1.11, smooth);
        return;
      }
      remixLayerEl.scrollIntoView({ behavior: 'auto', block: 'start' });
      return;
    }
    if (sectionId === 'exit') {
      if (activeTrigger) {
        scrollToTimelineTime(1.335, smooth);
        return;
      }
      exitLayerEl.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  };

  // Safe initial landing for direct `/#play`, `/#type`, `/#experiment`, `/#remix`, OR mid-transition reload
  const snapImmediateToTime = (targetT: number) => {
    scrollToTimelineTime(targetT, false);
    ScrollTrigger.update();
    const scrubTween = activeTrigger?.getTween?.();
    if (scrubTween) {
      scrubTween.progress(1);
    }
    if (activeMasterTl) {
      activeMasterTl.time(targetT, false);
    }
  };

  const settleInitialPosition = () => {
    if (!activeTrigger) return;
    const hash = window.location.hash.replace('#', '');
    if (hash === 'exit') {
      snapImmediateToTime(1.335);
      return;
    }
    if (hash === 'remix') {
      snapImmediateToTime(1.11);
      return;
    }
    if (hash === 'experiments' || hash === 'experiment') {
      snapImmediateToTime(0.688);
      return;
    }
    if (hash === 'type') {
      snapImmediateToTime(0.375);
      return;
    }
    if (hash === 'play') {
      snapImmediateToTime(0.051);
      return;
    }
    const currentT =
      ((window.scrollY - activeTrigger.start) /
        Math.max(1, activeTrigger.end - activeTrigger.start)) *
      MASTER_TOTAL_T;
    if (currentT > 0.004 && currentT < 0.036) {
      scrollToTimelineTime(currentT < 0.02 ? 0 : 0.051, false);
      ScrollTrigger.update();
    } else if (currentT >= 0.316 && currentT < 0.345) {
      scrollToTimelineTime(currentT < 0.33 ? 0.308 : 0.375, false);
      ScrollTrigger.update();
    } else if (currentT >= 0.633 && currentT < 0.664) {
      scrollToTimelineTime(currentT < 0.648 ? 0.594 : 0.688, false);
      ScrollTrigger.update();
    } else if (currentT >= 0.998 && currentT < 1.076) {
      scrollToTimelineTime(currentT < 1.02 ? 0.96 : 1.11, false);
      ScrollTrigger.update();
    }
  };

  const rafId = requestAnimationFrame(() => {
    ScrollTrigger.refresh();
    settleInitialPosition();
  });

  const onHashChange = () => {
    const h = window.location.hash.replace('#', '');
    if (h === 'exit') jumpToSection('exit', true);
    else if (h === 'remix') jumpToSection('remix', true);
    else if (h === 'experiments' || h === 'experiment') jumpToSection('experiment', true);
    else if (h === 'type') jumpToSection('type', true);
    else if (h === 'play') jumpToSection('play', true);
    else if (h === 'enter' || h === '') jumpToSection('enter', true);
  };
  const onNavEvent = (e: Event) => {
    const detail = (
      e as CustomEvent<{
        sectionId: 'enter' | 'play' | 'type' | 'experiment' | 'remix' | 'exit';
        smooth?: boolean;
      }>
    ).detail;
    if (detail?.sectionId) {
      jumpToSection(detail.sectionId, detail.smooth ?? true);
    }
  };
  window.addEventListener('hashchange', onHashChange);
  window.addEventListener('pg:navigate-section', onNavEvent);

  return {
    revert: () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('load', refreshAll);
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('pg:navigate-section', onNavEvent);
      mm.revert();
    },
    jumpToAct,
    jumpToTypeBeat,
    jumpToExp,
    jumpToSection,
  };
}

/**
 * Tactile click / tap pop, squash, and elastic settle on any cast shape.
 */
export function triggerShapePop(
  target: HTMLElement,
  prefersReducedMotion: boolean,
): void {
  if (prefersReducedMotion) return;
  gsap.fromTo(
    target,
    { scaleX: 1.32, scaleY: 0.72 },
    {
      scaleX: 1,
      scaleY: 1,
      duration: MOTION_DURATION.emphasised,
      ease: MOTION_EASE.elastic,
      overwrite: 'auto',
    },
  );
}
