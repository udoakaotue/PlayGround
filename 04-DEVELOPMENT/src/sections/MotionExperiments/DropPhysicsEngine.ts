import type MatterType from 'matter-js';
import { gsap } from '@/animations/gsap';

export type DropShapeKind = 'circle' | 'square' | 'triangle' | 'slashes';

interface DropBodyMeta {
  kind: DropShapeKind;
  color: string;
  size: number;
  homeX: number;
  homeY: number;
}

export interface DropEngineCallbacks {
  onFrameCostMs?: (ms: number) => void;
}

export interface DropPhysicsController {
  readonly start: (freezeDeterministicRest?: boolean) => void;
  readonly pause: () => void;
  readonly resume: () => void;
  readonly shakeOrFlipGravity: () => void;
  readonly nudge: () => void;
  readonly resize: () => void;
  readonly stopAndClear: () => void;
  readonly getBodyCount: () => number;
}

const DROP_COLORS = ['#FF4D00', '#DFFF00', '#7038FF', '#FF4FA3', '#F5F0E8'] as const;
const DROP_KINDS: readonly DropShapeKind[] = ['circle', 'square', 'triangle', 'slashes'] as const;

let matterModulePromise: Promise<typeof MatterType> | null = null;

/**
 * Lazy-loads Matter.js strictly on demand so it never enters the initial bundle chunk.
 */
export function preloadMatter(): Promise<typeof MatterType> {
  if (!matterModulePromise) {
    matterModulePromise = import('matter-js').then(
      (mod) => (mod.default ?? mod) as typeof MatterType,
    );
  }
  return matterModulePromise;
}

/** Deterministic seeded PRNG (Mulberry32) so every entry produces identical seeded openings. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Custom flat-fill Matter.js rigid-body physics controller for Experiment 05 (DROP).
 *
 * - Cap: 34 dynamic bodies on desktop, 20 on mobile (<= 40 / 24 including walls & letter pedestals).
 * - Sleeping bodies enabled (`enableSleeping: true`) so settled piles cost near-0ms/frame.
 * - Custom DPR-capped (`<= 1.75`) flat-fill canvas renderer matching PLAY//GROUND palette (zero strokes).
 * - Grab, drag & throw with real pointer velocity; click/tap empty space flips gravity briefly & shakes pile.
 * - 3s idle auto-return settles scattered shapes cleanly back toward seeded home formation.
 */
export function createDropPhysicsController(
  containerEl: HTMLElement,
  canvasEl: HTMLCanvasElement,
  verbEl: HTMLElement | null,
  callbacks: DropEngineCallbacks = {},
): DropPhysicsController {
  let Matter: typeof MatterType | null = null;
  let engine: MatterType.Engine | null = null;
  let dynamicBodies: MatterType.Body[] = [];
  const metaMap = new Map<number, DropBodyMeta>();

  let width = Math.max(1, containerEl.clientWidth || window.innerWidth);
  let height = Math.max(1, containerEl.clientHeight || window.innerHeight);
  let dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  let ctx: CanvasRenderingContext2D | null = null;

  let running = false;
  let tickerAttached = false;
  let lastTickMs = 0;
  let startToken = 0;

  let gravityFlipTimer: number | null = null;
  let idleReturnTimer: number | null = null;
  let returningHome = false;
  let returnProgress = 0;

  // Grab/drag/throw pointer state
  const grab = {
    body: null as MatterType.Body | null,
    pointerId: -1,
    offsetX: 0,
    offsetY: 0,
    lastX: 0,
    lastY: 0,
    lastT: 0,
    vx: 0,
    vy: 0,
    moved: false,
  };

  const clearTimers = () => {
    if (gravityFlipTimer !== null) {
      window.clearTimeout(gravityFlipTimer);
      gravityFlipTimer = null;
    }
    if (idleReturnTimer !== null) {
      window.clearTimeout(idleReturnTimer);
      idleReturnTimer = null;
    }
  };

  const sizeCanvas = () => {
    const r = containerEl.getBoundingClientRect();
    width = Math.max(300, Math.round(r.width || window.innerWidth));
    height = Math.max(300, Math.round(r.height || window.innerHeight));
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvasEl.width = Math.round(width * dpr);
    canvasEl.height = Math.round(height * dpr);
    canvasEl.style.width = `${width}px`;
    canvasEl.style.height = `${height}px`;
    ctx = canvasEl.getContext('2d');
  };

  const drawFlatBodies = () => {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < dynamicBodies.length; i++) {
      const body = dynamicBodies[i]!;
      const meta = metaMap.get(body.id);
      if (!meta) continue;

      ctx.save();
      ctx.translate(body.position.x, body.position.y);
      ctx.rotate(body.angle);
      ctx.fillStyle = meta.color;

      const s = meta.size;
      if (meta.kind === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (meta.kind === 'square') {
        ctx.fillRect(-s * 0.5, -s * 0.5, s, s);
      } else if (meta.kind === 'triangle') {
        const r = s * 0.58;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.866, r * 0.5);
        ctx.lineTo(-r * 0.866, r * 0.5);
        ctx.closePath();
        ctx.fill();
      } else {
        // Double-slash `//` brand mark geometry (flat filled parallelograms, zero stroke)
        const h = s * 0.92;
        const w = s * 0.24;
        const skew = s * 0.16;
        for (const ox of [-s * 0.2, s * 0.2]) {
          ctx.beginPath();
          ctx.moveTo(ox - w * 0.5 + skew, -h * 0.5);
          ctx.lineTo(ox + w * 0.5 + skew, -h * 0.5);
          ctx.lineTo(ox + w * 0.5 - skew, h * 0.5);
          ctx.lineTo(ox - w * 0.5 - skew, h * 0.5);
          ctx.closePath();
          ctx.fill();
        }
      }

      ctx.restore();
    }
  };

  const buildWorld = (M: typeof MatterType, freezeDeterministicRest: boolean) => {
    sizeCanvas();
    if (engine) {
      M.World.clear(engine.world, false);
      M.Engine.clear(engine);
    }
    metaMap.clear();
    dynamicBodies = [];
    returningHome = false;
    returnProgress = 0;

    engine = M.Engine.create({
      enableSleeping: true,
      gravity: { x: 0, y: 1.15, scale: 0.001 },
    });

    const isMobile = width < 768;
    const wallThick = 80;
    const rightGutter = isMobile ? 38 : 56;
    const floorY = height - (isMobile ? 28 : 36);

    // Viewport boundary walls (left, right clearing dot rail, floor, high ceiling)
    const walls = [
      M.Bodies.rectangle(width * 0.5, floorY + wallThick * 0.5, width + wallThick * 2, wallThick, {
        isStatic: true,
        restitution: 0.5,
        friction: 0.5,
      }),
      M.Bodies.rectangle(-wallThick * 0.5, height * 0.5, wallThick, height * 3, { isStatic: true }),
      M.Bodies.rectangle(width - rightGutter + wallThick * 0.5, height * 0.5, wallThick, height * 3, {
        isStatic: true,
      }),
      M.Bodies.rectangle(width * 0.5, -height * 0.85, width + wallThick * 2, wallThick, {
        isStatic: true,
      }),
    ];

    // Mirror DROP verb pedestal as a static collider so shapes bounce off and pile around/above DROP,
    // keeping DROP 100% unobstructed and readable at rest!
    if (verbEl) {
      const cr = containerEl.getBoundingClientRect();
      const vr = verbEl.getBoundingClientRect();
      if (vr.width > 40 && vr.height > 20) {
        const vx = vr.left - cr.left + vr.width * 0.5;
        const vy = vr.top - cr.top + vr.height * 0.5;
        walls.push(
          M.Bodies.rectangle(vx, vy, vr.width * 0.94, vr.height * 0.78, {
            isStatic: true,
            restitution: 0.52,
            friction: 0.42,
          }),
        );
      }
    }

    M.Composite.add(engine.world, walls);

    // Seeded deterministic body creation (34 desktop / 20 mobile — well within 40 / 24 cap)
    const rng = mulberry32(20260405);
    const bodyCount = isMobile ? 20 : 34;
    const usableW = Math.max(180, width - rightGutter - 64);
    const baseSize = isMobile ? 34 : 52;

    for (let i = 0; i < bodyCount; i++) {
      const kind = DROP_KINDS[i % DROP_KINDS.length]!;
      const color = DROP_COLORS[i % DROP_COLORS.length]!;
      const size = Math.round(baseSize * (0.76 + rng() * 0.44));
      const colSpan = usableW / Math.min(8, bodyCount);
      const x = 32 + ((i % 8) + 0.5) * colSpan + (rng() - 0.5) * (colSpan * 0.45);
      const rowWave = Math.floor(i / 8);
      const y = -60 - rowWave * (size * 1.45) - rng() * 55;

      const common: MatterType.IChamferableBodyDefinition = {
        restitution: 0.56,
        friction: 0.34,
        frictionAir: 0.014,
        angle: (rng() - 0.5) * 1.4,
      };

      let body: MatterType.Body;
      if (kind === 'circle') {
        body = M.Bodies.circle(x, y, size * 0.5, common);
      } else if (kind === 'triangle') {
        body = M.Bodies.polygon(x, y, 3, size * 0.58, common);
      } else {
        body = M.Bodies.rectangle(x, y, size, size * (kind === 'slashes' ? 0.9 : 1), common);
      }

      metaMap.set(body.id, { kind, color, size, homeX: x, homeY: Math.min(floorY - size, height * 0.38) });
      dynamicBodies.push(body);
    }

    M.Composite.add(engine.world, dynamicBodies);

    if (freezeDeterministicRest) {
      // Advance deterministically 135 fixed steps to land on the exact settled seeded pile
      for (let step = 0; step < 135; step++) {
        M.Engine.update(engine, 1000 / 60);
      }
      // Record exact settled home positions
      for (const b of dynamicBodies) {
        const meta = metaMap.get(b.id);
        if (meta) {
          meta.homeX = b.position.x;
          meta.homeY = b.position.y;
        }
      }
      drawFlatBodies();
    } else {
      // Pre-step 12 frames so the first shapes are already visibly entering from the top edge
      for (let step = 0; step < 12; step++) {
        M.Engine.update(engine, 1000 / 60);
      }
      drawFlatBodies();
    }
  };

  const wakeAllBodies = () => {
    if (!Matter) return;
    for (const b of dynamicBodies) {
      Matter.Sleeping.set(b, false);
    }
  };

  const scheduleIdleReturn = () => {
    if (idleReturnTimer !== null) window.clearTimeout(idleReturnTimer);
    idleReturnTimer = window.setTimeout(() => {
      idleReturnTimer = null;
      if (!running || !Matter || !engine) return;
      wakeAllBodies();
      returningHome = true;
      returnProgress = 0;
    }, 3000);
  };

  const stepPhysics = () => {
    if (!running || document.hidden || !Matter || !engine) {
      detachTicker();
      return;
    }

    const t0 = performance.now();
    const dt = Math.min(25, Math.max(6, t0 - lastTickMs));
    lastTickMs = t0;

    if (returningHome) {
      returnProgress += dt / 750;
      const pull = Math.min(0.18, 0.08 + returnProgress * 0.1);
      for (const b of dynamicBodies) {
        const meta = metaMap.get(b.id);
        if (!meta) continue;
        // Gently gather strays back inside the center pile column while letting gravity settle them
        const targetX = Math.max(48, Math.min(width - 72, meta.homeX));
        const dx = targetX - b.position.x;
        if (Math.abs(dx) > 6) {
          Matter.Body.setVelocity(b, {
            x: b.velocity.x * 0.78 + dx * pull * 0.14,
            y: b.velocity.y * 0.92,
          });
        }
      }
      if (returnProgress >= 1) {
        returningHome = false;
      }
    }

    Matter.Engine.update(engine, dt);
    drawFlatBodies();

    callbacks.onFrameCostMs?.(performance.now() - t0);
  };

  const attachTicker = () => {
    if (tickerAttached || document.hidden) return;
    lastTickMs = performance.now();
    tickerAttached = true;
    gsap.ticker.add(stepPhysics);
  };

  const detachTicker = () => {
    if (!tickerAttached) return;
    gsap.ticker.remove(stepPhysics);
    tickerAttached = false;
  };

  const shakeOrFlipGravity = () => {
    if (!running || !Matter || !engine) return;
    returningHome = false;
    wakeAllBodies();
    if (gravityFlipTimer !== null) window.clearTimeout(gravityFlipTimer);

    // Brief gravity flip + pile shake, then heavy slam back down
    engine.gravity.y = -1.25;
    for (let i = 0; i < dynamicBodies.length; i++) {
      const b = dynamicBodies[i]!;
      const dir = i % 2 === 0 ? 1 : -1;
      Matter.Body.setVelocity(b, {
        x: dir * (3.5 + (i % 5) * 1.4),
        y: -(7.5 + (i % 4) * 2.1),
      });
      Matter.Body.setAngularVelocity(b, dir * 0.14);
    }

    gravityFlipTimer = window.setTimeout(() => {
      gravityFlipTimer = null;
      if (engine) engine.gravity.y = 1.15;
      scheduleIdleReturn();
    }, 340);
  };

  const nudge = () => {
    if (!running || !Matter || !engine || dynamicBodies.length === 0) return;
    wakeAllBodies();
    // Give the topmost 3 shapes a crisp playful pop so touch users discover physical weight
    const count = Math.min(3, dynamicBodies.length);
    for (let i = 0; i < count; i++) {
      const b = dynamicBodies[dynamicBodies.length - 1 - i]!;
      Matter.Body.setVelocity(b, { x: (i - 1) * 3.5, y: -9.5 });
    }
  };

  // Delegated pointer grab / drag / throw & tap-shake
  const toCanvasPoint = (clientX: number, clientY: number) => {
    const r = containerEl.getBoundingClientRect();
    return { x: clientX - r.left, y: clientY - r.top };
  };

  const onPointerDown = (e: PointerEvent) => {
    if (!running || !Matter || !engine) return;
    if ((e.target as HTMLElement | null)?.closest('.pg-exp-rail')) return;
    const pt = toCanvasPoint(e.clientX, e.clientY);
    const hits = Matter.Query.point(dynamicBodies, pt);

    if (hits.length > 0) {
      const body = hits[hits.length - 1]!;
      returningHome = false;
      if (idleReturnTimer !== null) window.clearTimeout(idleReturnTimer);
      Matter.Sleeping.set(body, false);
      grab.body = body;
      grab.pointerId = e.pointerId;
      grab.offsetX = body.position.x - pt.x;
      grab.offsetY = body.position.y - pt.y;
      grab.lastX = pt.x;
      grab.lastY = pt.y;
      grab.lastT = performance.now();
      grab.vx = 0;
      grab.vy = 0;
      grab.moved = false;
      containerEl.classList.add('is-dragging');
      containerEl.style.touchAction = 'none';
      try {
        containerEl.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic test events
      }
      return;
    }

    // Clicked/tapped empty space -> shake pile & brief gravity flip!
    shakeOrFlipGravity();
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!grab.body || e.pointerId !== grab.pointerId || !Matter) return;
    const pt = toCanvasPoint(e.clientX, e.clientY);
    const now = performance.now();
    const dt = Math.max(8, now - grab.lastT);
    const dx = pt.x - grab.lastX;
    const dy = pt.y - grab.lastY;
    if (Math.hypot(dx, dy) > 3) grab.moved = true;

    grab.vx = grab.vx * 0.45 + ((dx / dt) * 16.6) * 0.55;
    grab.vy = grab.vy * 0.45 + ((dy / dt) * 16.6) * 0.55;
    grab.lastX = pt.x;
    grab.lastY = pt.y;
    grab.lastT = now;

    const clampedX = Math.max(28, Math.min(width - 68, pt.x + grab.offsetX));
    const clampedY = Math.max(28, Math.min(height - 48, pt.y + grab.offsetY));
    Matter.Body.setPosition(grab.body, { x: clampedX, y: clampedY });
    Matter.Body.setVelocity(grab.body, { x: 0, y: 0 });
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!grab.body || e.pointerId !== grab.pointerId || !Matter) return;
    const body = grab.body;
    grab.body = null;
    grab.pointerId = -1;
    containerEl.classList.remove('is-dragging');
    containerEl.style.touchAction = '';
    try {
      containerEl.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }

    if (grab.moved) {
      Matter.Body.setVelocity(body, {
        x: Math.max(-24, Math.min(24, grab.vx * 1.15)),
        y: Math.max(-24, Math.min(24, grab.vy * 1.15)),
      });
    } else {
      // Quick tap directly on a shape pops it upward
      Matter.Body.setVelocity(body, { x: (Math.random() - 0.5) * 8, y: -14 });
    }
    scheduleIdleReturn();
  };

  containerEl.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  window.addEventListener('pointercancel', onPointerUp, { passive: true });

  const start = (freezeDeterministicRest = false) => {
    const token = ++startToken;
    running = true;
    clearTimers();

    const boot = (M: typeof MatterType) => {
      if (token !== startToken || !running) return;
      Matter = M;
      buildWorld(M, freezeDeterministicRest);
      if (!freezeDeterministicRest) {
        attachTicker();
      }
    };

    if (Matter) {
      boot(Matter);
    } else {
      preloadMatter()
        .then((M) => boot(M))
        .catch(() => {
          // Graceful no-op if lazy chunk aborted during fast unmount
        });
    }
  };

  const pause = () => {
    detachTicker();
  };

  const resume = () => {
    if (running && Matter && engine) {
      attachTicker();
    }
  };

  const resize = () => {
    if (!running || !Matter) return;
    buildWorld(Matter, false);
  };

  const stopAndClear = () => {
    startToken++;
    running = false;
    returningHome = false;
    grab.body = null;
    grab.pointerId = -1;
    containerEl.classList.remove('is-dragging');
    containerEl.style.touchAction = '';
    clearTimers();
    detachTicker();

    if (Matter && engine) {
      Matter.World.clear(engine.world, false);
      Matter.Engine.clear(engine);
    }
    engine = null;
    dynamicBodies = [];
    metaMap.clear();
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
    }
  };

  return {
    start,
    pause,
    resume,
    shakeOrFlipGravity,
    nudge,
    resize,
    stopAndClear,
    getBodyCount: () => dynamicBodies.length,
  };
}
