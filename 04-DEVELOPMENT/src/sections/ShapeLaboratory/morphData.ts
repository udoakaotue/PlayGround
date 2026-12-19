export interface MorphShapeSpec {
  readonly id: string;
  readonly shortName: string;
  readonly file: string;
  readonly anchors: number;
  readonly cCommands: number;
  readonly d: string;
  readonly fill: string;
}

export interface FilmActSpec {
  readonly index: number;
  readonly id: string;
  readonly label: string;
  /** Target normalized progress [0, 1] when jumping via the 6-dot progress rail. */
  readonly jumpProgress: number;
}

export interface MatrixCellSpec {
  readonly id: number;
  readonly row: number;
  readonly col: number;
  readonly kind: 'circle' | 'square' | 'triangle' | 'diamond';
  readonly mobileVisible: boolean;
}

export interface VerticalSliceSpec {
  readonly index: number;
  readonly bgColor: string;
  readonly accentColor: string;
  readonly accentKind: 'circle' | 'rect' | 'triangle';
}

/**
 * Exact 12-anchor pre-matched M+12C+Z paths from 03-ASSETS/shapes/morphs/pg-morph-paths.json.
 */
export const MORPH_PATHS: readonly MorphShapeSpec[] = [
  {
    id: 'pg-morph-01-circle',
    shortName: 'CIRCLE',
    file: 'pg-morph-01-circle.svg',
    anchors: 12,
    cCommands: 12,
    d: 'M120,34 C135.1,34 149.9,38 163,45.5 C176.1,53.1 186.9,63.9 194.5,77 C202,90.1 206,104.9 206,120 C206,135.1 202,149.9 194.5,163 C186.9,176.1 176.1,186.9 163,194.5 C149.9,202 135.1,206 120,206 C104.9,206 90.1,202 77,194.5 C63.9,186.9 53.1,176.1 45.5,163 C38,149.9 34,135.1 34,120 C34,104.9 38,90.1 45.5,77 C53.1,63.9 63.9,53.1 77,45.5 C90.1,38 104.9,34 120,34 Z',
    fill: '#FF4D00',
  },
  {
    id: 'pg-morph-02-blob',
    shortName: 'BLOB',
    file: 'pg-morph-02-blob.svg',
    anchors: 12,
    cCommands: 12,
    d: 'M120,34 C141.3,37.6 135.4,46 157,55.9 C178.6,65.8 189.9,55.3 203.1,72 C216.4,88.7 214.3,98.7 208,120 C201.7,141.3 189.8,133.3 178.9,154 C168,174.7 181.3,184.1 166,199.7 C150.7,215.3 141.3,218.5 120,214 C98.7,209.5 105.4,194.4 84,182.4 C62.6,170.3 50.2,183.7 37.7,167.5 C25.2,151.3 29.5,140.9 36,120 C42.5,99.1 52.7,107.3 62.8,87 C73,66.7 60.1,55.8 75,42.1 C89.9,28.3 98.7,30.4 120,34 Z',
    fill: '#DFFF00',
  },
  {
    id: 'pg-morph-03-star',
    shortName: 'STAR',
    file: 'pg-morph-03-star.svg',
    anchors: 12,
    cCommands: 12,
    d: 'M120,24 C127.7,42.7 135.3,61.4 143,80.2 C163,77.4 183.1,74.7 203.1,72 C190.8,88 178.4,104 166,120 C178.4,136 190.8,152 203.1,168 C183.1,165.3 163,162.6 143,159.8 C135.3,178.6 127.7,197.3 120,216 C112.3,197.3 104.7,178.6 97,159.8 C77,162.6 56.9,165.3 36.9,168 C49.2,152 61.6,136 74,120 C61.6,104 49.2,88 36.9,72 C56.9,74.7 77,77.4 97,80.2 C104.7,61.4 112.3,42.7 120,24 Z',
    fill: '#FF4FA3',
  },
  {
    id: 'pg-morph-04-squircle',
    shortName: 'SQUIRCLE',
    file: 'pg-morph-04-squircle.svg',
    anchors: 12,
    cCommands: 12,
    d: 'M120,34 C147.2,34 164.2,34.4 181.8,39.7 C199.5,45 195,40.5 200.3,58.2 C205.6,75.8 206,92.8 206,120 C206,147.2 205.6,164.2 200.3,181.8 C195,199.5 199.5,195 181.8,200.3 C164.2,205.6 147.2,206 120,206 C92.8,206 75.8,205.6 58.2,200.3 C40.5,195 45,199.5 39.7,181.8 C34.4,164.2 34,147.2 34,120 C34,92.8 34.4,75.8 39.7,58.2 C45,40.5 40.5,45 58.2,39.7 C75.8,34.4 92.8,34 120,34 Z',
    fill: '#DFFF00',
  },
  {
    id: 'pg-morph-05-polygon',
    shortName: 'POLYGON',
    file: 'pg-morph-05-polygon.svg',
    anchors: 12,
    cCommands: 12,
    d: 'M120,28 C132.7,36.7 145.3,45.5 158,54.2 C170.2,61.8 182.3,69.4 194.5,77 C190.3,91.3 186.2,105.7 182,120 C189,136 196.1,152 203.1,168 C188.8,175.1 174.4,182.2 160,189.3 C146.7,189.5 133.3,189.8 120,190 C104.3,193.8 88.7,197.6 73,201.4 C66.2,187.3 59.3,173.1 52.5,159 C55.6,146 58.8,133 62,120 C55.4,105 48.7,90 42.1,75 C55.7,68.6 69.4,62.3 83,55.9 C95.3,46.6 107.7,37.3 120,28 Z',
    fill: '#F5F0E8',
  },
] as const;

/**
 * Six acts for the clickable 6-dot progress rail (mapped onto the unified
 * 4-section MasterStage timeline where 0.000–0.318 is Entrance + Shape Lab).
 */
export const FILM_ACTS: readonly FilmActSpec[] = [
  { index: 0, id: 'act-1', label: 'Act 1: Drop and collide', jumpProgress: 0.051 },
  { index: 1, id: 'act-2', label: 'Act 2: Liquid morph', jumpProgress: 0.124 },
  { index: 2, id: 'act-3', label: 'Act 3: Radial expansion', jumpProgress: 0.169 },
  { index: 3, id: 'act-4', label: 'Act 4: Shape becomes type', jumpProgress: 0.21 },
  { index: 4, id: 'act-5', label: 'Act 5: Multiplication', jumpProgress: 0.259 },
  { index: 5, id: 'act-6', label: 'Act 6: Slice and reconstruct', jumpProgress: 0.308 },
] as const;

/**
 * 48-cell edge-to-edge pattern matrix (8 cols x 6 rows desktop/tablet, 4x6 = 24 cells mobile).
 */
const KINDS: readonly MatrixCellSpec['kind'][] = ['circle', 'square', 'triangle', 'diamond'];
export const MATRIX_CELLS: readonly MatrixCellSpec[] = Array.from({ length: 48 }, (_, id) => {
  const row = Math.floor(id / 8);
  const col = id % 8;
  return {
    id,
    row,
    col,
    kind: KINDS[(row + col) % KINDS.length]!,
    mobileVisible: col < 4,
  };
});

/**
 * Six full-height flat-filled geometric strips for Act 6 (Slice & Reconstruct).
 * Zero text on strips so slicing is always visually bold and never unreadable.
 */
export const VERTICAL_SLICES: readonly VerticalSliceSpec[] = [
  { index: 0, bgColor: '#171717', accentColor: '#FF4D00', accentKind: 'circle' },
  { index: 1, bgColor: '#FF4D00', accentColor: '#171717', accentKind: 'rect' },
  { index: 2, bgColor: '#DFFF00', accentColor: '#171717', accentKind: 'triangle' },
  { index: 3, bgColor: '#171717', accentColor: '#FF4FA3', accentKind: 'circle' },
  { index: 4, bgColor: '#FF4FA3', accentColor: '#DFFF00', accentKind: 'rect' },
  { index: 5, bgColor: '#F5F0E8', accentColor: '#7038FF', accentKind: 'triangle' },
] as const;
