export interface ExperimentSpec {
  readonly index: number;
  readonly id: string;
  readonly verb: string;
  readonly label: string;
  /** Target normalized progress [0, 1] on the unified 4-section MasterStage timeline. */
  readonly jumpProgress: number;
  /** True when the experiment's dominant surface is light (Paper or Lime) so the dot rail adapts. */
  readonly isLightSurface: boolean;
}

export interface FlipPolaritySpec {
  readonly bg: string;
  readonly fg: string;
  readonly accent: string;
  readonly isLight: boolean;
}

export interface ShiftWordSpec {
  readonly word: string;
  readonly color: string;
  readonly accent: string;
  readonly weight: number;
}

/**
 * Seven Section 04 experiments: the six studies defined in `02-DESIGN/MOTION-SPECIFICATIONS.md`
 * (`ANIM-S04-01`–`06`) refined for tactile craft + Experiment 05 (`DROP` — real Matter.js physics).
 *
 * Mapped onto unified MasterStage timeline [0.665 -> 1.000] (Sections 01–03 untouched!).
 * Each experiment receives an equal ~0.138 local span (`eP` in [0, 1]).
 */
export const MOTION_EXPERIMENTS: readonly ExperimentSpec[] = [
  {
    index: 0,
    id: 'exp-stretch',
    verb: 'STRETCH',
    label: 'Experiment 1: Elastic Object — Stretch',
    jumpProgress: 0.688,
    isLightSurface: false,
  },
  {
    index: 1,
    id: 'exp-orbit',
    verb: 'ORBIT',
    label: 'Experiment 2: Infinite Loop — Orbit',
    jumpProgress: 0.734,
    isLightSurface: false,
  },
  {
    index: 2,
    id: 'exp-shift',
    verb: 'SHIFT',
    label: 'Experiment 3: Type Shift — Shift',
    jumpProgress: 0.78,
    isLightSurface: false,
  },
  {
    index: 3,
    id: 'exp-field',
    verb: 'FIELD',
    label: 'Experiment 4: Parallax Field — Field',
    jumpProgress: 0.826,
    isLightSurface: true,
  },
  {
    index: 4,
    id: 'exp-drop',
    verb: 'DROP',
    label: 'Experiment 5: Gravity Physics — Drop',
    jumpProgress: 0.873,
    isLightSurface: false,
  },
  {
    index: 5,
    id: 'exp-flip',
    verb: 'FLIP',
    label: 'Experiment 6: Colour Flip — Flip',
    jumpProgress: 0.918,
    isLightSurface: false,
  },
  {
    index: 6,
    id: 'exp-morph',
    verb: 'MORPH',
    label: 'Experiment 7: Shape Morph — Morph',
    jumpProgress: 0.965,
    isLightSurface: false,
  },
] as const;

export const FLIP_POLARITIES: readonly FlipPolaritySpec[] = [
  { bg: '#FF4FA3', fg: '#171717', accent: '#DFFF00', isLight: false },
  { bg: '#171717', fg: '#DFFF00', accent: '#FF4D00', isLight: false },
  { bg: '#FF4D00', fg: '#171717', accent: '#F5F0E8', isLight: false },
  { bg: '#7038FF', fg: '#F5F0E8', accent: '#DFFF00', isLight: false },
  { bg: '#F5F0E8', fg: '#171717', accent: '#7038FF', isLight: true },
] as const;

export const SHIFT_WORDS: readonly ShiftWordSpec[] = [
  { word: 'SHIFT', color: '#DFFF00', accent: '#FF4D00', weight: 800 },
  { word: 'MOVE', color: '#F5F0E8', accent: '#FF4FA3', weight: 460 },
  { word: 'SNAP', color: '#171717', accent: '#DFFF00', weight: 800 },
] as const;

export const ORBIT_PALETTE = ['#DFFF00', '#FF4D00', '#FF4FA3', '#7038FF', '#F5F0E8'] as const;
export const FIELD_PALETTE = ['#171717', '#FF4D00', '#7038FF', '#FF4FA3', '#DFFF00'] as const;
export const MORPH_PALETTE = ['#FF4D00', '#DFFF00', '#FF4FA3', '#7038FF', '#F5F0E8'] as const;

export interface MorphArrangementSpec {
  readonly center: string;
  readonly ringEven: string;
  readonly ringOdd: string;
  readonly midEven: string;
  readonly midOdd: string;
}

export const KALEIDOSCOPE_FOLDS = [6, 8, 12, 4] as const;

export const MORPH_ARRANGEMENTS: readonly MorphArrangementSpec[] = [
  { center: '#FF4D00', ringEven: '#DFFF00', ringOdd: '#7038FF', midEven: '#F5F0E8', midOdd: '#FF4D00' },
  { center: '#FF4FA3', ringEven: '#F5F0E8', ringOdd: '#7038FF', midEven: '#DFFF00', midOdd: '#FF4FA3' },
  { center: '#DFFF00', ringEven: '#FF4D00', ringOdd: '#FF4FA3', midEven: '#F5F0E8', midOdd: '#FF4D00' },
  { center: '#7038FF', ringEven: '#FF4FA3', ringOdd: '#DFFF00', midEven: '#F5F0E8', midOdd: '#7038FF' },
] as const;

export const DROP_LETTERS = ['D', 'R', 'O', 'P'] as const;
