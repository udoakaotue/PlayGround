import { gsap } from '@/animations/gsap';
import {
  areMatchedCubicPathsCompatible,
  interpolateParsedCubicPath,
  parsePathNumbers,
} from '@/utils/morphPath';
import type {
  CircleOriginMetrics,
  CircleRevealParams,
  ContinuousMorphParams,
  DropSplashParams,
  GridCellRevealParams,
  GridMaskCellSpec,
  PosterCurtainParams,
  PosterFoldExitParams,
  ShapeToTypeParams,
  SlicedTransitionParams,
  SvgSliceMaskRectSpec,
  SvgSlicedMaskParams,
} from './transitionTypes';

/**
 * Deterministic flat-fill hex colour interpolator (zero external deps).
 */
export function lerpHexColor(hexA: string, hexB: string, progress: number): string {
  const t = Math.max(0, Math.min(1, progress));
  const parse = (hex: string) => [
    parseInt(hex.slice(1, 3), 16) || 0,
    parseInt(hex.slice(3, 5), 16) || 0,
    parseInt(hex.slice(5, 7), 16) || 0,
  ];
  const [r1, g1, b1] = parse(hexA);
  const [r2, g2, b2] = parse(hexB);
  const r = Math.round((r1 ?? 0) + ((r2 ?? 0) - (r1 ?? 0)) * t);
  const g = Math.round((g1 ?? 0) + ((g2 ?? 0) - (g1 ?? 0)) * t);
  const b = Math.round((b1 ?? 0) + ((b2 ?? 0) - (b1 ?? 0)) * t);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

/**
 * Computes an anchor element's exact on-screen center `(x, y)` relative to the
 * pinned stage container, plus the farthest-corner coverage radius via `Math.hypot`.
 * Recomputed dynamically on every viewport resize / ScrollTrigger refresh.
 */
export function computeCircleRevealGeometry(
  anchorEl: HTMLElement | null,
  stageEl: HTMLElement,
): CircleOriginMetrics {
  const stageRect = stageEl.getBoundingClientRect();
  const vw = Math.max(stageRect.width, window.innerWidth, 1);
  const vh = Math.max(stageRect.height, window.innerHeight, 1);

  let x = vw * 0.72;
  let y = vh * 0.42;

  if (anchorEl) {
    const aRect = anchorEl.getBoundingClientRect();
    if (aRect.width > 0 && aRect.height > 0) {
      x = aRect.left - stageRect.left + aRect.width * 0.5;
      y = aRect.top - stageRect.top + aRect.height * 0.5;
    }
  }

  const maxDx = Math.max(x, vw - x);
  const maxDy = Math.max(y, vh - y);
  const maxRadius = Math.ceil(Math.hypot(maxDx, maxDy)) + 8;

  return {
    x: Math.round(x * 10) / 10,
    y: Math.round(y * 10) / 10,
    maxRadius,
  };
}

/**
 * TRANSITION A — Circle Grow Reveal from Hero Shape (returns GSAP Timeline).
 * Stacked-layer circular `clip-path` reveal: the incoming full-viewport layer
 * grows from `circle(0px at X Y)` to `circle(maxRadius px at X Y)` (computed
 * via `Math.hypot` to the farthest corner), while the outgoing layer scales
 * slightly back and dims underneath. Zero horizontal seams at any scroll point.
 */
export function createCircleRevealTransition({
  incomingLayer,
  outgoingLayer,
  getMetrics,
  duration = 0.115,
  outgoingScale = 0.94,
  outgoingOpacity = 0.3,
}: CircleRevealParams): gsap.core.Timeline {
  const tl = gsap.timeline();
  const initial = getMetrics();

  gsap.set(incomingLayer, {
    clipPath: `circle(0px at ${initial.x}px ${initial.y}px)`,
  });

  tl.fromTo(
    incomingLayer,
    {
      clipPath: () => {
        const m = getMetrics();
        return `circle(0px at ${m.x}px ${m.y}px)`;
      },
    },
    {
      clipPath: () => {
        const m = getMetrics();
        return `circle(${m.maxRadius}px at ${m.x}px ${m.y}px)`;
      },
      duration,
      ease: 'power2.inOut',
    },
    0,
  );

  if (outgoingLayer) {
    tl.to(
      outgoingLayer,
      {
        scale: outgoingScale,
        opacity: outgoingOpacity,
        duration: duration * 0.85,
        ease: 'power2.inOut',
      },
      0,
    );
  }

  return tl;
}


/**
 * TRANSITION B — Continuous Morph Transition (returns GSAP Timeline).
 * A persistent cast shape travels between acts, natively interpolating its
 * 12-anchor M+12C+Z SVG path and flat fill colour while transforming scale,
 * position, and rotation so its expansion becomes the next scene's backdrop.
 */
export function createContinuousMorphTransition({
  pathEl,
  wrapEl,
  fromD,
  toD,
  fromColor,
  toColor,
  duration = 0.08,
  moveX,
  moveY,
  scale,
  rotation,
}: ContinuousMorphParams): gsap.core.Timeline {
  const tl = gsap.timeline();

  if (wrapEl) {
    const vars: gsap.TweenVars = { duration, ease: 'power2.inOut' };
    if (moveX !== undefined) vars.x = moveX;
    if (moveY !== undefined) vars.y = moveY;
    if (scale !== undefined) vars.scale = scale;
    if (rotation !== undefined) vars.rotation = rotation;
    tl.to(wrapEl, vars, 0);
  }

  if (areMatchedCubicPathsCompatible(fromD, toD)) {
    const parsedFrom = parsePathNumbers(fromD);
    const parsedTo = parsePathNumbers(toD);
    const proxy = { t: 0 };

    tl.to(
      proxy,
      {
        t: 1,
        duration,
        ease: 'none',
        onUpdate: () => {
          pathEl.setAttribute(
            'd',
            interpolateParsedCubicPath(parsedFrom, parsedTo, proxy.t),
          );
          pathEl.setAttribute('fill', lerpHexColor(fromColor, toColor, proxy.t));
        },
      },
      0,
    );
  }

  return tl;
}


/**
 * TRANSITION C — Shape-to-Type Transformation (returns GSAP Timeline).
 * Cast shapes leap upward, spin mid-air with squash/stretch, and resolve directly
 * into centered readable Syne letterforms, hold cleanly, then spring back out.
 */
export function createShapeToTypeTransition({
  shapes,
  letters,
  duration = 0.062,
  holdDuration = 0.056,
}: ShapeToTypeParams): gsap.core.Timeline {
  const tl = gsap.timeline();
  const shapeStagger = duration * 0.1;
  const letterStagger = duration * 0.1;

  tl.to(
    shapes,
    {
      yPercent: -38,
      rotation: 180,
      scaleX: 0.78,
      scaleY: 1.24,
      duration: duration * 0.42,
      stagger: shapeStagger,
      ease: 'power2.in',
    },
    0,
  ).to(
    shapes,
    {
      yPercent: 0,
      rotation: 360,
      scaleX: 1,
      scaleY: 1,
      autoAlpha: 0,
      duration: duration * 0.3,
      stagger: shapeStagger,
      ease: 'power2.out',
    },
    duration * 0.38,
  );

  tl.fromTo(
    letters,
    {
      autoAlpha: 0,
      yPercent: 45,
      scaleX: 0.76,
      scaleY: 1.22,
      rotation: -12,
    },
    {
      autoAlpha: 1,
      yPercent: 0,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      duration: duration * 0.48,
      stagger: letterStagger,
      ease: 'back.out(2.0)',
      immediateRender: false,
    },
    duration * 0.34,
  );

  const exitAt = duration + holdDuration;
  tl.to(
    letters,
    {
      autoAlpha: 0,
      yPercent: -30,
      scale: 0.78,
      duration: duration * 0.32,
      stagger: letterStagger * 0.6,
      ease: 'power2.in',
    },
    exitAt,
  );

  return tl;
}


/**
 * Internal Full-Screen Vertical/Horizontal Sliced Transition (returns GSAP Timeline).
 * Used in Act 6 to shear 6 full-height vertical geometric bands apart cleanly.
 */
export function createSlicedTransition({
  strips,
  axis = 'vertical',
  maxOffsetPercent = 118,
  splitDuration = 0.088,
  reconstructDuration = 0,
  directionSign = 1,
}: SlicedTransitionParams): gsap.core.Timeline {
  const tl = gsap.timeline();
  if (strips.length === 0) return tl;

  const prop = axis === 'vertical' ? 'yPercent' : 'xPercent';

  strips.forEach((strip, idx) => {
    const alt = idx % 2 === 0 ? directionSign : -directionSign;
    const speedFactor = 1.08 + ((idx * 29) % 10) / 25;
    const offset = alt * maxOffsetPercent * speedFactor;
    const stagger = (idx / strips.length) * (splitDuration * 0.24);

    tl.fromTo(
      strip,
      { [prop]: 0 },
      {
        [prop]: offset,
        duration: splitDuration * 0.76,
        ease: 'power3.inOut',
        immediateRender: false,
      },
      stagger,
    );

    if (reconstructDuration > 0) {
      tl.to(
        strip,
        {
          [prop]: 0,
          duration: reconstructDuration,
          ease: 'power3.out',
        },
        splitDuration + stagger * 0.4,
      );
    }
  });

  return tl;
}


/**
 * TRANSITION D (Prepared for Stage 4 — Shape Lab -> Type in Motion)
 * Codrops "SVG Mask Transitions on Scroll with GSAP and ScrollTrigger" blinds technique:
 *
 * - Scales strip count cleanly to device width (12 desktop, 8 tablet, 6 mobile).
 * - Oversizes each vertical `<rect>` strip width by `+0.05` in a `viewBox="0 0 100 100"`
 *   SVG `<mask>` (paired with `shape-rendering="crispEdges"`) to prevent subpixel hairlines.
 * - Opens left-to-right with `stagger: 0.02` and is rebuilt cleanly on resize.
 *
 * NOTE — Optional Future Preset (Stage 5 — Motion Experiments, NOT built yet):
 * `createGridCellRevealTransition` will extend this same `viewBox="0 0 100 100"`
 * `crispEdges` SVG mask pattern to a 2D cell grid with randomized or column-wave
 * stagger (`+0.05` overlap on both width and height).
 */
export function getResponsiveSvgSliceCount(viewportWidth: number): number {
  if (viewportWidth >= 1024) return 12;
  if (viewportWidth >= 768) return 8;
  return 6;
}

export function buildSvgSliceMaskRects(stripCount: number): SvgSliceMaskRectSpec[] {
  const safeCount = Math.max(1, Math.round(stripCount));
  const baseWidth = 100 / safeCount;
  // Oversize adjacent strips by +0.05 to eliminate subpixel anti-aliasing hairlines
  const overlapWidth = Math.round((baseWidth + 0.05) * 1000) / 1000;

  return Array.from({ length: safeCount }, (_, index) => ({
    index,
    x: Math.round(index * baseWidth * 1000) / 1000,
    width: overlapWidth,
  }));
}

export function createSvgSlicedMaskTransition({
  maskRects,
  duration = 0.45,
  stagger = 0.02,
  reveal = true,
}: SvgSlicedMaskParams): gsap.core.Timeline {
  const tl = gsap.timeline();
  if (maskRects.length === 0) return tl;

  const hasTargetWidth = maskRects.every((r) => r.dataset.targetWidth !== undefined);

  if (hasTargetWidth) {
    tl.fromTo(
      maskRects,
      {
        attr: {
          width: (_i: number, el: SVGRectElement) =>
            reveal ? 0 : Number(el.dataset.targetWidth ?? 0.1),
        },
      },
      {
        attr: {
          width: (_i: number, el: SVGRectElement) =>
            reveal ? Number(el.dataset.targetWidth ?? 0.1) : 0,
        },
        duration,
        stagger,
        ease: 'power2.inOut',
        immediateRender: false,
      },
      0,
    );
    return tl;
  }

  const fromScale = reveal ? 0 : 1;
  const toScale = reveal ? 1 : 0;

  tl.fromTo(
    maskRects,
    {
      scaleX: fromScale,
      transformOrigin: 'left center',
    },
    {
      scaleX: toScale,
      duration,
      stagger,
      ease: 'power2.inOut',
      immediateRender: false,
    },
    0,
  );

  return tl;
}


/**
 * TRANSITION E (Prepared for Stage 5 — Type in Motion -> Motion Experiments)
 * Reusable 2D SVG Grid-Cell Reveal Preset (exported & typed; NOT mounted in Stage 4).
 *
 * Uses a `viewBox="0 0 100 100"` / normalized `objectBoundingBox` `shape-rendering="crispEdges"`
 * SVG `<mask>` divided into a device-scaled grid (`cols × rows`), oversizing each cell by
 * `+0.05` on both width and height to hide subpixel seams. Supports `random`, `column-wave`,
 * and `center-out` GSAP grid staggers and returns a composable GSAP Timeline for Stage 5.
 */
export function buildSvgGridMaskCells(
  cols: number,
  rows: number,
): GridMaskCellSpec[] {
  const safeCols = Math.max(1, Math.round(cols));
  const safeRows = Math.max(1, Math.round(rows));
  const baseW = 100 / safeCols;
  const baseH = 100 / safeRows;
  const w = Math.round((baseW + 0.05) * 1000) / 1000;
  const h = Math.round((baseH + 0.05) * 1000) / 1000;

  const cells: GridMaskCellSpec[] = [];
  for (let row = 0; row < safeRows; row++) {
    for (let col = 0; col < safeCols; col++) {
      cells.push({
        index: row * safeCols + col,
        row,
        col,
        x: Math.round(col * baseW * 1000) / 1000,
        y: Math.round(row * baseH * 1000) / 1000,
        width: w,
        height: h,
      });
    }
  }
  return cells;
}

export function getResponsiveGridMaskDimensions(viewportWidth: number): {
  cols: number;
  rows: number;
} {
  if (viewportWidth >= 1024) return { cols: 8, rows: 5 };
  if (viewportWidth >= 768) return { cols: 6, rows: 4 };
  return { cols: 4, rows: 6 };
}

export function createGridCellRevealTransition({
  maskCells,
  cols,
  rows,
  duration = 0.5,
  staggerEach = 0.015,
  pattern = 'column-wave',
  reveal = true,
}: GridCellRevealParams): gsap.core.Timeline {
  const tl = gsap.timeline();
  if (maskCells.length === 0) return tl;

  const staggerConfig: gsap.StaggerVars =
    pattern === 'random'
      ? { each: staggerEach, from: 'random' }
      : pattern === 'center-out'
        ? { each: staggerEach, grid: [rows, cols], from: 'center' }
        : { each: staggerEach, grid: [rows, cols], axis: 'x', from: 'start' };

  const hasMaskAttrs = maskCells.every(
    (c) => c.dataset.targetW !== undefined && c.dataset.targetH !== undefined,
  );

  if (hasMaskAttrs) {
    tl.fromTo(
      maskCells,
      {
        attr: {
          x: (_i: number, el: Element) => {
            const ds = (el as HTMLElement).dataset;
            return reveal ? Number(ds.cx ?? 0) : Number(ds.targetX ?? 0);
          },
          y: (_i: number, el: Element) => {
            const ds = (el as HTMLElement).dataset;
            return reveal ? Number(ds.cy ?? 0) : Number(ds.targetY ?? 0);
          },
          width: (_i: number, el: Element) => {
            const ds = (el as HTMLElement).dataset;
            return reveal ? 0 : Number(ds.targetW ?? 0.2);
          },
          height: (_i: number, el: Element) => {
            const ds = (el as HTMLElement).dataset;
            return reveal ? 0 : Number(ds.targetH ?? 0.2);
          },
        },
      },
      {
        attr: {
          x: (_i: number, el: Element) => {
            const ds = (el as HTMLElement).dataset;
            return reveal ? Number(ds.targetX ?? 0) : Number(ds.cx ?? 0);
          },
          y: (_i: number, el: Element) => {
            const ds = (el as HTMLElement).dataset;
            return reveal ? Number(ds.targetY ?? 0) : Number(ds.cy ?? 0);
          },
          width: (_i: number, el: Element) => {
            const ds = (el as HTMLElement).dataset;
            return reveal ? Number(ds.targetW ?? 0.2) : 0;
          },
          height: (_i: number, el: Element) => {
            const ds = (el as HTMLElement).dataset;
            return reveal ? Number(ds.targetH ?? 0.2) : 0;
          },
        },
        duration,
        stagger: staggerConfig,
        ease: 'power2.inOut',
        immediateRender: false,
      },
      0,
    );
    return tl;
  }

  const fromScale = reveal ? 0 : 1;
  const toScale = reveal ? 1 : 0;

  tl.fromTo(
    maskCells,
    {
      scale: fromScale,
      transformOrigin: 'center center',
    },
    {
      scale: toScale,
      duration,
      stagger: staggerConfig,
      ease: 'power2.inOut',
      immediateRender: false,
    },
    0,
  );

  return tl;
}


/**
 * TRANSITION F — Heavy Drop & Splash Wipe (returns composable GSAP Timeline).
 * A dense flat shape drops from above, compresses with heavy squash on impact near
 * the bottom edge, and splashes the incoming colour full-screen via an expanding
 * `clip-path: circle()` anchored at the impact point. Scrub-driven and 100% reversible
 * (`tl.set(autoAlpha: 1)` kept separate from `fromTo(clipPath)`).
 */
export function createDropSplashTransition({
  weightEl,
  splashPlateEl,
  duration = 0.036,
  splashOriginYPct = 84,
}: DropSplashParams): gsap.core.Timeline {
  const tl = gsap.timeline();
  const dropDur = duration * 0.36;
  const squashDur = duration * 0.14;
  const splashAt = dropDur + squashDur * 0.4;
  const splashDur = duration - splashAt;

  tl.set(weightEl, { autoAlpha: 1 }, 0);
  tl.fromTo(
    weightEl,
    { y: '-68vh', scaleX: 0.86, scaleY: 1.2 },
    {
      y: '34vh',
      scaleX: 0.92,
      scaleY: 1.12,
      duration: dropDur,
      ease: 'power3.in',
      immediateRender: false,
    },
    0,
  )
    .to(
      weightEl,
      {
        y: '36vh',
        scaleX: 1.6,
        scaleY: 0.42,
        duration: squashDur,
        ease: 'power2.out',
      },
      dropDur,
    )
    .to(
      weightEl,
      {
        autoAlpha: 0,
        duration: squashDur * 0.8,
        ease: 'none',
      },
      splashAt + splashDur * 0.25,
    );

  tl.set(splashPlateEl, { autoAlpha: 1 }, splashAt);
  tl.fromTo(
    splashPlateEl,
    { clipPath: `circle(0% at 50% ${splashOriginYPct}%)` },
    {
      clipPath: `circle(165% at 50% ${splashOriginYPct}%)`,
      duration: splashDur,
      ease: 'power2.inOut',
      immediateRender: false,
    },
    splashAt,
  );

  return tl;
}


/**
 * TRANSITION G (Prepared for Stage 6 — Motion Experiments -> Interactive Poster / Remix Lab)
 * Reusable full-screen poster-frame clip-path curtain preset (typed & exported; NOT mounted in Stage 5).
 *
 * Opens the incoming Section 05 Orange/Ink Interactive Poster layer from a tight centered
 * 4:5 editorial poster silhouette out to full-viewport `inset(0% 0% 0% 0%)`, while the
 * outgoing Section 04 Paper exit canvas recedes subtly behind it. Scrub-driven and fully reversible.
 */
export function createPosterCurtainTransition({
  incomingLayer,
  outgoingLayer,
  frameInsetPct = 42,
  duration = 0.045,
}: PosterCurtainParams): gsap.core.Timeline {
  const tl = gsap.timeline();
  const insetY = Math.max(8, Math.min(48, frameInsetPct));
  const insetX = Math.max(12, Math.min(48, Math.round(insetY * 1.1)));

  tl.set(incomingLayer, { autoAlpha: 1 }, 0);
  tl.fromTo(
    incomingLayer,
    { clipPath: `inset(${insetY}% ${insetX}% ${insetY}% ${insetX}%)` },
    {
      clipPath: 'inset(0% 0% 0% 0%)',
      duration,
      ease: 'power3.inOut',
      immediateRender: false,
    },
    0,
  );

  if (outgoingLayer) {
    tl.to(
      outgoingLayer,
      {
        scale: 0.96,
        opacity: 0.35,
        duration: duration * 0.85,
        ease: 'power2.inOut',
      },
      0,
    );
  }

  return tl;
}

/**
 * TRANSITION H (Prepared for Stage 7 — Interactive Poster / Remix Lab -> Section 06: The Exit)
 * Reusable full-screen poster-fold exit preset (typed & exported; NOT mounted in Stage 6).
 *
 * Pulls and folds the outgoing Section 05 poster sheet upward while a full-screen vertical
 * `clip-path: inset()` peel reveals the incoming Section 06 Ink closing composition beneath
 * it with zero horizontal seams. Scrub-driven and 100% reversible.
 */
export function createPosterFoldExitTransition({
  outgoingLayer,
  incomingLayer,
  posterSheetEl,
  duration = 0.045,
}: PosterFoldExitParams): gsap.core.Timeline {
  const tl = gsap.timeline();

  tl.set(incomingLayer, { autoAlpha: 1 }, 0);
  tl.fromTo(
    incomingLayer,
    { clipPath: 'inset(100% 0% 0% 0%)' },
    {
      clipPath: 'inset(0% 0% 0% 0%)',
      duration,
      ease: 'power3.inOut',
      immediateRender: false,
    },
    0,
  );

  if (posterSheetEl) {
    tl.to(
      posterSheetEl,
      {
        yPercent: -24,
        scale: 0.86,
        rotation: -4,
        duration: duration * 0.85,
        ease: 'power2.inOut',
      },
      0,
    );
  }

  tl.to(
    outgoingLayer,
    {
      opacity: 0.25,
      duration: duration * 0.9,
      ease: 'power2.inOut',
    },
    0,
  );

  return tl;
}
