import { Effect } from "postprocessing";
import { Uniform, Vector2 } from "three";

const fragmentShader = /* glsl */ `
  uniform vec2 uOrigin;
  uniform vec2 uSize;
  uniform float uStrength;
  uniform float uTime;

  void mainUv(inout vec2 uv) {
    // A column of rising hot air above the flask's mouth: x runs -1..1
    // across it, y runs 0..1 up it.
    vec2 d = (uv - uOrigin) / uSize;
    float across = 1.0 - smoothstep(0.35, 1.0, abs(d.x));
    float up = smoothstep(-0.05, 0.12, d.y) * (1.0 - smoothstep(0.55, 1.0, d.y));
    float mask = across * up * uStrength;
    if (mask <= 0.0) {
      return;
    }
    float t = uTime;
    float wx = sin(d.y * 26.0 - t * 7.0 + sin(d.x * 9.0 + t) * 1.5);
    float wy = sin(d.x * 21.0 + t * 5.0) * cos(d.y * 13.0 - t * 3.0);
    uv += vec2(wx, wy * 0.6) * uSize.x * 0.035 * mask;
  }
`;

/**
 * Heat shimmer: bends the picture in a column above a point on screen, the
 * way hot air wobbles above a flame. Set `origin` (the mouth of the flask,
 * in 0..1 screen UV) and `size` (the column's half width and height) each
 * frame.
 */
export class HeatHazeEffect extends Effect {
  constructor() {
    super("HeatHazeEffect", fragmentShader, {
      uniforms: new Map<string, Uniform>([
        ["uOrigin", new Uniform(new Vector2(0.5, 0.7))],
        ["uSize", new Uniform(new Vector2(0.05, 0.25))],
        ["uStrength", new Uniform(0)],
        ["uTime", new Uniform(0)],
      ]),
    });
  }

  get origin(): Vector2 {
    return this.uniforms.get("uOrigin")?.value as Vector2;
  }

  get size(): Vector2 {
    return this.uniforms.get("uSize")?.value as Vector2;
  }

  set strength(value: number) {
    const uniform = this.uniforms.get("uStrength");
    if (uniform) {
      uniform.value = value;
    }
  }

  set time(value: number) {
    const uniform = this.uniforms.get("uTime");
    if (uniform) {
      uniform.value = value;
    }
  }
}
