import { useRef, useState } from 'react';
import { Container } from '@/components/layout/Container';
import { ASSETS } from '@/config/assets';
import { useGSAP } from '@/animations/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import {
  initEntranceMotion,
  triggerShapeSquish,
  type EntranceMotionCleanup,
} from './EntranceAnimations';
import './Entrance.css';

export function Entrance() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const motionCtrlRef = useRef<EntranceMotionCleanup | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [liveStatus, setLiveStatus] = useState<string>('');

  useGSAP(
    () => {
      if (!sectionRef.current) return;
      const controller = initEntranceMotion(sectionRef.current);
      motionCtrlRef.current = controller;
      return () => {
        controller.revert();
        motionCtrlRef.current = null;
      };
    },
    { scope: sectionRef },
  );

  const handleExploreClick = () => {
    window.history.replaceState(null, '', '#play');
    window.dispatchEvent(
      new CustomEvent('pg:navigate-section', {
        detail: { sectionId: 'play', smooth: !prefersReducedMotion },
      }),
    );
    setLiveStatus('Entered Shape Laboratory.');
  };

  const handleShapeClick = (label: string, el: HTMLButtonElement) => {
    triggerShapeSquish(el, prefersReducedMotion);
    setLiveStatus(`${label} bounced.`);
  };

  return (
    <section
      ref={sectionRef}
      id="enter"
      className="pg-entrance pg-surface-paper pg-texture-paper"
      aria-labelledby="pg-entrance-heading"
    >
      <Container className="pg-entrance-inner">
        <div className="pg-grid pg-entrance-grid">
          {/* Left Asymmetric Display Anchor */}
          <div className="pg-entrance-copy">
            <h1 id="pg-entrance-heading" className="pg-hero-title pg-entrance-title">
              <span className="pg-entrance-mask">
                <span className="pg-entrance-mask-line" data-anim="mask-line">
                  PLAY
                  <span className="pg-entrance-slash" data-anim="wordmark-slash">
                    //
                  </span>
                </span>
              </span>
              <span className="pg-entrance-mask">
                <span className="pg-entrance-mask-line" data-anim="mask-line">
                  GROUND
                </span>
              </span>
            </h1>

            <p className="pg-entrance-tagline">
              <span className="pg-entrance-mask">
                <span className="pg-entrance-mask-line" data-anim="mask-line">
                  DESIGNED TO MOVE.
                </span>
              </span>
              <span className="pg-entrance-mask">
                <span className="pg-entrance-mask-line" data-anim="mask-line">
                  BUILT TO PLAY.
                </span>
              </span>
            </p>

            <p className="pg-lead pg-entrance-lead" data-anim="fade-up">
              An interactive space for movement, typography and visual experimentation.
            </p>

            <div className="pg-entrance-actions" data-anim="fade-up">
              <button
                type="button"
                className="pg-btn pg-btn--primary pg-ui-label"
                onClick={handleExploreClick}
              >
                <span>EXPLORE PLAYGROUND</span>
                <svg
                  className="pg-btn-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="square"
                  aria-hidden="true"
                >
                  <line x1="6" y1="18" x2="18" y2="6" />
                  <polyline points="9,6 18,6 18,15" />
                </svg>
              </button>
            </div>
          </div>

          {/* Right Clean Interactive Kinetic Shape Card (Artwork & Clickable Only) */}
          <div className="pg-entrance-stage-wrap">
            <div
              ref={stageRef}
              className="pg-entrance-stage"
              role="region"
              aria-label="Interactive 2D geometric shape stage"
            >
              <div className="pg-stage-drift-layer" data-anim="pointer-drift">
                <button
                  type="button"
                  className="pg-stage-shape-btn pg-stage-shape--triangle"
                  data-anim="stage-shape"
                  data-float="true"
                  aria-label="Bounce pink triangle"
                  onClick={(e) => handleShapeClick('Pink triangle', e.currentTarget)}
                >
                  <svg viewBox="0 0 120 120" aria-hidden="true">
                    <polygon points="60,12 110,104 10,104" fill="#FF4FA3" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="pg-stage-shape-btn pg-stage-shape--circle"
                  data-anim="stage-shape"
                  data-float="true"
                  data-hero-anchor="orange-circle"
                  aria-label="Bounce orange circle"
                  onClick={(e) => handleShapeClick('Orange circle', e.currentTarget)}
                >
                  <svg viewBox="0 0 160 160" aria-hidden="true">
                    <circle cx="80" cy="80" r="76" fill="#FF4D00" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="pg-stage-shape-btn pg-stage-shape--slashes"
                  data-anim="stage-shape"
                  aria-label="Bounce double slash mark"
                  onClick={(e) => handleShapeClick('Double slash', e.currentTarget)}
                >
                  <img src={ASSETS.shapes.primitives.slashBlock} alt="" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  className="pg-stage-shape-btn pg-stage-shape--square"
                  data-anim="stage-shape"
                  data-float="true"
                  aria-label="Bounce lime square"
                  onClick={(e) => handleShapeClick('Lime square', e.currentTarget)}
                >
                  <svg viewBox="0 0 120 120" aria-hidden="true">
                    <rect x="8" y="8" width="104" height="104" fill="#DFFF00" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="pg-stage-shape-btn pg-stage-shape--purple"
                  data-anim="stage-shape"
                  data-float="true"
                  aria-label="Bounce purple star"
                  onClick={(e) => handleShapeClick('Purple star', e.currentTarget)}
                >
                  <svg viewBox="0 0 240 240" aria-hidden="true">
                    <path
                      d="M120,24 C127.7,42.7 135.3,61.4 143,80.2 C163,77.4 183.1,74.7 203.1,72 C190.8,88 178.4,104 166,120 C178.4,136 190.8,152 203.1,168 C183.1,165.3 163,162.6 143,159.8 C135.3,178.6 127.7,197.3 120,216 C112.3,197.3 104.7,178.6 97,159.8 C77,162.6 56.9,165.3 36.9,168 C49.2,152 61.6,136 74,120 C61.6,104 49.2,88 36.9,72 C56.9,74.7 77,77.4 97,80.2 C104.7,61.4 112.3,42.7 120,24 Z"
                      fill="#7038FF"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {liveStatus}
        </p>
      </Container>
    </section>
  );
}
