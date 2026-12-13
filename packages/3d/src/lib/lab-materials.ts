/**
 * Materials for the lab scene.
 *
 * - Elixir: an emissive shader. A hot core fades to a deep rim (fresnel), a
 *   slow noise field moves through it while it boils, and its surface ripples.
 *   Values above 1 are what the bloom pass picks up.
 * - Glass: MeshPhysicalMaterial with its alpha driven by fresnel and by its
 *   own reflections, so the walls stay clear face-on and catch light at the
 *   edges. Three's transmission pass isn't used: it can't see the elixir,
 *   which draws in the transparent queue so bubbles can show inside it.
 * - Embers: additive points that rise from the flask's mouth.
 */
import {
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  Color,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  type Side,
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
  uColor: { value: Color };
  uDeep: { value: Color };
  uGlow: { value: number };
  uHeat: { value: number };
  uHot: { value: Color };
  uLevel: { value: number };
  uTime: { value: number };
  [uniform: string]: { value: unknown };
}

export function createElixirMaterial(level: number) {
  const uniforms: ElixirUniforms = {
    uColor: { value: new Color("#ff3e00") },
    uDeep: { value: new Color("#5a0d00") },
    uHot: { value: new Color("#ffc58a") },
    uGlow: { value: 1 },
    uHeat: { value: 0 },
    uLevel: { value: level },
    uTime: { value: 0 },
  };
  // Opaque, but drawn in the transparent queue (after the bench) and writing
  // depth, so the glass behind it can't paint over it.
  return new ShaderMaterial({
    uniforms,
    transparent: true,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uHeat;
      uniform float uLevel;
      varying vec3 vPos;
      varying vec3 vNormal;
      varying vec3 vView;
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
      varying vec3 vPos;
      varying vec3 vNormal;
      varying vec3 vView;
      varying float vSurface;
      ${NOISE}
      void main() {
        vec3 n = normalize(vNormal);
        vec3 v = normalize(vView);
        float facing = clamp(abs(dot(n, v)), 0.0, 1.0);
        float rim = pow(1.0 - facing, 2.2);
        // Two layers of turbulence rising through the liquid.
        float swirl = fbm(vPos * vec3(2.2, 1.5, 2.2) + vec3(0.0, -uTime * 0.7, uTime * 0.15));
        float churn = fbm(vPos * 4.6 + vec3(uTime * 0.2, -uTime * 1.2, 0.0));
        float field = swirl * 0.65 + churn * 0.35;
        // The plate heats it from below, so the bottom runs hottest.
        float fromHeat = 1.0 - smoothstep(0.0, uLevel, vPos.y);
        float core = clamp(facing * 0.9 + (field - 0.5) * 1.5, 0.0, 1.0);
        vec3 col = mix(uDeep, uColor, smoothstep(0.0, 0.7, core));
        float hotMask = pow(core, 2.5) * (0.3 + 0.7 * uHeat)
          * (0.45 + 0.9 * fromHeat) * smoothstep(0.3, 0.7, field + 0.1);
        col = mix(col, uHot, clamp(hotMask, 0.0, 1.0));
        // The surface reads hotter: it's where the heat leaves.
        col = mix(col, uHot * 1.1, vSurface * (0.25 + 0.35 * uHeat) * (1.0 - rim));
        col += uColor * rim * 0.25;
        gl_FragColor = vec4(col * uGlow, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

/** Clear borosilicate glass. */
export function createGlassMaterial(tint = "#ffffff", baseAlpha = 0.04) {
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
    depthWrite: false,
    side: DoubleSide,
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
        gl_FragColor = vec4(uColor * (0.25 + 2.4 * rim + glint), 1.0);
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
