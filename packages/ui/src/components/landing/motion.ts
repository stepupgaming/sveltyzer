/**
 * Tiny animation helpers for the landing effects. They replace the `motion`
 * library with the Web Animations API and CSS: a frame is a plain style
 * object, a transition is a tween or a spring turned into a CSS `linear()`
 * easing.
 */

export interface Frame {
  filter?: string;
  opacity?: number;
  rotate?: number;
  rotateX?: number;
  scale?: number;
  x?: number;
  y?: number;
}

export interface Transition {
  /** Spring "bounciness" (0 = none, 1 = very), used with `duration`. */
  bounce?: number;
  damping?: number;
  /** Seconds. */
  duration?: number;
  /** CSS easing for tweens. */
  ease?: string;
  stiffness?: number;
  type?: "spring" | "tween";
}

export interface ItemVariants {
  hidden?: Frame;
  transition?: Transition;
  visible?: Frame;
}

export interface ContainerVariants {
  /** Seconds before the first child starts. */
  delayChildren?: number;
  /** Seconds between two children. */
  staggerChildren?: number;
}

export interface GroupVariants {
  container?: ContainerVariants;
  item?: ItemVariants;
}

const DEFAULT_EASE = "cubic-bezier(0.25, 0.1, 0.25, 1)";

/** Turns a frame into Web Animations keyframe properties. */
export function toKeyframe(frame: Frame): Keyframe {
  const parts: string[] = [];
  if (frame.x !== undefined || frame.y !== undefined) {
    parts.push(`translate(${frame.x ?? 0}px, ${frame.y ?? 0}px)`);
  }
  if (frame.scale !== undefined) {
    parts.push(`scale(${frame.scale})`);
  }
  if (frame.rotate !== undefined) {
    parts.push(`rotate(${frame.rotate}deg)`);
  }
  if (frame.rotateX !== undefined) {
    parts.push(`perspective(600px) rotateX(${frame.rotateX}deg)`);
  }
  const keyframe: Keyframe = {};
  if (parts.length > 0) {
    keyframe.transform = parts.join(" ");
  }
  if (frame.opacity !== undefined) {
    keyframe.opacity = frame.opacity;
  }
  if (frame.filter !== undefined) {
    keyframe.filter = frame.filter;
  }
  return keyframe;
}

/** Fills in the "identity" value for every property the other frame animates. */
export function completeFrames(hidden: Frame, visible: Frame): [Frame, Frame] {
  const identity: Required<Frame> = {
    filter: "blur(0px)",
    opacity: 1,
    rotate: 0,
    rotateX: 0,
    scale: 1,
    x: 0,
    y: 0,
  };
  const from: Frame = { ...hidden };
  const to: Frame = { ...visible };
  for (const key of Object.keys(identity) as (keyof Frame)[]) {
    if (key in from && !(key in to)) {
      (to as Record<string, unknown>)[key] = identity[key];
    }
    if (key in to && !(key in from)) {
      (from as Record<string, unknown>)[key] = identity[key];
    }
  }
  return [from, to];
}

const springCache = new Map<string, { duration: number; easing: string }>();

/**
 * Simulates a damped spring from 0 to 1 and returns it as a CSS `linear()`
 * easing plus its length in ms. `bounce`+`duration` work like motion's
 * duration-based springs; `stiffness`/`damping` like its physical ones (mass 1).
 */
export function springEasing(t: Transition): {
  duration: number;
  easing: string;
} {
  const cacheKey = JSON.stringify(t);
  const cached = springCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  let omega: number;
  let zeta: number;
  let total: number;
  if (t.stiffness !== undefined || t.damping !== undefined) {
    const k = t.stiffness ?? 100;
    const c = t.damping ?? 10;
    omega = Math.sqrt(k);
    zeta = c / (2 * omega);
    total = Math.min(3, Math.max(0.3, 7 / (Math.max(zeta, 0.05) * omega)));
  } else {
    const bounce = Math.min(Math.max(t.bounce ?? 0.25, 0), 0.95);
    total = t.duration ?? 0.8;
    zeta = 1 - bounce;
    // Settle (envelope below ~0.2 %) at the end of the duration.
    omega = 6 / (zeta * total);
  }

  const samples = 60;
  const points: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const time = (i / samples) * total;
    let x: number;
    if (zeta < 1) {
      const wd = omega * Math.sqrt(1 - zeta * zeta);
      x =
        1 -
        Math.exp(-zeta * omega * time) *
          (Math.cos(wd * time) + ((zeta * omega) / wd) * Math.sin(wd * time));
    } else {
      x = 1 - Math.exp(-omega * time) * (1 + omega * time);
    }
    points.push(i === samples ? "1" : x.toFixed(4));
  }
  const result = {
    duration: total * 1000,
    easing: `linear(${points.join(", ")})`,
  };
  springCache.set(cacheKey, result);
  return result;
}

/** Resolves a transition to Web Animations timing (duration in ms, easing). */
export function resolveTiming(
  t: Transition | undefined,
  fallbackDuration = 0.3
) {
  if (
    t &&
    (t.type === "spring" || t.bounce !== undefined || t.stiffness !== undefined)
  ) {
    return springEasing(t);
  }
  return {
    duration: (t?.duration ?? fallbackDuration) * 1000,
    easing: t?.ease ?? DEFAULT_EASE,
  };
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true
  );
}
