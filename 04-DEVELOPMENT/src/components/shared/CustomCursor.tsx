import { useEffect, useRef, useState } from 'react';
import { gsap, MOTION_EASE } from '@/animations/gsap';
import type { FilmNavStateDetail } from '@/sections/ShapeLaboratory/ShapeLaboratoryAnimations';
import './CustomCursor.css';

const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function isDarkSection(section: FilmNavStateDetail['activeSection']): boolean {
  return section === 'play' || section === 'type' || section === 'exit';
}

function getCursorTargetKind(target: EventTarget | null): 'rest' | 'hover' | 'grab' {
  if (!(target instanceof Element)) return 'rest';
  if (
    target.closest(
      '[data-rl-piece], [data-cast], [data-t-drag="move"], [data-t-toy="play"], [data-t-flick="dot"], [data-exit-letter-interact]',
    )
  ) {
    return 'grab';
  }
  if (target.closest('a, button, [role="button"], [data-rl-save="true"]')) {
    return 'hover';
  }
  return 'rest';
}

/**
 * Custom flat two-disc cursor for PLAY//GROUND (no strokes, no blend modes, no shadows).
 * - Renders ONLY when `(hover: hover) and (pointer: fine)` matches.
 * - Adds `cursor-custom` on `<html>` only after the first real `pointermove` so native cursor
 *   stays safely intact if JS fails or the layer unmounts.
 * - Completely separate fixed overlay (`pointer-events: none`, `z-index: 9999`), never inside
 *   any section SVG (never captured in Section 05 PNG exports).
 */
export function CustomCursor() {
  const [enabled, setEnabled] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia(FINE_POINTER_QUERY).matches : false,
  );
  const outerRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const backingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia(FINE_POINTER_QUERY);
    const onChange = (e: MediaQueryListEvent) => setEnabled(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') {
      document.documentElement.classList.remove('cursor-custom');
      return;
    }

    const outer = outerRef.current;
    const core = coreRef.current;
    const backing = backingRef.current;
    if (!outer || !core || !backing) return;

    const reducedMq = window.matchMedia(REDUCED_MOTION_QUERY);
    let prefersReduced = reducedMq.matches;
    const onReducedChange = (e: MediaQueryListEvent) => {
      prefersReduced = e.matches;
    };
    reducedMq.addEventListener('change', onReducedChange);

    let hasActivated = false;
    let isVisible = false;
    let isDark = false;
    let mode: 'rest' | 'hover' | 'grab' = 'rest';
    let isPressed = false;

    const qx = gsap.quickTo(outer, 'x', { duration: 0.08, ease: 'power3.out' });
    const qy = gsap.quickTo(outer, 'y', { duration: 0.08, ease: 'power3.out' });

    const applyVisualState = (instant = false) => {
      const backingColor = isDark ? '#F5F0E8' : '#171717';
      const hoverColor = isDark ? '#DFFF00' : '#7038FF';
      const coreColor = mode === 'rest' ? '#FF4D00' : hoverColor;
      backing.style.backgroundColor = backingColor;
      core.style.backgroundColor = coreColor;

      let sx = 1;
      let sy = 1;
      let bs = 1;
      if (!isVisible) {
        sx = 0;
        sy = 0;
        bs = 0;
      } else if (mode === 'hover') {
        sx = 2.55;
        sy = 2.55;
        bs = 2.15;
      } else if (mode === 'grab') {
        sx = 2.4;
        sy = 1.72;
        bs = 1.95;
      }

      if (isPressed && isVisible) {
        sx *= 0.7;
        sy *= 0.7;
        bs *= 0.72;
      }

      if (instant || prefersReduced) {
        gsap.set(core, { scaleX: sx, scaleY: sy });
        gsap.set(backing, { scale: bs });
      } else {
        gsap.to(core, {
          scaleX: sx,
          scaleY: sy,
          duration: isPressed ? 0.1 : 0.24,
          ease: isPressed ? 'power2.out' : MOTION_EASE.elastic,
          overwrite: 'auto',
        });
        gsap.to(backing, {
          scale: bs,
          duration: isPressed ? 0.1 : 0.22,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (!hasActivated) {
        hasActivated = true;
        document.documentElement.classList.add('cursor-custom');
        gsap.set(outer, { x: e.clientX, y: e.clientY });
        isVisible = true;
        applyVisualState(true);
      } else if (!isVisible) {
        // Re-entering window: snap directly to pointer (zero jump from stale position)
        gsap.set(outer, { x: e.clientX, y: e.clientY });
        isVisible = true;
        applyVisualState(prefersReduced);
      } else if (prefersReduced) {
        gsap.set(outer, { x: e.clientX, y: e.clientY });
      } else {
        qx(e.clientX);
        qy(e.clientY);
      }

      const nextMode = getCursorTargetKind(e.target);
      if (nextMode !== mode) {
        mode = nextMode;
        applyVisualState(prefersReduced);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!hasActivated || e.pointerType === 'touch') return;
      isPressed = true;
      applyVisualState(prefersReduced);
    };

    const onPointerUp = () => {
      if (!isPressed) return;
      isPressed = false;
      applyVisualState(prefersReduced);
    };

    const onPointerLeave = () => {
      isVisible = false;
      applyVisualState(prefersReduced);
    };

    const onNavState = (e: Event) => {
      const detail = (e as CustomEvent<FilmNavStateDetail>).detail;
      if (!detail) return;
      const nextDark = isDarkSection(detail.activeSection);
      if (nextDark !== isDark) {
        isDark = nextDark;
        applyVisualState(true);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('pg:film-nav-state', onNavState);

    return () => {
      document.documentElement.classList.remove('cursor-custom');
      reducedMq.removeEventListener('change', onReducedChange);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pg:film-nav-state', onNavState);
      gsap.killTweensOf([outer, core, backing]);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={outerRef} className="pg-cursor-layer" aria-hidden="true">
      <div ref={backingRef} className="pg-cursor-backing" />
      <div ref={coreRef} className="pg-cursor-core" />
    </div>
  );
}
