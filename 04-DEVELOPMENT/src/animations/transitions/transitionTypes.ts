/**
 * Reusable full-viewport GSAP transition presets for PLAY//GROUND.
 * Every preset function returns a composable `gsap.core.Timeline`.
 *
 * Planned future preset (not built in Stage 3):
 * - `'grid-cell-reveal'` — random or column-wave SVG grid-cell mask reveal
 *   for Section 04 (Motion Experiments).
 */
export type TransitionPresetName =
  | 'circle-reveal'
  | 'continuous-morph'
  | 'shape-to-type'
  | 'sliced-transition'
  | 'svg-sliced-mask'
  | 'grid-cell-reveal'
  | 'drop-splash'
  | 'poster-curtain';

export type SectionBoundaryId =
  | 'enter-to-play'
  | 'play-to-type'
  | 'type-to-experiment'
  | 'experiment-to-remix'
  | 'remix-to-exit';

export interface TransitionVisualState {
  readonly sectionId: string;
  readonly surfaceColor: string;
  readonly accentColor: string;
  readonly anchorMorphId?: string;
}

export interface SectionTransitionContract {
  readonly boundaryId: SectionBoundaryId;
  readonly primaryPreset: TransitionPresetName;
  readonly companionPreset?: TransitionPresetName;
  readonly outgoing: TransitionVisualState;
  readonly incoming: TransitionVisualState;
}

export interface CircleOriginMetrics {
  /** On-screen center X relative to the pinned stage container (px). */
  readonly x: number;
  /** On-screen center Y relative to the pinned stage container (px). */
  readonly y: number;
  /** Exact Euclidean distance via Math.hypot to the farthest stage corner (px). */
  readonly maxRadius: number;
}

export interface CircleRevealParams {
  readonly incomingLayer: HTMLElement;
  readonly outgoingLayer?: HTMLElement | null;
  readonly getMetrics: () => CircleOriginMetrics;
  readonly duration?: number;
  readonly outgoingScale?: number;
  readonly outgoingOpacity?: number;
}

export interface ShapeToTypeParams {
  readonly shapes: HTMLElement[];
  readonly letters: HTMLElement[];
  readonly duration?: number;
  readonly holdDuration?: number;
}

export interface SlicedTransitionParams {
  readonly strips: HTMLElement[];
  readonly axis?: 'horizontal' | 'vertical';
  readonly maxOffsetPercent?: number;
  readonly splitDuration?: number;
  readonly reconstructDuration?: number;
  readonly directionSign?: 1 | -1;
}

export interface SvgSliceMaskRectSpec {
  readonly index: number;
  readonly x: number;
  readonly width: number;
}

export interface SvgSlicedMaskParams {
  readonly maskRects: SVGRectElement[];
  readonly duration?: number;
  readonly stagger?: number;
  readonly reveal?: boolean;
}

export interface GridMaskCellSpec {
  readonly index: number;
  readonly row: number;
  readonly col: number;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface GridCellRevealParams {
  readonly maskCells: Array<SVGRectElement | HTMLElement>;
  readonly cols: number;
  readonly rows: number;
  readonly duration?: number;
  readonly staggerEach?: number;
  readonly pattern?: 'random' | 'column-wave' | 'center-out';
  readonly reveal?: boolean;
}

/**
 * Heavy-weight drop + landing squash + bottom-center circular splash wipe.
 * Used to enter Section 04's DROP physics experiment (scrub-driven & reversible).
 */
export interface DropSplashParams {
  readonly weightEl: HTMLElement;
  readonly splashPlateEl: HTMLElement;
  readonly duration?: number;
  /** Splash origin Y percentage (default 84% — near floor impact point). */
  readonly splashOriginYPct?: number;
}

/**
 * Prepared Stage 6 transition parameters (Section 04 Motion Experiments -> Section 05 Interactive Poster).
 * Typed and exported in Stage 5; NOT mounted until Stage 6 is authorised.
 */
export interface PosterCurtainParams {
  readonly incomingLayer: HTMLElement;
  readonly outgoingLayer?: HTMLElement | null;
  /** Optional editorial poster frame inset (percent, default 6%). */
  readonly frameInsetPct?: number;
  readonly duration?: number;
}

/**
 * Prepared Stage 7 exit transition parameters (Section 05 Interactive Poster -> Section 06 The Exit).
 * Typed and exported in Stage 6; NOT mounted until Stage 7 is authorised.
 */
export interface PosterFoldExitParams {
  readonly outgoingLayer: HTMLElement;
  readonly incomingLayer: HTMLElement;
  readonly posterSheetEl?: HTMLElement | null;
  readonly duration?: number;
}

export interface ContinuousMorphParams {
  readonly pathEl: SVGPathElement;
  readonly wrapEl?: HTMLElement | null;
  readonly fromD: string;
  readonly toD: string;
  readonly fromColor: string;
  readonly toColor: string;
  readonly duration?: number;
  readonly moveX?: string | number;
  readonly moveY?: string | number;
  readonly scale?: number;
  readonly rotation?: number;
}
