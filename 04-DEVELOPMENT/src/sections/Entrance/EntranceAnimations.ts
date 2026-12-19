import {
  gsap,
  MOTION_DURATION,
  MOTION_EASE,
  NO_PREFERENCE_MOTION_QUERY,
  REDUCED_MOTION_QUERY,
} from '@/animations/gsap';

export interface EntranceMotionCleanup {
  revert: () => void;
  replayStageBounce: () => void;
}

/**
 * Orchestrates Section 01 (The Entrance) GSAP choreography following
 * 02-DESIGN/MOTION-SPECIFICATIONS.md (ANIM-S01-01 & ANIM-S01-02).
 *
 * Strictly gated by gsap.matchMedia() for prefers-reduced-motion.
 */
export function initEntranceMotion(root: HTMLElement): EntranceMotionCleanup {
  const mm = gsap.matchMedia();
  let idleTweens: gsap.core.Tween[] = [];
  let intersectionObserver: IntersectionObserver | null = null;
  let pointerMoveHandler: ((e: PointerEvent) => void) | null = null;

  mm.add(NO_PREFERENCE_MOTION_QUERY, () => {
    const maskLines = root.querySelectorAll<HTMLElement>('[data-anim="mask-line"]');
    const slashEl = root.querySelector<HTMLElement>('[data-anim="wordmark-slash"]');
    const fadeUps = root.querySelectorAll<HTMLElement>('[data-anim="fade-up"]');
    const stageShapes = root.querySelectorAll<HTMLElement>('[data-anim="stage-shape"]');
    const viewfinderCorners = root.querySelectorAll<HTMLElement>('[data-anim="vf-corner"]');

    // ANIM-S01-01: Crisp, interruptible ~800ms hero entrance choreography
    const tl = gsap.timeline({
      defaults: { ease: MOTION_EASE.entrance },
    });

    if (maskLines.length > 0) {
      tl.from(maskLines, {
        yPercent: 110,
        duration: MOTION_DURATION.emphasised,
        stagger: 0.055,
        clearProps: 'transform',
      });
    }

    if (slashEl) {
      tl.from(
        slashEl,
        {
          rotate: -12,
          scale: 0.84,
          opacity: 0,
          duration: MOTION_DURATION.emphasised,
          ease: MOTION_EASE.expressive,
          clearProps: 'transform,opacity',
        },
        '<0.08',
      );
    }

    if (fadeUps.length > 0) {
      tl.from(
        fadeUps,
        {
          y: 18,
          opacity: 0,
          duration: MOTION_DURATION.standard,
          ease: MOTION_EASE.expressive,
          stagger: 0.06,
          clearProps: 'transform,opacity',
        },
        '-=0.32',
      );
    }

    if (viewfinderCorners.length > 0) {
      tl.from(
        viewfinderCorners,
        {
          scale: 0.7,
          opacity: 0,
          duration: MOTION_DURATION.fast,
          ease: MOTION_EASE.standard,
          stagger: 0.03,
          clearProps: 'transform,opacity',
        },
        '-=0.35',
      );
    }

    if (stageShapes.length > 0) {
      tl.from(
        stageShapes,
        {
          x: 28,
          scale: 0.88,
          opacity: 0,
          duration: MOTION_DURATION.emphasised,
          ease: MOTION_EASE.expressive,
          stagger: 0.065,
          clearProps: 'transform,opacity',
        },
        '-=0.4',
      );
    }

    // ANIM-S01-02: Gentle GPU-composited idle float, paused offscreen via IntersectionObserver
    const floatTargets = root.querySelectorAll<HTMLElement>('[data-float="true"]');
    idleTweens = Array.from(floatTargets).map((el, index) => {
      const yOffset = index % 2 === 0 ? -7 : 7;
      const rot = index % 2 === 0 ? 2.2 : -2.2;
      return gsap.to(el, {
        y: yOffset,
        rotation: rot,
        duration: 4.6 + index * 0.75,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        delay: 0.7 + index * 0.15,
      });
    });

    if ('IntersectionObserver' in window && idleTweens.length > 0) {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((entry) => entry.isIntersecting);
          idleTweens.forEach((tw) => (visible ? tw.play() : tw.pause()));
        },
        { threshold: 0.05 },
      );
      intersectionObserver.observe(root);
    }

    // Subtle pointer-responsive drift strictly on fine-pointer hover devices
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (finePointer) {
      const stageLayer = root.querySelector<HTMLElement>('[data-anim="pointer-drift"]');

      if (stageLayer) {
        const quickX = gsap.quickTo(stageLayer, 'x', {
          duration: 0.4,
          ease: MOTION_EASE.standard,
        });
        const quickY = gsap.quickTo(stageLayer, 'y', {
          duration: 0.4,
          ease: MOTION_EASE.standard,
        });

        pointerMoveHandler = (event: PointerEvent) => {
          const rect = root.getBoundingClientRect();
          const relX = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
          const relY = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;

          quickX(Math.max(-14, Math.min(14, relX * 26)));
          quickY(Math.max(-12, Math.min(12, relY * 22)));
        };

        root.addEventListener('pointermove', pointerMoveHandler, { passive: true });
      }
    }

    return () => {
      if (pointerMoveHandler) {
        root.removeEventListener('pointermove', pointerMoveHandler);
        pointerMoveHandler = null;
      }
      intersectionObserver?.disconnect();
      intersectionObserver = null;
      idleTweens.forEach((tw) => tw.kill());
      idleTweens = [];
    };
  });

  // Explicit reduced-motion guarantee: ensure zero hidden elements
  mm.add(REDUCED_MOTION_QUERY, () => {
    const allTargets = root.querySelectorAll<HTMLElement>(
      '[data-anim="mask-line"], [data-anim="wordmark-slash"], [data-anim="fade-up"], [data-anim="stage-shape"], [data-anim="vf-corner"]',
    );
    gsap.set(allTargets, { clearProps: 'all', opacity: 1 });
  });

  const replayStageBounce = () => {
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    const shapes = root.querySelectorAll<HTMLElement>('[data-anim="stage-shape"]');
    gsap.fromTo(
      shapes,
      { scaleX: 1.12, scaleY: 0.88 },
      {
        scaleX: 1,
        scaleY: 1,
        duration: MOTION_DURATION.standard,
        ease: MOTION_EASE.elastic,
        stagger: 0.05,
        overwrite: 'auto',
      },
    );
  };

  return {
    revert: () => {
      mm.revert();
    },
    replayStageBounce,
  };
}

/**
 * Tactile click/keyboard elastic squish on individual Hero 2D shapes.
 */
export function triggerShapeSquish(target: HTMLElement, prefersReducedMotion: boolean): void {
  if (prefersReducedMotion) return;
  gsap.fromTo(
    target,
    { scaleX: 1.16, scaleY: 0.84 },
    {
      scaleX: 1,
      scaleY: 1,
      duration: MOTION_DURATION.standard,
      ease: MOTION_EASE.elastic,
      overwrite: 'auto',
    },
  );
}
