import { Draggable, gsap, InertiaPlugin, registerGsapPlugins } from '@/animations/gsap';

export interface PointerEchoSignal {
  /** Active drag displacement (px) of the primary MOTION word. */
  readonly dragX: number;
  readonly dragY: number;
  /** Instantaneous pointer drag velocity (px/s) or spring-return velocity. */
  readonly velX: number;
  readonly velY: number;
  /** True while user is dragging or word is springing back to rest. */
  readonly active: boolean;
}

export interface TypeInteractionsController {
  /** Called from ScrollTrigger updateFrame whenever localP changes. */
  readonly setLiveBeat: (beatIndex: number | null) => void;
  /** Returns Beat 4 pointer-drag echo contribution so scroll + pointer compose smoothly. */
  readonly getPointerEchoSignal: () => PointerEchoSignal;
  /** Hard clean-up on unmount or matchMedia revert. */
  readonly cleanup: () => void;
}

const PLAY_TOY_PALETTE = ['#DFFF00', '#F5F0E8', '#FF4D00', '#FF4FA3', '#171717'] as const;
const WINDOW_SPAWN_PALETTE = ['#FF4D00', '#DFFF00', '#7038FF', '#FF4FA3'] as const;

/**
 * 6 non-overlapping angular polygon shards partitioning a 0..100% letter box
 * around an off-center fracture point (48%, 52%). Created on demand, removed on finish.
 */
const SHARD_POLYGONS: readonly {
  readonly clip: string;
  readonly dirX: number;
  readonly dirY: number;
  readonly spin: number;
}[] = [
  { clip: 'polygon(0% 0%, 54% 0%, 48% 52%, 0% 38%)', dirX: -0.95, dirY: -0.75, spin: -135 },
  { clip: 'polygon(54% 0%, 100% 0%, 100% 42%, 48% 52%)', dirX: 1.05, dirY: -0.68, spin: 145 },
  { clip: 'polygon(0% 38%, 48% 52%, 22% 100%, 0% 100%)', dirX: -1.1, dirY: 0.35, spin: -185 },
  { clip: 'polygon(48% 52%, 100% 42%, 100% 78%, 68% 100%)', dirX: 1.15, dirY: 0.25, spin: 165 },
  { clip: 'polygon(22% 100%, 48% 52%, 68% 100%)', dirX: -0.18, dirY: 0.95, spin: 110 },
  { clip: 'polygon(68% 100%, 100% 78%, 100% 100%)', dirX: 0.72, dirY: 0.85, spin: -120 },
];

interface CachedRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface BounceBody {
  el: HTMLElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  rot: number;
  vRot: number;
  elapsed: number;
  maxDuration: number;
  gravity: number;
  restitution: number;
  friction: number;
  onStop: () => void;
}

interface BreakCharState {
  shards: HTMLElement[];
  tweens: gsap.core.Tween[];
  reformTween: gsap.core.Tween | null;
  crackTimer: number | null;
}

/**
 * Beat-specific kinetic interactions for Section 03 (Type in Motion).
 *
 * Guarantees:
 * - Zero writes to scroll-owned DOM nodes (only writes to dedicated inner wrappers).
 * - Strictly active ONLY during each beat's live readable window (`is-live-beat`).
 * - Smooth 0.4s reset on beat exit (scroll forward or backward).
 * - Zero `getBoundingClientRect()` inside pointermove handlers (cached on beat enter + resize).
 * - One delegated pointer listener per beat + GSAP `quickTo` for 60fps tracking.
 * - One-time idle nudge per visit to each beat so touch users discover every action with zero text labels.
 */
export function createTypeInteractions(
  stageEl: HTMLElement,
  prefersReducedMotion: boolean,
  onPointerEchoChange?: (signal: PointerEchoSignal) => void,
): TypeInteractionsController {
  registerGsapPlugins();

  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const q = (sel: string) => stageEl.querySelector<HTMLElement>(sel);
  const qa = (sel: string) => Array.from(stageEl.querySelectorAll<HTMLElement>(sel));

  const beatEls: (HTMLElement | null)[] = [
    q('[data-t="beat-move"]'),
    q('[data-t="beat-break"]'),
    q('[data-t="beat-play"]'),
    q('[data-t="beat-echo"]'),
    q('[data-t="beat-window"]'),
  ];

  const kbdButtons = beatEls.map((_, i) => q(`[data-t-kbd="${i}"]`));

  const moveDrags = qa('[data-t-drag="move"]');
  const breakInteractive = q('[data-t="break-interactive"]');
  const breakChars = qa('[data-t-break-char]');
  const playToys = qa('[data-t-toy="play"]');
  const playFlicks = qa('[data-t-flick="dot"]');
  const echoDragEl = q('[data-t-echo-drag="true"]');
  const windowBodies = qa('[data-wshape-body]');
  const windowSpawnLayer = q('[data-t="window-spawn-layer"]');

  // Cached stage & home rects (refreshed ONLY on live beat enter & window resize)
  let stageRect: CachedRect = { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
  const moveHomeRects = new Map<HTMLElement, CachedRect>();
  const flickHomeRects = new Map<HTMLElement, CachedRect>();

  let liveBeat: number | null = null;
  let idleNudgeTimer: number | null = null;
  let userInteractedInCurrentVisit = false;

  // Shared 60fps physics ticker bodies (for Beat 1 thrown edge bounces & Beat 3 flicked cast circles)
  const activeBodies = new Map<HTMLElement, BounceBody>();
  let tickerAttached = false;
  let lastTickMs = 0;

  // Beat 1 return timers (3s idle -> elastic return home)
  const moveReturnTimers = new Map<HTMLElement, number>();
  const moveDraggables: Draggable[] = [];

  // Beat 2 per-letter break state
  const breakStates = new Map<HTMLElement, BreakCharState>();

  // Beat 3 per-letter colour index
  const playColorIdx = new Map<HTMLElement, number>();
  const flickReturnTimers = new Map<HTMLElement, number>();

  // Beat 4 drag + echo state
  const echoState = {
    dragging: false,
    returning: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    horizontalLocked: false,
    dragX: 0,
    dragY: 0,
    velX: 0,
    velY: 0,
  };
  let echoReturnTween: gsap.core.Tween | null = null;
  const echoQuickX = echoDragEl
    ? gsap.quickTo(echoDragEl, 'x', { duration: 0.14, ease: 'power3.out' })
    : null;
  const echoQuickY = echoDragEl
    ? gsap.quickTo(echoDragEl, 'y', { duration: 0.16, ease: 'power3.out' })
    : null;

  // Beat 5 pointer parallax quickTo & spawned shapes (cap 12)
  const MAX_SPAWNED_SHAPES = 12;
  const spawnedShapes: HTMLElement[] = [];
  const windowDepths = [52, -46, 60, -54];
  const windowParallax = windowBodies.map((el, idx) => ({
    el,
    depth: windowDepths[idx] ?? 44,
    qx: gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' }),
    qy: gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' }),
  }));

  // ------------------------------------------------------------------
  // Cached Layout Measurement (NEVER called inside pointermove)
  // ------------------------------------------------------------------
  const cacheRects = () => {
    const sr = stageEl.getBoundingClientRect();
    stageRect = {
      left: sr.left,
      top: sr.top,
      width: Math.max(1, sr.width),
      height: Math.max(1, sr.height),
    };

    for (const el of moveDrags) {
      const r = el.getBoundingClientRect();
      const curX = Number(gsap.getProperty(el, 'x')) || 0;
      const curY = Number(gsap.getProperty(el, 'y')) || 0;
      moveHomeRects.set(el, {
        left: r.left - curX,
        top: r.top - curY,
        width: Math.max(16, r.width),
        height: Math.max(16, r.height),
      });
    }

    for (const el of playFlicks) {
      const r = el.getBoundingClientRect();
      const curX = Number(gsap.getProperty(el, 'x')) || 0;
      const curY = Number(gsap.getProperty(el, 'y')) || 0;
      flickHomeRects.set(el, {
        left: r.left - curX,
        top: r.top - curY,
        width: Math.max(12, r.width),
        height: Math.max(12, r.height),
      });
    }
  };

  // ------------------------------------------------------------------
  // Lightweight 60fps Viewport-Bounce Physics Ticker (Beats 1 & 3)
  // ------------------------------------------------------------------
  const stepPhysics = () => {
    const now = performance.now();
    const dt = Math.min(0.033, Math.max(0.004, (now - lastTickMs) / 1000));
    lastTickMs = now;

    if (activeBodies.size === 0) {
      gsap.ticker.remove(stepPhysics);
      tickerAttached = false;
      return;
    }

    const toFinish: BounceBody[] = [];

    for (const body of activeBodies.values()) {
      body.elapsed += dt;
      body.vy += body.gravity * dt;
      body.x += body.vx * dt;
      body.y += body.vy * dt;
      body.rot += body.vRot * dt;

      let hitWall = false;

      if (body.x < body.minX) {
        body.x = body.minX;
        body.vx = Math.abs(body.vx) * body.restitution;
        body.vRot = -body.vRot * 0.7;
        hitWall = true;
      } else if (body.x > body.maxX) {
        body.x = body.maxX;
        body.vx = -Math.abs(body.vx) * body.restitution;
        body.vRot = -body.vRot * 0.7;
        hitWall = true;
      }

      if (body.y < body.minY) {
        body.y = body.minY;
        body.vy = Math.abs(body.vy) * body.restitution;
        hitWall = true;
      } else if (body.y > body.maxY) {
        body.y = body.maxY;
        body.vy = -Math.abs(body.vy) * body.restitution;
        body.vx *= 0.92;
        hitWall = true;
      }

      const damping = Math.pow(body.friction, dt * 60);
      body.vx *= damping;
      body.vy *= damping;
      body.vRot *= damping;

      gsap.set(body.el, {
        x: body.x,
        y: body.y,
        rotation: body.rot,
      });

      if (hitWall) {
        gsap.fromTo(
          body.el,
          { scaleX: 1.18, scaleY: 0.84 },
          { scaleX: 1, scaleY: 1, duration: 0.24, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' },
        );
      }

      const speed = Math.hypot(body.vx, body.vy);
      if (body.elapsed >= body.maxDuration || (speed < 28 && Math.abs(body.gravity) < 10)) {
        toFinish.push(body);
      }
    }

    for (const body of toFinish) {
      activeBodies.delete(body.el);
      body.onStop();
    }

    if (activeBodies.size === 0 && tickerAttached) {
      gsap.ticker.remove(stepPhysics);
      tickerAttached = false;
    }
  };

  const addBounceBody = (body: BounceBody) => {
    activeBodies.set(body.el, body);
    if (!tickerAttached) {
      lastTickMs = performance.now();
      tickerAttached = true;
      gsap.ticker.add(stepPhysics);
    }
  };

  const stopBounceBody = (el: HTMLElement) => {
    activeBodies.delete(el);
    if (activeBodies.size === 0 && tickerAttached) {
      gsap.ticker.remove(stepPhysics);
      tickerAttached = false;
    }
  };

  const clearTimer = (map: Map<HTMLElement, number>, el: HTMLElement) => {
    const id = map.get(el);
    if (id !== undefined) {
      window.clearTimeout(id);
      map.delete(el);
    }
  };

  // ------------------------------------------------------------------
  // BEAT 1 — MOVE IT. (GSAP Draggable + InertiaPlugin + Edge Bounce + 3s Return)
  // ------------------------------------------------------------------
  const scheduleMoveReturn = (el: HTMLElement) => {
    clearTimer(moveReturnTimers, el);
    const id = window.setTimeout(() => {
      moveReturnTimers.delete(el);
      stopBounceBody(el);
      gsap.to(el, {
        x: 0,
        y: 0,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        duration: prefersReducedMotion ? 0.25 : 0.85,
        ease: prefersReducedMotion ? 'power2.out' : 'elastic.out(1, 0.52)',
        overwrite: 'auto',
      });
    }, 3000);
    moveReturnTimers.set(el, id);
  };

  const launchMoveBounce = (el: HTMLElement, vx: number, vy: number) => {
    const home = moveHomeRects.get(el);
    if (!home) {
      scheduleMoveReturn(el);
      return;
    }
    const pad = 12;
    const minX = stageRect.left + pad - home.left;
    const maxX = stageRect.left + stageRect.width - pad - (home.left + home.width);
    const minY = stageRect.top + pad - home.top;
    const maxY = stageRect.top + stageRect.height - pad - (home.top + home.height);

    const curX = Number(gsap.getProperty(el, 'x')) || 0;
    const curY = Number(gsap.getProperty(el, 'y')) || 0;

    addBounceBody({
      el,
      x: Math.max(minX, Math.min(maxX, curX)),
      y: Math.max(minY, Math.min(maxY, curY)),
      vx: Math.max(-1900, Math.min(1900, vx)),
      vy: Math.max(-1900, Math.min(1900, vy)),
      minX: Math.min(minX, maxX),
      maxX: Math.max(minX, maxX),
      minY: Math.min(minY, maxY),
      maxY: Math.max(minY, maxY),
      rot: Number(gsap.getProperty(el, 'rotation')) || 0,
      vRot: Math.max(-220, Math.min(220, vx * 0.14)),
      elapsed: 0,
      maxDuration: 1.35,
      gravity: 0,
      restitution: 0.78,
      friction: 0.955,
      onStop: () => scheduleMoveReturn(el),
    });
  };

  for (const el of moveDrags) {
    InertiaPlugin.track(el, 'x,y');
    const [drag] = Draggable.create(el, {
      type: 'x,y',
      bounds: stageEl,
      inertia: !prefersReducedMotion,
      edgeResistance: 0.16,
      allowNativeTouchScrolling: false,
      onPress: function () {
        userInteractedInCurrentVisit = true;
        clearTimer(moveReturnTimers, el);
        stopBounceBody(el);
        gsap.killTweensOf(el);
        el.classList.add('is-dragging');
        if (!prefersReducedMotion) {
          gsap.to(el, { scale: 1.07, duration: 0.14, ease: 'power2.out', overwrite: 'auto' });
        }
      },
      onRelease: function () {
        el.classList.remove('is-dragging');
        if (!prefersReducedMotion) {
          gsap.to(el, { scale: 1, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
        }
      },
      onDragEnd: function () {
        if (prefersReducedMotion) {
          scheduleMoveReturn(el);
          return;
        }
        const vx = InertiaPlugin.getVelocity(el, 'x') || 0;
        const vy = InertiaPlugin.getVelocity(el, 'y') || 0;
        const speed = Math.hypot(vx, vy);
        if (speed > 210) {
          // Hand off InertiaPlugin velocity to our reflective viewport-edge bounce physics
          this.tween?.kill();
          launchMoveBounce(el, vx, vy);
        } else {
          scheduleMoveReturn(el);
        }
      },
      onThrowComplete: function () {
        scheduleMoveReturn(el);
      },
    });

    if (drag) {
      drag.disable();
      moveDraggables.push(drag);
    }
  }

  // Beat 1 delegated hover lift (fine pointer only)
  const onMovePointerOver = (e: PointerEvent) => {
    if (!isFinePointer || liveBeat !== 0 || prefersReducedMotion) return;
    const dragEl = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-t-drag="move"]');
    if (!dragEl || dragEl.classList.contains('is-dragging')) return;
    const hoverLayer = dragEl.querySelector<HTMLElement>('[data-t-hover="move"]');
    if (!hoverLayer) return;
    gsap.to(hoverLayer, { y: -10, scale: 1.05, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
  };

  const onMovePointerOut = (e: PointerEvent) => {
    if (!isFinePointer) return;
    const dragEl = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-t-drag="move"]');
    if (!dragEl) return;
    if (e.relatedTarget && dragEl.contains(e.relatedTarget as Node)) return;
    const hoverLayer = dragEl.querySelector<HTMLElement>('[data-t-hover="move"]');
    if (!hoverLayer) return;
    gsap.to(hoverLayer, { y: 0, scale: 1, duration: 0.26, ease: 'power2.out', overwrite: 'auto' });
  };

  beatEls[0]?.addEventListener('pointerover', onMovePointerOver);
  beatEls[0]?.addEventListener('pointerout', onMovePointerOut);

  // ------------------------------------------------------------------
  // BEAT 2 — BREAK IT. (On-demand polygon shards + fast repeated clicks + spring re-form)
  // ------------------------------------------------------------------
  const clearBreakChar = (charEl: HTMLElement, restoreGlyph: boolean) => {
    const st = breakStates.get(charEl);
    if (st) {
      st.tweens.forEach((t) => t.kill());
      st.reformTween?.kill();
      if (st.crackTimer !== null) window.clearTimeout(st.crackTimer);
      st.shards.forEach((s) => s.remove());
      breakStates.delete(charEl);
    }
    charEl.classList.remove('is-cracked', 'is-shattered');
    const glyph = charEl.querySelector<HTMLElement>('[data-t-break-glyph="true"]');
    if (glyph && restoreGlyph) {
      gsap.killTweensOf(glyph);
      gsap.set(glyph, { opacity: 1, scale: 1, x: 0, y: 0, rotation: 0 });
    }
  };

  const shatterBreakChar = (charEl: HTMLElement) => {
    userInteractedInCurrentVisit = true;
    clearBreakChar(charEl, false);
    charEl.classList.add('is-shattered');

    const glyph = charEl.querySelector<HTMLElement>('[data-t-break-glyph="true"]');
    if (!glyph) return;

    if (prefersReducedMotion) {
      const reformTween = gsap.fromTo(
        glyph,
        { opacity: 0.25 },
        { opacity: 1, duration: 0.24, ease: 'power1.out' },
      );
      breakStates.set(charEl, { shards: [], tweens: [], reformTween, crackTimer: null });
      return;
    }

    // Hide original glyph cleanly while preserving exact layout box width
    gsap.killTweensOf(glyph);
    gsap.set(glyph, { opacity: 0, scale: 0.4, y: -14 });

    const isDot = charEl.dataset.breakDot === 'true';
    const textChar = charEl.dataset.breakGlyph ?? '';
    const shards: HTMLElement[] = [];
    const tweens: gsap.core.Tween[] = [];

    for (const poly of SHARD_POLYGONS) {
      const shard = document.createElement('span');
      shard.className = isDot ? 'pg-t-shard pg-t-shard--dot' : 'pg-t-shard';
      shard.setAttribute('aria-hidden', 'true');
      shard.style.clipPath = poly.clip;
      if (!isDot) {
        shard.textContent = textChar;
      }
      charEl.appendChild(shard);
      shards.push(shard);

      const jitterX = (Math.random() - 0.5) * 44;
      const jitterY = (Math.random() - 0.5) * 32;
      const burstX = poly.dirX * (82 + Math.random() * 58) + jitterX;
      const burstY = poly.dirY * 62 + 125 + Math.random() * 95 + jitterY;
      const rot = poly.spin + (Math.random() - 0.5) * 70;

      const tw = gsap.to(shard, {
        x: burstX,
        y: burstY,
        rotation: rot,
        scale: 0.65,
        opacity: 0,
        duration: 0.68 + Math.random() * 0.16,
        ease: 'power2.out',
        onComplete: () => {
          shard.remove();
        },
      });
      tweens.push(tw);
    }

    // Re-form the letter cleanly with a spring so it can be broken again
    const reformTween = gsap.to(glyph, {
      opacity: 1,
      scale: 1,
      y: 0,
      duration: 0.56,
      delay: 0.4,
      ease: 'elastic.out(1, 0.52)',
      onComplete: () => {
        charEl.classList.remove('is-shattered');
        const current = breakStates.get(charEl);
        if (current && current.reformTween === reformTween) {
          current.shards.forEach((s) => s.remove());
          breakStates.delete(charEl);
        }
      },
    });

    breakStates.set(charEl, { shards, tweens, reformTween, crackTimer: null });
  };

  const onBreakPointerDown = (e: PointerEvent) => {
    if (liveBeat !== 1) return;
    const charEl = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-t-break-char]');
    if (!charEl) return;
    shatterBreakChar(charEl);
  };

  const onBreakPointerOver = (e: PointerEvent) => {
    if (!isFinePointer || liveBeat !== 1 || prefersReducedMotion) return;
    const charEl = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-t-break-char]');
    if (!charEl || breakStates.has(charEl)) return;
    charEl.classList.add('is-cracked');
    const glyph = charEl.querySelector<HTMLElement>('[data-t-break-glyph="true"]');
    if (glyph) {
      gsap.fromTo(
        glyph,
        { x: -2.5, rotation: -1.6 },
        {
          x: 2.5,
          rotation: 1.6,
          duration: 0.055,
          repeat: 3,
          yoyo: true,
          ease: 'none',
          onComplete: () => {
            gsap.set(glyph, { x: 0, rotation: 0 });
          },
        },
      );
    }
  };

  const onBreakPointerOut = (e: PointerEvent) => {
    if (!isFinePointer) return;
    const charEl = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-t-break-char]');
    if (!charEl) return;
    if (e.relatedTarget && charEl.contains(e.relatedTarget as Node)) return;
    charEl.classList.remove('is-cracked');
  };

  const onBreakPointerLeave = () => {
    for (const ch of breakChars) {
      ch.classList.remove('is-cracked');
    }
  };

  beatEls[1]?.addEventListener('pointerdown', onBreakPointerDown);
  beatEls[1]?.addEventListener('pointerover', onBreakPointerOver);
  beatEls[1]?.addEventListener('pointerout', onBreakPointerOut);
  beatEls[1]?.addEventListener('pointerleave', onBreakPointerLeave);

  // ------------------------------------------------------------------
  // BEAT 3 — PLAY WITH IT. (Toy letters + Flickable bouncing cast circles + Jelly hover)
  // ------------------------------------------------------------------
  const triggerPlayToy = (toyEl: HTMLElement) => {
    userInteractedInCurrentVisit = true;
    const nextIdx = ((playColorIdx.get(toyEl) ?? 0) + 1) % PLAY_TOY_PALETTE.length;
    playColorIdx.set(toyEl, nextIdx);
    const nextColor = PLAY_TOY_PALETTE[nextIdx]!;

    gsap.set(toyEl, { color: nextColor });

    if (prefersReducedMotion) return;

    gsap.killTweensOf(toyEl);
    const curRot = Number(gsap.getProperty(toyEl, 'rotation')) || 0;
    const targetRot = Math.round(curRot / 360) * 360 + 360;

    const tl = gsap.timeline();
    tl.to(toyEl, {
      scaleX: 1.24,
      scaleY: 0.76,
      y: 6,
      duration: 0.08,
      ease: 'power2.in',
    })
      .to(toyEl, {
        y: -52,
        scaleX: 0.86,
        scaleY: 1.18,
        rotation: targetRot,
        duration: 0.34,
        ease: 'power2.out',
      })
      .to(toyEl, {
        y: 6,
        scaleX: 1.22,
        scaleY: 0.8,
        duration: 0.14,
        ease: 'power2.in',
      })
      .to(toyEl, {
        y: 0,
        scaleX: 1,
        scaleY: 1,
        duration: 0.42,
        ease: 'elastic.out(1, 0.48)',
      });
  };

  const scheduleFlickReturn = (dotEl: HTMLElement) => {
    clearTimer(flickReturnTimers, dotEl);
    const id = window.setTimeout(() => {
      flickReturnTimers.delete(dotEl);
      stopBounceBody(dotEl);
      gsap.to(dotEl, {
        x: 0,
        y: 0,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        duration: prefersReducedMotion ? 0.25 : 0.78,
        ease: prefersReducedMotion ? 'power2.out' : 'elastic.out(1, 0.5)',
        overwrite: 'auto',
      });
    }, 350);
    flickReturnTimers.set(dotEl, id);
  };

  const launchFlickDot = (dotEl: HTMLElement, vx: number, vy: number) => {
    userInteractedInCurrentVisit = true;
    clearTimer(flickReturnTimers, dotEl);
    stopBounceBody(dotEl);

    if (prefersReducedMotion) {
      gsap.fromTo(
        dotEl,
        { scale: 1.35 },
        { scale: 1, duration: 0.22, ease: 'power2.out' },
      );
      return;
    }

    const home = flickHomeRects.get(dotEl);
    if (!home) return;

    const pad = 10;
    const minX = stageRect.left + pad - home.left;
    const maxX = stageRect.left + stageRect.width - pad - (home.left + home.width);
    const minY = stageRect.top + pad - home.top;
    const maxY = stageRect.top + stageRect.height - pad - (home.top + home.height);

    const curX = Number(gsap.getProperty(dotEl, 'x')) || 0;
    const curY = Number(gsap.getProperty(dotEl, 'y')) || 0;

    addBounceBody({
      el: dotEl,
      x: Math.max(minX, Math.min(maxX, curX)),
      y: Math.max(minY, Math.min(maxY, curY)),
      vx: Math.max(-2200, Math.min(2200, vx)),
      vy: Math.max(-2200, Math.min(2200, vy)),
      minX: Math.min(minX, maxX),
      maxX: Math.max(minX, maxX),
      minY: Math.min(minY, maxY),
      maxY: Math.max(minY, maxY),
      rot: 0,
      vRot: 0,
      elapsed: 0,
      maxDuration: 2.1,
      gravity: 980,
      restitution: 0.86,
      friction: 0.992,
      onStop: () => scheduleFlickReturn(dotEl),
    });
  };

  // Delegated Beat 3 pointer handling (both toy letters & flickable cast circles)
  let activeFlick: {
    el: HTMLElement;
    pointerId: number;
    startX: number;
    startY: number;
    baseX: number;
    baseY: number;
    lastX: number;
    lastY: number;
    lastT: number;
    vx: number;
    vy: number;
    moved: number;
  } | null = null;

  const onPlayPointerDown = (e: PointerEvent) => {
    if (liveBeat !== 2) return;
    const target = e.target as HTMLElement | null;
    if (!target) return;

    const flickEl = target.closest<HTMLElement>('[data-t-flick="dot"]');
    if (flickEl) {
      e.stopPropagation();
      userInteractedInCurrentVisit = true;
      clearTimer(flickReturnTimers, flickEl);
      stopBounceBody(flickEl);
      gsap.killTweensOf(flickEl);
      flickEl.classList.add('is-dragging');
      try {
        flickEl.setPointerCapture(e.pointerId);
      } catch {
        // Synthetic pointer events in tests may not support capture
      }
      activeFlick = {
        el: flickEl,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        baseX: Number(gsap.getProperty(flickEl, 'x')) || 0,
        baseY: Number(gsap.getProperty(flickEl, 'y')) || 0,
        lastX: e.clientX,
        lastY: e.clientY,
        lastT: performance.now(),
        vx: 0,
        vy: 0,
        moved: 0,
      };
      return;
    }

    const toyEl = target.closest<HTMLElement>('[data-t-toy="play"]');
    if (toyEl) {
      triggerPlayToy(toyEl);
    }
  };

  const onPlayPointerMove = (e: PointerEvent) => {
    if (!activeFlick || e.pointerId !== activeFlick.pointerId) return;
    const now = performance.now();
    const dt = Math.max(0.008, (now - activeFlick.lastT) / 1000);
    const dx = e.clientX - activeFlick.lastX;
    const dy = e.clientY - activeFlick.lastY;
    activeFlick.vx = activeFlick.vx * 0.4 + (dx / dt) * 0.6;
    activeFlick.vy = activeFlick.vy * 0.4 + (dy / dt) * 0.6;
    activeFlick.lastX = e.clientX;
    activeFlick.lastY = e.clientY;
    activeFlick.lastT = now;
    activeFlick.moved = Math.hypot(
      e.clientX - activeFlick.startX,
      e.clientY - activeFlick.startY,
    );

    gsap.set(activeFlick.el, {
      x: activeFlick.baseX + (e.clientX - activeFlick.startX),
      y: activeFlick.baseY + (e.clientY - activeFlick.startY),
    });
  };

  const onPlayPointerUp = (e: PointerEvent) => {
    if (!activeFlick || e.pointerId !== activeFlick.pointerId) return;
    const f = activeFlick;
    activeFlick = null;
    f.el.classList.remove('is-dragging');
    try {
      f.el.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if not captured
    }

    const speed = Math.hypot(f.vx, f.vy);
    if (f.moved > 10 && speed > 140) {
      launchFlickDot(f.el, f.vx * 1.15, f.vy * 1.15);
    } else {
      // Tap/click flick: lively upward elastic launch
      const dir = Math.random() > 0.5 ? 1 : -1;
      launchFlickDot(f.el, dir * (520 + Math.random() * 380), -(860 + Math.random() * 340));
    }
  };

  const onPlayPointerOver = (e: PointerEvent) => {
    if (!isFinePointer || liveBeat !== 2 || prefersReducedMotion) return;
    const toyEl = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-t-toy="play"]');
    if (!toyEl) return;
    if (gsap.isTweening(toyEl)) return;
    gsap.fromTo(
      toyEl,
      { scaleX: 1.15, scaleY: 0.86 },
      {
        scaleX: 1,
        scaleY: 1,
        duration: 0.48,
        ease: 'elastic.out(1.2, 0.4)',
      },
    );
  };

  beatEls[2]?.addEventListener('pointerdown', onPlayPointerDown);
  window.addEventListener('pointermove', onPlayPointerMove, { passive: true });
  window.addEventListener('pointerup', onPlayPointerUp, { passive: true });
  window.addEventListener('pointercancel', onPlayPointerUp, { passive: true });
  beatEls[2]?.addEventListener('pointerover', onPlayPointerOver);

  // ------------------------------------------------------------------
  // BEAT 4 — MOTION (Drag / Swipe sideways with directional flat colour echoes)
  // ------------------------------------------------------------------
  const emitEchoSignal = () => {
    onPointerEchoChange?.({
      dragX: echoState.dragX,
      dragY: echoState.dragY,
      velX: echoState.velX,
      velY: echoState.velY,
      active: echoState.dragging || echoState.returning,
    });
  };

  const releaseEchoDrag = () => {
    if (!echoState.dragging) return;
    echoState.dragging = false;
    echoState.horizontalLocked = false;
    echoState.pointerId = -1;
    echoDragEl?.classList.remove('is-dragging');

    echoReturnTween?.kill();
    echoState.returning = true;
    const proxy = {
      x: echoState.dragX,
      y: echoState.dragY,
      vx: echoState.velX,
      vy: echoState.velY,
    };

    echoReturnTween = gsap.to(proxy, {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      duration: prefersReducedMotion ? 0.24 : 0.78,
      ease: prefersReducedMotion ? 'power2.out' : 'elastic.out(1, 0.48)',
      onUpdate: () => {
        echoState.dragX = proxy.x;
        echoState.dragY = proxy.y;
        echoState.velX = proxy.vx;
        echoState.velY = proxy.vy;
        if (echoDragEl) {
          gsap.set(echoDragEl, { x: proxy.x, y: proxy.y });
        }
        emitEchoSignal();
      },
      onComplete: () => {
        echoState.returning = false;
        echoState.dragX = 0;
        echoState.dragY = 0;
        echoState.velX = 0;
        echoState.velY = 0;
        if (echoDragEl) gsap.set(echoDragEl, { x: 0, y: 0 });
        emitEchoSignal();
      },
    });
  };

  const onEchoPointerDown = (e: PointerEvent) => {
    if (liveBeat !== 3 || !echoDragEl) return;
    const hit = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-t-echo-drag="true"]');
    if (!hit) return;

    userInteractedInCurrentVisit = true;
    echoReturnTween?.kill();
    echoState.returning = false;
    echoState.dragging = true;
    echoState.pointerId = e.pointerId;
    echoState.startX = e.clientX;
    echoState.startY = e.clientY;
    echoState.lastX = e.clientX;
    echoState.lastY = e.clientY;
    echoState.lastTime = performance.now();
    echoState.horizontalLocked = e.pointerType !== 'touch';
    echoState.velX = 0;
    echoState.velY = 0;

    if (e.pointerType !== 'touch') {
      echoDragEl.classList.add('is-dragging');
      try {
        echoDragEl.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic event errors
      }
    }
  };

  const onEchoPointerMove = (e: PointerEvent) => {
    if (!echoState.dragging || e.pointerId !== echoState.pointerId || !echoDragEl) return;

    const totalDx = e.clientX - echoState.startX;
    const totalDy = e.clientY - echoState.startY;

    if (!echoState.horizontalLocked) {
      if (Math.abs(totalDy) > 10 && Math.abs(totalDy) > Math.abs(totalDx)) {
        // Vertical touch gesture -> yield cleanly to native page scroll!
        echoState.dragging = false;
        echoState.pointerId = -1;
        return;
      }
      if (Math.abs(totalDx) > 8 && Math.abs(totalDx) >= Math.abs(totalDy)) {
        echoState.horizontalLocked = true;
        echoDragEl.classList.add('is-dragging');
      } else {
        return;
      }
    }

    const now = performance.now();
    const dt = Math.max(0.008, (now - echoState.lastTime) / 1000);
    const stepDx = e.clientX - echoState.lastX;
    const stepDy = e.clientY - echoState.lastY;
    echoState.lastX = e.clientX;
    echoState.lastY = e.clientY;
    echoState.lastTime = now;

    const maxSlideX = stageRect.width * 0.28;
    const maxSlideY = e.pointerType === 'touch' ? 14 : 36;
    const nextX = Math.max(-maxSlideX, Math.min(maxSlideX, totalDx));
    const nextY = Math.max(-maxSlideY, Math.min(maxSlideY, totalDy * 0.4));

    echoState.dragX = nextX;
    echoState.dragY = nextY;
    echoState.velX = echoState.velX * 0.45 + (stepDx / dt) * 0.55;
    echoState.velY = echoState.velY * 0.45 + (stepDy / dt) * 0.55;

    echoQuickX?.(nextX);
    echoQuickY?.(nextY);
    emitEchoSignal();
  };

  const onEchoPointerUp = (e: PointerEvent) => {
    if (!echoState.dragging || e.pointerId !== echoState.pointerId) return;
    try {
      echoDragEl?.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    releaseEchoDrag();
  };

  beatEls[3]?.addEventListener('pointerdown', onEchoPointerDown);
  window.addEventListener('pointermove', onEchoPointerMove, { passive: true });
  window.addEventListener('pointerup', onEchoPointerUp, { passive: true });
  window.addEventListener('pointercancel', onEchoPointerUp, { passive: true });

  // ------------------------------------------------------------------
  // BEAT 5 — TYPE WINDOW (Pointer Attraction/Parallax + Tap Shape Spawner, Cap 12)
  // ------------------------------------------------------------------
  const spawnWindowShape = (clientX: number, clientY: number) => {
    if (!windowSpawnLayer) return;
    userInteractedInCurrentVisit = true;

    while (spawnedShapes.length >= MAX_SPAWNED_SHAPES) {
      const oldest = spawnedShapes.shift();
      if (oldest) {
        gsap.killTweensOf(oldest);
        oldest.remove();
      }
    }

    const x = clientX - stageRect.left;
    const y = clientY - stageRect.top;
    const color =
      WINDOW_SPAWN_PALETTE[Math.floor(Math.random() * WINDOW_SPAWN_PALETTE.length)]!;
    const kind = Math.floor(Math.random() * 3); // 0 = circle, 1 = square, 2 = diamond
    const size = Math.round(Math.min(stageRect.width, stageRect.height) * (0.14 + Math.random() * 0.14));

    const el = document.createElement('div');
    el.className = 'pg-t-spawn-shape';
    el.setAttribute('data-t-spawned', 'true');
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.style.left = `${(x - size * 0.5).toFixed(1)}px`;
    el.style.top = `${(y - size * 0.5).toFixed(1)}px`;
    el.style.backgroundColor = color;
    if (kind === 0) {
      el.style.borderRadius = '50%';
    } else if (kind === 2) {
      el.style.clipPath = 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)';
    }

    windowSpawnLayer.appendChild(el);
    spawnedShapes.push(el);

    const driftX = (Math.random() - 0.5) * 220;
    const driftY = (Math.random() - 0.5) * 180;
    const spin = kind === 0 ? 0 : (Math.random() - 0.5) * 140;

    const tl = gsap.timeline({
      onComplete: () => {
        const idx = spawnedShapes.indexOf(el);
        if (idx >= 0) spawnedShapes.splice(idx, 1);
        el.remove();
      },
    });

    if (prefersReducedMotion) {
      tl.fromTo(el, { opacity: 0 }, { opacity: 0.95, duration: 0.2 })
        .to(el, { opacity: 0, duration: 0.6, delay: 1.4 });
    } else {
      tl.fromTo(
        el,
        { scale: 0, opacity: 1, rotation: 0 },
        { scale: 1, duration: 0.36, ease: 'back.out(1.8)' },
      )
        .to(
          el,
          {
            x: driftX,
            y: driftY,
            rotation: spin,
            duration: 2.3,
            ease: 'power1.out',
          },
          0.08,
        )
        .to(
          el,
          {
            scale: 0.65,
            opacity: 0,
            duration: 0.65,
            ease: 'power2.in',
          },
          1.75,
        );
    }
  };

  const onWindowPointerMove = (e: PointerEvent) => {
    if (liveBeat !== 4 || prefersReducedMotion) return;
    const nx = ((e.clientX - stageRect.left) / stageRect.width - 0.5) * 2;
    const ny = ((e.clientY - stageRect.top) / stageRect.height - 0.5) * 2;
    for (const item of windowParallax) {
      item.qx(nx * item.depth);
      item.qy(ny * item.depth * 0.85);
    }
  };

  const onWindowPointerDown = (e: PointerEvent) => {
    if (liveBeat !== 4) return;
    if ((e.target as HTMLElement | null)?.closest('.pg-type-rail')) return;
    spawnWindowShape(e.clientX, e.clientY);
  };

  beatEls[4]?.addEventListener('pointermove', onWindowPointerMove, { passive: true });
  beatEls[4]?.addEventListener('pointerdown', onWindowPointerDown);

  // ------------------------------------------------------------------
  // One-Time Idle Nudge Per Visit (Touch-friendly affordance, zero text labels)
  // ------------------------------------------------------------------
  const cancelIdleNudge = () => {
    if (idleNudgeTimer !== null) {
      window.clearTimeout(idleNudgeTimer);
      idleNudgeTimer = null;
    }
  };

  const runIdleNudge = (beatIndex: number) => {
    if (prefersReducedMotion || userInteractedInCurrentVisit || liveBeat !== beatIndex) return;

    if (beatIndex === 0) {
      // MOVE IT: short wiggle on the Orange O or V
      const target = moveDrags[1] ?? moveDrags[0];
      if (!target) return;
      gsap.timeline()
        .to(target, { x: 14, rotation: 7, duration: 0.16, ease: 'power2.out' })
        .to(target, { x: -12, rotation: -6, duration: 0.18, ease: 'power2.inOut' })
        .to(target, { x: 0, rotation: 0, duration: 0.36, ease: 'elastic.out(1, 0.5)' });
    } else if (beatIndex === 1) {
      // BREAK IT: tiny crack-and-heal on K
      const target = breakChars[4] ?? breakChars[0];
      if (!target || breakStates.has(target)) return;
      const glyph = target.querySelector<HTMLElement>('[data-t-break-glyph="true"]');
      target.classList.add('is-cracked');
      if (glyph) {
        gsap.fromTo(
          glyph,
          { x: -3, rotation: -2.2 },
          {
            x: 3,
            rotation: 2.2,
            duration: 0.055,
            repeat: 4,
            yoyo: true,
            ease: 'none',
            onComplete: () => {
              gsap.set(glyph, { x: 0, rotation: 0 });
              target.classList.remove('is-cracked');
            },
          },
        );
      }
    } else if (beatIndex === 2) {
      // PLAY WITH IT: crisp vertical spring hop on A (no horizontal scaleX shift so spacing stays rock-steady)
      const target = playToys[2] ?? playToys[0];
      if (!target) return;
      gsap.timeline()
        .to(target, { y: 4, duration: 0.08, ease: 'power2.in' })
        .to(target, { y: -26, duration: 0.2, ease: 'power2.out' })
        .to(target, { y: 0, duration: 0.4, ease: 'elastic.out(1, 0.5)' });
    } else if (beatIndex === 3) {
      // MOTION: subtle lateral tug with brief echo flash
      if (!echoDragEl || echoState.dragging) return;
      echoState.returning = true;
      const proxy = { x: 0, vx: 0 };
      echoReturnTween?.kill();
      echoReturnTween = gsap.timeline({
        onUpdate: () => {
          echoState.dragX = proxy.x;
          echoState.velX = proxy.vx;
          gsap.set(echoDragEl, { x: proxy.x });
          emitEchoSignal();
        },
        onComplete: () => {
          echoState.returning = false;
          echoState.dragX = 0;
          echoState.velX = 0;
          gsap.set(echoDragEl, { x: 0 });
          emitEchoSignal();
        },
      })
        .to(proxy, { x: 26, vx: 680, duration: 0.22, ease: 'power2.out' })
        .to(proxy, { x: 0, vx: 0, duration: 0.52, ease: 'elastic.out(1, 0.5)' }) as unknown as gsap.core.Tween;
    } else if (beatIndex === 4) {
      // TYPE window: one ambient shape pops behind the letters
      spawnWindowShape(
        stageRect.left + stageRect.width * 0.52,
        stageRect.top + stageRect.height * 0.48,
      );
    }
  };

  // ------------------------------------------------------------------
  // Accessible Keyboard Support (One Focusable Control Per Live Beat)
  // ------------------------------------------------------------------
  const triggerKeyboardBeat = (beatIndex: number) => {
    if (liveBeat !== beatIndex) return;
    if (beatIndex === 0 && moveDrags.length > 0) {
      const target = moveDrags[Math.floor(Math.random() * moveDrags.length)]!;
      userInteractedInCurrentVisit = true;
      if (prefersReducedMotion) {
        gsap.fromTo(target, { x: 18 }, { x: 0, duration: 0.35, ease: 'power2.out' });
      } else {
        launchMoveBounce(target, (Math.random() > 0.5 ? 1 : -1) * 760, -520);
      }
    } else if (beatIndex === 1 && breakChars.length > 0) {
      const target = breakChars[Math.floor(Math.random() * breakChars.length)]!;
      shatterBreakChar(target);
    } else if (beatIndex === 2 && playToys.length > 0) {
      const target = playToys[Math.floor(Math.random() * playToys.length)]!;
      triggerPlayToy(target);
    } else if (beatIndex === 3 && echoDragEl) {
      userInteractedInCurrentVisit = true;
      echoState.dragging = true;
      echoState.dragX = 76;
      echoState.velX = 920;
      gsap.set(echoDragEl, { x: 76 });
      releaseEchoDrag();
    } else if (beatIndex === 4) {
      spawnWindowShape(
        stageRect.left + stageRect.width * (0.3 + Math.random() * 0.4),
        stageRect.top + stageRect.height * (0.35 + Math.random() * 0.3),
      );
    }
  };

  const kbdHandlers = kbdButtons.map((btn, idx) => {
    const fn = () => triggerKeyboardBeat(idx);
    btn?.addEventListener('click', fn);
    return { btn, fn };
  });

  // ------------------------------------------------------------------
  // Beat Exit Reset (~0.4s clean ease back to rest so scrubbed timeline stays spotless)
  // ------------------------------------------------------------------
  const resetBeat = (beatIndex: number) => {
    if (beatIndex === 0) {
      moveDraggables.forEach((d) => {
        d.endDrag(new Event('cancel'));
        d.tween?.kill();
        d.disable();
      });
      for (const el of moveDrags) {
        clearTimer(moveReturnTimers, el);
        stopBounceBody(el);
        el.classList.remove('is-dragging');
        gsap.to(el, {
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1,
          scaleX: 1,
          scaleY: 1,
          duration: 0.4,
          ease: 'power3.out',
          overwrite: 'auto',
        });
        const hoverLayer = el.querySelector<HTMLElement>('[data-t-hover="move"]');
        if (hoverLayer) gsap.to(hoverLayer, { y: 0, scale: 1, duration: 0.25, overwrite: 'auto' });
      }
    } else if (beatIndex === 1) {
      for (const ch of breakChars) {
        clearBreakChar(ch, true);
      }
    } else if (beatIndex === 2) {
      if (activeFlick) {
        activeFlick.el.classList.remove('is-dragging');
        activeFlick = null;
      }
      for (const toy of playToys) {
        playColorIdx.delete(toy);
        gsap.to(toy, {
          x: 0,
          y: 0,
          rotation: 0,
          scaleX: 1,
          scaleY: 1,
          duration: 0.4,
          ease: 'power3.out',
          overwrite: 'auto',
          onComplete: () => {
            toy.style.removeProperty('color');
          },
        });
      }
      for (const dot of playFlicks) {
        clearTimer(flickReturnTimers, dot);
        stopBounceBody(dot);
        dot.classList.remove('is-dragging');
        gsap.to(dot, {
          x: 0,
          y: 0,
          rotation: 0,
          scaleX: 1,
          scaleY: 1,
          duration: 0.4,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      }
    } else if (beatIndex === 3) {
      echoReturnTween?.kill();
      echoState.dragging = false;
      echoState.returning = false;
      echoState.horizontalLocked = false;
      echoState.pointerId = -1;
      echoState.dragX = 0;
      echoState.dragY = 0;
      echoState.velX = 0;
      echoState.velY = 0;
      echoDragEl?.classList.remove('is-dragging');
      if (echoDragEl) {
        gsap.to(echoDragEl, {
          x: 0,
          y: 0,
          duration: 0.4,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      }
      emitEchoSignal();
    } else if (beatIndex === 4) {
      for (const item of windowParallax) {
        item.qx(0);
        item.qy(0);
      }
      while (spawnedShapes.length > 0) {
        const s = spawnedShapes.pop()!;
        gsap.killTweensOf(s);
        gsap.to(s, {
          opacity: 0,
          scale: 0.5,
          duration: 0.25,
          onComplete: () => s.remove(),
        });
      }
    }
  };

  // ------------------------------------------------------------------
  // Live Beat Gate (Called deterministically from ScrollTrigger onUpdate)
  // ------------------------------------------------------------------
  const setLiveBeat = (nextBeat: number | null) => {
    if (nextBeat === liveBeat) return;

    const prevBeat = liveBeat;
    cancelIdleNudge();

    if (prevBeat !== null) {
      beatEls[prevBeat]?.classList.remove('is-live-beat');
      const prevBtn = kbdButtons[prevBeat];
      if (prevBtn) prevBtn.tabIndex = -1;
      resetBeat(prevBeat);
    }

    liveBeat = nextBeat;
    userInteractedInCurrentVisit = false;

    if (nextBeat !== null) {
      beatEls[nextBeat]?.classList.add('is-live-beat');
      const nextBtn = kbdButtons[nextBeat];
      if (nextBtn) nextBtn.tabIndex = 0;

      // Cache rects once when beat settles into its live window (never during pointermove)
      cacheRects();

      if (nextBeat === 0) {
        moveDraggables.forEach((d) => d.enable());
      }

      // Ensure Beat 2 interactive layer is cleanly reset on entry
      if (nextBeat === 1 && breakInteractive) {
        for (const ch of breakChars) clearBreakChar(ch, true);
      }

      // Schedule one-time idle nudge after brief settle
      idleNudgeTimer = window.setTimeout(() => {
        idleNudgeTimer = null;
        runIdleNudge(nextBeat);
      }, 650);
    }
  };

  const onResize = () => {
    cacheRects();
  };
  window.addEventListener('resize', onResize, { passive: true });

  const getPointerEchoSignal = (): PointerEchoSignal => ({
    dragX: echoState.dragX,
    dragY: echoState.dragY,
    velX: echoState.velX,
    velY: echoState.velY,
    active: echoState.dragging || echoState.returning,
  });

  const cleanup = () => {
    cancelIdleNudge();
    window.removeEventListener('resize', onResize);

    beatEls[0]?.removeEventListener('pointerover', onMovePointerOver);
    beatEls[0]?.removeEventListener('pointerout', onMovePointerOut);
    beatEls[1]?.removeEventListener('pointerdown', onBreakPointerDown);
    beatEls[1]?.removeEventListener('pointerover', onBreakPointerOver);
    beatEls[1]?.removeEventListener('pointerout', onBreakPointerOut);
    beatEls[1]?.removeEventListener('pointerleave', onBreakPointerLeave);
    beatEls[2]?.removeEventListener('pointerdown', onPlayPointerDown);
    beatEls[2]?.removeEventListener('pointerover', onPlayPointerOver);
    window.removeEventListener('pointermove', onPlayPointerMove);
    window.removeEventListener('pointerup', onPlayPointerUp);
    window.removeEventListener('pointercancel', onPlayPointerUp);
    beatEls[3]?.removeEventListener('pointerdown', onEchoPointerDown);
    window.removeEventListener('pointermove', onEchoPointerMove);
    window.removeEventListener('pointerup', onEchoPointerUp);
    window.removeEventListener('pointercancel', onEchoPointerUp);
    beatEls[4]?.removeEventListener('pointermove', onWindowPointerMove);
    beatEls[4]?.removeEventListener('pointerdown', onWindowPointerDown);

    for (const { btn, fn } of kbdHandlers) {
      btn?.removeEventListener('click', fn);
    }

    for (let i = 0; i < 5; i++) {
      resetBeat(i);
      beatEls[i]?.classList.remove('is-live-beat');
    }

    moveDraggables.forEach((d) => d.kill());
    moveDrags.forEach((el) => InertiaPlugin.untrack(el, 'x,y'));

    activeBodies.clear();
    if (tickerAttached) {
      gsap.ticker.remove(stepPhysics);
      tickerAttached = false;
    }
  };

  return {
    setLiveBeat,
    getPointerEchoSignal,
    cleanup,
  };
}
