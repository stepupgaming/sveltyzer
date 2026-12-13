/**
 * Lathe profiles for the lab scene's glassware, built in code so the scene
 * needs no model files. Every vessel has a real wall: the profile runs up the
 * inside, over the lip and back down the outside, so the glass catches light
 * on both faces.
 *
 * LatheGeometry's front faces lie to the right of the direction the profile
 * is walked (r to the right, y up), so solids are listed counterclockwise
 * starting at the bottom center, and walls are reversed where needed.
 */
import { LatheGeometry, Vector2 } from "three";

type Point = readonly [r: number, y: number];

/** Replaces each inner corner of a polyline with a quadratic fillet. */
export function roundCorners(
  points: readonly Point[],
  radius: number,
  segments = 6
): Vector2[] {
  const out: Vector2[] = [];
  const first = points[0];
  if (!first) {
    return out;
  }
  out.push(new Vector2(first[0], first[1]));
  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1] as Point;
    const cur = points[i] as Point;
    const next = points[i + 1] as Point;
    const inLen = Math.hypot(cur[0] - prev[0], cur[1] - prev[1]);
    const outLen = Math.hypot(next[0] - cur[0], next[1] - cur[1]);
    const r = Math.min(radius, inLen / 2, outLen / 2);
    const a = new Vector2(
      cur[0] + ((prev[0] - cur[0]) / inLen) * r,
      cur[1] + ((prev[1] - cur[1]) / inLen) * r
    );
    const b = new Vector2(
      cur[0] + ((next[0] - cur[0]) / outLen) * r,
      cur[1] + ((next[1] - cur[1]) / outLen) * r
    );
    for (let s = 0; s <= segments; s++) {
      const t = s / segments;
      const u = 1 - t;
      out.push(
        new Vector2(
          u * u * a.x + 2 * u * t * cur[0] + t * t * b.x,
          u * u * a.y + 2 * u * t * cur[1] + t * t * b.y
        )
      );
    }
  }
  const last = points.at(-1) as Point;
  out.push(new Vector2(last[0], last[1]));
  return out;
}

/** Radius of a profile (listed bottom to top) at height y. */
export function radiusAt(profile: readonly Point[], y: number): number {
  for (let i = 1; i < profile.length; i++) {
    const a = profile[i - 1] as Point;
    const b = profile[i] as Point;
    if (y >= a[1] && y <= b[1] && b[1] !== a[1]) {
      return a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]);
    }
  }
  return (profile.at(-1) as Point)[0];
}

// LatheGeometry already averages normals across its seam. Recomputing them
// with computeVertexNormals() would leave a hard line down one side.
const lathe = (points: Vector2[], segments: number) =>
  new LatheGeometry(points, segments);

/** Erlenmeyer flask: inner wall from the bottom up, base at y = 0. */
export const FLASK_INNER: readonly Point[] = [
  [0, 0.06],
  [0.93, 0.06],
  [0.3, 1.58],
  [0.25, 1.78],
  [0.25, 2.44],
];

const WALL = 0.035;

/** The flask glass, 2.48 units tall. */
export function flaskGeometry(segments = 96) {
  const outer: Point[] = [
    [0.3, 2.44],
    [0.36, 2.46],
    [0.34, 2.5],
    [0.25 + WALL, 2.5],
    [0.25 + WALL, 1.78],
    [0.3 + WALL, 1.6],
    [0.93 + WALL * 1.4, 0.04],
    [0.9, 0],
    [0, 0],
  ];
  // Inside up, over the lip, outside down. The lip and heel get small fillets.
  const profile = roundCorners([...FLASK_INNER, ...outer], 0.05);
  return lathe(profile.reverse(), segments);
}

/** The elixir: the flask's inside, filled to `level`, slightly inset. */
export function liquidGeometry(level: number, segments = 96) {
  const inset = 0.012;
  const surface = radiusAt(FLASK_INNER, level) - inset;
  const points: Point[] = [
    [0, FLASK_INNER[0]?.[1] ?? 0.06],
    [0.93 - inset * 2, 0.07],
    [surface, level],
    [0, level],
  ];
  const profile = roundCorners(points, 0.08);
  // Radial rings on the surface, so it can ripple.
  const rings = 14;
  const cap = profile.pop() as Vector2;
  const edge = profile.at(-1) as Vector2;
  for (let i = 1; i < rings; i++) {
    profile.push(new Vector2(edge.x * (1 - i / rings), level));
  }
  profile.push(cap);
  return lathe(profile, segments);
}

/** Round-bottomed test tube with a rolled lip. */
export function testTubeGeometry(radius = 0.11, height = 1.15, segments = 48) {
  const points: Point[] = [];
  const bottomSteps = 8;
  for (let i = 0; i <= bottomSteps; i++) {
    const a = (i / bottomSteps) * (Math.PI / 2);
    points.push([
      Math.sin(a) * (radius - WALL * 0.6),
      radius - Math.cos(a) * (radius - WALL * 0.6),
    ]);
  }
  points.push([radius - WALL * 0.6, height]);
  points.push([radius + 0.015, height + 0.01]);
  points.push([radius, height - 0.03]);
  for (let i = bottomSteps; i >= 0; i--) {
    const a = (i / bottomSteps) * (Math.PI / 2);
    points.push([Math.sin(a) * radius, radius - Math.cos(a) * radius - 0.005]);
  }
  return lathe(points.map(([r, y]) => new Vector2(r, y)).reverse(), segments);
}

/** Contents of a test tube, filled to `level` above its bottom. */
export function tubeLiquidGeometry(radius = 0.11, level = 0.45, segments = 48) {
  const r = radius - WALL * 0.6 - 0.006;
  const points: Vector2[] = [];
  const steps = 8;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * (Math.PI / 2);
    points.push(new Vector2(Math.sin(a) * r, radius - Math.cos(a) * r));
  }
  points.push(new Vector2(r, level), new Vector2(0, level));
  return lathe(points, segments);
}

/** Straight-walled beaker with a heavy base. */
export function beakerGeometry(radius = 0.42, height = 0.9, segments = 72) {
  const profile = roundCorners(
    [
      [0, 0.05],
      [radius - WALL, 0.05],
      [radius - WALL, height],
      [radius + 0.03, height + 0.02],
      [radius, height - 0.04],
      [radius, 0],
      [0, 0],
    ],
    0.035
  );
  return lathe(profile.reverse(), segments);
}

/** The ceramic hot plate under the flask: a rounded puck. */
export function hotPlateGeometry(radius = 1.3, height = 0.2, segments = 96) {
  const profile = roundCorners(
    [
      [0, height],
      [radius - 0.04, height],
      [radius, height * 0.4],
      [radius - 0.06, 0],
      [0, 0],
    ],
    0.06
  );
  return lathe(profile.reverse(), segments);
}
