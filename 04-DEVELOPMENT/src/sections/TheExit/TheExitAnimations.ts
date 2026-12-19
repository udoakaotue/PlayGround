import { gsap } from '@/animations/gsap';

export interface ExitSubTimelineResult {
  readonly timeline: gsap.core.Timeline;
  readonly updateFrame: (localProgress: number) => void;
  readonly cleanup: () => void;
}

/**
 * Section 06 (The Exit) scroll envelope sub-timeline.
 * STRICT OWNERSHIP: only animates `[data-exit-envelope]`, `[data-exit-letter-entry]`,
 * `[data-exit-tagline]`, and `[data-exit-links]`.
 * Hysteresis gates pointer interactivity (`enter >= 0.25`, `exit < 0.18`).
 */
export function buildExitSubTimeline(
  stageEl: HTMLElement,
  onLiveChange: (isLive: boolean) => void,
): ExitSubTimelineResult {
  const tl = gsap.timeline();
  const envelope = stageEl.querySelector<HTMLElement>('[data-exit-envelope]');
  const letterEntries = Array.from(stageEl.querySelectorAll<HTMLElement>('[data-exit-letter-entry]'));
  const tagline = stageEl.querySelector<HTMLElement>('[data-exit-tagline]');
  const links = stageEl.querySelector<HTMLElement>('[data-exit-links]');

  if (envelope) {
    tl.fromTo(
      envelope,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.12, ease: 'power2.out', immediateRender: false },
      0,
    );
  }

  if (letterEntries.length > 0) {
    tl.fromTo(
      letterEntries,
      { yPercent: 48, autoAlpha: 0, scale: 0.84 },
      {
        yPercent: 0,
        autoAlpha: 1,
        scale: 1,
        duration: 0.26,
        stagger: 0.018,
        ease: 'back.out(1.6)',
        immediateRender: false,
      },
      0.06,
    );
  }

  if (tagline) {
    tl.fromTo(
      tagline,
      { y: 20, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.18, ease: 'power2.out', immediateRender: false },
      0.24,
    );
  }

  if (links) {
    tl.fromTo(
      links,
      { y: 24, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.2, ease: 'power2.out', immediateRender: false },
      0.3,
    );
  }

  tl.to({}, { duration: 0.5 }, 0.5);

  let isLive = false;
  const updateFrame = (localProgress: number) => {
    const p = Math.max(0, Math.min(1, localProgress));
    if (!isLive && p >= 0.25) {
      isLive = true;
      stageEl.classList.add('is-exit-live');
      onLiveChange(true);
    } else if (isLive && p < 0.18) {
      isLive = false;
      stageEl.classList.remove('is-exit-live');
      onLiveChange(false);
    }
  };

  const cleanup = () => {
    stageEl.classList.remove('is-exit-live');
    if (isLive) {
      isLive = false;
      onLiveChange(false);
    }
  };

  return { timeline: tl, updateFrame, cleanup };
}
