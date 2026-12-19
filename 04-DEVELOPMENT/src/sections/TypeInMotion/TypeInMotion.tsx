import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { Draggable, gsap, registerGsapPlugins } from '@/animations/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { TypeStage } from './TypeStage';
import './TypeInMotion.css';

export interface TypeInMotionProps {
  stageRef: RefObject<HTMLDivElement | null>;
  activeBeat: number;
  railVisible: boolean;
  onJumpToBeat: (beatIndex: number) => void;
}

const REDUCED_PLAY_PALETTE = ['#DFFF00', '#F5F0E8', '#FF4D00', '#FF4FA3', '#171717'] as const;
const REDUCED_BREAK_CHARS = ['B', 'R', 'E', 'A', 'K', ' ', 'I', 'T', '.'] as const;
const REDUCED_PLAY_CHARS = ['P', 'L', 'A', 'Y', ' ', 'W', 'I', 'T', 'H', ' ', 'I', 'T', '.'] as const;
const REDUCED_MOVE_CHARS = ['M', 'O', 'V', 'E', ' ', 'I', 'T', '.'] as const;

/**
 * Section 03 — Type in Motion (Stacked Full-Viewport Layer inside MasterStage).
 * Entry uses the live Codrops 12-strip (`8` tablet / `6` mobile) SVG mask blinds.
 * Under `prefers-reduced-motion: reduce`, renders 5 designed static compositions
 * with reduced-motion-safe interactions (drag without inertia, flash/colour swap).
 */
export function TypeInMotion({
  stageRef,
  activeBeat,
  railVisible,
  onJumpToBeat,
}: TypeInMotionProps) {
  const prefersReducedMotion = useReducedMotion();
  const reducedMoveRef = useRef<HTMLDivElement>(null);
  const [flashedBreakIdx, setFlashedBreakIdx] = useState<number | null>(null);
  const [playColors, setPlayColors] = useState<Record<number, number>>({});
  const [echoShift, setEchoShift] = useState<number>(0);
  const [windowDotCount, setWindowDotCount] = useState<number>(0);

  // Reduced-motion MOVE IT: drag without inertia
  useEffect(() => {
    if (!prefersReducedMotion || !reducedMoveRef.current) return;
    registerGsapPlugins();
    const chars = Array.from(
      reducedMoveRef.current.querySelectorAll<HTMLElement>('[data-rm-drag]'),
    );
    const instances = Draggable.create(chars, {
      type: 'x,y',
      inertia: false,
      bounds: reducedMoveRef.current,
    });
    return () => {
      instances.forEach((d) => d.kill());
      gsap.set(chars, { clearProps: 'transform' });
    };
  }, [prefersReducedMotion]);

  const handleReducedBreakClick = useCallback((idx: number) => {
    setFlashedBreakIdx(idx);
    window.setTimeout(() => {
      setFlashedBreakIdx((curr) => (curr === idx ? null : curr));
    }, 220);
  }, []);

  const handleReducedPlayClick = useCallback((idx: number) => {
    setPlayColors((prev) => ({
      ...prev,
      [idx]: ((prev[idx] ?? 0) + 1) % REDUCED_PLAY_PALETTE.length,
    }));
  }, []);

  const handleReducedEchoClick = useCallback(() => {
    setEchoShift((prev) => (prev === 0 ? 18 : prev === 18 ? -18 : 0));
  }, []);

  const handleReducedWindowClick = useCallback(() => {
    setWindowDotCount((prev) => (prev >= 12 ? 1 : prev + 1));
  }, []);

  return (
    <section id="type" className="pg-type-section" aria-labelledby="pg-type-heading">
      <TypeStage
        stageRef={stageRef}
        activeBeat={activeBeat}
        railVisible={railVisible}
        onJumpToBeat={onJumpToBeat}
      />

      {/* Reduced-Motion Alternative: Five Designed Static Typography Compositions */}
      <div className="pg-type-reduced" aria-label="Type in Motion static compositions">
        <div
          ref={reducedMoveRef}
          className="pg-type-reduced-panel pg-type-reduced-panel--ink"
          data-reduced-type="0"
        >
          <span
            className="pg-type-reduced-word pg-type-reduced-word--paper"
            role="heading"
            aria-level={3}
            aria-label="MOVE IT."
          >
            {REDUCED_MOVE_CHARS.map((ch, idx) =>
              ch === ' ' ? (
                <span key={idx} className="pg-type-reduced-space" aria-hidden="true" />
              ) : (
                <span
                  key={idx}
                  data-rm-drag={idx}
                  className="pg-type-reduced-drag"
                  aria-hidden="true"
                >
                  {ch === 'O' ? <span className="pg-type-reduced-o" /> : ch}
                </span>
              ),
            )}
          </span>
        </div>

        <div className="pg-type-reduced-panel pg-type-reduced-panel--paper" data-reduced-type="1">
          <span
            className="pg-type-reduced-word pg-type-reduced-word--ink"
            role="heading"
            aria-level={3}
            aria-label="BREAK IT."
          >
            {REDUCED_BREAK_CHARS.map((ch, idx) =>
              ch === ' ' ? (
                <span key={idx} className="pg-type-reduced-space" aria-hidden="true" />
              ) : (
                <span
                  key={idx}
                  className={`pg-type-reduced-tap ${flashedBreakIdx === idx ? 'is-flashed' : ''}`}
                  aria-hidden="true"
                  onClick={() => handleReducedBreakClick(idx)}
                >
                  {ch === '.' ? <span className="pg-type-reduced-dot" /> : ch}
                </span>
              ),
            )}
          </span>
        </div>

        <div className="pg-type-reduced-panel pg-type-reduced-panel--purple" data-reduced-type="2">
          <span
            className="pg-type-reduced-word pg-type-reduced-word--lime"
            role="heading"
            aria-level={3}
            aria-label="PLAY WITH IT."
          >
            {REDUCED_PLAY_CHARS.map((ch, idx) =>
              ch === ' ' ? (
                <span key={idx} className="pg-type-reduced-space" aria-hidden="true" />
              ) : (
                <span
                  key={idx}
                  className="pg-type-reduced-tap"
                  style={{
                    color: REDUCED_PLAY_PALETTE[playColors[idx] ?? 0],
                  }}
                  aria-hidden="true"
                  onClick={() => handleReducedPlayClick(idx)}
                >
                  {ch}
                </span>
              ),
            )}
          </span>
        </div>

        <div className="pg-type-reduced-panel pg-type-reduced-panel--ink" data-reduced-type="3">
          <div
            className="pg-type-reduced-echo"
            role="heading"
            aria-level={3}
            aria-label="MOTION"
            onClick={handleReducedEchoClick}
          >
            <span
              style={{ color: '#7038FF', transform: `translate(${-18 - echoShift}px, -12px)` }}
              aria-hidden="true"
            >
              MOTION
            </span>
            <span
              style={{ color: '#FF4FA3', transform: `translate(${-12 - echoShift * 0.66}px, -8px)` }}
              aria-hidden="true"
            >
              MOTION
            </span>
            <span
              style={{ color: '#FF4D00', transform: `translate(${-6 - echoShift * 0.33}px, -4px)` }}
              aria-hidden="true"
            >
              MOTION
            </span>
            <span
              className="is-front"
              style={{ transform: `translateX(${echoShift}px)` }}
              aria-hidden="true"
            >
              MOTION
            </span>
          </div>
        </div>

        <div
          className="pg-type-reduced-panel pg-type-reduced-panel--paper"
          data-reduced-type="4"
          onClick={handleReducedWindowClick}
        >
          <span
            className="pg-type-reduced-word pg-type-reduced-word--purple"
            style={{
              color:
                REDUCED_PLAY_PALETTE[windowDotCount % REDUCED_PLAY_PALETTE.length] === '#F5F0E8'
                  ? '#7038FF'
                  : REDUCED_PLAY_PALETTE[windowDotCount % REDUCED_PLAY_PALETTE.length],
            }}
          >
            TYPE.
          </span>
        </div>
      </div>
    </section>
  );
}
