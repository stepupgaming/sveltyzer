<!--
  Showcase scene: the Sveltyzer elixir on a lab bench. Show it with
  <SceneViewport> (it runs inside the app's shared canvas); it doesn't create
  a canvas itself.

  The hero is an Erlenmeyer flask of glowing vermilion elixir on a hot plate.
  On load the camera glides in over a dark bench and the plate ignites: the
  coil glows, a shockwave of light rolls across the bench, embers burst from
  the neck and the elixir starts to boil. Click the flask (or set `heat`) to
  turn the plate on and off. With the heat off everything settles and stops,
  so an idle scene costs no frames. Reduced motion skips the fly-in and the
  boil and keeps the glow.

  How it's drawn:
  - The elixir is a raymarched volume: glowing currents swirl and climb at
    different depths inside the liquid (lib/lab-materials.ts).
  - The glassware comes from lathe profiles (lib/glassware.ts); there are no
    model files. The glass shows reflections of a studio environment.
  - The bench is polished: a planar reflection mirrors the glowing flask, and
    caustics from the curved glass move across it.
  - Steam, embers, bubbles and dust in the air are particles.
  - Post-processing (pmndrs/postprocessing): heat shimmer above the neck,
    depth of field focused on the flask, bloom on the elixir's HDR glow,
    tone mapping, a little chromatic aberration, film grain and a vignette.
-->
<script lang="ts">
  import { T, useTask, useThrelte } from "@threlte/core";
  import {
    interactivity,
    OrbitControls,
    RoundedBoxGeometry,
  } from "@threlte/extras";
  import {
    BlendFunction,
    BloomEffect,
    ChromaticAberrationEffect,
    DepthOfFieldEffect,
    EffectComposer,
    EffectPass,
    NoiseEffect,
    RenderPass,
    ToneMappingEffect,
    ToneMappingMode,
    VignetteEffect,
  } from "postprocessing";
  import { untrack } from "svelte";
  import { cubicInOut, expoOut } from "svelte/easing";
  import { prefersReducedMotion, Tween } from "svelte/motion";
  import {
    AdditiveBlending,
    BackSide,
    BufferAttribute,
    CircleGeometry,
    Color,
    CylinderGeometry,
    Fog,
    FrontSide,
    BufferGeometry as Geometry,
    HalfFloatType,
    InstancedMesh,
    type Mesh,
    NoToneMapping,
    Object3D,
    PCFShadowMap,
    type PerspectiveCamera,
    PMREMGenerator,
    type ShaderMaterial,
    SphereGeometry,
    Spherical,
    Vector2,
    Vector3,
    WebGLRenderer,
  } from "three";
  import type { OrbitControls as ThreeOrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
  import { Reflector } from "three/examples/jsm/objects/Reflector.js";
  import {
    beakerGeometry,
    FLASK_INNER,
    flaskGeometry,
    hotPlateGeometry,
    liquidGeometry,
    radiusAt,
    testTubeGeometry,
    tubeLiquidGeometry,
  } from "../lib/glassware";
  import { HeatHazeEffect } from "../lib/heat-haze-effect";
  import type {} from "../lib/interactivity-types";
  import {
    benchReflectionShader,
    createBubbleMaterial,
    createCausticMaterial,
    createCoilMaterial,
    createDustMaterial,
    createElixirMaterial,
    createEmberMaterial,
    createGlassMaterial,
    createHaloMaterial,
    createSteamMaterial,
    createStudioEnvironment,
  } from "../lib/lab-materials";
  import { useThemeColors } from "../lib/theme-colors.svelte";

  interface Props {
    /** Slowly orbit the camera. Ignored when reduced motion is preferred. */
    autoRotate?: boolean;
    /** Whether the hot plate is on. Clicking the flask toggles it. */
    heat?: boolean;
    /** Called when the user clicks the flask. */
    onheatchange?: (heat: boolean) => void;
  }

  let {
    heat = $bindable(true),
    autoRotate = false,
    onheatchange,
  }: Props = $props();

  interactivity();

  const {
    renderer,
    scene,
    camera,
    dom,
    size,
    invalidate,
    autoRender,
    renderStage,
    toneMapping,
  } = useThrelte();
  const theme = useThemeColors();
  const motion = $derived(!prefersReducedMotion.current);

  // Dimensions ------------------------------------------------------------------
  const PLATE_H = 0.2;
  const LEVEL = 0.95;
  const NECK_TOP = 2.5;
  const TARGET = new Vector3(0, 1.15, 0);

  // Renderer setup: shadows, environment, background ----------------------------
  if (renderer instanceof WebGLRenderer) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
  }

  $effect(() => {
    if (!(renderer instanceof WebGLRenderer)) {
      return;
    }
    const pmrem = new PMREMGenerator(renderer);
    const studio = createStudioEnvironment();
    const envMap = pmrem.fromScene(studio.scene, 0.02).texture;
    scene.environment = envMap;
    invalidate();
    return () => {
      scene.environment = null;
      envMap.dispose();
      studio.dispose();
      pmrem.dispose();
      renderer.shadowMap.enabled = false;
    };
  });

  // The bench runs into a fog of the page's own background, so the scene has
  // no visible edge and sits in the card like a recess.
  $effect(() => {
    const bg = theme.background.clone();
    scene.background = bg;
    scene.fog = new Fog(bg, 9, 22);
    scene.environmentIntensity = theme.dark ? 0.6 : 0.75;
    invalidate();
    return () => {
      scene.background = null;
      scene.fog = null;
    };
  });

  // Heat, ignition and the fly-in ---------------------------------------------------
  // The intro runs once: the camera glides in and, part way, the plate
  // ignites. Reduced motion skips straight to the end.
  const INTRO_SECONDS = 3.6;
  const IGNITE_AT = 0.38;
  let intro = untrack(() => (motion ? 0 : 1));
  let ignited = $state(untrack(() => !motion));
  let burst = $state(0);
  let wave = $state(1);

  const warmth = new Tween(
    untrack(() => (heat && ignited ? 1 : 0)),
    { duration: 1600, easing: cubicInOut }
  );
  $effect(() => {
    warmth.set(heat && ignited ? 1 : 0, motion ? {} : { duration: 0 });
  });

  let hovered = $state<"flask" | "tubes" | null>(null);
  const hover = new Tween(0, { duration: 190, easing: expoOut });
  const lift = new Tween(0, { duration: 190, easing: expoOut });
  $effect(() => {
    const opts = motion ? {} : { duration: 0 };
    hover.set(hovered === "flask" ? 1 : 0, opts);
    lift.set(hovered === "tubes" ? 1 : 0, opts);
  });
  $effect(() => {
    dom.style.cursor = hovered ? "pointer" : "";
    return () => {
      dom.style.cursor = "";
    };
  });

  // Post-processing -------------------------------------------------------------
  const composer = new EffectComposer(renderer as WebGLRenderer, {
    frameBufferType: HalfFloatType,
    multisampling: 4,
  });
  const haze = new HeatHazeEffect();
  const dof = new DepthOfFieldEffect(camera.current, {
    focusDistance: 6,
    focusRange: 3.4,
    bokehScale: 1.8,
    resolutionScale: 0.5,
  });
  dof.target = TARGET.clone();
  const bloom = new BloomEffect({
    mipmapBlur: true,
    luminanceThreshold: 1,
    luminanceSmoothing: 0.3,
    intensity: 1.2,
    radius: 0.78,
  });
  const chroma = new ChromaticAberrationEffect({
    offset: new Vector2(0.0007, 0.0005),
    radialModulation: true,
    modulationOffset: 0.35,
  });
  const grain = new NoiseEffect({ blendFunction: BlendFunction.OVERLAY });
  grain.blendMode.opacity.value = 0.07;
  const vignette = new VignetteEffect({ offset: 0.26, darkness: 0.6 });
  // Effects that move pixels (haze) or sample their neighbours (depth of
  // field, chromatic aberration) each need a pass of their own.
  const passes = [
    new RenderPass(scene, camera.current),
    new EffectPass(camera.current, haze),
    new EffectPass(camera.current, dof),
    new EffectPass(
      camera.current,
      bloom,
      new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL })
    ),
    new EffectPass(camera.current, chroma, grain, vignette),
  ];
  for (const pass of passes) {
    composer.addPass(pass);
  }

  $effect(() => {
    const previous = untrack(() => toneMapping.current);
    autoRender.set(false);
    toneMapping.set(NoToneMapping);
    return () => {
      autoRender.set(true);
      toneMapping.set(previous);
      composer.dispose();
    };
  });

  // Threlte's camera and size are stores, so subscribe rather than read.
  $effect(() =>
    camera.subscribe((cam) => {
      composer.setMainCamera(cam);
      invalidate();
    })
  );

  $effect(() => {
    bloom.intensity = (theme.dark ? 0.95 : 0.5) + burst * 1.1;
    vignette.darkness = theme.dark ? 0.6 : 0.2;
    grain.blendMode.opacity.value = theme.dark ? 0.07 : 0.035;
    haze.strength = motion ? warmth.current : 0;
    invalidate();
  });

  // Elixir ----------------------------------------------------------------------
  // The flask's inside is a cone: radius 0.906 at the bottom, narrowing by
  // 0.4145 per unit of height (FLASK_INNER, less the liquid's inset).
  const elixir = createElixirMaterial(LEVEL, {
    bottom: 0.07,
    r0: 0.906,
    slope: -0.4145,
    step: 0.05,
    density: 4.5,
  });
  const tubeElixir = createElixirMaterial(0.5, {
    bottom: 0.027,
    r0: 0.083,
    slope: 0,
    step: 0.006,
    density: 26,
  });
  for (const key of ["uColor", "uDeep", "uHot", "uGlow", "uHeat", "uTime"]) {
    tubeElixir.uniforms[key] = elixir.uniforms[key] as { value: unknown };
  }

  const hot = new Color("#ffc890");
  $effect(() => {
    const u = elixir.uniforms;
    u.uColor.value.copy(theme.primary);
    u.uDeep.value.copy(theme.primary).multiplyScalar(0.16);
    u.uHot.value.copy(theme.primary).lerp(hot, 0.62);
    invalidate();
  });

  $effect(() => {
    const h = warmth.current;
    elixir.uniforms.uHeat.value = h;
    // On a light page a full glow tone-maps toward salmon; keep it richer.
    const glowRange = theme.dark ? 0.75 : 0.3;
    elixir.uniforms.uGlow.value =
      (theme.dark ? 0.95 : 0.85) +
      glowRange * h +
      0.25 * hover.current +
      burst * (theme.dark ? 1.4 : 0.6);
    invalidate();
  });

  const lightIntensity = $derived(
    (theme.dark ? 0.6 : 0.4) +
      (theme.dark ? 5 : 3.2) * warmth.current +
      burst * (theme.dark ? 22 : 9)
  );

  // Glass: back faces first, then front faces --------------------------------------
  const glass = {
    back: createGlassMaterial("#ffffff", 0.04, BackSide),
    front: createGlassMaterial("#ffffff", 0.04, FrontSide),
  };
  const smoked = {
    back: createGlassMaterial("#d6d3d1", 0.06, BackSide),
    front: createGlassMaterial("#d6d3d1", 0.06, FrontSide),
  };
  type Glass = typeof glass;
  $effect(() => {
    for (const material of [glass.back, glass.front]) {
      material.opacity = theme.dark ? 0.02 : 0.06;
      material.specularColor.set(theme.dark ? "#ffffff" : "#8a837c");
    }
    invalidate();
  });

  const flask = flaskGeometry();
  const liquid = liquidGeometry(LEVEL);
  const tube = testTubeGeometry();
  const tubeFill = tubeLiquidGeometry(0.11, 0.5);
  const tubeFillLow = tubeLiquidGeometry(0.11, 0.32);
  const beaker = beakerGeometry();
  const plate = hotPlateGeometry();
  const rod = new CylinderGeometry(0.022, 0.022, 1.25, 16);

  // Bench: polish and caustics ---------------------------------------------------
  const reflector = new Reflector(new CircleGeometry(8, 96), {
    textureWidth: 1024,
    textureHeight: 1024,
    clipBias: 0.003,
    multisample: 4,
    shader: benchReflectionShader,
  });
  const reflection = (reflector as unknown as Mesh).material as ShaderMaterial;
  reflection.transparent = true;
  reflection.depthWrite = false;
  reflection.blending = AdditiveBlending;
  $effect(() => {
    reflection.uniforms.uBase.value.copy(theme.background);
    reflection.uniforms.uStrength.value = theme.dark ? 0.5 : 0.35;
    invalidate();
  });
  $effect(() => () => reflector.dispose());

  const caustics = createCausticMaterial();
  const coil = createCoilMaterial();
  const halo = createHaloMaterial();
  $effect(() => {
    const h = warmth.current;
    caustics.uniforms.uColor.value.copy(theme.primary);
    caustics.uniforms.uStrength.value = h * (theme.dark ? 1 : 0.5);
    caustics.uniforms.uWave.value = wave;
    caustics.uniforms.uWaveStrength.value = theme.dark ? 0.8 : 0.45;
    coil.uniforms.uHot.value.copy(theme.primary);
    coil.uniforms.uHeat.value = Math.min(h + burst * 0.6, 1.4);
    halo.uniforms.uColor.value.copy(theme.primary);
    halo.uniforms.uIntensity.value =
      (theme.dark ? 0.07 : 0.02) * h + burst * (theme.dark ? 0.35 : 0.1);
    invalidate();
  });

  // Bubbles ---------------------------------------------------------------------
  const BUBBLES = 90;
  const bubbles = new InstancedMesh(
    new SphereGeometry(1, 14, 10),
    createBubbleMaterial(),
    BUBBLES
  );
  bubbles.renderOrder = 2;
  bubbles.frustumCulled = false;
  bubbles.count = 0;
  // Each bubble keeps its angle and its share of the flask's radius, so it
  // follows the cone inward as it rises instead of passing through the wall.
  const bubble = Array.from({ length: BUBBLES }, () => ({
    angle: 0,
    share: 0,
    y: 0,
    r: 0,
    speed: 0,
    phase: 0,
  }));
  const spawnBubble = (b: (typeof bubble)[number], anywhere: boolean) => {
    b.y = anywhere ? 0.1 + Math.random() * (LEVEL - 0.2) : 0.1;
    b.angle = Math.random() * Math.PI * 2;
    b.share = Math.sqrt(Math.random()) * 0.85;
    b.r = 0.012 + Math.random() ** 2 * 0.045;
    b.speed = 0.35 + Math.random() * 0.6;
    b.phase = Math.random() * Math.PI * 2;
  };
  for (const b of bubble) {
    spawnBubble(b, true);
  }

  // Particles: embers and steam share one simple integrator ----------------------
  interface Particles {
    count: number;
    geometry: Geometry;
    life: Float32Array;
    pos: Float32Array;
    seed: Float32Array;
    size: Float32Array;
    span: Float32Array;
    vel: Float32Array;
  }
  const particles = (count: number): Particles => {
    const p: Particles = {
      count,
      geometry: new Geometry(),
      life: new Float32Array(count),
      pos: new Float32Array(count * 3),
      seed: new Float32Array(count),
      size: new Float32Array(count),
      span: new Float32Array(count),
      vel: new Float32Array(count * 3),
    };
    p.geometry.setAttribute("position", new BufferAttribute(p.pos, 3));
    p.geometry.setAttribute("aLife", new BufferAttribute(p.life, 1));
    p.geometry.setAttribute("aSize", new BufferAttribute(p.size, 1));
    p.geometry.setAttribute("aSeed", new BufferAttribute(p.seed, 1));
    return p;
  };

  const embers = particles(110);
  const steam = particles(46);
  const emberMaterial = createEmberMaterial();
  const steamMaterial = createSteamMaterial();
  $effect(() => {
    emberMaterial.uniforms.uColor.value = theme.primary.clone().lerp(hot, 0.5);
    steamMaterial.uniforms.uWarm.value.copy(theme.primary);
    steamMaterial.uniforms.uCool.value.set(theme.dark ? "#cfc8c2" : "#a39b94");
    steamMaterial.uniforms.uOpacity.value = theme.dark ? 0.1 : 0.16;
    invalidate();
  });

  const spawnEmber = (i: number, blast: boolean) => {
    const a = Math.random() * Math.PI * 2;
    const d = Math.random() * 0.18;
    const k = i * 3;
    embers.pos[k] = Math.cos(a) * d;
    embers.pos[k + 1] = NECK_TOP - 0.25 + Math.random() * 0.2;
    embers.pos[k + 2] = Math.sin(a) * d;
    const spread = blast ? 0.9 : 0.18;
    embers.vel[k] = (Math.random() - 0.5) * spread;
    embers.vel[k + 1] = blast
      ? 1.1 + Math.random() * 1.6
      : 0.35 + Math.random() * 0.55;
    embers.vel[k + 2] = (Math.random() - 0.5) * spread;
    embers.span[i] = blast
      ? 1.2 + Math.random() * 1.4
      : 1.6 + Math.random() * 2.2;
    embers.size[i] = (blast ? 0.03 : 0.02) + Math.random() ** 2 * 0.05;
    embers.seed[i] = Math.random();
    embers.life[i] = 0.0001;
  };

  const spawnSteam = (i: number) => {
    const a = Math.random() * Math.PI * 2;
    const d = Math.random() * 0.12;
    const k = i * 3;
    steam.pos[k] = Math.cos(a) * d;
    steam.pos[k + 1] = NECK_TOP - 0.1 + Math.random() * 0.15;
    steam.pos[k + 2] = Math.sin(a) * d;
    steam.vel[k] = (Math.random() - 0.5) * 0.12;
    steam.vel[k + 1] = 0.22 + Math.random() * 0.25;
    steam.vel[k + 2] = (Math.random() - 0.5) * 0.12;
    steam.span[i] = 3 + Math.random() * 2.5;
    steam.size[i] = 0.2 + Math.random() * 0.22;
    steam.seed[i] = Math.random();
    steam.life[i] = 0.0001;
  };

  const spawnMany = (p: Particles, n: number, spawn: (i: number) => void) => {
    let left = n;
    for (let i = 0; i < p.count && left > 0; i++) {
      if (p.life[i] === 0) {
        spawn(i);
        left--;
      }
    }
  };

  /** Moves live particles; returns how many are still alive. */
  const stepParticles = (
    p: Particles,
    dt: number,
    sway: number,
    drag: number
  ) => {
    let alive = 0;
    for (let i = 0; i < p.count; i++) {
      if (p.life[i] === 0) {
        continue;
      }
      const life = (p.life[i] as number) + dt / (p.span[i] as number);
      if (life >= 1) {
        p.life[i] = 0;
        continue;
      }
      p.life[i] = life;
      alive++;
      const k = i * 3;
      const s = Math.sin(time * 2 + i * 1.7) * sway;
      p.vel[k] = (p.vel[k] as number) * (1 - drag * dt);
      p.vel[k + 2] = (p.vel[k + 2] as number) * (1 - drag * dt);
      p.pos[k] = (p.pos[k] as number) + ((p.vel[k] as number) + s) * dt;
      p.pos[k + 1] = (p.pos[k + 1] as number) + (p.vel[k + 1] as number) * dt;
      p.pos[k + 2] =
        (p.pos[k + 2] as number) + ((p.vel[k + 2] as number) + s * 0.6) * dt;
    }
    for (const name of ["position", "aLife", "aSize", "aSeed"]) {
      const attribute = p.geometry.getAttribute(name);
      attribute.needsUpdate = true;
    }
    return alive;
  };

  // Dust motes, animated entirely on the GPU.
  const DUST = 160;
  const dust = new Geometry();
  {
    const pos = new Float32Array(DUST * 3);
    const seed = new Float32Array(DUST);
    for (let i = 0; i < DUST; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 7;
      pos[i * 3 + 1] = Math.random() * 3.4;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 5;
      seed[i] = Math.random();
    }
    dust.setAttribute("position", new BufferAttribute(pos, 3));
    dust.setAttribute("aSeed", new BufferAttribute(seed, 1));
  }
  const dustMaterial = createDustMaterial();
  $effect(() => {
    dustMaterial.uniforms.uColor.value = theme.primary.clone().lerp(hot, 0.4);
    dustMaterial.uniforms.uGlow.value =
      warmth.current * (theme.dark ? 2.2 : 0.6) + burst * 2;
    invalidate();
  });

  // Ignition: when the plate comes on, a flash and a burst; when it goes off,
  // a last puff of steam.
  let lit = untrack(() => heat && ignited);
  $effect(() => {
    const now = heat && ignited;
    if (now && !lit && motion) {
      burst = 1;
      wave = 0;
      spawnMany(embers, 46, (i) => spawnEmber(i, true));
      spawnMany(steam, 10, spawnSteam);
    } else if (!now && lit && motion) {
      spawnMany(steam, 16, spawnSteam);
    }
    lit = now;
    invalidate();
  });

  // Size-dependent values --------------------------------------------------------
  let width = $state(0);
  $effect(() =>
    size.subscribe(({ width: w, height: h }) => {
      width = w;
      if (w > 0 && h > 0) {
        composer.setSize(w, h);
        const ratio = renderer.getPixelRatio();
        // Point size in pixels per world unit at distance 1 (fov 34).
        const scale = (h * ratio) / 2 / Math.tan((17 * Math.PI) / 180);
        for (const m of [emberMaterial, steamMaterial, dustMaterial]) {
          m.uniforms.uScale.value = scale;
        }
        const rw = Math.round((w * ratio) / 2);
        const rh = Math.round((h * ratio) / 2);
        reflector.getRenderTarget().setSize(rw, rh);
        reflection.uniforms.uTexel.value.set(1 / rw, 1 / rh);
        invalidate();
      }
    })
  );

  // Camera ------------------------------------------------------------------------
  const narrow = $derived(width > 0 && width < 640);
  const cameraPosition = $derived<[number, number, number]>(
    narrow ? [0.7, 2.8, 9.2] : [0.8, 2.2, 5.9]
  );
  let cameraRef = $state<PerspectiveCamera>();
  let controls = $state<ThreeOrbitControls>();
  $effect(() => {
    if (!controls) {
      return;
    }
    const stop = () => {
      if (intro < 1) {
        intro = 1;
        ignited = true;
      }
    };
    controls.addEventListener("start", stop);
    return () => controls?.removeEventListener("start", stop);
  });

  const from = new Spherical();
  const to = new Spherical();
  const orbit = new Spherical();
  const offset = new Vector3();
  let introStarted = false;
  const stepIntro = (dt: number) => {
    const cam = cameraRef;
    if (!cam || width === 0) {
      return;
    }
    if (!introStarted) {
      introStarted = true;
      to.setFromVector3(offset.fromArray(cameraPosition).sub(TARGET));
      from.set(
        to.radius * 1.85,
        Math.min(to.phi + 0.18, Math.PI / 2.1),
        to.theta - 1.1
      );
    }
    intro = Math.min(intro + dt / INTRO_SECONDS, 1);
    if (intro >= IGNITE_AT && !ignited) {
      ignited = true;
    }
    const e = 1 - (1 - intro) ** 4;
    orbit.set(
      from.radius + (to.radius - from.radius) * e,
      from.phi + (to.phi - from.phi) * e,
      from.theta + (to.theta - from.theta) * e
    );
    cam.position.setFromSpherical(orbit).add(TARGET);
    cam.lookAt(TARGET);
  };

  // Simulation and render -----------------------------------------------------------
  const dummy = new Object3D();
  const neck = new Vector3();
  const side = new Vector3();
  let time = 0;
  let embersAlive = 0;
  let steamAlive = 0;

  useTask(
    (delta) => {
      const dt = Math.min(delta, 0.05);
      const h = warmth.current;
      const boiling = motion && h > 0.001;
      const flying = intro < 1;
      const settling = burst > 0 || wave < 1;
      if (
        !(boiling || flying || settling) &&
        embersAlive === 0 &&
        steamAlive === 0
      ) {
        if (bubbles.count !== 0) {
          bubbles.count = 0;
          invalidate();
        }
        return;
      }
      if (flying) {
        stepIntro(dt);
      }
      if (settling) {
        burst = Math.max(0, burst - dt / 1.3);
        wave = Math.min(1, wave + dt / 2.2);
      }
      time += dt * (0.4 + h);
      for (const u of [
        elixir.uniforms.uTime,
        caustics.uniforms.uTime,
        coil.uniforms.uTime,
        dustMaterial.uniforms.uTime,
      ]) {
        u.value = time;
      }
      haze.time = time;

      // Bubbles: more and faster as the heat rises.
      const active = boiling ? Math.round(BUBBLES * h) : 0;
      bubbles.count = active;
      for (let i = 0; i < active; i++) {
        const b = bubble[i] as (typeof bubble)[number];
        b.y += b.speed * dt * (0.5 + 1.2 * h);
        if (b.y > LEVEL - b.r) {
          spawnBubble(b, false);
        }
        const wobble = Math.sin(time * 6 + b.phase) * 0.012;
        const grow = 0.7 + 0.5 * (b.y / LEVEL);
        const room = radiusAt(FLASK_INNER, b.y) - 0.05 - b.r * grow - 0.012;
        const dist = Math.max(room, 0) * b.share;
        dummy.position.set(
          Math.cos(b.angle) * dist + wobble,
          b.y,
          Math.sin(b.angle) * dist + wobble * 0.6
        );
        dummy.scale.setScalar(b.r * grow);
        dummy.updateMatrix();
        bubbles.setMatrixAt(i, dummy.matrix);
      }
      bubbles.instanceMatrix.needsUpdate = true;

      // Embers and steam: spawn while boiling, let the rest drift out.
      if (boiling && Math.random() < dt * 9 * h * h) {
        spawnMany(embers, 1, (i) => spawnEmber(i, false));
      }
      if (boiling && Math.random() < dt * 5 * h) {
        spawnMany(steam, 1, spawnSteam);
      }
      embersAlive = stepParticles(embers, dt, 0.06, 0.6);
      steamAlive = stepParticles(steam, dt, 0.05, 0.2);

      // Heat shimmer sits over the flask's mouth, wherever it is on screen.
      const cam = camera.current;
      neck.set(0, PLATE_H + NECK_TOP - 0.05, 0).project(cam);
      side.set(0.32, PLATE_H + NECK_TOP + 1.3, 0).project(cam);
      haze.origin.set((neck.x + 1) / 2, (neck.y + 1) / 2);
      haze.size.set(
        Math.max(Math.abs(side.x - neck.x) / 2, 0.01),
        Math.max((side.y - neck.y) / 2, 0.01)
      );
      invalidate();
    },
    { autoInvalidate: false }
  );

  useTask(
    (delta) => {
      composer.render(delta);
    },
    { stage: renderStage, autoInvalidate: false }
  );

  const toggleHeat = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    if (intro < 1) {
      intro = 1;
      ignited = true;
    }
    heat = !heat;
    onheatchange?.(heat);
  };
</script>

{#snippet vessel(geometry: Geometry, pair: Glass)}
  <T.Mesh {geometry} material={pair.back} renderOrder={2.5} />
  <T.Mesh {geometry} material={pair.front} renderOrder={3} />
{/snippet}

<T.PerspectiveCamera
  makeDefault
  bind:ref={cameraRef}
  position={cameraPosition}
  fov={34}
>
  <OrbitControls
    bind:ref={controls}
    enableDamping
    dampingFactor={0.08}
    enablePan={false}
    autoRotate={autoRotate && motion}
    autoRotateSpeed={0.5}
    minDistance={3.5}
    maxDistance={12}
    minPolarAngle={0.35}
    maxPolarAngle={Math.PI / 2.08}
    target={TARGET.toArray()}
  />
</T.PerspectiveCamera>

<!-- Lights: the elixir is the main light. A dim key, a rim from behind and
     the studio environment give the ceramic and glass their form. -->
<T.HemisphereLight
  color={theme.background}
  groundColor={theme.muted}
  intensity={theme.dark ? 0.12 : 0.55}
/>
<T.DirectionalLight
  position={[-4, 7, 4]}
  intensity={theme.dark ? 0.3 : 1.1}
  color="#fff4ec"
/>
<T.DirectionalLight
  position={[1.5, 4, -6]}
  intensity={theme.dark ? 0.7 : 0.5}
  color="#fff4ec"
/>
<T.PointLight
  position={[0, PLATE_H + 0.75, 0]}
  color={theme.primary}
  intensity={lightIntensity}
  decay={2}
  distance={0}
  castShadow
  shadow.mapSize={[1024, 1024]}
  shadow.bias={-0.0004}
  shadow.normalBias={0.03}
  shadow.radius={4}
/>

<!-- Bench: lit and shadowed, then its polish and caustics added on top -->
<T.Mesh rotation.x={-Math.PI / 2} receiveShadow>
  <T.CircleGeometry args={[40, 64]} />
  <T.MeshStandardMaterial
    color={theme.background}
    roughness={theme.dark ? 0.55 : 0.75}
    metalness={0}
  />
</T.Mesh>
<T is={reflector} rotation.x={-Math.PI / 2} position.y={0.002} />
<T.Mesh rotation.x={-Math.PI / 2} position.y={0.004} material={caustics}>
  <T.CircleGeometry args={[3.8, 96]} />
</T.Mesh>

<!-- Hot plate: chalk ceramic with a heating coil -->
<T.Mesh geometry={plate} receiveShadow>
  <T.MeshStandardMaterial color="#ece7e0" roughness={0.88} />
</T.Mesh>
<T.Mesh rotation.x={-Math.PI / 2} position.y={PLATE_H + 0.003} material={coil}>
  <T.RingGeometry args={[0.96, 1.29, 128]} />
</T.Mesh>

<!-- The flask and its elixir -->
<T.Group position.y={PLATE_H}>
  <T.Mesh geometry={liquid} material={elixir} />
  <T.Mesh
    position.y={0.75}
    material={halo}
    renderOrder={2}
    frustumCulled={false}
  >
    <T.PlaneGeometry />
  </T.Mesh>
  <T is={bubbles} />
  <T.Mesh geometry={flask} material={glass.back} renderOrder={2.5} />
  <T.Mesh
    geometry={flask}
    material={glass.front}
    renderOrder={3}
    onpointerenter={(e) => {
      e.stopPropagation();
      hovered = "flask";
    }}
    onpointerleave={() => {
      if (hovered === "flask") {
        hovered = null;
      }
    }}
    onclick={toggleHeat}
  />
  <T.Points
    geometry={steam.geometry}
    material={steamMaterial}
    renderOrder={5}
    frustumCulled={false}
  />
  <T.Points
    geometry={embers.geometry}
    material={emberMaterial}
    renderOrder={6}
    frustumCulled={false}
  />
</T.Group>

<!-- Dust in the air -->
<T.Points
  geometry={dust}
  material={dustMaterial}
  renderOrder={4}
  frustumCulled={false}
/>

<!-- Test tube rack: chalk ceramic, three tubes -->
<T.Group position={[-2.35, 0, -0.85]} rotation.y={0.42}>
  <T.Mesh position.y={0.05} castShadow receiveShadow>
    <RoundedBoxGeometry args={[1.5, 0.1, 0.5]} radius={0.04} />
    <T.MeshStandardMaterial color="#ece7e0" roughness={0.9} />
  </T.Mesh>
  {#each [-0.68, 0.68] as x (x)}
    <T.Mesh position={[x, 0.45, 0]} castShadow>
      <RoundedBoxGeometry args={[0.08, 0.8, 0.4]} radius={0.03} />
      <T.MeshStandardMaterial color="#ece7e0" roughness={0.9} />
    </T.Mesh>
  {/each}
  <T.Mesh position.y={0.78} castShadow receiveShadow>
    <RoundedBoxGeometry args={[1.5, 0.07, 0.5]} radius={0.03} />
    <T.MeshStandardMaterial color="#ece7e0" roughness={0.9} />
  </T.Mesh>

  <T.Group
    position.y={0.14 + lift.current * 0.08}
    onpointerenter={(e) => {
      e.stopPropagation();
      hovered = "tubes";
    }}
    onpointerleave={() => {
      if (hovered === "tubes") {
        hovered = null;
      }
    }}
  >
    <!-- Elixir sample -->
    <T.Group position.x={-0.38}>
      <T.Mesh geometry={tubeFill} material={tubeElixir} />
      {@render vessel(tube, glass)}
    </T.Group>
    <!-- Chalk slip -->
    <T.Group>
      <T.Mesh geometry={tubeFillLow} castShadow>
        <T.MeshStandardMaterial color="#ece7e0" roughness={0.35} />
      </T.Mesh>
      {@render vessel(tube, glass)}
    </T.Group>
    <!-- Empty, smoked -->
    <T.Group position.x={0.38}>{@render vessel(tube, smoked)}</T.Group>
  </T.Group>
</T.Group>

<!-- Beaker with a stirring rod -->
<T.Group position={[2.05, 0, 0.75]}>
  {@render vessel(beaker, glass)}
  <T.Group position={[0.12, 0.62, 0]} rotation.z={-0.32}>
    {@render vessel(rod, glass)}
  </T.Group>
</T.Group>
