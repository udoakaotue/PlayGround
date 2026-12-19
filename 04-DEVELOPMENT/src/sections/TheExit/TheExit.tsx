import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';
import { ASSETS } from '@/config/assets';
import { CREATOR_IDENTITY, PROJECT_IDENTITY } from '@/config/project';
import { SOCIAL_LINK_LIST } from '@/config/social';
import { gsap, MOTION_EASE } from '@/animations/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import './TheExit.css';

export interface TheExitProps {
  readonly stageRef: RefObject<HTMLElement | null>;
  readonly isLive: boolean;
}

const WORDMARK_CHARS = Array.from('PLAY//GROUND');

function replayToTop(prefersReducedMotion: boolean): void {
  if (typeof window === 'undefined') return;
  if (prefersReducedMotion) {
    window.scrollTo({ top: 0, behavior: 'auto' });
    window.history.replaceState(null, '', '#enter');
    return;
  }
  const startY = window.scrollY;
  if (startY <= 2) return;
  const duration = 2500;
  const startT = performance.now();
  let cancelled = false;
  const cancel = () => {
    cancelled = true;
  };
  window.addEventListener('wheel', cancel, { once: true, passive: true });
  window.addEventListener('touchstart', cancel, { once: true, passive: true });

  const easeInOutCubic = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const step = (now: number) => {
    if (cancelled) return;
    const progress = Math.min(1, (now - startT) / duration);
    window.scrollTo(0, Math.round(startY * (1 - easeInOutCubic(progress))));
    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      window.removeEventListener('wheel', cancel);
      window.removeEventListener('touchstart', cancel);
      window.history.replaceState(null, '', '#enter');
    }
  };
  requestAnimationFrame(step);
}

/**
 * Section 06 — The Exit.
 * Calm, confident full-screen closing frame echoing the opening PLAY//GROUND wordmark.
 * Pointer pushes wordmark letters away and taps pop them; logo or replay shape eases
 * smoothly back to the top (~2.5s) to replay the film.
 */
export function TheExit({ stageRef, isLive }: TheExitProps) {
  const prefersReducedMotion = useReducedMotion();
  const wordmarkRef = useRef<HTMLHeadingElement>(null);
  const shapesRef = useRef<HTMLDivElement>(null);
  const quickTosRef = useRef<
    Array<{ el: HTMLElement; qx: gsap.QuickToFunc; qy: gsap.QuickToFunc }>
  >([]);

  const activeLinks = SOCIAL_LINK_LIST.filter((link) => link.isConfigured);

  // Quietly drifting cast shapes at rest
  useEffect(() => {
    if (!isLive || prefersReducedMotion || !shapesRef.current) return;
    const shapes = Array.from(shapesRef.current.querySelectorAll<HTMLElement>('[data-exit-drift]'));
    const tweens = shapes.map((el, i) =>
      gsap.to(el, {
        y: (i % 2 === 0 ? -1 : 1) * (12 + i * 3),
        rotation: (i % 2 === 0 ? 1 : -1) * 7,
        duration: 3.6 + i * 0.5,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
      }),
    );
    return () => {
      tweens.forEach((t) => t.kill());
    };
  }, [isLive, prefersReducedMotion]);

  // Set up pointer push quickTo functions strictly on inner interaction wrappers
  useEffect(() => {
    if (!wordmarkRef.current || prefersReducedMotion) return;
    const chars = Array.from(
      wordmarkRef.current.querySelectorAll<HTMLElement>('[data-exit-letter-interact]'),
    );
    quickTosRef.current = chars.map((el) => ({
      el,
      qx: gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' }),
      qy: gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' }),
    }));
    return () => {
      quickTosRef.current = [];
    };
  }, [prefersReducedMotion]);

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (!isLive || prefersReducedMotion) return;
      for (const item of quickTosRef.current) {
        const r = item.el.getBoundingClientRect();
        const cx = r.left + r.width * 0.5;
        const cy = r.top + r.height * 0.5;
        const dx = cx - e.clientX;
        const dy = cy - e.clientY;
        const dist = Math.hypot(dx, dy);
        if (dist < 140 && dist > 1) {
          const push = (1 - dist / 140) * 26;
          item.qx((dx / dist) * push);
          item.qy((dy / dist) * push);
        } else {
          item.qx(0);
          item.qy(0);
        }
      }
    },
    [isLive, prefersReducedMotion],
  );

  const handlePointerLeave = useCallback(() => {
    for (const item of quickTosRef.current) {
      item.qx(0);
      item.qy(0);
    }
  }, []);

  const handleLetterTap = useCallback(
    (el: HTMLElement) => {
      if (prefersReducedMotion) return;
      gsap.fromTo(
        el,
        { scaleX: 1.28, scaleY: 0.76 },
        { scaleX: 1, scaleY: 1, duration: 0.45, ease: MOTION_EASE.elastic, overwrite: 'auto' },
      );
    },
    [prefersReducedMotion],
  );

  return (
    <section
      id="exit"
      ref={stageRef}
      className="pg-exit-stage"
      aria-label="The Exit — Closing Scene"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Quiet drifting cast shapes (flat brand fills, zero strokes/shadows/filters) */}
      <div ref={shapesRef} className="pg-exit-shapes" aria-hidden="true">
        <div className="pg-exit-shape pg-exit-shape--circle" data-exit-drift="true" />
        <div className="pg-exit-shape pg-exit-shape--squircle" data-exit-drift="true" />
        <div className="pg-exit-shape pg-exit-shape--slashes" data-exit-drift="true">
          <span />
          <span />
        </div>
      </div>

      <div className="pg-exit-envelope" data-exit-envelope="true">
        <div className="pg-exit-center">
          {/* Interactive PLAY//GROUND closing wordmark */}
          <h2
            ref={wordmarkRef}
            className="pg-exit-wordmark"
            aria-label={PROJECT_IDENTITY.name}
          >
            {WORDMARK_CHARS.map((ch, i) => {
              const isSlash = ch === '/';
              return (
                <span
                  key={`${ch}-${i}`}
                  className="pg-exit-char-entry"
                  data-exit-letter-entry="true"
                >
                  <span
                    className={`pg-exit-char-interact${isSlash ? ' is-slash' : ''}`}
                    data-exit-letter-interact="true"
                    onClick={(e) => handleLetterTap(e.currentTarget)}
                    aria-hidden="true"
                  >
                    {ch}
                  </span>
                </span>
              );
            })}
          </h2>

          <p className="pg-exit-tagline" data-exit-tagline="true">
            {PROJECT_IDENTITY.tagline}
          </p>

          {/* Large typographic external links as artwork */}
          <nav
            className="pg-exit-links"
            data-exit-links="true"
            aria-label="Creator profile links"
          >
            {activeLinks.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="pg-exit-link"
                aria-label={`${link.label} (opens in a new tab)`}
              >
                <span>{link.label}</span>
                <span className="pg-exit-link-arrow" aria-hidden="true">↗</span>
              </a>
            ))}
          </nav>
        </div>

        {/* Bottom closing bar: attribution logo (replays film) + flat Lime replay shape */}
        <div className="pg-exit-bottom">
          <button
            type="button"
            className="pg-exit-attribution-btn"
            onClick={() => replayToTop(prefersReducedMotion)}
            aria-label="Replay PLAY//GROUND from the beginning — A creative experiment by (Etini)²"
          >
            <img
              src={ASSETS.creatorAttribution.emblemWhite}
              alt="(Etini)²"
              className="pg-exit-emblem"
              width={48}
              height={30}
            />
            <span className="pg-exit-attr-text">{CREATOR_IDENTITY.attributionPrimary}</span>
          </button>

          <button
            type="button"
            className="pg-exit-replay-btn"
            onClick={() => replayToTop(prefersReducedMotion)}
            aria-label="Scroll back to top and replay the film"
          >
            <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </section>
  );
}
