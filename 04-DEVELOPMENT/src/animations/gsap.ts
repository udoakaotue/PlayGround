import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { SlowMo } from 'gsap/EasePack';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { useGSAP } from '@gsap/react';

/**
 * Central GSAP, ScrollTrigger, SplitText, EasePack (SlowMo), Draggable & InertiaPlugin foundation.
 * Bundled natively with installed GSAP 3.15.1 — zero external runtime packages.
 */
let isRegistered = false;

export function registerGsapPlugins(): void {
  if (isRegistered) return;
  gsap.registerPlugin(ScrollTrigger, SplitText, SlowMo, Draggable, InertiaPlugin, useGSAP);
  gsap.config({
    nullTargetWarn: false,
  });
  isRegistered = true;
}

/** Approved motion timing tokens (seconds) matching 02-DESIGN/MOTION-SPECIFICATIONS.md */
export const MOTION_DURATION = {
  micro: 0.12,
  fast: 0.2,
  standard: 0.35,
  emphasised: 0.55,
  expressive: 0.8,
  dramatic: 1.1,
} as const;

/** Approved GSAP easing curves matching 02-DESIGN/MOTION-SPECIFICATIONS.md */
export const MOTION_EASE = {
  standard: 'power2.out',
  expressive: 'power3.out',
  entrance: 'power4.out',
  elastic: 'elastic.out(1, 0.55)',
  slowMoRead: 'slow(0.55, 0.72, false)',
  linear: 'none',
} as const;

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
export const NO_PREFERENCE_MOTION_QUERY = '(prefers-reduced-motion: no-preference)';

export function createMotionMatchMedia(): gsap.MatchMedia {
  registerGsapPlugins();
  return gsap.matchMedia();
}

export { gsap, ScrollTrigger, SplitText, SlowMo, Draggable, InertiaPlugin, useGSAP };
