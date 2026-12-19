export interface TypeBeatSpec {
  readonly index: number;
  readonly id: string;
  readonly label: string;
  /** Target normalized progress [0, 1] on the unified MasterStage timeline. */
  readonly jumpProgress: number;
}

export interface HorizontalBreakBand {
  readonly index: number;
  readonly topPct: number;
  readonly bottomPct: number;
}

export interface EchoLayerSpec {
  readonly index: number;
  readonly color: string;
  readonly depth: number;
}

/**
 * Five clickable jump dots for Section 03 — Type in Motion.
 * Mapped onto the unified 4-section MasterStage timeline (0.346 -> 0.635).
 */
export const TYPE_BEATS: readonly TypeBeatSpec[] = [
  { index: 0, id: 'type-move', label: 'Beat 1: Move it', jumpProgress: 0.375 },
  { index: 1, id: 'type-break', label: 'Beat 2: Break it', jumpProgress: 0.422 },
  { index: 2, id: 'type-play', label: 'Beat 3: Play with it', jumpProgress: 0.489 },
  { index: 3, id: 'type-echo', label: 'Beat 4: Motion echoes', jumpProgress: 0.546 },
  { index: 4, id: 'type-window', label: 'Beat 5: Type window', jumpProgress: 0.594 },
] as const;

/**
 * Five exact horizontal bands for Beat 2 ("BREAK IT.") sine-wave slicing.
 */
export const BREAK_BANDS: readonly HorizontalBreakBand[] = [
  { index: 0, topPct: 0, bottomPct: 80 },
  { index: 1, topPct: 20, bottomPct: 60 },
  { index: 2, topPct: 40, bottomPct: 40 },
  { index: 3, topPct: 60, bottomPct: 20 },
  { index: 4, topPct: 80, bottomPct: 0 },
] as const;

/**
 * Four capped flat-filled palette echoes for Beat 4 ("MOTION").
 * Zero outlines, zero drop shadows, zero blur.
 */
export const ECHO_LAYERS: readonly EchoLayerSpec[] = [
  { index: 0, color: '#7038FF', depth: 4 },
  { index: 1, color: '#FF4FA3', depth: 3 },
  { index: 2, color: '#DFFF00', depth: 2 },
  { index: 3, color: '#FF4D00', depth: 1 },
] as const;
