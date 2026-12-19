import { gsap } from '@/animations/gsap';

export interface RemixSubTimelineResult {
  readonly timeline: gsap.core.Timeline;
  readonly updateFrame: (localProgress: number) => void;
  readonly cleanup: () => void;
}

/**
 * Scroll envelope sub-timeline for the merged full-screen RemixLab.
 * STRICT OWNERSHIP: only animates `[data-remix-envelope]` and `[data-remix-entry]`.
 * Live window uses hysteresis (enter >= 0.24, exit < 0.18).
 */
export function buildRemixLabSubTimeline(
  stageEl: HTMLElement,
  onLiveChange: (isLive: boolean) => void,
): RemixSubTimelineResult {
  const tl = gsap.timeline();
  const envelope = stageEl.querySelector<HTMLElement>('[data-remix-envelope]');
  const entryNodes = Array.from(stageEl.querySelectorAll<SVGGElement>('[data-remix-entry]'));

  if (envelope) {
    tl.fromTo(
      envelope,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.14, ease: 'power2.out', immediateRender: false },
      0,
    );
  }

  entryNodes.forEach((node, idx) => {
    const ex = Number(node.dataset.entryX ?? 0);
    const ey = Number(node.dataset.entryY ?? 0);
    const er = Number(node.dataset.entryRot ?? 0);
    tl.fromTo(
      node,
      { x: ex, y: ey, rotation: er, autoAlpha: 0 },
      {
        x: 0,
        y: 0,
        rotation: 0,
        autoAlpha: 1,
        duration: 0.18,
        ease: 'power3.out',
        immediateRender: false,
      },
      0.04 + idx * 0.012,
    );
  });

  tl.to({}, { duration: 0.72 }, 0.28);

  let isLive = false;
  const updateFrame = (localProgress: number) => {
    const p = Math.max(0, Math.min(1, localProgress));
    if (!isLive && p >= 0.24) {
      isLive = true;
      stageEl.classList.add('is-remix-live');
      onLiveChange(true);
    } else if (isLive && p < 0.18) {
      isLive = false;
      stageEl.classList.remove('is-remix-live');
      onLiveChange(false);
    }
  };

  const cleanup = () => {
    stageEl.classList.remove('is-remix-live');
    if (isLive) {
      isLive = false;
      onLiveChange(false);
    }
  };

  return { timeline: tl, updateFrame, cleanup };
}
