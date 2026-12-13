/**
 * Shapes the demo scene can show. Kept free of three.js imports so pages can
 * build their toolbar without loading the 3D chunk.
 */
export const DEMO_SHAPES = ["torusKnot", "roundedBox", "icosahedron"] as const;

export type DemoShape = (typeof DEMO_SHAPES)[number];

export const DEMO_SHAPE_LABELS: Record<DemoShape, string> = {
  torusKnot: "Torus knot",
  roundedBox: "Rounded box",
  icosahedron: "Icosahedron",
};

export const nextDemoShape = (shape: DemoShape): DemoShape =>
  DEMO_SHAPES[(DEMO_SHAPES.indexOf(shape) + 1) % DEMO_SHAPES.length] ??
  DEMO_SHAPES[0];
