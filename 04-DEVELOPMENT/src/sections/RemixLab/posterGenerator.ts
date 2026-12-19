import { MORPH_PATHS } from '@/sections/ShapeLaboratory/morphData';
import type { PlayLogEntry } from '@/state/playLog';

export const GRID_COLS = 6;
export const MAX_HEADLINE_CHARS = 12;
export const INITIAL_REMIX_SEED = 2048;

export type BrandHex =
  | '#F5F0E8'
  | '#171717'
  | '#FF4D00'
  | '#DFFF00'
  | '#7038FF'
  | '#FF4FA3';

export type PosterTextureKind = 'halftone-dots' | 'micro-grain' | 'grid-dots';
export type PosterPieceKind = 'shape' | 'motif';
export type ShapeVariantId = 'circle' | 'blob' | 'star' | 'squircle' | 'polygon' | 'triangle' | 'slash';
export type MotifVariantId =
  | 'arrow-ne'
  | 'arrow-right'
  | 'spark'
  | 'double-slash'
  | 'scallop'
  | 'crosshair';

export interface PosterTheme {
  readonly id: string;
  readonly bg: BrandHex;
  readonly headlineColor: BrandHex;
  readonly attributionColor: BrandHex;
  readonly attributionTone: 'dark' | 'light';
  readonly textureColor: BrandHex;
  readonly piecePalette: readonly BrandHex[];
}

export interface PosterPiece {
  readonly id: string;
  readonly kind: PosterPieceKind;
  readonly variant: ShapeVariantId | MotifVariantId;
  readonly x: number;
  readonly y: number;
  readonly baseSize: number;
  readonly scale: number;
  readonly rotation: number;
  readonly fill: BrandHex;
  readonly zOrder: number;
  readonly dominant: boolean;
  readonly entryOffsetX: number;
  readonly entryOffsetY: number;
  readonly entryRotate: number;
}

export interface PosterHeadline {
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly band: 'top' | 'middle' | 'lower';
  readonly align: 'start' | 'middle' | 'end';
  readonly fontSize: number;
}

export interface PosterComposition {
  readonly seed: number;
  readonly width: number;
  readonly height: number;
  readonly margin: number;
  readonly themeId: string;
  readonly theme: PosterTheme;
  readonly texture: PosterTextureKind;
  readonly headline: PosterHeadline;
  readonly pieces: readonly PosterPiece[];
  readonly energy: number;
  readonly derivedFromLog: boolean;
}

/** Six WCAG-verified flat brand palette pairings (zero blend modes, zero gradients, zero strokes). */
export const POSTER_THEMES: readonly PosterTheme[] = [
  {
    id: 'ink-lime',
    bg: '#171717',
    headlineColor: '#DFFF00',
    attributionColor: '#F5F0E8',
    attributionTone: 'light',
    textureColor: '#F5F0E8',
    piecePalette: ['#FF4D00', '#7038FF', '#FF4FA3', '#F5F0E8', '#DFFF00'],
  },
  {
    id: 'paper-ink',
    bg: '#F5F0E8',
    headlineColor: '#171717',
    attributionColor: '#171717',
    attributionTone: 'dark',
    textureColor: '#171717',
    piecePalette: ['#FF4D00', '#7038FF', '#FF4FA3', '#DFFF00', '#171717'],
  },
  {
    id: 'purple-paper',
    bg: '#7038FF',
    headlineColor: '#F5F0E8',
    attributionColor: '#F5F0E8',
    attributionTone: 'light',
    textureColor: '#F5F0E8',
    piecePalette: ['#DFFF00', '#171717', '#FF4D00', '#FF4FA3', '#F5F0E8'],
  },
  {
    id: 'orange-ink',
    bg: '#FF4D00',
    headlineColor: '#171717',
    attributionColor: '#171717',
    attributionTone: 'dark',
    textureColor: '#171717',
    piecePalette: ['#171717', '#F5F0E8', '#DFFF00', '#7038FF', '#FF4FA3'],
  },
  {
    id: 'lime-ink',
    bg: '#DFFF00',
    headlineColor: '#171717',
    attributionColor: '#171717',
    attributionTone: 'dark',
    textureColor: '#171717',
    piecePalette: ['#171717', '#7038FF', '#FF4D00', '#FF4FA3', '#F5F0E8'],
  },
  {
    id: 'ink-paper',
    bg: '#171717',
    headlineColor: '#F5F0E8',
    attributionColor: '#F5F0E8',
    attributionTone: 'light',
    textureColor: '#F5F0E8',
    piecePalette: ['#FF4D00', '#DFFF00', '#7038FF', '#FF4FA3', '#F5F0E8'],
  },
] as const;

export const CURATED_HEADLINES: readonly string[] = [
  'PLAY//GROUND',
  'MOVE IT.',
  'BREAK IT.',
  'STRETCH.',
  'PULSE FORM',
  'SHAPE SHIFT',
  'MADE TO PLAY',
  'PURE MOTION',
  'BOLD GRID',
  'LIVE TYPE',
] as const;

export const SHAPE_VARIANTS: readonly ShapeVariantId[] = [
  'circle',
  'blob',
  'star',
  'squircle',
  'polygon',
  'triangle',
  'slash',
] as const;

export const MOTIF_VARIANTS: readonly MotifVariantId[] = [
  'arrow-ne',
  'arrow-right',
  'spark',
  'double-slash',
  'scallop',
  'crosshair',
] as const;

const TEXTURE_KINDS: readonly PosterTextureKind[] = ['halftone-dots', 'micro-grain', 'grid-dots'];

export function getPiecePathData(variant: ShapeVariantId | MotifVariantId): readonly string[] {
  switch (variant) {
    case 'circle':
      return [MORPH_PATHS[0]!.d];
    case 'blob':
      return [MORPH_PATHS[1]!.d];
    case 'star':
      return [MORPH_PATHS[2]!.d];
    case 'squircle':
      return [MORPH_PATHS[3]!.d];
    case 'polygon':
      return [MORPH_PATHS[4]!.d];
    case 'triangle':
      return ['M 100 18 L 184 176 L 16 176 Z'];
    case 'slash':
      return ['M 56 18 L 106 18 L 62 182 L 12 182 Z', 'M 138 18 L 188 18 L 144 182 L 94 182 Z'];
    case 'arrow-ne':
      return ['M 44 26 H 174 V 156 H 138 V 87 L 51 174 L 26 149 L 113 62 H 44 Z'];
    case 'arrow-right':
      return ['M 18 82 H 124 L 84 42 L 108 18 L 188 100 L 108 182 L 84 158 L 124 118 H 18 Z'];
    case 'spark':
      return ['M 100 12 Q 112 88 188 100 Q 112 112 100 188 Q 88 112 12 100 Q 88 88 100 12 Z'];
    case 'double-slash':
      return ['M 68 22 H 100 L 60 178 H 28 Z', 'M 140 22 H 172 L 132 178 H 100 Z'];
    case 'scallop':
      return [
        'M 100 14 L 118 32 L 143 25 L 151 50 L 175 57 L 168 82 L 186 100 L 168 118 L 175 143 L 151 150 L 143 175 L 118 168 L 100 186 L 82 168 L 57 175 L 49 150 L 25 143 L 32 118 L 14 100 L 32 82 L 25 57 L 49 50 L 57 25 L 82 32 Z',
      ];
    case 'crosshair':
      return ['M 86 16 H 114 V 184 H 86 Z', 'M 16 86 H 184 V 114 H 16 Z'];
  }
}

export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hexToRelativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = hexToRelativeLuminance(hexA);
  const l2 = hexToRelativeLuminance(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function computeHeadlineFontSize(text: string, viewW: number, margin: number): number {
  const trimmed = text.trim();
  if (trimmed.length === 0) return Math.round(viewW * 0.12);
  let weighted = 0;
  for (const ch of trimmed) {
    if ('WM@#%&'.includes(ch)) weighted += 1.54;
    else if ('I1!/|.,:;\' '.includes(ch)) weighted += 0.56;
    else weighted += 1.08;
  }
  const safeWidth = Math.max(220, viewW - margin * 2 - 24);
  const maxSz = Math.round(Math.min(viewW * 0.155, 220));
  return Math.max(30, Math.min(maxSz, Math.floor(safeWidth / Math.max(3.2, weighted))));
}

export function clampPiecePosition(
  x: number,
  y: number,
  baseSize: number,
  scale: number,
  viewW: number,
  viewH: number,
  margin: number,
  bottomReserve: number,
): { x: number; y: number } {
  const half = Math.min(baseSize * scale * 0.5, Math.min(viewW, viewH) * 0.34);
  const minX = margin + half;
  const maxX = Math.max(minX, viewW - margin - half);
  const minY = margin + half;
  const maxY = Math.max(minY, viewH - bottomReserve - half);
  return { x: Math.max(minX, Math.min(maxX, x)), y: Math.max(minY, Math.min(maxY, y)) };
}

export function snapToPosterGrid(
  x: number,
  y: number,
  baseSize: number,
  scale: number,
  viewW: number,
  viewH: number,
  margin: number,
): { x: number; y: number } {
  const colW = (viewW - margin * 2) / GRID_COLS;
  const snapX = colW * 0.5;
  const snapY = Math.max(36, Math.round(viewH / 18));
  const sx = margin + Math.round((x - margin) / snapX) * snapX;
  const sy = margin + Math.round((y - margin) / snapY) * snapY;
  const bottomReserve = viewW < 520 ? 112 : 96;
  return clampPiecePosition(sx, sy, baseSize, scale, viewW, viewH, margin, bottomReserve);
}

export function getNextVariant(piece: PosterPiece): ShapeVariantId | MotifVariantId {
  if (piece.kind === 'shape') {
    const idx = SHAPE_VARIANTS.indexOf(piece.variant as ShapeVariantId);
    return SHAPE_VARIANTS[(idx + 1) % SHAPE_VARIANTS.length]!;
  }
  const idx = MOTIF_VARIANTS.indexOf(piece.variant as MotifVariantId);
  return MOTIF_VARIANTS[(idx + 1) % MOTIF_VARIANTS.length]!;
}

export function getNextPieceColor(current: BrandHex, theme: PosterTheme): BrandHex {
  const usable = theme.piecePalette.filter((c) => c !== theme.bg);
  const idx = usable.indexOf(current);
  return usable[(idx + 1) % usable.length] ?? usable[0]!;
}

/**
 * Unified Merged Generator: "The Whole Screen Is the Poster, and It Is Made From Your Play."
 * - Uses quadrant-balanced layout across full viewport (`vw x vh`) so there are zero empty voids.
 * - Maps `playLog` deterministically: top verb -> headline, colours -> weighted palette,
 *   forms -> preferred morph shapes, intensity -> piece count/scatter energy, (nx, ny) -> anchors.
 * - Always looks bold, balanced, and readable even for zero-play / sparse visitors.
 */
export function generateMergedPlayPoster(
  entries: readonly PlayLogEntry[],
  seed: number,
  vw: number,
  vh: number,
): PosterComposition {
  const width = Math.max(320, Math.round(vw));
  const height = Math.max(480, Math.round(vh));
  const isPortrait = height > width;
  const margin = Math.round(Math.min(width, height) * (isPortrait ? 0.075 : 0.055));
  const bottomReserve = isPortrait ? 118 : 96;
  const rng = createSeededRng(seed);

  const verbCounts = new Map<string, number>();
  const colorCounts = new Map<BrandHex, number>();
  const formCounts = new Map<ShapeVariantId, number>();
  const anchors: Array<{ nx: number; ny: number }> = [];

  for (const e of entries) {
    if (e.verb) verbCounts.set(e.verb, (verbCounts.get(e.verb) ?? 0) + 1);
    if (e.color) colorCounts.set(e.color, (colorCounts.get(e.color) ?? 0) + 1);
    if (e.form) formCounts.set(e.form, (formCounts.get(e.form) ?? 0) + 1);
    anchors.push({ nx: e.nx, ny: e.ny });
  }

  let topVerb: string | undefined;
  let topCount = -1;
  for (const [verb, count] of verbCounts.entries()) {
    if (count > topCount) {
      topCount = count;
      topVerb = verb;
    }
  }

  const derivedFromLog = entries.length >= 2;
  const energy = derivedFromLog ? Math.min(1, entries.length / 20) : 0.35;
  const theme = POSTER_THEMES[Math.floor(rng() * POSTER_THEMES.length)]!;
  const texture = TEXTURE_KINDS[Math.floor(rng() * TEXTURE_KINDS.length)]!;

  // Build weighted color pool from playLog + theme palette, excluding BOTH bg AND headlineColor
  // so no piece can ever camouflage or swallow letters of the headline!
  const sortedColors = [...colorCounts.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c);
  const colorPool: BrandHex[] = [];
  for (const c of [...sortedColors, ...theme.piecePalette]) {
    if (c !== theme.bg && c !== theme.headlineColor && !colorPool.includes(c)) colorPool.push(c);
  }
  if (colorPool.length === 0) {
    for (const c of theme.piecePalette) {
      if (c !== theme.bg && !colorPool.includes(c)) colorPool.push(c);
    }
  }
  const preferredForms = [...formCounts.entries()].sort((a, b) => b[1] - a[1]).map(([f]) => f);

  // Headline positioning & sizing (centered vertically on wide screens, balanced bands on portrait)
  const bands: ReadonlyArray<{ band: PosterHeadline['band']; y: number }> = isPortrait
    ? [
        { band: 'top', y: margin + height * 0.16 },
        { band: 'middle', y: height * 0.48 },
        { band: 'lower', y: height - bottomReserve - height * 0.14 },
      ]
    : [
        { band: 'middle', y: height * 0.5 },
        { band: 'top', y: margin + height * 0.22 },
        { band: 'lower', y: height - bottomReserve - height * 0.18 },
      ];
  const chosenBand = bands[Math.floor(rng() * bands.length)]!;
  const aligns: readonly PosterHeadline['align'][] = isPortrait
    ? ['middle', 'start', 'middle']
    : ['middle', 'start', 'end'];
  const align = aligns[Math.floor(rng() * aligns.length)]!;
  const hx = align === 'start' ? margin : align === 'end' ? width - margin : width * 0.5;
  const headlineText = (
    topVerb ?? CURATED_HEADLINES[Math.floor(rng() * CURATED_HEADLINES.length)]!
  )
    .toUpperCase()
    .slice(0, MAX_HEADLINE_CHARS);
  const fontSize = computeHeadlineFontSize(headlineText, width, margin);

  const headline: PosterHeadline = {
    text: headlineText,
    x: hx,
    y: chosenBand.y,
    band: chosenBand.band,
    align,
    fontSize,
  };

  // Scale base geometry proportionally to viewport diagonal so 1920x900 and 390x844 both feel BOLD
  const diag = Math.hypot(width, height);
  const domSize = Math.round(Math.min(Math.min(width, height) * 0.44, diag * 0.21));
  const supSize = Math.round(Math.min(Math.min(width, height) * 0.24, diag * 0.115));
  const motifSize = Math.round(Math.min(Math.min(width, height) * 0.16, diag * 0.078));

  // Explicit quadrant targets so pieces spread deliberately across the ENTIRE viewport (no empty voids!)
  const quadrantTargets: ReadonlyArray<{ x: number; y: number }> = isPortrait
    ? [
        { x: width * 0.26, y: height * 0.24 },
        { x: width * 0.74, y: height * 0.28 },
        { x: width * 0.28, y: height * 0.7 },
        { x: width * 0.74, y: height * 0.68 },
        { x: width * 0.52, y: height * 0.18 },
        { x: width * 0.48, y: height * 0.78 },
        { x: width * 0.18, y: height * 0.46 },
        { x: width * 0.82, y: height * 0.52 },
      ]
    : [
        { x: width * 0.18, y: height * 0.26 },
        { x: width * 0.82, y: height * 0.28 },
        { x: width * 0.22, y: height * 0.74 },
        { x: width * 0.78, y: height * 0.74 },
        { x: width * 0.48, y: height * 0.2 },
        { x: width * 0.52, y: height * 0.79 },
        { x: width * 0.1, y: height * 0.52 },
        { x: width * 0.9, y: height * 0.48 },
      ];

  // Rotate quadrant assignment per seed for clearly distinct compositions
  const qOffset = Math.floor(rng() * quadrantTargets.length);
  const pickColor = (idx: number, prev?: BrandHex): BrandHex => {
    if (idx === 0 && colorPool.length > 0) return colorPool[0]!;
    const candidates = colorPool.filter((c) => c !== prev);
    return candidates[Math.floor(rng() * candidates.length)] ?? colorPool[0]!;
  };

  const pieces: PosterPiece[] = [];
  const totalShapes = derivedFromLog ? (energy > 0.7 ? 6 : energy > 0.35 ? 5 : 4) : 5;
  const totalMotifs = derivedFromLog ? (energy > 0.65 ? 3 : 2) : 2;
  const totalPieces = Math.min(10, totalShapes + totalMotifs);

  let prevFill: BrandHex | undefined;
  for (let i = 0; i < totalPieces; i++) {
    const isDominant = i === 0;
    const isMotif = i >= totalShapes;
    const kind: PosterPieceKind = isMotif ? 'motif' : 'shape';
    const variant: ShapeVariantId | MotifVariantId = isMotif
      ? MOTIF_VARIANTS[Math.floor(rng() * MOTIF_VARIANTS.length)]!
      : i < preferredForms.length
        ? preferredForms[i]!
        : SHAPE_VARIANTS[Math.floor(rng() * (isDominant ? 5 : SHAPE_VARIANTS.length))]!;

    const baseSize = isDominant ? domSize : isMotif ? motifSize : supSize;
    const scale = isDominant
      ? Number((1.15 + rng() * 0.2).toFixed(2))
      : isMotif
        ? Number((0.78 + rng() * 0.35).toFixed(2))
        : Number((0.72 + rng() * 0.48).toFixed(2));

    const qTarget = quadrantTargets[(i + qOffset) % quadrantTargets.length]!;
    const jitterX = (rng() - 0.5) * width * 0.09;
    const jitterY = (rng() - 0.5) * height * 0.09;
    const rawX = qTarget.x + jitterX;
    const rawY = qTarget.y + jitterY;
    const pos = clampPiecePosition(rawX, rawY, baseSize, scale, width, height, margin, bottomReserve);

    const anchor = anchors.length > 0 ? anchors[i % anchors.length]! : null;
    const entryOffsetX = anchor ? anchor.nx * width - pos.x : (pos.x < width * 0.5 ? -width * 0.45 : width * 0.45);
    const entryOffsetY = anchor ? anchor.ny * height - pos.y : (pos.y < height * 0.5 ? -height * 0.4 : height * 0.4);

    const fill = pickColor(i, prevFill);
    prevFill = fill;

    pieces.push({
      id: `piece-${i}`,
      kind,
      variant,
      x: Math.round(pos.x),
      y: Math.round(pos.y),
      baseSize,
      scale,
      rotation: isDominant
        ? Math.round(((rng() - 0.5) * 18) / 6) * 6
        : Math.round(((rng() - 0.5) * (energy > 0.65 ? 72 : 40)) / 6) * 6,
      fill,
      zOrder: i + 1,
      dominant: isDominant,
      entryOffsetX: Math.round(entryOffsetX),
      entryOffsetY: Math.round(entryOffsetY),
      entryRotate: Math.round((rng() - 0.5) * 36),
    });
  }

  return {
    seed,
    width,
    height,
    margin,
    themeId: theme.id,
    theme,
    texture,
    headline,
    pieces,
    energy,
    derivedFromLog,
  };
}

export interface ValidationResult {
  readonly valid: boolean;
  readonly seed: number;
  readonly contrast: number;
  readonly dominantCount: number;
  readonly pieceCount: number;
  readonly errors: readonly string[];
}

export function validateComposition(comp: PosterComposition): ValidationResult {
  const errors: string[] = [];
  const contrast = getContrastRatio(comp.theme.headlineColor, comp.theme.bg);
  if (contrast < 4.5) errors.push(`Low contrast ${contrast.toFixed(2)}`);
  const dominantCount = comp.pieces.filter((p) => p.dominant).length;
  if (dominantCount !== 1) errors.push(`Expected 1 dominant piece, got ${dominantCount}`);
  if (comp.pieces.length < 5 || comp.pieces.length > 12) {
    errors.push(`Piece count ${comp.pieces.length} out of [5..12]`);
  }
  return { valid: errors.length === 0, seed: comp.seed, contrast, dominantCount, pieceCount: comp.pieces.length, errors };
}
