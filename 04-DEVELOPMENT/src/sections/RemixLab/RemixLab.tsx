import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  type TouchEvent,
} from 'react';
import { ASSETS } from '@/config/assets';
import { CREATOR_IDENTITY } from '@/config/project';
import { gsap } from '@/animations/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { playLog, type PlayLogEntry } from '@/state/playLog';
import {
  generateMergedPlayPoster,
  getNextPieceColor,
  getNextVariant,
  getPiecePathData,
  INITIAL_REMIX_SEED,
  SHAPE_VARIANTS,
  snapToPosterGrid,
  type PosterComposition,
  type PosterPiece,
} from './posterGenerator';
import './RemixLab.css';

export interface RemixLabProps {
  readonly stageRef: RefObject<HTMLDivElement | null>;
  readonly isLive: boolean;
}

declare global {
  interface Window {
    __pgInjectPlayLog?: (entries: readonly Omit<PlayLogEntry, 'timestamp'>[], seed?: number) => void;
    __pgGetRemixState?: () => {
      seed: number;
      headline: string;
      pieceCount: number;
      derivedFromLog: boolean;
      logCount: number;
      themeId: string;
    };
  }
}

let seedCursor = INITIAL_REMIX_SEED;

/**
 * Unified Section 05 — "The Whole Screen Is the Poster, and It Is Made From Your Play."
 * Merges Variant B's full-bleed self-composing interactive poster with Variant C's
 * in-memory `playLog` mapping. Section 05's own actions (grow, morph, fling) feed back
 * into the log so every re-compose reflects your entire session.
 *
 * ONE visible control: the flat folded-corner `SAVE` triangle at bottom-right.
 */
export function RemixLab({ stageRef, isLive }: RemixLabProps) {
  const prefersReducedMotion = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const floodGroupRef = useRef<SVGGElement>(null);
  const shutterRef = useRef<HTMLDivElement>(null);
  const hasSyncedEntryRef = useRef(false);

  const [dims, setDims] = useState(() => ({
    w: typeof window !== 'undefined' ? Math.max(320, window.innerWidth) : 1920,
    h: typeof window !== 'undefined' ? Math.max(480, window.innerHeight) : 900,
  }));
  const [composition, setComposition] = useState<PosterComposition>(() =>
    generateMergedPlayPoster(playLog.getEntries(), seedCursor, dims.w, dims.h),
  );
  const [frozen, setFrozen] = useState(false);
  const [growing, setGrowing] = useState<{ x: number; y: number; r: number; fill: string } | null>(
    null,
  );
  const [announcement, setAnnouncement] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const holdTimerRef = useRef<number | null>(null);
  const growRafRef = useRef<number | null>(null);
  const idleFreezeTimerRef = useRef<number | null>(null);
  const dragRef = useRef<{
    pieceId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  const announce = useCallback((msg: string) => setAnnouncement(msg), []);

  // Keep viewBox & composition cleanly locked to actual viewport dimensions (fixes 390x844 bug!)
  useEffect(() => {
    const onResize = () => {
      const w = Math.max(320, window.innerWidth);
      const h = Math.max(480, window.innerHeight);
      setDims({ w, h });
      setComposition(generateMergedPlayPoster(playLog.getEntries(), seedCursor, w, h));
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // First live settle syncs composition freshly from whatever the visitor played in Sections 02–04
  useEffect(() => {
    if (!isLive || hasSyncedEntryRef.current) return;
    hasSyncedEntryRef.current = true;
    setComposition(generateMergedPlayPoster(playLog.getEntries(), seedCursor, dims.w, dims.h));
  }, [isLive, dims.w, dims.h]);

  // Test-only synthetic playLog injection hook (strictly absent from production bundles)
  useEffect(() => {
    if (!import.meta.env.DEV && import.meta.env.VITE_E2E !== '1') return;
    window.__pgInjectPlayLog = (entries, seed) => {
      playLog.replaceAll(entries);
      if (typeof seed === 'number') seedCursor = seed;
      setFrozen(false);
      setComposition(
        generateMergedPlayPoster(playLog.getEntries(), seedCursor, window.innerWidth, window.innerHeight),
      );
    };
    window.__pgGetRemixState = () => ({
      seed: composition.seed,
      headline: composition.headline.text,
      pieceCount: composition.pieces.length,
      derivedFromLog: composition.derivedFromLog,
      logCount: playLog.getEntries().length,
      themeId: composition.themeId,
    });
    return () => {
      delete window.__pgInjectPlayLog;
      delete window.__pgGetRemixState;
    };
  }, [composition]);

  // Subtle ambient drift & breath on all pieces when live, unfrozen, and motion allowed
  useEffect(() => {
    if (!isLive || frozen || prefersReducedMotion || !svgRef.current) return;
    const nodes = Array.from(svgRef.current.querySelectorAll<SVGGElement>('[data-rl-breath]'));
    const tweens = nodes.map((el, i) =>
      gsap.to(el, {
        y: (i % 2 === 0 ? -1 : 1) * (8 + (i % 3) * 5),
        rotation: (i % 2 === 0 ? 1 : -1) * 4,
        duration: 2.9 + (i % 4) * 0.4,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
      }),
    );
    return () => {
      tweens.forEach((t) => t.kill());
    };
  }, [isLive, frozen, prefersReducedMotion, composition.seed, composition.pieces.length]);

  const recompose = useCallback(() => {
    seedCursor += 1;
    const next = generateMergedPlayPoster(playLog.getEntries(), seedCursor, dims.w, dims.h);
    setFrozen(false);

    const cells = floodGroupRef.current
      ? Array.from(floodGroupRef.current.querySelectorAll<SVGRectElement>('rect'))
      : [];

    if (!prefersReducedMotion && cells.length > 0) {
      gsap.killTweensOf(cells);
      gsap.set(cells, { fill: next.theme.bg, scale: 0, transformOrigin: 'center center' });
      gsap
        .timeline()
        .to(cells, {
          scale: 1.04,
          duration: 0.18,
          stagger: { amount: 0.11, from: 'random' },
          ease: 'power2.inOut',
        })
        .add(() => setComposition(next))
        .to(cells, {
          scale: 0,
          duration: 0.2,
          stagger: { amount: 0.11, from: 'edges' },
          ease: 'power2.out',
        });
    } else {
      setComposition(next);
    }
    announce(`Re-composed seed ${seedCursor}`);
  }, [dims.w, dims.h, prefersReducedMotion, announce]);

  const triggerFreeze = useCallback(() => {
    setFrozen(true);
    announce('Frozen');
    if (!prefersReducedMotion && shutterRef.current) {
      gsap.fromTo(
        shutterRef.current,
        { autoAlpha: 0.85 },
        { autoAlpha: 0, duration: 0.28, ease: 'power2.out' },
      );
    }
  }, [prefersReducedMotion, announce]);

  const morphPiece = useCallback(
    (pieceId: string) => {
      setComposition((prev) => {
        const target = prev.pieces.find((p) => p.id === pieceId);
        if (!target) return prev;
        const nextVariant = getNextVariant(target);
        const nextColor = getNextPieceColor(target.fill, prev.theme);
        // Feed Section 05 play right back into the in-memory log!
        playLog.record('remix_morph', {
          color: nextColor,
          form: target.kind === 'shape' ? (nextVariant as PosterPiece['variant'] as 'circle') : undefined,
          nx: target.x / Math.max(1, prev.width),
          ny: target.y / Math.max(1, prev.height),
        });
        return {
          ...prev,
          pieces: prev.pieces.map((p) =>
            p.id === pieceId ? { ...p, variant: nextVariant, fill: nextColor } : p,
          ),
        };
      });
      announce('Morphed');
    },
    [announce],
  );

  const handleSave = useCallback(async () => {
    if (!svgRef.current || isSaving) return;
    setIsSaving(true);
    try {
      const { exportMergedPosterPng } = await import('./posterExporter');
      await exportMergedPosterPng({
        svgEl: svgRef.current,
        filename: `playground-poster-${composition.seed}.png`,
        viewW: dims.w,
        viewH: dims.h,
        attributionTone: composition.theme.attributionTone,
      });
      announce('Saved');
    } catch {
      announce('Save failed');
    } finally {
      setIsSaving(false);
    }
  }, [composition.seed, composition.theme.attributionTone, dims.w, dims.h, isSaving, announce]);

  // Press & hold empty space grows a new flat shape (size follows hold time)
  const handleEmptyPointerDown = useCallback(
    (e: ReactPointerEvent<SVGSVGElement>) => {
      if (!isLive && !prefersReducedMotion) return;
      if ((e.target as Element).closest('[data-rl-piece]')) return;
      if (idleFreezeTimerRef.current) window.clearTimeout(idleFreezeTimerRef.current);
      if (frozen) setFrozen(false);

      const x = e.clientX;
      const y = e.clientY;
      const fill = composition.theme.piecePalette.find((c) => c !== composition.theme.bg) ?? '#FF4D00';
      const startTime = performance.now();

      holdTimerRef.current = window.setTimeout(() => {
        const tick = () => {
          const elapsed = performance.now() - startTime;
          const r = Math.min(Math.min(dims.w, dims.h) * 0.22, 26 + elapsed * 0.14);
          setGrowing({ x, y, r, fill });
          if (elapsed < 1800) growRafRef.current = requestAnimationFrame(tick);
        };
        tick();
      }, 150);
    },
    [isLive, prefersReducedMotion, frozen, composition.theme, dims.w, dims.h],
  );

  const handleEmptyPointerUp = useCallback(() => {
    if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    if (growRafRef.current) cancelAnimationFrame(growRafRef.current);

    if (growing) {
      const snapped = snapToPosterGrid(
        growing.x,
        growing.y,
        180,
        growing.r / 90,
        dims.w,
        dims.h,
        composition.margin,
      );
      const variant = SHAPE_VARIANTS[composition.pieces.length % SHAPE_VARIANTS.length]!;
      const added: PosterPiece = {
        id: `piece-user-${Date.now()}`,
        kind: 'shape',
        variant,
        x: snapped.x,
        y: snapped.y,
        baseSize: 180,
        scale: Number((growing.r / 90).toFixed(2)),
        rotation: 0,
        fill: growing.fill as PosterPiece['fill'],
        zOrder: composition.pieces.length + 1,
        dominant: false,
        entryOffsetX: 0,
        entryOffsetY: 0,
        entryRotate: 0,
      };
      playLog.record('remix_grow', {
        color: added.fill,
        form: variant,
        nx: snapped.x / Math.max(1, dims.w),
        ny: snapped.y / Math.max(1, dims.h),
      });
      setComposition((prev) => ({
        ...prev,
        pieces: [...prev.pieces.slice(-11), added],
      }));
      setGrowing(null);
      announce('Added shape');
    }
  }, [growing, dims.w, dims.h, composition.margin, composition.pieces.length, announce]);

  // Holding still on empty space (~1s hover pause) freezes the frame with a quick shutter flash
  const handleEmptyPointerMove = useCallback(
    (e: ReactPointerEvent<SVGSVGElement>) => {
      if (!isLive || prefersReducedMotion) return;
      if (idleFreezeTimerRef.current) window.clearTimeout(idleFreezeTimerRef.current);
      if ((e.target as Element).closest('[data-rl-piece], [data-rl-save]') || frozen) return;
      idleFreezeTimerRef.current = window.setTimeout(() => {
        triggerFreeze();
      }, 1050);
    },
    [isLive, prefersReducedMotion, frozen, triggerFreeze],
  );

  const handlePiecePointerDown = useCallback(
    (piece: PosterPiece, e: ReactPointerEvent<SVGGElement>) => {
      if (!isLive && !prefersReducedMotion) return;
      e.stopPropagation();
      if (idleFreezeTimerRef.current) window.clearTimeout(idleFreezeTimerRef.current);
      dragRef.current = {
        pieceId: piece.id,
        startX: e.clientX,
        startY: e.clientY,
        origX: piece.x,
        origY: piece.y,
        moved: false,
      };
      (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    },
    [isLive, prefersReducedMotion],
  );

  const handlePiecePointerMove = useCallback(
    (pieceId: string, e: ReactPointerEvent<SVGGElement>) => {
      const d = dragRef.current;
      if (!d || d.pieceId !== pieceId) return;
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (Math.hypot(dx, dy) > 6) d.moved = true;
      setComposition((prev) => ({
        ...prev,
        pieces: prev.pieces.map((p) => (p.id === pieceId ? { ...p, x: d.origX + dx, y: d.origY + dy } : p)),
      }));
    },
    [],
  );

  const handlePiecePointerUp = useCallback(
    (pieceId: string, e: ReactPointerEvent<SVGGElement>) => {
      const d = dragRef.current;
      if (!d || d.pieceId !== pieceId) return;
      dragRef.current = null;
      if (!d.moved) {
        morphPiece(pieceId);
        return;
      }
      const nx = d.origX + (e.clientX - d.startX);
      const ny = d.origY + (e.clientY - d.startY);
      if (nx < -24 || nx > dims.w + 24 || ny < -24 || ny > dims.h + 24) {
        playLog.record('remix_fling', {
          nx: Math.max(0, Math.min(1, nx / Math.max(1, dims.w))),
          ny: Math.max(0, Math.min(1, ny / Math.max(1, dims.h))),
        });
        setComposition((prev) => ({
          ...prev,
          pieces: prev.pieces.filter((p) => p.id !== pieceId),
        }));
        announce('Flung away');
      } else {
        const snapped = snapToPosterGrid(nx, ny, 180, 1, dims.w, dims.h, composition.margin);
        setComposition((prev) => ({
          ...prev,
          pieces: prev.pieces.map((p) => (p.id === pieceId ? { ...p, x: snapped.x, y: snapped.y } : p)),
        }));
        announce('Moved');
      }
    },
    [dims.w, dims.h, composition.margin, morphPiece, announce],
  );

  const handleTouchStart = useCallback(
    (e: TouchEvent<HTMLElement>) => {
      if (e.touches.length === 2) recompose();
    },
    [recompose],
  );

  const handlePieceKey = useCallback(
    (pieceId: string, e: KeyboardEvent<SVGGElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        morphPiece(pieceId);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        triggerFreeze();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        const step = 28;
        setComposition((prev) => ({
          ...prev,
          pieces: prev.pieces.map((p) => {
            if (p.id !== pieceId) return p;
            const s = snapToPosterGrid(
              p.x + (e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0),
              p.y + (e.key === 'ArrowDown' ? step : e.key === 'ArrowUp' ? -step : 0),
              p.baseSize,
              p.scale,
              dims.w,
              dims.h,
              prev.margin,
            );
            return { ...p, x: s.x, y: s.y };
          }),
        }));
        announce('Moved');
      }
    },
    [dims.w, dims.h, morphPiece, triggerFreeze, announce],
  );

  const floodRects = useMemo(() => {
    const cols = 6;
    const rows = 4;
    const cw = dims.w / cols;
    const ch = dims.h / rows;
    const out: Array<{ key: string; x: number; y: number; w: number; h: number }> = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        out.push({ key: `${r}-${c}`, x: c * cw, y: r * ch, w: cw + 1, h: ch + 1 });
      }
    }
    return out;
  }, [dims.w, dims.h]);

  const isNarrow = dims.w < 540;
  const emblemHref =
    composition.theme.attributionTone === 'dark'
      ? ASSETS.creatorAttribution.emblemBlack
      : ASSETS.creatorAttribution.emblemWhite;

  return (
    <section
      id="remix"
      ref={stageRef}
      className="pg-rl-stage"
      data-remix-seed={composition.seed}
      data-remix-theme={composition.themeId}
      data-remix-headline={composition.headline.text}
      data-frozen={frozen ? 'true' : 'false'}
      data-play-derived={composition.derivedFromLog ? 'true' : 'false'}
      style={{ backgroundColor: composition.theme.bg }}
      aria-label="PLAY//GROUND Interactive Full-Screen Poster"
      onDoubleClick={recompose}
      onTouchStart={handleTouchStart}
    >
      <div className="pg-rl-sr-only" role="status" aria-live="polite">
        {announcement}
      </div>

      {/* Visually-hidden keyboard equivalents (reveal clearly only when focused via Tab) */}
      <button type="button" className="pg-rl-kbd-only" onClick={recompose}>
        Re-compose poster
      </button>
      <button type="button" className="pg-rl-kbd-only" onClick={triggerFreeze}>
        {frozen ? 'Resume motion' : 'Freeze frame'}
      </button>

      <div className="pg-rl-envelope" data-remix-envelope="true">
        <svg
          ref={svgRef}
          className="pg-rl-svg"
          viewBox={`0 0 ${dims.w} ${dims.h}`}
          width={dims.w}
          height={dims.h}
          role="application"
          aria-label={`Full-screen poster built from your play. Headline ${composition.headline.text}. Double-click to re-compose.`}
          onPointerDown={handleEmptyPointerDown}
          onPointerUp={handleEmptyPointerUp}
          onPointerCancel={handleEmptyPointerUp}
          onPointerMove={handleEmptyPointerMove}
        >
          <defs>
            <pattern id="pg-rl-halftone" width="28" height="28" patternUnits="userSpaceOnUse">
              <circle cx="7" cy="7" r="2.2" fill={composition.theme.textureColor} fillOpacity="0.09" />
              <circle cx="21" cy="21" r="1.6" fill={composition.theme.textureColor} fillOpacity="0.07" />
            </pattern>
            <pattern id="pg-rl-grain" width="34" height="34" patternUnits="userSpaceOnUse">
              <rect x="4" y="6" width="2" height="2" fill={composition.theme.textureColor} fillOpacity="0.08" />
              <rect x="22" y="18" width="2" height="2" fill={composition.theme.textureColor} fillOpacity="0.07" />
            </pattern>
            <pattern id="pg-rl-grid" width="44" height="44" patternUnits="userSpaceOnUse">
              <circle cx="22" cy="22" r="1.5" fill={composition.theme.textureColor} fillOpacity="0.1" />
            </pattern>
          </defs>

          <rect x="0" y="0" width={dims.w} height={dims.h} fill={composition.theme.bg} />
          <rect
            x="0"
            y="0"
            width={dims.w}
            height={dims.h}
            fill={
              composition.texture === 'halftone-dots'
                ? 'url(#pg-rl-halftone)'
                : composition.texture === 'micro-grain'
                  ? 'url(#pg-rl-grain)'
                  : 'url(#pg-rl-grid)'
            }
            pointerEvents="none"
          />

          {/* Pieces: outer entry wrapper owned by ScrollTrigger; inner owned by play */}
          {composition.pieces.map((piece) => {
            const paths = getPiecePathData(piece.variant);
            const sc = (piece.baseSize * piece.scale) / 200;
            return (
              <g
                key={piece.id}
                data-remix-entry={piece.id}
                data-entry-x={piece.entryOffsetX}
                data-entry-y={piece.entryOffsetY}
                data-entry-rot={piece.entryRotate}
              >
                <g
                  className="pg-rl-piece"
                  data-rl-piece={piece.id}
                  tabIndex={isLive || prefersReducedMotion ? 0 : -1}
                  role="button"
                  aria-label={`${piece.dominant ? 'Dominant ' : ''}${piece.variant}. Click or Enter to morph, drag off edge to fling.`}
                  transform={`translate(${piece.x}, ${piece.y})`}
                  onPointerDown={(e) => handlePiecePointerDown(piece, e)}
                  onPointerMove={(e) => handlePiecePointerMove(piece.id, e)}
                  onPointerUp={(e) => handlePiecePointerUp(piece.id, e)}
                  onKeyDown={(e) => handlePieceKey(piece.id, e)}
                >
                  <g data-rl-breath="true">
                    <g transform={`rotate(${piece.rotation}) scale(${sc}) translate(-100, -100)`}>
                      {paths.map((d, di) => (
                        <path key={di} d={d} fill={piece.fill} />
                      ))}
                    </g>
                  </g>
                </g>
              </g>
            );
          })}

          {growing && (
            <circle cx={growing.x} cy={growing.y} r={growing.r} fill={growing.fill} pointerEvents="none" />
          )}

          {/* Headline scaled & clamped cleanly inside viewport */}
          <text
            x={composition.headline.x}
            y={composition.headline.y}
            textAnchor={composition.headline.align}
            dominantBaseline="central"
            fill={composition.theme.headlineColor}
            fontFamily="'Syne', sans-serif"
            fontWeight="800"
            fontSize={composition.headline.fontSize}
            letterSpacing="-0.03em"
            pointerEvents="none"
          >
            {composition.headline.text}
          </text>

          {/* Locked bottom-left attribution clear of folded-corner SAVE */}
          <g data-remix-attribution="true" pointerEvents="none">
            <image
              data-attribution-emblem="true"
              href={emblemHref}
              x={isNarrow ? 16 : 36}
              y={dims.h - (isNarrow ? 48 : 66)}
              width={isNarrow ? '34' : '52'}
              height={isNarrow ? '22' : '33'}
              preserveAspectRatio="xMidYMid meet"
            />
            <text
              x={isNarrow ? 58 : 100}
              y={dims.h - (isNarrow ? 36 : 49)}
              textAnchor="start"
              dominantBaseline="central"
              fill={composition.theme.attributionColor}
              fontFamily="'Plus Jakarta Sans', sans-serif"
              fontWeight="600"
              fontSize={isNarrow ? '11' : '16'}
            >
              {CREATOR_IDENTITY.attributionPrimary}
            </text>
          </g>

          {/* Grid-cell colour flood overlay on double-click/re-compose (excluded from PNG export) */}
          <g ref={floodGroupRef} data-export-exclude="true" pointerEvents="none">
            {floodRects.map((cell) => (
              <rect
                key={cell.key}
                x={cell.x}
                y={cell.y}
                width={cell.w}
                height={cell.h}
                fill={composition.theme.bg}
                transform="scale(0)"
              />
            ))}
          </g>
        </svg>

        <div ref={shutterRef} className="pg-rl-shutter" aria-hidden="true" />

        {/* ONE visible artwork-integrated control: flat folded-corner SAVE triangle */}
        <button
          type="button"
          data-rl-save="true"
          className="pg-rl-corner-save"
          onClick={handleSave}
          disabled={isSaving}
          aria-label="Save full-screen poster as PNG"
          style={{
            borderBottomColor: composition.theme.headlineColor,
            color: composition.theme.bg,
          }}
        >
          <span>SAVE</span>
        </button>
      </div>
    </section>
  );
}
