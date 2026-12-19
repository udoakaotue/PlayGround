import type { BrandHex, ShapeVariantId } from '@/sections/RemixLab/posterGenerator';

export type PlayEventType =
  | 'letter_interact'
  | 'experiment_interact'
  | 'shape_flick'
  | 'color_land'
  | 'fold_cycle'
  | 'scroll_pace'
  | 'remix_grow'
  | 'remix_morph'
  | 'remix_fling';

export interface PlayLogEntry {
  readonly type: PlayEventType;
  readonly verb?: string;
  readonly color?: BrandHex;
  readonly form?: ShapeVariantId;
  readonly nx: number; // normalised viewport X [0..1]
  readonly ny: number; // normalised viewport Y [0..1]
  readonly value?: number;
  readonly timestamp: number;
}

const MAX_ENTRIES = 160;
const BRAND_HEXES: readonly BrandHex[] = [
  '#FF4D00',
  '#DFFF00',
  '#7038FF',
  '#FF4FA3',
  '#F5F0E8',
  '#171717',
];

const entries: PlayLogEntry[] = [];
let attached = false;
let lastScrollTime = 0;
let lastScrollY = 0;

function normalizeHex(raw: string | null | undefined): BrandHex | undefined {
  if (!raw) return undefined;
  const upper = raw.trim().toUpperCase();
  if ((BRAND_HEXES as readonly string[]).includes(upper)) return upper as BrandHex;
  const m = upper.match(/^RGB\((\d+),\s*(\d+),\s*(\d+)\)$/);
  if (!m) return undefined;
  const toHex = (n: string) => Number(n).toString(16).padStart(2, '0').toUpperCase();
  const hex = `#${toHex(m[1]!)}${toHex(m[2]!)}${toHex(m[3]!)}`;
  return (BRAND_HEXES as readonly string[]).includes(hex) ? (hex as BrandHex) : undefined;
}

function detectVerbFromTarget(target: EventTarget | null): string | undefined {
  if (!(target instanceof Element)) return undefined;
  const expScene = target.closest('[data-exp-scene]');
  if (expScene) {
    const idx = Number(expScene.getAttribute('data-exp-scene'));
    const verbs = ['STRETCH.', 'ORBIT.', 'SHIFT.', 'FIELD.', 'DROP.', 'FLIP.', 'MORPH.'];
    return verbs[idx];
  }
  const typeBeat = target.closest('[data-t]');
  if (typeBeat) {
    const t = typeBeat.getAttribute('data-t');
    if (t === 'beat-move') return 'MOVE IT.';
    if (t === 'beat-break') return 'BREAK IT.';
    if (t === 'beat-play') return 'PLAY WITH IT';
    if (t === 'beat-echo') return 'MOTION.';
    if (t === 'beat-window') return 'TYPE.';
  }
  if (target.closest('[data-cast]')) return 'SHAPE LAB.';
  return undefined;
}

/**
 * Tiny in-memory interaction log for RemixLab Variant C ("Your Play, Printed").
 * Never persisted to localStorage, never transmitted anywhere, cleared on reload.
 */
export const playLog = {
  record(
    type: PlayEventType,
    payload: {
      verb?: string;
      color?: BrandHex;
      form?: ShapeVariantId;
      nx?: number;
      ny?: number;
      value?: number;
    } = {},
  ): void {
    const entry: PlayLogEntry = {
      type,
      verb: payload.verb,
      color: payload.color,
      form: payload.form,
      nx: Math.max(0, Math.min(1, payload.nx ?? 0.5)),
      ny: Math.max(0, Math.min(1, payload.ny ?? 0.5)),
      value: payload.value,
      timestamp: Date.now(),
    };
    entries.push(entry);
    if (entries.length > MAX_ENTRIES) {
      entries.shift();
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('pg:playlog-updated'));
    }
  },

  /** Replace entries in memory (used by synthetic play-profile test harness only). */
  replaceAll(nextEntries: readonly Omit<PlayLogEntry, 'timestamp'>[]): void {
    entries.length = 0;
    const now = Date.now();
    for (const item of nextEntries.slice(-MAX_ENTRIES)) {
      entries.push({ ...item, timestamp: now });
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('pg:playlog-updated'));
    }
  },

  getEntries(): readonly PlayLogEntry[] {
    return entries;
  },

  clear(): void {
    entries.length = 0;
  },

  /**
   * Attaches passive window-level delegation listeners so Sections 01–04 remain
   * 100% untouched (zero behavioural or timeline impact).
   */
  attachPassiveListeners(): () => void {
    if (typeof window === 'undefined' || attached) {
      return () => {};
    }
    attached = true;

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (!target || target.closest('#remix')) return;
      const nx = e.clientX / Math.max(1, window.innerWidth);
      const ny = e.clientY / Math.max(1, window.innerHeight);
      const verb = detectVerbFromTarget(target);
      const svgFill = target.getAttribute('fill');
      const color =
        normalizeHex(svgFill) ?? normalizeHex(getComputedStyle(target).backgroundColor);

      if (target.closest('[data-cast]')) {
        playLog.record('shape_flick', { verb: 'SHAPE LAB.', color, nx, ny });
      } else if (target.closest('[data-t-drag], [data-t-break], [data-t-toy], [data-t-flick]')) {
        playLog.record('letter_interact', { verb, color, nx, ny });
      } else if (target.closest('[data-exp-scene]')) {
        playLog.record('experiment_interact', { verb, color, nx, ny });
      }
      if (color) {
        playLog.record('color_land', { verb, color, nx, ny });
      }
    };

    const onScroll = () => {
      const now = performance.now();
      if (now - lastScrollTime < 220) return;
      const y = window.scrollY;
      const vel = Math.abs(y - lastScrollY) / Math.max(16, now - lastScrollTime);
      lastScrollY = y;
      lastScrollTime = now;
      if (vel > 0.35) {
        playLog.record('scroll_pace', { value: Number(vel.toFixed(2)), nx: 0.5, ny: 0.5 });
      }
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true, capture: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', onPointerDown, { capture: true });
      window.removeEventListener('scroll', onScroll);
      attached = false;
    };
  },
};
