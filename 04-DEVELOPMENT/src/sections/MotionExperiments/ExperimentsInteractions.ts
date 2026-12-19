import { gsap } from '@/animations/gsap';
import { createGridCellRevealTransition } from '@/animations/transitions';
import type { MorphShapeSpec } from '@/sections/ShapeLaboratory/morphData';
import { interpolateParsedCubicPath, parsePathNumbers } from '@/utils/morphPath';
import {
  createDropPhysicsController,
  preloadMatter,
  type DropPhysicsController,
} from './DropPhysicsEngine';
import {
  FIELD_PALETTE,
  FLIP_POLARITIES,
  KALEIDOSCOPE_FOLDS,
  MORPH_ARRANGEMENTS,
  SHIFT_WORDS,
} from './experimentData';

export interface ExperimentsInteractionsController {
  readonly updateProgress: (localP: number) => void;
  readonly cleanup: () => void;
}

interface PerfBucket {
  samples: number;
  totalMs: number;
  maxMs: number;
}

interface PgTestHook {
  freezeOrbit: (phase: number | null) => void;
  freezeDropAtRest: (enabled: boolean) => void;
  freezeMorph: (phase: number | null) => void;
  getPerfStats: () => Record<string, { samples: number; avgMs: number; maxMs: number }>;
  resetPerfStats: () => void;
  getDropBodyCount: () => number;
}

declare global {
  interface Window {
    __PG_TEST_HOOK__?: PgTestHook;
  }
}

interface LiveWindow {
  readonly index: number;
  readonly min: number;
  readonly max: number;
}

// Seven equal experiment rest windows across Section 04 local progress [0, 1]
const LIVE_WINDOWS: readonly LiveWindow[] = [
  { index: 0, min: 0.02, max: 0.112 },   // 01 STRETCH
  { index: 1, min: 0.158, max: 0.25 },   // 02 ORBIT
  { index: 2, min: 0.296, max: 0.388 },  // 03 SHIFT
  { index: 3, min: 0.434, max: 0.526 },  // 04 FIELD
  { index: 4, min: 0.574, max: 0.664 },  // 05 DROP (Matter.js)
  { index: 5, min: 0.71, max: 0.802 },   // 06 FLIP
  { index: 6, min: 0.848, max: 0.942 },  // 07 MORPH
] as const;

const HYSTERESIS = 0.006;

function buildSoftBlobPath(
  cx: number,
  cy: number,
  baseR: number,
  stretchX: number,
  stretchY: number,
  angleRad: number,
  wobblePhase: number,
  wobbleAmp: number,
): string {
  const N = 12;
  const pts: Array<{ x: number; y: number }> = [];
  const cosA = Math.cos(angleRad);
  const sinA = Math.sin(angleRad);

  for (let i = 0; i < N; i++) {
    const theta = (i / N) * Math.PI * 2;
    const harmonic =
      1 +
      wobbleAmp * Math.sin(theta * 3 + wobblePhase) +
      wobbleAmp * 0.48 * Math.cos(theta * 2 - wobblePhase * 1.45);
    const lx = Math.cos(theta) * baseR * stretchX * harmonic;
    const ly = Math.sin(theta) * baseR * stretchY * harmonic;
    pts.push({
      x: cx + lx * cosA - ly * sinA,
      y: cy + lx * sinA + ly * cosA,
    });
  }

  let d = `M ${pts[0]!.x.toFixed(1)} ${pts[0]!.y.toFixed(1)}`;
  const k = 1 / 6;
  for (let i = 0; i < N; i++) {
    const p0 = pts[(i - 1 + N) % N]!;
    const p1 = pts[i]!;
    const p2 = pts[(i + 1) % N]!;
    const p3 = pts[(i + 2) % N]!;
    const c1x = p1.x + (p2.x - p0.x) * k;
    const c1y = p1.y + (p2.y - p0.y) * k;
    const c2x = p2.x - (p3.x - p1.x) * k;
    const c2y = p2.y - (p3.y - p1.y) * k;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return `${d} Z`;
}

/**
 * Refined 7-experiment live-gated interaction engine for Section 04 (Motion Experiments).
 *
 * Guarantees:
 * - Zero writes to scroll-owned DOM elements (`[data-exp-plate]`, `[data-exp-scroll]`, `[data-exp-trans]`).
 * - Live gating with +/-0.006 hysteresis so jittery scrolling never flaps interactions.
 * - Only the active experiment's ticker/physics runs; pauses cleanly on `document.hidden`.
 * - Zero `getBoundingClientRect()` inside `pointermove` (cached strictly on live enter + resize).
 * - Exposes lightweight `window.__PG_TEST_HOOK__` for deterministic ORBIT/DROP state parity & ms/frame timing.
 */
export function createExperimentsInteractions(
  stageEl: HTMLElement,
  morphPaths: readonly MorphShapeSpec[],
  prefersReducedMotion: boolean,
): ExperimentsInteractionsController {
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const q = (sel: string) => stageEl.querySelector<HTMLElement>(sel);
  const qa = (sel: string) => Array.from(stageEl.querySelectorAll<HTMLElement>(sel));

  const scenes = Array.from({ length: 7 }, (_, i) => q(`[data-exp-scene="${i}"]`));
  const interactLayers = Array.from({ length: 7 }, (_, i) => q(`[data-exp-interact="${i}"]`));
  const kbdButtons = Array.from({ length: 7 }, (_, i) => q(`[data-exp-kbd="${i}"]`));

  // Main-thread callback cost instrumentation (ms/frame)
  const perfStats: Record<string, PerfBucket> = {};
  const recordPerf = (name: string, ms: number) => {
    const b = perfStats[name] ?? (perfStats[name] = { samples: 0, totalMs: 0, maxMs: 0 });
    b.samples++;
    b.totalMs += ms;
    if (ms > b.maxMs) b.maxMs = ms;
  };

  // Test-only determinism flags (null / false during normal visitor browsing)
  let frozenOrbitPhase: number | null = null;
  let freezeDropDeterministic = false;
  let matterPreloaded = false;

  // Exp 0: STRETCH
  const stretchPath = stageEl.querySelector<SVGPathElement>('[data-stretch-blob="outer"]');
  const stretchCore = stageEl.querySelector<SVGCircleElement>('[data-stretch-core="true"]');

  // Exp 1: ORBIT
  const orbitRing = q('[data-orbit-ring="true"]');
  const orbitDots = qa('[data-orbit-dot]');

  // Exp 2: SHIFT
  const shiftHeading = q('[data-shift-heading="true"]');
  const shiftPill = q('[data-shift-pill="true"]');
  const shiftWord = q('[data-shift-word="true"]');
  const shiftBarTop = q('[data-shift-bar="top"]');
  const shiftBarBottom = q('[data-shift-bar="bottom"]');

  // Exp 3: FIELD
  const fieldCols = Number(stageEl.dataset.fieldCols ?? 8);
  const fieldRows = Number(stageEl.dataset.fieldRows ?? 5);
  const fieldPlaneEls = [0, 1, 2].map((p) => qa(`[data-field-plane="${p}"]`));
  const fieldShapes = qa('[data-field-cell]');

  // Exp 4: DROP (Matter.js)
  const dropCanvas = stageEl.querySelector<HTMLCanvasElement>('[data-drop-canvas="true"]');
  const dropVerb = q('[data-drop-verb="true"]');
  const dropLetters = qa('[data-drop-letter]');
  const dropPhysics: DropPhysicsController | null =
    interactLayers[4] && dropCanvas
      ? createDropPhysicsController(interactLayers[4], dropCanvas, dropVerb, {
          onFrameCostMs: (ms) => recordPerf('drop', ms),
        })
      : null;

  // Exp 5: FLIP
  const flipCols = Number(stageEl.dataset.flipCols ?? 8);
  const flipRows = Number(stageEl.dataset.flipRows ?? 5);
  const flipPlayfield = interactLayers[5];
  const flipCells = qa('[data-flip-cell]');
  const flipVerb = q('[data-flip-verb="true"]');

  // Exp 6: MORPH (Mirrored Multi-Ring Kaleidoscope with <defs> + <use>)
  const morphSvg = stageEl.querySelector<SVGSVGElement>('.pg-exp-morph-svg');
  const morphMandala = stageEl.querySelector<SVGGElement>('[data-morph-mandala="true"]');
  const morphMasterOuter = stageEl.querySelector<SVGPathElement>('[data-morph-master="outer"]');
  const morphMasterMid = stageEl.querySelector<SVGPathElement>('[data-morph-master="mid"]');
  const morphMasterInner = stageEl.querySelector<SVGPathElement>('[data-morph-master="inner"]');
  const morphMasterAccent = stageEl.querySelector<SVGPathElement>('[data-morph-master="accent"]');
  const morphCenterPath = stageEl.querySelector<SVGPathElement>('[data-morph-center-path="true"]');
  const morphRingOuter = stageEl.querySelector<SVGGElement>('[data-morph-ring="outer"]');
  const morphRingMid = stageEl.querySelector<SVGGElement>('[data-morph-ring="mid"]');
  const morphRingInner = stageEl.querySelector<SVGGElement>('[data-morph-ring="inner"]');
  const morphWedgesOuter = Array.from(stageEl.querySelectorAll<SVGGElement>('[data-morph-wedge="outer"]'));
  const morphWedgesMid = Array.from(stageEl.querySelectorAll<SVGGElement>('[data-morph-wedge="mid"]'));
  const morphWedgesInner = Array.from(stageEl.querySelectorAll<SVGGElement>('[data-morph-wedge="inner"]'));

  const parsedMorphs = morphPaths.map((m) => parsePathNumbers(m.d));

  // Cached layout rects (refreshed ONLY on live enter + resize)
  let stageRect = {
    left: 0,
    top: 0,
    width: Math.max(1, window.innerWidth),
    height: Math.max(1, window.innerHeight),
  };
  let fieldCellCenters: Array<{ cx: number; cy: number }> = [];

  let liveExp: number | null = null;
  let idleNudgeTimer: number | null = null;
  let userInteractedInVisit = false;
  let lastLocalP = 0;

  // =========================================================================
  // EXP 0 — STRETCH (Refined High-Tension Soft-Body Spring Blob + Hover Swell)
  // =========================================================================
  const BLOB_HOME_X = 500;
  const BLOB_HOME_Y = 408;
  const blob = {
    x: BLOB_HOME_X,
    y: BLOB_HOME_Y,
    vx: 0,
    vy: 0,
    tx: BLOB_HOME_X,
    ty: BLOB_HOME_Y,
    hoverScale: 1,
    targetHoverScale: 1,
    wobblePhase: 0,
    wobbleAmp: 0,
    dragging: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    moved: false,
  };
  let stretchTickerOn = false;
  let stretchLastMs = 0;

  const renderBlob = () => {
    if (!stretchPath || !stretchCore) return;
    const speed = Math.hypot(blob.vx, blob.vy);
    const stretchFactor = Math.min(0.46, speed / 1550);
    const sx = (1 + stretchFactor) * blob.hoverScale;
    const sy = (1 / (1 + stretchFactor)) * blob.hoverScale;
    const angle = speed > 16 ? Math.atan2(blob.vy, blob.vx) : 0;
    const baseR = stageRect.width < 768 ? 142 : 172;
    stretchPath.setAttribute(
      'd',
      buildSoftBlobPath(blob.x, blob.y, baseR, sx, sy, angle, blob.wobblePhase, blob.wobbleAmp),
    );
    stretchCore.setAttribute('cx', (blob.x + blob.vx * 0.022).toFixed(1));
    stretchCore.setAttribute('cy', (blob.y + blob.vy * 0.022).toFixed(1));
    stretchCore.setAttribute('r', (62 * blob.hoverScale).toFixed(1));
  };

  const stepStretch = () => {
    if (document.hidden || liveExp !== 0) {
      stopStretchTicker();
      return;
    }
    const t0 = performance.now();
    const dt = Math.min(0.033, Math.max(0.004, (t0 - stretchLastMs) / 1000));
    stretchLastMs = t0;

    // Higher-tension rubbery spring (stiffness 110 / damping 9.5) for crisp physical weight
    const stiffness = blob.dragging ? 175 : 110;
    const damping = blob.dragging ? 14 : 9.5;
    const ax = (blob.tx - blob.x) * stiffness - blob.vx * damping;
    const ay = (blob.ty - blob.y) * stiffness - blob.vy * damping;
    blob.vx += ax * dt;
    blob.vy += ay * dt;
    blob.x += blob.vx * dt;
    blob.y += blob.vy * dt;
    blob.hoverScale += (blob.targetHoverScale - blob.hoverScale) * Math.min(1, dt * 14);

    // Keep blob safely below the STRETCH verb header band (y >= 225) & inside viewport edges
    const padX = 185;
    const minY = 230;
    const maxY = 540;
    if (blob.x < padX) {
      blob.x = padX;
      blob.vx = Math.abs(blob.vx) * 0.78;
      blob.wobbleAmp = Math.min(0.2, blob.wobbleAmp + 0.1);
    } else if (blob.x > 1000 - padX) {
      blob.x = 1000 - padX;
      blob.vx = -Math.abs(blob.vx) * 0.78;
      blob.wobbleAmp = Math.min(0.2, blob.wobbleAmp + 0.1);
    }
    if (blob.y < minY) {
      blob.y = minY;
      blob.vy = Math.abs(blob.vy) * 0.76;
      blob.wobbleAmp = Math.min(0.2, blob.wobbleAmp + 0.1);
    } else if (blob.y > maxY) {
      blob.y = maxY;
      blob.vy = -Math.abs(blob.vy) * 0.76;
      blob.wobbleAmp = Math.min(0.2, blob.wobbleAmp + 0.1);
    }

    blob.wobblePhase += dt * 13;
    blob.wobbleAmp = Math.max(0.005, blob.wobbleAmp * Math.pow(0.91, dt * 60));

    renderBlob();
    recordPerf('stretch', performance.now() - t0);
  };

  const startStretchTicker = () => {
    if (stretchTickerOn || prefersReducedMotion || document.hidden) return;
    stretchLastMs = performance.now();
    stretchTickerOn = true;
    gsap.ticker.add(stepStretch);
  };

  const stopStretchTicker = () => {
    if (!stretchTickerOn) return;
    gsap.ticker.remove(stepStretch);
    stretchTickerOn = false;
  };

  const jumpBlob = (impulseX?: number, impulseY?: number) => {
    userInteractedInVisit = true;
    blob.vx += impulseX ?? (Math.random() - 0.5) * 960;
    blob.vy += impulseY ?? -(940 + Math.random() * 240);
    blob.wobbleAmp = 0.18;
  };

  const toStretchSvgCoords = (clientX: number, clientY: number) => ({
    x: 185 + ((clientX - stageRect.left) / stageRect.width) * 630,
    y: 230 + ((clientY - stageRect.top) / stageRect.height) * 310,
  });

  const onStretchPointerMove = (e: PointerEvent) => {
    if (liveExp !== 0 || prefersReducedMotion) return;
    if (blob.dragging && e.pointerId === blob.pointerId) {
      if (Math.hypot(e.clientX - blob.startX, e.clientY - blob.startY) > 8) blob.moved = true;
      const pt = toStretchSvgCoords(e.clientX, e.clientY);
      // Rubbery resistance pull toward pointer
      blob.tx = BLOB_HOME_X + (pt.x - BLOB_HOME_X) * 0.88;
      blob.ty = BLOB_HOME_Y + (pt.y - BLOB_HOME_Y) * 0.88;
      blob.wobbleAmp = Math.min(0.16, blob.wobbleAmp + 0.014);
      return;
    }
    if (isFinePointer) {
      const pt = toStretchSvgCoords(e.clientX, e.clientY);
      const dist = Math.hypot(pt.x - blob.x, pt.y - blob.y);
      blob.targetHoverScale = dist < 210 ? 1.09 : 1;
      blob.tx = BLOB_HOME_X + (pt.x - BLOB_HOME_X) * 0.65;
      blob.ty = BLOB_HOME_Y + (pt.y - BLOB_HOME_Y) * 0.55;
    }
  };

  const onStretchPointerDown = (e: PointerEvent) => {
    if (liveExp !== 0 || prefersReducedMotion) return;
    if ((e.target as HTMLElement | null)?.closest('.pg-exp-rail')) return;
    userInteractedInVisit = true;
    blob.dragging = true;
    blob.pointerId = e.pointerId;
    blob.startX = e.clientX;
    blob.startY = e.clientY;
    blob.moved = false;
    blob.targetHoverScale = 1.12;
    interactLayers[0]?.classList.add('is-dragging');
    const pt = toStretchSvgCoords(e.clientX, e.clientY);
    blob.tx = pt.x;
    blob.ty = pt.y;
  };

  const onStretchPointerUp = (e: PointerEvent) => {
    if (!blob.dragging || e.pointerId !== blob.pointerId) return;
    blob.dragging = false;
    blob.pointerId = -1;
    blob.targetHoverScale = 1;
    interactLayers[0]?.classList.remove('is-dragging');
    blob.tx = BLOB_HOME_X;
    blob.ty = BLOB_HOME_Y;
    if (!blob.moved) {
      jumpBlob();
    } else {
      blob.wobbleAmp = 0.19;
    }
  };

  const onStretchPointerLeave = () => {
    if (!blob.dragging) {
      blob.targetHoverScale = 1;
      blob.tx = BLOB_HOME_X;
      blob.ty = BLOB_HOME_Y;
    }
  };

  // =========================================================================
  // EXP 1 — ORBIT (Clear-Zone Exclusion + Smooth Damped Reversal + Test Freeze Hook)
  // =========================================================================
  const orbitState = {
    phase: 0,
    angularVel: 1.12,
    targetAngularVel: 1.12,
    pulseAmp: 0,
    dragging: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    horizontalLocked: false,
    moved: false,
  };
  const orbitRingQuickScale = orbitRing
    ? gsap.quickTo(orbitRing, 'scale', { duration: 0.35, ease: 'power3.out' })
    : null;
  let orbitTickerOn = false;
  let orbitLastMs = 0;

  const renderOrbit = (phase: number, pulseBoost = 0) => {
    const count = orbitDots.length;
    if (count === 0) return;
    const isMobile = stageRect.width < 768;
    // Elliptical clear-zone outside ORBIT letters so NO dot ever overlaps or muddies the verb!
    const safeRx = isMobile ? stageRect.width * 0.37 : Math.min(stageRect.width * 0.32, 460);
    const safeRy = isMobile ? stageRect.height * 0.155 : Math.min(stageRect.height * 0.24, 210);
    const outerRx = isMobile ? stageRect.width * 0.43 : Math.min(stageRect.width * 0.43, 660);
    const outerRy = isMobile ? stageRect.height * 0.34 : Math.min(stageRect.height * 0.4, 345);

    for (let i = 0; i < count; i++) {
      const dot = orbitDots[i]!;
      const norm = i / Math.max(1, count - 1);
      const freq = 0.65 + i * 0.085;
      const angle = phase * freq + norm * Math.PI * 2;
      const bandMix = 0.5 + 0.5 * Math.sin(phase * 1.05 + i * 0.55) + pulseBoost * 0.35;
      const clampedMix = Math.max(0, Math.min(1.2, bandMix));
      const rx = safeRx + (outerRx - safeRx) * clampedMix;
      const ry = safeRy + (outerRy - safeRy) * clampedMix;
      const x = Math.cos(angle) * rx;
      const y = Math.sin(angle) * ry;
      const sc = 0.78 + 0.42 * (0.5 + 0.5 * Math.cos(phase * freq * 1.2 + i)) + pulseBoost * 0.32;
      dot.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
    }
  };

  const stepOrbit = () => {
    if (document.hidden || liveExp !== 1) {
      stopOrbitTicker();
      return;
    }
    const t0 = performance.now();
    const dt = Math.min(0.033, Math.max(0.004, (t0 - orbitLastMs) / 1000));
    orbitLastMs = t0;

    if (frozenOrbitPhase !== null) {
      renderOrbit(frozenOrbitPhase, 0);
      recordPerf('orbit', performance.now() - t0);
      return;
    }

    // Smooth inertial velocity easing (zero snappy frame jumps on reversal!)
    orbitState.angularVel += (orbitState.targetAngularVel - orbitState.angularVel) * Math.min(1, dt * 5.2);
    if (!orbitState.dragging) {
      orbitState.phase += dt * orbitState.angularVel;
    }
    orbitState.pulseAmp = Math.max(0, orbitState.pulseAmp * Math.pow(0.91, dt * 60));
    renderOrbit(orbitState.phase, orbitState.pulseAmp);
    recordPerf('orbit', performance.now() - t0);
  };

  const startOrbitTicker = () => {
    if (orbitTickerOn || prefersReducedMotion || document.hidden) return;
    orbitLastMs = performance.now();
    orbitTickerOn = true;
    gsap.ticker.add(stepOrbit);
  };

  const stopOrbitTicker = () => {
    if (!orbitTickerOn) return;
    gsap.ticker.remove(stepOrbit);
    orbitTickerOn = false;
  };

  const pulseOrbit = () => {
    userInteractedInVisit = true;
    orbitState.targetAngularVel *= -1;
    orbitState.pulseAmp = 0.3;
  };

  const onOrbitPointerEnter = () => {
    if (liveExp === 1 && isFinePointer && !prefersReducedMotion) {
      orbitRingQuickScale?.(1.06);
    }
  };

  const onOrbitPointerLeave = () => {
    orbitRingQuickScale?.(1);
  };

  const onOrbitPointerDown = (e: PointerEvent) => {
    if (liveExp !== 1 || prefersReducedMotion) return;
    if ((e.target as HTMLElement | null)?.closest('.pg-exp-rail')) return;
    userInteractedInVisit = true;
    orbitState.dragging = true;
    orbitState.pointerId = e.pointerId;
    orbitState.startX = e.clientX;
    orbitState.startY = e.clientY;
    orbitState.lastX = e.clientX;
    orbitState.horizontalLocked = e.pointerType !== 'touch';
    orbitState.moved = false;
  };

  const onOrbitPointerMove = (e: PointerEvent) => {
    if (!orbitState.dragging || e.pointerId !== orbitState.pointerId) return;
    const totalDx = e.clientX - orbitState.startX;
    const totalDy = e.clientY - orbitState.startY;
    if (!orbitState.horizontalLocked) {
      if (Math.abs(totalDy) > 10 && Math.abs(totalDy) > Math.abs(totalDx)) {
        orbitState.dragging = false;
        orbitState.pointerId = -1;
        return;
      }
      if (Math.abs(totalDx) > 8) orbitState.horizontalLocked = true;
      else return;
    }
    if (Math.abs(totalDx) > 6) orbitState.moved = true;
    const stepDx = e.clientX - orbitState.lastX;
    orbitState.lastX = e.clientX;
    orbitState.phase += stepDx * 0.012;
    renderOrbit(orbitState.phase, orbitState.pulseAmp);
  };

  const onOrbitPointerUp = (e: PointerEvent) => {
    if (!orbitState.dragging || e.pointerId !== orbitState.pointerId) return;
    orbitState.dragging = false;
    orbitState.pointerId = -1;
    if (!orbitState.moved) {
      pulseOrbit();
    }
  };

  // =========================================================================
  // EXP 2 — SHIFT (Smooth Variable Syne Weight Hover/Arrival + ScaleX Lime Pill)
  // =========================================================================
  let shiftIndex = 0;
  let shiftAnimating = false;
  const shiftWeightProxy = { w: 800 };
  const shiftBarTopQuickScaleX = shiftBarTop
    ? gsap.quickTo(shiftBarTop, 'scaleX', { duration: 0.3, ease: 'power3.out' })
    : null;
  const shiftBarBottomQuickScaleX = shiftBarBottom
    ? gsap.quickTo(shiftBarBottom, 'scaleX', { duration: 0.3, ease: 'power3.out' })
    : null;
  const shiftWordQuickX = shiftWord
    ? gsap.quickTo(shiftWord, 'x', { duration: 0.3, ease: 'power3.out' })
    : null;

  const applyShiftSpecImmediate = (idx: number) => {
    const spec = SHIFT_WORDS[idx] ?? SHIFT_WORDS[0]!;
    shiftIndex = idx;
    shiftWeightProxy.w = spec.weight;
    if (shiftWord) {
      shiftWord.textContent = spec.word;
      shiftWord.style.color = spec.color;
      shiftWord.style.fontWeight = String(spec.weight);
      gsap.set(shiftWord, { yPercent: 0, x: 0, opacity: 1 });
    }
    if (shiftHeading) shiftHeading.setAttribute('aria-label', spec.word);
    if (shiftPill) {
      gsap.set(shiftPill, { scaleX: idx === 2 ? 1 : 0 });
    }
    if (shiftBarTop) {
      shiftBarTop.style.backgroundColor = spec.accent;
      gsap.set(shiftBarTop, { scaleX: 1 });
    }
    if (shiftBarBottom) {
      shiftBarBottom.style.backgroundColor = spec.accent;
      gsap.set(shiftBarBottom, { scaleX: 1 });
    }
  };

  const triggerShiftCycle = () => {
    if (shiftAnimating || !shiftWord) return;
    const t0 = performance.now();
    userInteractedInVisit = true;
    const nextIdx = (shiftIndex + 1) % SHIFT_WORDS.length;
    const nextSpec = SHIFT_WORDS[nextIdx]!;

    if (prefersReducedMotion) {
      applyShiftSpecImmediate(nextIdx);
      return;
    }

    shiftAnimating = true;
    const startW = nextSpec.weight === 800 ? 460 : 800;

    gsap.timeline({
      onComplete: () => {
        shiftAnimating = false;
      },
    })
      .to(shiftWord, {
        yPercent: -112,
        duration: 0.16,
        ease: 'power2.in',
      })
      .call(() => {
        shiftIndex = nextIdx;
        shiftWord.textContent = nextSpec.word;
        shiftWord.style.color = nextSpec.color;
        shiftWeightProxy.w = startW;
        shiftWord.style.fontWeight = String(startW);
        shiftHeading?.setAttribute('aria-label', nextSpec.word);
        if (shiftPill) {
          gsap.to(shiftPill, {
            scaleX: nextIdx === 2 ? 1 : 0,
            duration: 0.28,
            ease: 'power3.out',
          });
        }
        if (shiftBarTop && shiftBarBottom) {
          gsap.to([shiftBarTop, shiftBarBottom], {
            backgroundColor: nextSpec.accent,
            scaleX: nextIdx === 1 ? 0.68 : 1.14,
            duration: 0.22,
            ease: 'power2.out',
          });
        }
      })
      .fromTo(
        shiftWord,
        { yPercent: 112 },
        { yPercent: 0, duration: 0.26, ease: 'back.out(1.5)' },
      )
      .to(
        shiftWeightProxy,
        {
          w: nextSpec.weight,
          duration: 0.28,
          ease: 'power2.out',
          onUpdate: () => {
            shiftWord.style.fontWeight = String(Math.round(shiftWeightProxy.w));
          },
        },
        0.18,
      );

    recordPerf('shift', performance.now() - t0);
  };

  const onShiftPointerDown = (e: PointerEvent) => {
    if (liveExp !== 2) return;
    if ((e.target as HTMLElement | null)?.closest('.pg-exp-rail')) return;
    triggerShiftCycle();
  };

  const onShiftPointerMove = (e: PointerEvent) => {
    if (liveExp !== 2 || !isFinePointer || prefersReducedMotion || shiftAnimating || !shiftWord) return;
    const t0 = performance.now();
    const nx = ((e.clientX - stageRect.left) / stageRect.width - 0.5) * 2;
    // Live variable weight cue on pointer sweep (420 <-> 800) + opposing bar compression
    const targetWeight = Math.round(610 + nx * 190);
    shiftWeightProxy.w = targetWeight;
    shiftWord.style.fontWeight = String(targetWeight);
    shiftWordQuickX?.(nx * 18);
    shiftBarTopQuickScaleX?.(1 + nx * 0.22);
    shiftBarBottomQuickScaleX?.(1 - nx * 0.22);
    recordPerf('shift', performance.now() - t0);
  };

  const onShiftPointerLeave = () => {
    const spec = SHIFT_WORDS[shiftIndex] ?? SHIFT_WORDS[0]!;
    if (shiftWord && !shiftAnimating) {
      gsap.to(shiftWeightProxy, {
        w: spec.weight,
        duration: 0.3,
        ease: 'power2.out',
        onUpdate: () => {
          shiftWord.style.fontWeight = String(Math.round(shiftWeightProxy.w));
        },
      });
    }
    shiftWordQuickX?.(0);
    shiftBarTopQuickScaleX?.(1);
    shiftBarBottomQuickScaleX?.(1);
  };

  // =========================================================================
  // EXP 3 — FIELD (Smooth Non-Popping Magnetic Dipole + Verb Clear Island)
  // =========================================================================
  const planeMultipliers = [14, 28, 46];
  const fieldPlaneSetters = fieldPlaneEls.map((els, planeIdx) => ({
    mult: planeMultipliers[planeIdx] ?? 24,
    qx: gsap.quickTo(els, 'x', { duration: 0.32, ease: 'power2.out' }),
    qy: gsap.quickTo(els, 'y', { duration: 0.32, ease: 'power2.out' }),
  }));

  const fieldShapeQuick = fieldShapes.map((el) => ({
    el,
    inIsland: el.dataset.verbIsland === 'true',
    qScale: gsap.quickTo(el, 'scale', { duration: 0.28, ease: 'power3.out' }),
    qRot: gsap.quickTo(el, 'rotation', { duration: 0.28, ease: 'power3.out' }),
  }));

  let fieldRippleActive = false;

  const triggerFieldRipple = (originIndex?: number) => {
    if (fieldShapes.length === 0) return;
    const t0 = performance.now();
    userInteractedInVisit = true;
    const activeShapes = fieldShapes.filter((el) => el.dataset.verbIsland !== 'true');
    const fromIdx =
      originIndex !== undefined
        ? Math.max(0, Math.min(activeShapes.length - 1, originIndex))
        : Math.floor(activeShapes.length * 0.5);

    if (prefersReducedMotion) {
      gsap.fromTo(
        activeShapes,
        { backgroundColor: '#FF4D00', opacity: 0.72 },
        { backgroundColor: '#171717', opacity: 0.24, duration: 0.3, ease: 'power1.out' },
      );
      return;
    }

    fieldRippleActive = true;
    const accent = FIELD_PALETTE[1 + Math.floor(Math.random() * 3)]!;
    gsap.timeline({
      onComplete: () => {
        fieldRippleActive = false;
      },
    })
      .to(activeShapes, {
        scale: 1.48,
        rotation: '+=90',
        backgroundColor: accent,
        opacity: 0.94,
        duration: 0.22,
        stagger: { grid: [fieldRows, fieldCols], from: fromIdx, amount: 0.38 },
        ease: 'power2.out',
      })
      .to(
        activeShapes,
        {
          scale: 1,
          backgroundColor: '#171717',
          opacity: 0.24,
          duration: 0.48,
          stagger: { grid: [fieldRows, fieldCols], from: fromIdx, amount: 0.38 },
          ease: 'elastic.out(1, 0.58)',
        },
        0.24,
      );
    recordPerf('field', performance.now() - t0);
  };

  const findNearestFieldCell = (clientX: number, clientY: number): number => {
    let bestIdx = Math.floor(fieldShapes.length / 2);
    let bestDist = Infinity;
    for (let i = 0; i < fieldCellCenters.length; i++) {
      const c = fieldCellCenters[i]!;
      const d = Math.hypot(clientX - c.cx, clientY - c.cy);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  };

  const onFieldPointerMove = (e: PointerEvent) => {
    if (liveExp !== 3 || prefersReducedMotion) return;
    const t0 = performance.now();
    const nx = ((e.clientX - stageRect.left) / stageRect.width - 0.5) * 2;
    const ny = ((e.clientY - stageRect.top) / stageRect.height - 0.5) * 2;
    for (const p of fieldPlaneSetters) {
      p.qx(nx * p.mult);
      p.qy(ny * p.mult * 0.72);
    }

    if (!isFinePointer || fieldRippleActive || fieldCellCenters.length === 0) {
      recordPerf('field', performance.now() - t0);
      return;
    }

    const radius = Math.min(stageRect.width, stageRect.height) * 0.29;
    for (let i = 0; i < fieldShapeQuick.length; i++) {
      const item = fieldShapeQuick[i]!;
      if (item.inIsland) continue;
      const c = fieldCellCenters[i];
      if (!c) continue;
      const dx = e.clientX - c.cx;
      const dy = e.clientY - c.cy;
      const dist = Math.hypot(dx, dy);
      if (dist < radius) {
        const power = 1 - dist / radius;
        const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
        item.qScale(1 + power * 0.65);
        item.qRot(deg);
        item.el.style.backgroundColor = FIELD_PALETTE[1 + (i % 3)]!;
        item.el.style.opacity = String((0.35 + power * 0.62).toFixed(2));
      } else {
        item.qScale(1);
        item.qRot(0);
        item.el.style.backgroundColor = '#171717';
        item.el.style.opacity = '0.24';
      }
    }
    recordPerf('field', performance.now() - t0);
  };

  const onFieldPointerDown = (e: PointerEvent) => {
    if (liveExp !== 3) return;
    if ((e.target as HTMLElement | null)?.closest('.pg-exp-rail')) return;
    triggerFieldRipple(findNearestFieldCell(e.clientX, e.clientY));
  };

  const onFieldPointerLeave = () => {
    for (const p of fieldPlaneSetters) {
      p.qx(0);
      p.qy(0);
    }
    if (!fieldRippleActive) {
      for (const item of fieldShapeQuick) {
        if (item.inIsland) continue;
        item.qScale(1);
        item.qRot(0);
        item.el.style.backgroundColor = '#171717';
        item.el.style.opacity = '0.24';
      }
    }
  };

  // =========================================================================
  // EXP 4 — DROP (Sequential Letter Drop + Lazy Matter.js Physics)
  // =========================================================================
  const animateDropLettersIn = (instant: boolean) => {
    if (dropLetters.length === 0) return;
    gsap.killTweensOf(dropLetters);
    if (instant || prefersReducedMotion) {
      gsap.set(dropLetters, { y: 0, scaleX: 1, scaleY: 1, opacity: 1 });
      return;
    }
    gsap.set(dropLetters, { y: '-48vh', scaleX: 0.88, scaleY: 1.18, opacity: 0 });
    gsap.timeline()
      .to(dropLetters, {
        y: 0,
        opacity: 1,
        duration: 0.34,
        stagger: 0.065,
        ease: 'power3.in',
      })
      .to(
        dropLetters,
        {
          scaleX: 1.24,
          scaleY: 0.78,
          duration: 0.09,
          stagger: 0.065,
          ease: 'power2.out',
        },
        0.32,
      )
      .to(
        dropLetters,
        {
          scaleX: 1,
          scaleY: 1,
          duration: 0.42,
          stagger: 0.065,
          ease: 'elastic.out(1, 0.5)',
        },
        0.41,
      );
  };

  // =========================================================================
  // EXP 5 — FLIP (Grid-Cell Flood + Verb Punch + Midpoint Colour Swap)
  // =========================================================================
  const FLIP_PATTERNS = ['column-wave', 'center-out', 'random'] as const;
  let flipIndex = 0;
  let flipPatternIdx = 0;
  let flipLock = false;
  let activeFlipTl: gsap.core.Timeline | null = null;
  let hoveredFlipCell: HTMLElement | null = null;

  const applyFlipStateImmediate = (idx: number) => {
    activeFlipTl?.kill();
    activeFlipTl = null;
    flipLock = false;
    flipIndex = idx;
    const pol = FLIP_POLARITIES[idx] ?? FLIP_POLARITIES[0]!;
    if (flipPlayfield) flipPlayfield.style.backgroundColor = pol.bg;
    if (flipVerb) {
      flipVerb.style.color = pol.fg;
      gsap.set(flipVerb, { scale: 1 });
    }
    gsap.set(flipCells, { scale: 0 });
    hoveredFlipCell = null;
  };

  const triggerFlipFlood = () => {
    if (flipLock || !flipPlayfield || !flipVerb || flipCells.length === 0) return;
    const t0 = performance.now();
    userInteractedInVisit = true;
    const nextIdx = (flipIndex + 1) % FLIP_POLARITIES.length;
    const nextPol = FLIP_POLARITIES[nextIdx]!;
    const pattern = FLIP_PATTERNS[flipPatternIdx % FLIP_PATTERNS.length]!;
    flipPatternIdx++;

    if (prefersReducedMotion) {
      applyFlipStateImmediate(nextIdx);
      return;
    }

    flipLock = true;
    hoveredFlipCell = null;
    gsap.set(flipCells, { backgroundColor: nextPol.bg, scale: 0 });

    const floodTl = createGridCellRevealTransition({
      maskCells: flipCells,
      cols: flipCols,
      rows: flipRows,
      duration: 0.24,
      staggerEach: 0.012,
      pattern,
      reveal: true,
    });

    // Midpoint high-contrast swap + tactile verb punch synced to the flood wave crossing center
    floodTl.call(
      () => {
        flipVerb.style.color = nextPol.fg;
        gsap.fromTo(
          flipVerb,
          { scale: 1.16 },
          { scale: 1, duration: 0.38, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' },
        );
      },
      undefined,
      0.13,
    );

    floodTl.call(() => {
      flipIndex = nextIdx;
      flipPlayfield.style.backgroundColor = nextPol.bg;
      flipVerb.style.color = nextPol.fg;
      gsap.set(flipCells, { scale: 0 });
      flipLock = false;
      activeFlipTl = null;
    });

    activeFlipTl = floodTl;
    recordPerf('flip', performance.now() - t0);
  };

  const onFlipPointerDown = (e: PointerEvent) => {
    if (liveExp !== 5) return;
    if ((e.target as HTMLElement | null)?.closest('.pg-exp-rail')) return;
    triggerFlipFlood();
  };

  const onFlipPointerMove = (e: PointerEvent) => {
    if (liveExp !== 5 || !isFinePointer || flipLock || prefersReducedMotion || flipCells.length === 0) return;
    const t0 = performance.now();
    const col = Math.max(
      0,
      Math.min(flipCols - 1, Math.floor(((e.clientX - stageRect.left) / stageRect.width) * flipCols)),
    );
    const row = Math.max(
      0,
      Math.min(flipRows - 1, Math.floor(((e.clientY - stageRect.top) / stageRect.height) * flipRows)),
    );
    const cell = flipCells[row * flipCols + col] ?? null;
    if (cell === hoveredFlipCell) return;

    if (hoveredFlipCell) {
      gsap.to(hoveredFlipCell, { scale: 0, duration: 0.24, ease: 'power2.out', overwrite: 'auto' });
    }
    hoveredFlipCell = cell;
    if (cell) {
      const nextPol = FLIP_POLARITIES[(flipIndex + 1) % FLIP_POLARITIES.length]!;
      cell.style.backgroundColor = nextPol.bg;
      gsap.to(cell, { scale: 1, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
    }
    recordPerf('flip', performance.now() - t0);
  };

  const onFlipPointerLeave = () => {
    if (hoveredFlipCell && !flipLock) {
      gsap.to(hoveredFlipCell, { scale: 0, duration: 0.24, ease: 'power2.out', overwrite: 'auto' });
      hoveredFlipCell = null;
    }
  };

  // =========================================================================
  // EXP 6 — MORPH (Mirrored 3-Ring Morphing Kaleidoscope + Bloom + Springs)
  // =========================================================================
  let morphFoldStep = 0;
  let morphArrIdx = 0;
  let frozenMorphPhase: number | null = null;
  let morphTickerOn = false;
  let morphLastMs = 0;
  let morphBloomTimer: number | null = null;
  let morphSvgCenter = { cx: window.innerWidth * 0.5, cy: window.innerHeight * 0.62, maxR: 260 };

  const morphState = {
    idlePhase: 0,
    rotOuter: 0,
    rotMid: 0,
    rotInner: 0,
    hoverRot: 0,
    hoverRotVel: 0,
    targetHoverRot: 0,
    hoverPhase: 0,
    hoverPhaseVel: 0,
    targetHoverPhase: 0,
    dragRot: 0,
    dragRotVel: 0,
    targetDragRot: 0,
    bloomScale: 1,
    bloomScaleVel: 0,
    targetBloomScale: 1,
  };

  const morphDrag = {
    active: false,
    pointerId: -1,
    startX: 0,
    lastX: 0,
    moved: false,
  };

  const getMorphPathAtPhase = (phase: number): string => {
    const count = parsedMorphs.length;
    if (count === 0) return '';
    if (count === 1) return morphPaths[0]?.d ?? '';
    const wrapped = ((phase % 1) + 1) % 1;
    const scaled = wrapped * count;
    const idx = Math.floor(scaled) % count;
    const next = (idx + 1) % count;
    const rawT = scaled - Math.floor(scaled);
    const eased = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
    return interpolateParsedCubicPath(parsedMorphs[idx]!, parsedMorphs[next]!, eased);
  };

  const applyKaleidoscopeFolds = (foldCount: number, arrIdx: number) => {
    const arr = MORPH_ARRANGEMENTS[arrIdx % MORPH_ARRANGEMENTS.length] ?? MORPH_ARRANGEMENTS[0]!;
    const applyRing = (
      wedges: SVGGElement[],
      evenFill: string,
      oddFill: string,
      accentEven?: string,
      accentOdd?: string,
    ) => {
      for (let i = 0; i < wedges.length; i++) {
        const w = wedges[i]!;
        if (i < foldCount) {
          const deg = (i / foldCount) * 360;
          const mirror = i % 2 === 0 ? 1 : -1;
          w.setAttribute('transform', `rotate(${deg.toFixed(2)}) scale(${mirror} 1)`);
          w.setAttribute('opacity', '1');
          const primaryUse = w.children[0] as SVGUseElement | undefined;
          if (primaryUse) primaryUse.setAttribute('fill', i % 2 === 0 ? evenFill : oddFill);
          const accentUse = w.children[1] as SVGUseElement | undefined;
          if (accentUse && accentEven && accentOdd) {
            accentUse.setAttribute('fill', i % 2 === 0 ? accentEven : accentOdd);
          }
        } else {
          w.setAttribute('opacity', '0');
        }
      }
    };

    applyRing(morphWedgesOuter, arr.ringEven, arr.ringOdd, arr.midEven, arr.midOdd);
    applyRing(morphWedgesMid, arr.midEven, arr.midOdd);
    applyRing(morphWedgesInner, arr.ringOdd, arr.ringEven);
    morphCenterPath?.setAttribute('fill', arr.center);
  };

  const renderMorphAtPhase = (basePhase: number) => {
    morphMasterInner?.setAttribute('d', getMorphPathAtPhase(basePhase));
    morphMasterMid?.setAttribute('d', getMorphPathAtPhase(basePhase + 0.22));
    morphMasterOuter?.setAttribute('d', getMorphPathAtPhase(basePhase + 0.44));
    morphMasterAccent?.setAttribute('d', getMorphPathAtPhase(basePhase + 0.66));
    morphCenterPath?.setAttribute('d', getMorphPathAtPhase(basePhase + 0.12));

    morphRingOuter?.setAttribute(
      'transform',
      `rotate(${(morphState.rotOuter + morphState.hoverRot * 0.4 + morphState.dragRot * 0.5).toFixed(2)})`,
    );
    morphRingMid?.setAttribute(
      'transform',
      `rotate(${(morphState.rotMid - morphState.hoverRot * 0.75 + morphState.dragRot * 0.85).toFixed(2)})`,
    );
    morphRingInner?.setAttribute(
      'transform',
      `rotate(${(morphState.rotInner + morphState.hoverRot * 1.15 + morphState.dragRot * 1.2).toFixed(2)})`,
    );
    morphMandala?.setAttribute('transform', `scale(${morphState.bloomScale.toFixed(4)})`);
  };

  const morphTick = () => {
    if (liveExp !== 6 || prefersReducedMotion || frozenMorphPhase !== null) return;
    const t0 = performance.now();
    const now = t0;
    const dt = Math.min(0.033, (now - morphLastMs) / 1000);
    morphLastMs = now;

    // Slow calm ~7.2s cycle + counter-rotating concentric rings
    morphState.idlePhase = (morphState.idlePhase + dt / 7.2) % 1;
    morphState.rotOuter = (morphState.rotOuter + dt * 7) % 360;
    morphState.rotMid = (morphState.rotMid - dt * 13) % 360;
    morphState.rotInner = (morphState.rotInner + dt * 19) % 360;

    // Damped springs for hover rotation, hover morph phase, drag, and bloom overshoot
    const stepSpring = (val: number, vel: number, target: number, k: number, c: number) => {
      const acc = (target - val) * k - vel * c;
      const nextVel = vel + acc * dt;
      return [val + nextVel * dt, nextVel] as const;
    };

    [morphState.hoverRot, morphState.hoverRotVel] = stepSpring(
      morphState.hoverRot,
      morphState.hoverRotVel,
      morphState.targetHoverRot,
      78,
      9.2,
    );
    [morphState.hoverPhase, morphState.hoverPhaseVel] = stepSpring(
      morphState.hoverPhase,
      morphState.hoverPhaseVel,
      morphState.targetHoverPhase,
      64,
      9.8,
    );
    [morphState.dragRot, morphState.dragRotVel] = stepSpring(
      morphState.dragRot,
      morphState.dragRotVel,
      morphState.targetDragRot,
      110,
      13.5,
    );
    [morphState.bloomScale, morphState.bloomScaleVel] = stepSpring(
      morphState.bloomScale,
      morphState.bloomScaleVel,
      morphState.targetBloomScale,
      190,
      10.5,
    );

    renderMorphAtPhase(morphState.idlePhase + morphState.hoverPhase);
    recordPerf('morph', performance.now() - t0);
  };

  const startMorphTicker = () => {
    if (morphTickerOn || prefersReducedMotion || frozenMorphPhase !== null) return;
    morphTickerOn = true;
    morphLastMs = performance.now();
    gsap.ticker.add(morphTick);
  };

  const stopMorphTicker = () => {
    if (!morphTickerOn) return;
    morphTickerOn = false;
    gsap.ticker.remove(morphTick);
  };

  const applyMorphImmediate = (foldStep: number, arrIdx: number, phase = 0) => {
    if (morphBloomTimer !== null) {
      window.clearTimeout(morphBloomTimer);
      morphBloomTimer = null;
    }
    morphFoldStep = foldStep % KALEIDOSCOPE_FOLDS.length;
    morphArrIdx = arrIdx % MORPH_ARRANGEMENTS.length;
    morphState.idlePhase = phase;
    morphState.rotOuter = 0;
    morphState.rotMid = 0;
    morphState.rotInner = 0;
    morphState.hoverRot = 0;
    morphState.hoverRotVel = 0;
    morphState.targetHoverRot = 0;
    morphState.hoverPhase = 0;
    morphState.hoverPhaseVel = 0;
    morphState.targetHoverPhase = 0;
    morphState.dragRot = 0;
    morphState.dragRotVel = 0;
    morphState.targetDragRot = 0;
    morphState.bloomScale = 1;
    morphState.bloomScaleVel = 0;
    morphState.targetBloomScale = 1;
    applyKaleidoscopeFolds(KALEIDOSCOPE_FOLDS[morphFoldStep]!, morphArrIdx);
    renderMorphAtPhase(frozenMorphPhase ?? phase);
  };

  const triggerMorphBloom = () => {
    if (parsedMorphs.length < 2) return;
    const t0 = performance.now();
    userInteractedInVisit = true;
    const nextFoldStep = (morphFoldStep + 1) % KALEIDOSCOPE_FOLDS.length;
    const nextArrIdx = (morphArrIdx + 1) % MORPH_ARRANGEMENTS.length;

    if (prefersReducedMotion) {
      applyMorphImmediate(nextFoldStep, nextArrIdx, (morphState.idlePhase + 0.2) % 1);
      return;
    }

    if (morphBloomTimer !== null) {
      window.clearTimeout(morphBloomTimer);
    }
    morphState.targetBloomScale = 0.64;
    morphBloomTimer = window.setTimeout(() => {
      morphBloomTimer = null;
      morphFoldStep = nextFoldStep;
      morphArrIdx = nextArrIdx;
      applyKaleidoscopeFolds(KALEIDOSCOPE_FOLDS[morphFoldStep]!, morphArrIdx);
      morphState.targetBloomScale = 1;
      morphState.bloomScaleVel += 1.65;
    }, 135);
    recordPerf('morph', performance.now() - t0);
  };

  const onMorphPointerMove = (e: PointerEvent) => {
    if (liveExp !== 6 || prefersReducedMotion) return;
    const t0 = performance.now();
    if (morphDrag.active && e.pointerId === morphDrag.pointerId) {
      const dxTotal = e.clientX - morphDrag.startX;
      if (Math.abs(dxTotal) > 7) morphDrag.moved = true;
      const stepDx = e.clientX - morphDrag.lastX;
      morphDrag.lastX = e.clientX;
      morphState.targetDragRot += stepDx * 0.55;
      recordPerf('morph', performance.now() - t0);
      return;
    }

    if (!isFinePointer) return;
    const dx = e.clientX - morphSvgCenter.cx;
    const dy = e.clientY - morphSvgCenter.cy;
    const maxR = Math.max(80, morphSvgCenter.maxR);
    const distNorm = Math.min(1, Math.hypot(dx, dy) / maxR);
    morphState.targetHoverRot = (dx / maxR) * 48;
    // Closer to center -> Star/Polygon (+0.42); away -> Circle/Blob (0)
    morphState.targetHoverPhase = (1 - distNorm) * 0.42;
    recordPerf('morph', performance.now() - t0);
  };

  const onMorphPointerDown = (e: PointerEvent) => {
    if (liveExp !== 6) return;
    if ((e.target as HTMLElement | null)?.closest('.pg-exp-rail')) return;
    morphDrag.active = true;
    morphDrag.pointerId = e.pointerId;
    morphDrag.startX = e.clientX;
    morphDrag.lastX = e.clientX;
    morphDrag.moved = false;
  };

  const onMorphPointerUp = (e: PointerEvent) => {
    if (!morphDrag.active || e.pointerId !== morphDrag.pointerId) return;
    const wasMoved = morphDrag.moved;
    morphDrag.active = false;
    morphDrag.pointerId = -1;
    if (!wasMoved && liveExp === 6) {
      triggerMorphBloom();
    }
  };

  const onMorphPointerLeave = () => {
    morphState.targetHoverRot = 0;
    morphState.targetHoverPhase = 0;
  };

  // =========================================================================
  // Cached Layout Rects (called ONLY on live enter + resize)
  // =========================================================================
  const cacheRects = () => {
    const sr = stageEl.getBoundingClientRect();
    stageRect = {
      left: sr.left,
      top: sr.top,
      width: Math.max(1, sr.width),
      height: Math.max(1, sr.height),
    };
    fieldCellCenters = fieldShapes.map((el) => {
      const r = el.getBoundingClientRect();
      return { cx: r.left + r.width * 0.5, cy: r.top + r.height * 0.5 };
    });
    if (liveExp === 1) renderOrbit(frozenOrbitPhase ?? orbitState.phase, orbitState.pulseAmp);
    if (morphSvg) {
      const mr = morphSvg.getBoundingClientRect();
      if (mr.width > 10 && mr.height > 10) {
        morphSvgCenter = {
          cx: mr.left + mr.width * 0.5,
          cy: mr.top + mr.height * 0.5,
          maxR: Math.min(mr.width, mr.height) * 0.5,
        };
      }
    }
  };

  // =========================================================================
  // One-Time Idle Nudge Per Visit
  // =========================================================================
  const cancelIdleNudge = () => {
    if (idleNudgeTimer !== null) {
      window.clearTimeout(idleNudgeTimer);
      idleNudgeTimer = null;
    }
  };

  const runIdleNudge = (expIndex: number) => {
    if (prefersReducedMotion || userInteractedInVisit || liveExp !== expIndex || document.hidden) return;
    if (expIndex === 0) {
      blob.vy -= 560;
      blob.wobbleAmp = 0.13;
    } else if (expIndex === 1 && frozenOrbitPhase === null) {
      orbitState.pulseAmp = 0.22;
    } else if (expIndex === 2 && shiftWord && !shiftAnimating) {
      gsap.timeline()
        .to(shiftWord, { yPercent: -14, duration: 0.16, ease: 'power2.out' })
        .to(shiftWord, { yPercent: 0, duration: 0.36, ease: 'elastic.out(1, 0.5)' });
    } else if (expIndex === 3) {
      triggerFieldRipple(Math.floor(fieldShapes.length * 0.5));
      userInteractedInVisit = false;
    } else if (expIndex === 4 && !freezeDropDeterministic) {
      dropPhysics?.nudge();
    } else if (expIndex === 5 && !flipLock && flipCells.length > 0) {
      const midCell = flipCells[Math.floor(flipCells.length * 0.5)]!;
      const nextPol = FLIP_POLARITIES[(flipIndex + 1) % FLIP_POLARITIES.length]!;
      midCell.style.backgroundColor = nextPol.bg;
      gsap.timeline()
        .to(midCell, { scale: 1, duration: 0.2, ease: 'power2.out' })
        .to(midCell, { scale: 0, duration: 0.24, delay: 0.2, ease: 'power2.in' });
    } else if (expIndex === 6 && morphMandala && frozenMorphPhase === null) {
      morphState.hoverRotVel += 145;
      morphState.bloomScaleVel += 1.25;
    }
  };

  // =========================================================================
  // Clean Experiment Exit Reset (Strictly Inner Wrappers — Zero Scroll-Node Writes!)
  // =========================================================================
  const resetExperiment = (expIndex: number) => {
    if (expIndex === 0) {
      stopStretchTicker();
      blob.dragging = false;
      blob.pointerId = -1;
      blob.x = BLOB_HOME_X;
      blob.y = BLOB_HOME_Y;
      blob.tx = BLOB_HOME_X;
      blob.ty = BLOB_HOME_Y;
      blob.vx = 0;
      blob.vy = 0;
      blob.hoverScale = 1;
      blob.targetHoverScale = 1;
      blob.wobbleAmp = 0;
      interactLayers[0]?.classList.remove('is-dragging');
      renderBlob();
    } else if (expIndex === 1) {
      stopOrbitTicker();
      orbitState.dragging = false;
      orbitState.pointerId = -1;
      orbitState.angularVel = 1.12;
      orbitState.targetAngularVel = 1.12;
      orbitState.pulseAmp = 0;
      orbitState.phase = 0;
      orbitRingQuickScale?.(1);
      renderOrbit(frozenOrbitPhase ?? 0, 0);
    } else if (expIndex === 2) {
      shiftAnimating = false;
      if (shiftWord) gsap.killTweensOf(shiftWord);
      if (shiftPill) gsap.killTweensOf(shiftPill);
      if (shiftBarTop) gsap.killTweensOf(shiftBarTop);
      if (shiftBarBottom) gsap.killTweensOf(shiftBarBottom);
      gsap.killTweensOf(shiftWeightProxy);
      shiftWordQuickX?.(0);
      shiftBarTopQuickScaleX?.(1);
      shiftBarBottomQuickScaleX?.(1);
      applyShiftSpecImmediate(0);
    } else if (expIndex === 3) {
      fieldRippleActive = false;
      gsap.killTweensOf(fieldShapes);
      for (const p of fieldPlaneSetters) {
        p.qx(0);
        p.qy(0);
      }
      gsap.set(fieldShapes, { scale: 1, rotation: 0, backgroundColor: '#171717', opacity: 0.24 });
    } else if (expIndex === 4) {
      dropPhysics?.stopAndClear();
      gsap.killTweensOf(dropLetters);
      gsap.set(dropLetters, { y: 0, scaleX: 1, scaleY: 1, opacity: 1 });
    } else if (expIndex === 5) {
      applyFlipStateImmediate(0);
    } else if (expIndex === 6) {
      stopMorphTicker();
      morphDrag.active = false;
      morphDrag.pointerId = -1;
      applyMorphImmediate(0, 0, 0);
    }
  };

  // =========================================================================
  // Live Experiment Gating with Hysteresis (+/- 0.006)
  // =========================================================================
  const setLiveExp = (nextExp: number | null) => {
    if (nextExp === liveExp) return;
    const prevExp = liveExp;
    cancelIdleNudge();

    if (prevExp !== null) {
      scenes[prevExp]?.classList.remove('is-live-exp');
      const prevBtn = kbdButtons[prevExp];
      if (prevBtn) prevBtn.tabIndex = -1;
      resetExperiment(prevExp);
    }

    liveExp = nextExp;
    userInteractedInVisit = false;

    if (nextExp !== null) {
      scenes[nextExp]?.classList.add('is-live-exp');
      const nextBtn = kbdButtons[nextExp];
      if (nextBtn) nextBtn.tabIndex = 0;
      cacheRects();

      if (nextExp === 0) startStretchTicker();
      if (nextExp === 1) {
        if (frozenOrbitPhase !== null) renderOrbit(frozenOrbitPhase, 0);
        else startOrbitTicker();
      }
      if (nextExp === 4) {
        animateDropLettersIn(freezeDropDeterministic);
        if (!prefersReducedMotion) {
          dropPhysics?.start(freezeDropDeterministic);
        }
      }
      if (nextExp === 6) {
        if (frozenMorphPhase !== null) renderMorphAtPhase(frozenMorphPhase);
        else startMorphTicker();
      }

      idleNudgeTimer = window.setTimeout(() => {
        idleNudgeTimer = null;
        runIdleNudge(nextExp);
      }, 650);
    }
  };

  const updateProgress = (localP: number) => {
    lastLocalP = localP;

    // Lazy-preload Matter.js right before DROP comes into view (never in initial bundle!)
    if (!matterPreloaded && localP >= 0.42 && !prefersReducedMotion) {
      matterPreloaded = true;
      preloadMatter().catch(() => {});
    }

    if (liveExp === 1 && !orbitState.dragging && !prefersReducedMotion && frozenOrbitPhase === null) {
      const orbitWindowP = (localP - 0.158) / (0.25 - 0.158);
      renderOrbit(orbitState.phase + orbitWindowP * 1.4, orbitState.pulseAmp);
    }

    // Hysteresis lock against jittery scrolling around boundaries
    if (liveExp !== null) {
      const curWin = LIVE_WINDOWS[liveExp]!;
      if (localP >= curWin.min - HYSTERESIS && localP <= curWin.max + HYSTERESIS) {
        return;
      }
    }

    let found: number | null = null;
    for (const w of LIVE_WINDOWS) {
      if (localP >= w.min && localP <= w.max) {
        found = w.index;
        break;
      }
    }
    setLiveExp(found);
  };

  // =========================================================================
  // Tab Visibility Pause & Keyboard Triggers
  // =========================================================================
  const onVisibilityChange = () => {
    if (document.hidden) {
      stopStretchTicker();
      stopOrbitTicker();
      stopMorphTicker();
      dropPhysics?.pause();
      cancelIdleNudge();
    } else {
      if (liveExp === 0) startStretchTicker();
      if (liveExp === 1 && frozenOrbitPhase === null) startOrbitTicker();
      if (liveExp === 4 && !freezeDropDeterministic) dropPhysics?.resume();
      if (liveExp === 6 && frozenMorphPhase === null) startMorphTicker();
    }
  };

  const triggerKbd = (idx: number) => {
    if (liveExp !== idx) return;
    if (idx === 0) jumpBlob();
    else if (idx === 1) pulseOrbit();
    else if (idx === 2) triggerShiftCycle();
    else if (idx === 3) triggerFieldRipple();
    else if (idx === 4) dropPhysics?.shakeOrFlipGravity();
    else if (idx === 5) triggerFlipFlood();
    else if (idx === 6) triggerMorphBloom();
  };

  const kbdHandlers = kbdButtons.map((btn, idx) => {
    const fn = () => triggerKbd(idx);
    btn?.addEventListener('click', fn);
    return { btn, fn };
  });

  // Delegated listeners (one per live experiment)
  interactLayers[0]?.addEventListener('pointermove', onStretchPointerMove, { passive: true });
  interactLayers[0]?.addEventListener('pointerdown', onStretchPointerDown);
  interactLayers[0]?.addEventListener('pointerleave', onStretchPointerLeave, { passive: true });
  window.addEventListener('pointerup', onStretchPointerUp, { passive: true });
  window.addEventListener('pointercancel', onStretchPointerUp, { passive: true });

  interactLayers[1]?.addEventListener('pointerenter', onOrbitPointerEnter, { passive: true });
  interactLayers[1]?.addEventListener('pointerleave', onOrbitPointerLeave, { passive: true });
  interactLayers[1]?.addEventListener('pointerdown', onOrbitPointerDown);
  window.addEventListener('pointermove', onOrbitPointerMove, { passive: true });
  window.addEventListener('pointerup', onOrbitPointerUp, { passive: true });
  window.addEventListener('pointercancel', onOrbitPointerUp, { passive: true });

  interactLayers[2]?.addEventListener('pointerdown', onShiftPointerDown);
  interactLayers[2]?.addEventListener('pointermove', onShiftPointerMove, { passive: true });
  interactLayers[2]?.addEventListener('pointerleave', onShiftPointerLeave, { passive: true });

  interactLayers[3]?.addEventListener('pointermove', onFieldPointerMove, { passive: true });
  interactLayers[3]?.addEventListener('pointerdown', onFieldPointerDown);
  interactLayers[3]?.addEventListener('pointerleave', onFieldPointerLeave, { passive: true });

  interactLayers[5]?.addEventListener('pointerdown', onFlipPointerDown);
  interactLayers[5]?.addEventListener('pointermove', onFlipPointerMove, { passive: true });
  interactLayers[5]?.addEventListener('pointerleave', onFlipPointerLeave, { passive: true });

  interactLayers[6]?.addEventListener('pointerdown', onMorphPointerDown);
  window.addEventListener('pointermove', onMorphPointerMove, { passive: true });
  window.addEventListener('pointerup', onMorphPointerUp, { passive: true });
  window.addEventListener('pointercancel', onMorphPointerUp, { passive: true });
  interactLayers[6]?.addEventListener('pointerleave', onMorphPointerLeave, { passive: true });

  document.addEventListener('visibilitychange', onVisibilityChange);
  const onResize = () => {
    cacheRects();
    if (liveExp === 4) dropPhysics?.resize();
    if (lastLocalP > 0) updateProgress(lastLocalP);
  };
  window.addEventListener('resize', onResize, { passive: true });

  // Register test-only determinism & ms/frame inspection hook
  window.__PG_TEST_HOOK__ = {
    freezeOrbit: (phase) => {
      frozenOrbitPhase = phase;
      if (phase !== null) {
        stopOrbitTicker();
        renderOrbit(phase, 0);
      } else if (liveExp === 1) {
        startOrbitTicker();
      }
    },
    freezeDropAtRest: (enabled) => {
      freezeDropDeterministic = enabled;
      if (liveExp === 4) {
        animateDropLettersIn(enabled);
        dropPhysics?.start(enabled);
      }
    },
    freezeMorph: (phase) => {
      frozenMorphPhase = phase;
      if (phase !== null) {
        stopMorphTicker();
        renderMorphAtPhase(phase);
      } else if (liveExp === 6) {
        startMorphTicker();
      }
    },
    getPerfStats: () => {
      const out: Record<string, { samples: number; avgMs: number; maxMs: number }> = {};
      for (const [k, v] of Object.entries(perfStats)) {
        out[k] = {
          samples: v.samples,
          avgMs: v.samples > 0 ? Number((v.totalMs / v.samples).toFixed(3)) : 0,
          maxMs: Number(v.maxMs.toFixed(3)),
        };
      }
      return out;
    },
    resetPerfStats: () => {
      for (const k of Object.keys(perfStats)) delete perfStats[k];
    },
    getDropBodyCount: () => dropPhysics?.getBodyCount() ?? 0,
  };

  // Deterministic initial visual geometry on mount
  cacheRects();
  renderBlob();
  renderOrbit(0, 0);
  applyShiftSpecImmediate(0);
  applyFlipStateImmediate(0);
  applyMorphImmediate(0, 0);

  const cleanup = () => {
    cancelIdleNudge();
    stopStretchTicker();
    stopOrbitTicker();
    stopMorphTicker();
    dropPhysics?.stopAndClear();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('resize', onResize);

    interactLayers[0]?.removeEventListener('pointermove', onStretchPointerMove);
    interactLayers[0]?.removeEventListener('pointerdown', onStretchPointerDown);
    interactLayers[0]?.removeEventListener('pointerleave', onStretchPointerLeave);
    window.removeEventListener('pointerup', onStretchPointerUp);
    window.removeEventListener('pointercancel', onStretchPointerUp);

    interactLayers[1]?.removeEventListener('pointerenter', onOrbitPointerEnter);
    interactLayers[1]?.removeEventListener('pointerleave', onOrbitPointerLeave);
    interactLayers[1]?.removeEventListener('pointerdown', onOrbitPointerDown);
    window.removeEventListener('pointermove', onOrbitPointerMove);
    window.removeEventListener('pointerup', onOrbitPointerUp);
    window.removeEventListener('pointercancel', onOrbitPointerUp);

    interactLayers[2]?.removeEventListener('pointerdown', onShiftPointerDown);
    interactLayers[2]?.removeEventListener('pointermove', onShiftPointerMove);
    interactLayers[2]?.removeEventListener('pointerleave', onShiftPointerLeave);

    interactLayers[3]?.removeEventListener('pointermove', onFieldPointerMove);
    interactLayers[3]?.removeEventListener('pointerdown', onFieldPointerDown);
    interactLayers[3]?.removeEventListener('pointerleave', onFieldPointerLeave);

    interactLayers[5]?.removeEventListener('pointerdown', onFlipPointerDown);
    interactLayers[5]?.removeEventListener('pointermove', onFlipPointerMove);
    interactLayers[5]?.removeEventListener('pointerleave', onFlipPointerLeave);

    interactLayers[6]?.removeEventListener('pointerdown', onMorphPointerDown);
    window.removeEventListener('pointermove', onMorphPointerMove);
    window.removeEventListener('pointerup', onMorphPointerUp);
    window.removeEventListener('pointercancel', onMorphPointerUp);
    interactLayers[6]?.removeEventListener('pointerleave', onMorphPointerLeave);

    for (const { btn, fn } of kbdHandlers) {
      btn?.removeEventListener('click', fn);
    }

    for (let i = 0; i < 7; i++) {
      resetExperiment(i);
      scenes[i]?.classList.remove('is-live-exp');
    }

    delete window.__PG_TEST_HOOK__;
  };

  return {
    updateProgress,
    cleanup,
  };
}
