/**
 * Materials for the lab scene.
 *
 * - Elixir: a raymarched glowing volume (see createElixirMaterial).
 * - Glass: MeshPhysicalMaterial with its alpha driven by fresnel and by its
 *   own reflections, so the walls stay clear face-on and catch light at the
 *   edges. Each vessel draws its back faces first, then its front faces,
 *   which write depth so depth of field keeps the glass sharp.
 * - Embers: additive points that rise from the flask's mouth.
 */
import {
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  Color,
  DoubleSide,
  FrontSide,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  type Side,
  Vector2,
} from "three";

const NOISE = /* glsl */ `
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x),
          mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
          mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec3(1.7, 9.2, 3.1);
      a *= 0.5;
    }
    return v;
  }
`;

export interface ElixirUniforms {
  uBottom: { value: number };
  uColor: { value: Color };
  uDeep: { value: Color };
  uDensity: { value: number };
  uGlow: { value: number };
  uHeat: { value: number };
  uHot: { value: Color };
  uLevel: { value: number };
  uR0: { value: number };
  uSlope: { value: number };
  uStep: { value: number };
  uTime: { value: number };
  [uniform: string]: { value: unknown };
}

/** The inside of a vessel, as a cone: radius r0 at y = bottom, then slope. */
export interface VesselShape {
  bottom: number;
  /** How strongly the elixir absorbs light: bigger for thin vessels. */
  density: number;
  r0: number;
  slope: number;
  /** Raymarch step, about the vessel's widest chord / 40. */
  step: number;
}

/**
 * The elixir is a volume, not a surface: each pixel of the liquid's front
 * face marches a ray through it and gathers light from a swirling plume
 * field, so you see glowing currents at different depths turn and rise.
 * Values above 1 are what the bloom pass picks up.
 */
export function createElixirMaterial(level: number, shape: VesselShape) {
  const uniforms: ElixirUniforms = {
    uColor: { value: new Color("#ff3e00") },
    uDeep: { value: new Color("#5a0d00") },
    uHot: { value: new Color("#ffc58a") },
    uGlow: { value: 1 },
    uHeat: { value: 0 },
    uLevel: { value: level },
    uTime: { value: 0 },
    uBottom: { value: shape.bottom },
    uDensity: { value: shape.density },
    uR0: { value: shape.r0 },
    uSlope: { value: shape.slope },
    uStep: { value: shape.step },
  };
  return new ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uHeat;
      uniform float uLevel;
      varying vec3 vPos;
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vRay;
      varying float vSurface;
      void main() {
        vec3 p = position;
        vSurface = step(uLevel - 0.001, p.y);
        if (vSurface > 0.5) {
          float r = length(p.xz);
          float wave = sin(r * 22.0 - uTime * 5.0) * 0.5
            + sin(p.x * 9.0 + uTime * 3.1) * cos(p.z * 8.0 - uTime * 2.3) * 0.5;
          p.y += wave * 0.018 * uHeat;
        }
        vPos = p;
        // The ray from the camera, in the liquid's own space.
        vec3 camLocal = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
        vRay = p - camLocal;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vView = -mv.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform vec3 uDeep;
      uniform vec3 uHot;
      uniform float uGlow;
      uniform float uHeat;
      uniform float uLevel;
      uniform float uTime;
      uniform float uBottom;
      uniform float uDensity;
      uniform float uR0;
      uniform float uSlope;
      uniform float uStep;
      varying vec3 vPos;
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vRay;
      varying float vSurface;
      ${NOISE}
      float fbm3(vec3 p) {
        float v = 0.5 * noise(p);
        v += 0.25 * noise(p * 2.03 + vec3(1.7, 9.2, 3.1));
        v += 0.125 * noise(p * 4.11 + vec3(4.3, 2.8, 7.7));
        return v / 0.875;
      }
      // Glow density at a point: a vortex that turns faster as it rises, and
      // convection columns climbing from the heated floor.
      float plume(vec3 q) {
        float t = uTime;
        float r = length(q.xz);
        float ang = q.y * 1.8 + t * 0.4;
        float c = cos(ang);
        float s = sin(ang);
        vec3 w = vec3(c * q.x - s * q.z, q.y, s * q.x + c * q.z);
        float n = fbm3(w * vec3(2.6, 1.6, 2.6) + vec3(0.0, -t * 0.9, 0.0));
        float column = exp(-r * r * 4.0);
        float floorHeat = 1.0 - smoothstep(uBottom, uLevel, q.y);
        return n * (0.7 + 0.5 * column * (0.3 + 0.7 * uHeat))
          + floorHeat * 0.18 * uHeat;
      }
      void main() {
        vec3 n = normalize(vNormal);
        vec3 v = normalize(vView);
        float facing = clamp(abs(dot(n, v)), 0.0, 1.0);
        float rim = pow(1.0 - facing, 2.2);

        vec3 dir = normalize(vRay);
        // Start a fraction of a step in, varied per pixel, to hide banding.
        float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        vec3 p = vPos + dir * uStep * (0.2 + 0.6 * jitter);
        vec3 light = vec3(0.0);
        float clear = 1.0;
        for (int i = 0; i < 40; i++) {
          float R = uR0 + uSlope * (p.y - uBottom);
          if (p.y < uBottom - 0.02 || p.y > uLevel + 0.04 || length(p.xz) > R + 0.02 || clear < 0.02) {
            break;
          }
          float d = plume(p);
          // Dark currents between bright filaments; the brightest turn hot.
          float k = smoothstep(0.3, 0.74, d);
          vec3 emit = mix(uDeep * 0.9, uColor * 1.05, k);
          emit += uHot * pow(k, 5.0) * (0.25 + 0.9 * uHeat);
          float thick = (0.6 + 2.8 * k) * uDensity;
          float a = 1.0 - exp(-thick * uStep);
          light += clear * a * emit;
          clear *= 1.0 - a;
          p += dir * uStep;
        }
        vec3 col = light + clear * uDeep;
        // The surface reads hotter: it's where the heat leaves.
        col = mix(col, uHot * 1.1, vSurface * 0.1 * (0.4 + uHeat) * (1.0 - rim));
        col += uColor * rim * 0.4;
        gl_FragColor = vec4(col * uGlow, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * Clear borosilicate glass. Draw each vessel twice: once with its back faces
 * (BackSide), then with its front faces (FrontSide), which write depth.
 */
export function createGlassMaterial(
  tint = "#ffffff",
  baseAlpha = 0.04,
  side: Side = DoubleSide
) {
  const material = new MeshPhysicalMaterial({
    // Glass scatters almost nothing: what you see is reflection. A black
    // diffuse keeps the elixir's light from frosting the walls.
    color: "#000000",
    specularColor: tint,
    roughness: 0.03,
    metalness: 0,
    ior: 1.47,
    clearcoat: 0.35,
    clearcoatRoughness: 0.08,
    specularIntensity: 1,
    envMapIntensity: 1,
    transparent: true,
    opacity: baseAlpha,
    depthWrite: side === FrontSide,
    side,
  });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      /* glsl */ `
        // Only the studio reflections: the point light inside the flask would
        // otherwise show as a hard dot on the glass.
        vec3 glassLight = reflectedLight.indirectSpecular;
        #ifdef USE_CLEARCOAT
          glassLight += clearcoatSpecularIndirect * material.clearcoat;
        #endif
        float glassFacing = abs(dot(normalize(normal), normalize(vViewPosition)));
        float glassEdge = pow(1.0 - glassFacing, 3.0);
        float glassShine = clamp(dot(glassLight, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);
        float glassAlpha = clamp(diffuseColor.a + glassEdge * 0.45 + glassShine * 0.8, 0.0, 1.0);
        gl_FragColor = vec4(glassLight, glassAlpha);
      `
    );
  };
  return material;
}

/**
 * Bubbles: bright rims, clear middles, added on top of the elixir. They live
 * inside it, so they skip the depth test against its surface.
 */
export function createBubbleMaterial() {
  return new ShaderMaterial({
    uniforms: { uColor: { value: new Color("#ffd9b0") } },
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        vView = -mv.xyz;
        vNormal = normalize(normalMatrix * mat3(instanceMatrix) * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        float facing = abs(dot(normalize(vNormal), normalize(vView)));
        float rim = pow(1.0 - facing, 2.0);
        float glint = smoothstep(0.92, 1.0, facing) * 0.6;
        gl_FragColor = vec4(uColor * (0.08 + 1.1 * rim + glint * 0.4), 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createEmberMaterial() {
  return new ShaderMaterial({
    uniforms: {
      uColor: { value: new Color("#ffb070") },
      uScale: { value: 300 },
    },
    transparent: true,
    // The glass writes depth; embers rising inside the neck must show.
    depthTest: false,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aLife;
      attribute float aSize;
      uniform float uScale;
      varying float vLife;
      void main() {
        vLife = aLife;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uScale / -mv.z * step(0.001, aLife);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vLife;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        float fade = sin(vLife * 3.14159);
        gl_FragColor = vec4(uColor * (1.0 + 3.0 * a * a), a * fade);
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * A dark photo studio for the glass to reflect: two tall strip lights behind
 * the bench and a soft panel overhead. Lights placed behind a curved glass
 * show up as thin highlights along its edges, which is what makes glass read
 * as glass, instead of a stripe down the middle.
 */
export function createStudioEnvironment() {
  const studio = new Scene();
  const disposables: { dispose: () => void }[] = [];
  const add = (
    geometry: BoxGeometry | PlaneGeometry,
    color: string,
    intensity: number,
    place: (mesh: Mesh) => void,
    side: Side = DoubleSide
  ) => {
    const material = new MeshBasicMaterial({
      color: new Color(color).multiplyScalar(intensity),
      side,
    });
    const mesh = new Mesh(geometry, material);
    place(mesh);
    studio.add(mesh);
    disposables.push(geometry, material);
  };

  add(
    new BoxGeometry(30, 16, 30),
    "#1a1614",
    1,
    (m) => m.position.set(0, 6, 0),
    BackSide
  );
  for (const side of [-1, 1]) {
    add(new PlaneGeometry(1.2, 9), "#ffffff", 6, (m) => {
      m.position.set(side * 6, 3.5, -7);
      m.lookAt(0, 1.5, 0);
    });
  }
  // A warm bounce from the front-left, so the front face has a faint glint.
  add(new PlaneGeometry(2.5, 5), "#ffe2cc", 1.4, (m) => {
    m.position.set(-9, 3, 6);
    m.lookAt(0, 1.5, 0);
  });
  add(new PlaneGeometry(8, 8), "#ffffff", 2.2, (m) => {
    m.position.set(0, 11, 0);
    m.rotation.x = Math.PI / 2;
  });

  return {
    scene: studio,
    dispose: () => {
      for (const item of disposables) {
        item.dispose();
      }
    },
  };
}

/**
 * Steam: soft puffs that leave the neck lit orange by the elixir below and
 * cool to a pale haze as they climb and spread.
 */
export function createSteamMaterial() {
  return new ShaderMaterial({
    uniforms: {
      uWarm: { value: new Color("#ff6a2a") },
      uCool: { value: new Color("#d8d2cc") },
      uOpacity: { value: 0.16 },
      uScale: { value: 300 },
    },
    transparent: true,
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute float aLife;
      attribute float aSize;
      attribute float aSeed;
      uniform float uScale;
      varying float vLife;
      varying float vSeed;
      void main() {
        vLife = aLife;
        vSeed = aSeed;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float grow = 0.35 + 1.3 * aLife;
        gl_PointSize = aSize * grow * uScale / -mv.z * step(0.001, aLife);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uWarm;
      uniform vec3 uCool;
      uniform float uOpacity;
      varying float vLife;
      varying float vSeed;
      ${NOISE}
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        float wisp = noise(vec3(c * 4.0 + vSeed * 13.0, vLife * 2.5 + vSeed));
        float a = smoothstep(0.5, 0.0, d) * smoothstep(0.25, 0.75, wisp);
        float fade = smoothstep(0.0, 0.15, vLife) * (1.0 - smoothstep(0.55, 1.0, vLife));
        vec3 col = mix(uWarm * 0.9, uCool, smoothstep(0.0, 0.3, vLife));
        gl_FragColor = vec4(col, a * fade * uOpacity);
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * Dust motes hanging in the air, lit by the elixir: bright near the flask,
 * gone in the dark. They drift on the shader clock, so the CPU never
 * touches them.
 */
export function createDustMaterial() {
  return new ShaderMaterial({
    uniforms: {
      uColor: { value: new Color("#ffb27a") },
      uCenter: { value: new Vector2(0, 1.0) },
      uGlow: { value: 0 },
      uScale: { value: 300 },
      uTime: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aSeed;
      uniform float uTime;
      uniform float uScale;
      uniform vec2 uCenter;
      varying float vLight;
      void main() {
        vec3 p = position;
        float t = uTime * 0.25 + aSeed * 40.0;
        p += vec3(sin(t * 0.9), sin(t * 0.6 + 1.3) * 0.6 + uTime * 0.02, cos(t * 0.7)) * 0.18;
        p.y = mod(p.y, 3.4);
        vec3 toFlask = p - vec3(0.0, uCenter.y, 0.0);
        vLight = 1.0 / (1.0 + dot(toFlask, toFlask) * 1.4);
        vLight *= 0.6 + 0.4 * sin(t * 3.0 + aSeed * 17.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = (0.012 + 0.014 * fract(aSeed * 7.31)) * uScale / -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uGlow;
      varying float vLight;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(uColor * a * vLight * uGlow, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * Light from the boiling flask, focused by its curved glass into a moving web
 * of caustics on the bench, plus the shockwave that rolls out when the plate
 * ignites. Lies flat on the bench, added on top.
 */
export function createCausticMaterial() {
  return new ShaderMaterial({
    uniforms: {
      uColor: { value: new Color("#ff5a1a") },
      uStrength: { value: 0 },
      uTime: { value: 0 },
      uWave: { value: 1 },
      uWaveStrength: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec2 vXZ;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vXZ = world.xz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uStrength;
      uniform float uTime;
      uniform float uWave;
      uniform float uWaveStrength;
      varying vec2 vXZ;
      ${NOISE}
      float web(vec2 p, float t) {
        float a = noise(vec3(p * 2.2, t * 0.6));
        float b = noise(vec3(p * 3.1 + 7.3, -t * 0.45));
        float ra = 1.0 - abs(a * 2.0 - 1.0);
        float rb = 1.0 - abs(b * 2.0 - 1.0);
        return pow(ra, 7.0) + pow(rb, 9.0) * 0.8;
      }
      void main() {
        float r = length(vXZ);
        // Pulled outward from the flask, like light thrown from its centre.
        vec2 p = vXZ / max(r, 0.001) * (r * 0.7) + vXZ * 0.35;
        float c = web(p, uTime);
        float reach = smoothstep(1.22, 1.45, r) * exp(-(r - 1.3) * 2.4);
        float pool = exp(-(r - 1.3) * 3.0) * smoothstep(1.2, 1.4, r) * 0.12;
        vec3 col = uColor * (c * 0.9 * reach + pool) * uStrength;
        // Ignition shockwave.
        float front = 1.3 + uWave * 5.5;
        float ring = exp(-pow((r - front) * 4.0, 2.0)) * (1.0 - uWave) * uWaveStrength;
        col += uColor * ring * 3.0 * smoothstep(1.2, 1.4, r);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * The hot plate's heating coil, seen through its glass-ceramic top: three
 * concentric grooves that run from cold iron to white-hot vermilion, with a
 * slow flicker travelling around them.
 */
export function createCoilMaterial() {
  return new ShaderMaterial({
    uniforms: {
      uCold: { value: new Color("#3b2a22") },
      uHot: { value: new Color("#ff3e00") },
      uHeat: { value: 0 },
      uTime: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vXY;
      void main() {
        vXY = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uCold;
      uniform vec3 uHot;
      uniform float uHeat;
      uniform float uTime;
      varying vec2 vXY;
      ${NOISE}
      void main() {
        float r = length(vXY);
        float ang = atan(vXY.y, vXY.x);
        float grooves = 0.0;
        for (int i = 0; i < 3; i++) {
          float g = 1.02 + float(i) * 0.085;
          grooves += exp(-pow((r - g) / 0.011, 2.0));
        }
        float flicker = 0.85 + 0.3 * noise(vec3(ang * 3.0, r * 8.0, uTime * 0.8));
        float h = uHeat * flicker;
        vec3 hot = uHot * (1.0 + 7.0 * h) + vec3(1.0, 0.75, 0.5) * h * h * 2.0;
        vec3 col = mix(uCold, hot, smoothstep(0.0, 1.0, uHeat));
        float glow = exp(-pow((r - 1.105) / 0.09, 2.0)) * 0.35 * uHeat;
        float a = clamp(grooves + glow, 0.0, 1.0);
        gl_FragColor = vec4(col * (grooves + glow * 0.6), a);
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * A glow hanging in the air around the flask, as if the light were caught in
 * a faint haze. A camera-facing quad; the elixir, which writes depth, hides
 * the middle of it.
 */
export function createHaloMaterial() {
  return new ShaderMaterial({
    uniforms: {
      uColor: { value: new Color("#ff3e00") },
      uIntensity: { value: 0 },
      uSize: { value: 3.2 },
    },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uSize;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 center = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        center.xy += position.xy * uSize;
        gl_Position = projectionMatrix * center;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float g = exp(-d * d * 3.5) - exp(-3.5);
        gl_FragColor = vec4(uColor * max(g, 0.0) * uIntensity, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * The bench's polish: a planar reflection (three's Reflector renders the
 * mirrored scene into its texture), softened, faded with distance, and added
 * on top of the lit bench. Only light brighter than the page background
 * reflects, so a light theme reflects the glow and nothing else.
 */
export const benchReflectionShader = {
  name: "BenchReflection",
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    uBase: { value: new Color("#000000") },
    uStrength: { value: 0.35 },
    uTexel: { value: new Vector2(1 / 1024, 1 / 1024) },
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec2 vLocal;
    void main() {
      vUv = textureMatrix * vec4(position, 1.0);
      vLocal = position.xy;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec3 uBase;
    uniform float uStrength;
    uniform vec2 uTexel;
    varying vec4 vUv;
    varying vec2 vLocal;
    void main() {
      vec2 uv = vUv.xy / vUv.w;
      vec3 c = vec3(0.0);
      for (int x = -2; x <= 2; x++) {
        for (int y = -2; y <= 2; y++) {
          c += texture2D(tDiffuse, uv + vec2(float(x), float(y)) * uTexel * 1.6).rgb;
        }
      }
      c /= 25.0;
      c = max(c - uBase, 0.0);
      float fade = 1.0 - smoothstep(1.5, 6.5, length(vLocal));
      gl_FragColor = vec4(c * uStrength * fade, 1.0);
      #include <colorspace_fragment>
    }
  `,
};
