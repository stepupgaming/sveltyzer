<!--
  Showcase scene: the Sveltyzer elixir on a lab bench. Show it with
  <SceneViewport> (it runs inside the app's shared canvas); it doesn't create
  a canvas itself.

  The hero is an Erlenmeyer flask of glowing vermilion elixir on a ceramic hot
  plate. Turn the heat on (click the flask, or the `heat` prop) and it starts
  to boil: bubbles rise, the surface ripples, embers drift out of the neck and
  the glow, which is a real light, floods the bench and the glassware around
  it. Turn it off and everything settles and stops; with no heat nothing
  moves, so an idle scene costs no frames. Reduced motion keeps the glow and
  drops the boil.

  Rendering: a bloom pass (pmndrs/postprocessing) picks up the elixir's HDR
  values, the elixir's light casts soft shadows, and the glassware is built
  from lathe profiles (lib/glassware.ts), so there are no model files.
-->
<script lang="ts">
  import { T, useTask, useThrelte } from "@threlte/core";
  import {
    interactivity,
    OrbitControls,
    RoundedBoxGeometry,
  } from "@threlte/extras";
  import {
    BloomEffect,
    EffectComposer,
    EffectPass,
    RenderPass,
    ToneMappingEffect,
    ToneMappingMode,
    VignetteEffect,
  } from "postprocessing";
  import { untrack } from "svelte";
  import { cubicInOut, expoOut } from "svelte/easing";
  import { prefersReducedMotion, Tween } from "svelte/motion";
  import {
    BufferAttribute,
    BufferGeometry,
    Color,
    Fog,
    HalfFloatType,
    InstancedMesh,
    NoToneMapping,
    Object3D,
    PCFShadowMap,
    PMREMGenerator,
    SphereGeometry,
    WebGLRenderer,
  } from "three";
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
  import type {} from "../lib/interactivity-types";
  import {
    createBubbleMaterial,
    createElixirMaterial,
    createEmberMaterial,
    createGlassMaterial,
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

  // Post-processing: bloom on the elixir's HDR values, then tone mapping -------
  const composer = new EffectComposer(renderer as WebGLRenderer, {
    frameBufferType: HalfFloatType,
    multisampling: 4,
  });
  const renderPass = new RenderPass(scene, camera.current);
  const bloom = new BloomEffect({
    mipmapBlur: true,
    luminanceThreshold: 1,
    luminanceSmoothing: 0.3,
    intensity: 1.2,
    radius: 0.72,
  });
  const vignette = new VignetteEffect({ offset: 0.28, darkness: 0.55 });
  const effects = new EffectPass(
    camera.current,
    bloom,
    vignette,
    new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL })
  );
  composer.addPass(renderPass);
  composer.addPass(effects);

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

  let width = $state(0);
  $effect(() =>
    size.subscribe(({ width: w, height: h }) => {
      width = w;
      if (w > 0 && h > 0) {
        composer.setSize(w, h);
        // Point size in pixels per world unit at distance 1 (fov 34).
        emberMaterial.uniforms.uScale.value =
          (h * renderer.getPixelRatio()) / 2 / Math.tan((17 * Math.PI) / 180);
        invalidate();
      }
    })
  );

  $effect(() => {
    bloom.intensity = theme.dark ? 0.9 : 0.5;
    vignette.darkness = theme.dark ? 0.55 : 0.18;
    invalidate();
  });

  useTask(
    (delta) => {
      composer.render(delta);
    },
    { stage: renderStage, autoInvalidate: false }
  );

  // Heat ------------------------------------------------------------------------
  const warmth = new Tween(
    untrack(() => (heat ? 1 : 0)),
    {
      duration: 1600,
      easing: cubicInOut,
    }
  );
  $effect(() => {
    warmth.set(heat ? 1 : 0, motion ? {} : { duration: 0 });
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

  // Elixir ----------------------------------------------------------------------
  const elixir = createElixirMaterial(LEVEL);
  const tubeElixir = createElixirMaterial(0.5);
  tubeElixir.uniforms = { ...elixir.uniforms, uLevel: { value: 0.5 } };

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
    const glowRange = theme.dark ? 1.5 : 0.55;
    elixir.uniforms.uGlow.value =
      (theme.dark ? 1.05 : 0.9) + glowRange * h + 0.25 * hover.current;
    invalidate();
  });

  const lightIntensity = $derived(
    (theme.dark ? 0.6 : 0.4) + (theme.dark ? 7 : 4) * warmth.current
  );
  const ringColor = $derived(
    new Color("#3b2a22")
      .lerp(theme.primary, warmth.current)
      .multiplyScalar(1 + 7 * warmth.current)
  );

  // Glass -----------------------------------------------------------------------
  const glass = createGlassMaterial();
  const smokedGlass = createGlassMaterial("#d6d3d1", 0.06);
  $effect(() => {
    glass.opacity = theme.dark ? 0.02 : 0.06;
    glass.specularColor.set(theme.dark ? "#ffffff" : "#8a837c");
    invalidate();
  });

  const flask = flaskGeometry();
  const liquid = liquidGeometry(LEVEL);
  const tube = testTubeGeometry();
  const tubeFill = tubeLiquidGeometry(0.11, 0.5);
  const tubeFillLow = tubeLiquidGeometry(0.11, 0.32);
  const beaker = beakerGeometry();
  const plate = hotPlateGeometry();

  // Bubbles ---------------------------------------------------------------------
  const BUBBLES = 90;
  const bubbleMaterial = createBubbleMaterial();
  const bubbles = new InstancedMesh(
    new SphereGeometry(1, 14, 10),
    bubbleMaterial,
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

  // Embers ------------------------------------------------------------------------
  const EMBERS = 70;
  const emberGeometry = new BufferGeometry();
  const emberPos = new Float32Array(EMBERS * 3);
  const emberLife = new Float32Array(EMBERS);
  const emberSize = new Float32Array(EMBERS);
  const emberVel = new Float32Array(EMBERS * 3);
  const emberSpan = new Float32Array(EMBERS);
  emberGeometry.setAttribute("position", new BufferAttribute(emberPos, 3));
  emberGeometry.setAttribute("aLife", new BufferAttribute(emberLife, 1));
  emberGeometry.setAttribute("aSize", new BufferAttribute(emberSize, 1));
  const emberMaterial = createEmberMaterial();
  $effect(() => {
    emberMaterial.uniforms.uColor.value = theme.primary.clone().lerp(hot, 0.5);
    invalidate();
  });
  const spawnEmber = (i: number) => {
    const a = Math.random() * Math.PI * 2;
    const d = Math.random() * 0.18;
    emberPos[i * 3] = Math.cos(a) * d;
    emberPos[i * 3 + 1] = NECK_TOP - 0.25 + Math.random() * 0.2;
    emberPos[i * 3 + 2] = Math.sin(a) * d;
    emberVel[i * 3] = (Math.random() - 0.5) * 0.18;
    emberVel[i * 3 + 1] = 0.35 + Math.random() * 0.55;
    emberVel[i * 3 + 2] = (Math.random() - 0.5) * 0.18;
    emberSpan[i] = 1.6 + Math.random() * 2.2;
    emberSize[i] = 0.02 + Math.random() ** 2 * 0.05;
    emberLife[i] = 0.0001;
  };

  // Simulation: runs only while something is boiling or settling ---------------
  const dummy = new Object3D();
  let time = 0;
  let embersAlive = 0;

  useTask(
    (delta) => {
      const h = warmth.current;
      const boiling = motion && h > 0.001;
      if (!boiling && embersAlive === 0) {
        if (bubbles.count !== 0) {
          bubbles.count = 0;
          invalidate();
        }
        return;
      }
      const dt = Math.min(delta, 0.05);
      time += dt * (0.4 + h);
      elixir.uniforms.uTime.value = time;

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

      // Embers: spawn while boiling, let the rest burn out after.
      embersAlive = 0;
      for (let i = 0; i < EMBERS; i++) {
        if (emberLife[i] === 0) {
          if (boiling && Math.random() < dt * 8 * h * h) {
            spawnEmber(i);
          } else {
            continue;
          }
        }
        const life = (emberLife[i] as number) + dt / (emberSpan[i] as number);
        if (life >= 1) {
          emberLife[i] = 0;
          continue;
        }
        emberLife[i] = life;
        embersAlive++;
        const k = i * 3;
        emberPos[k] =
          (emberPos[k] as number) +
          ((emberVel[k] as number) + Math.sin(time * 2 + i) * 0.06) * dt;
        emberPos[k + 1] =
          (emberPos[k + 1] as number) + (emberVel[k + 1] as number) * dt;
        emberPos[k + 2] =
          (emberPos[k + 2] as number) + (emberVel[k + 2] as number) * dt;
      }
      emberGeometry.attributes.position.needsUpdate = true;
      emberGeometry.attributes.aLife.needsUpdate = true;
      emberGeometry.attributes.aSize.needsUpdate = true;
      invalidate();
    },
    { autoInvalidate: false }
  );

  // Camera --------------------------------------------------------------------------
  const narrow = $derived(width > 0 && width < 640);
  const cameraPosition = $derived<[number, number, number]>(
    narrow ? [0.7, 2.8, 9.2] : [0.8, 2.2, 5.9]
  );

  const toggleHeat = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    heat = !heat;
    onheatchange?.(heat);
  };
</script>

<T.PerspectiveCamera makeDefault position={cameraPosition} fov={34}>
  <OrbitControls
    enableDamping
    dampingFactor={0.08}
    enablePan={false}
    autoRotate={autoRotate && motion}
    autoRotateSpeed={0.5}
    minDistance={3.5}
    maxDistance={12}
    minPolarAngle={0.35}
    maxPolarAngle={Math.PI / 2.08}
    target={[0, 1.15, 0]}
  />
</T.PerspectiveCamera>

<!-- Lights: the elixir is the main light. A dim key and the room environment
     give the ceramic its form. -->
<T.HemisphereLight
  color={theme.background}
  groundColor={theme.muted}
  intensity={theme.dark ? 0.15 : 0.55}
/>
<T.DirectionalLight
  position={[-4, 7, 4]}
  intensity={theme.dark ? 0.35 : 1.1}
  color="#fff4ec"
/>
<!-- Rim light from behind, so the glass edges read against the dark. -->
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

<!-- Bench -->
<T.Mesh rotation.x={-Math.PI / 2} receiveShadow>
  <T.CircleGeometry args={[40, 64]} />
  <T.MeshStandardMaterial
    color={theme.background}
    roughness={theme.dark ? 0.55 : 0.75}
    metalness={0}
  />
</T.Mesh>

<!-- Hot plate: chalk ceramic with a heating ring -->
<T.Mesh geometry={plate} receiveShadow>
  <T.MeshStandardMaterial color="#ece7e0" roughness={0.88} />
</T.Mesh>
<T.Mesh rotation.x={-Math.PI / 2} position.y={PLATE_H + 0.004}>
  <T.RingGeometry args={[1.05, 1.17, 96]} />
  <T.MeshBasicMaterial color={ringColor} toneMapped={false} />
</T.Mesh>

<!-- The flask and its elixir -->
<T.Group position.y={PLATE_H}>
  <T.Mesh geometry={liquid} material={elixir} renderOrder={1} />
  <T is={bubbles} />
  <T.Points
    geometry={emberGeometry}
    material={emberMaterial}
    renderOrder={4}
    frustumCulled={false}
  />
  <T.Mesh
    geometry={flask}
    material={glass}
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
</T.Group>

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
      <T.Mesh geometry={tubeFill} material={tubeElixir} renderOrder={1} />
      <T.Mesh geometry={tube} material={glass} renderOrder={3} />
    </T.Group>
    <!-- Chalk slip -->
    <T.Group>
      <T.Mesh geometry={tubeFillLow} castShadow>
        <T.MeshStandardMaterial color="#ece7e0" roughness={0.35} />
      </T.Mesh>
      <T.Mesh geometry={tube} material={glass} renderOrder={3} />
    </T.Group>
    <!-- Empty, smoked -->
    <T.Group position.x={0.38}>
      <T.Mesh geometry={tube} material={smokedGlass} renderOrder={3} />
    </T.Group>
  </T.Group>
</T.Group>

<!-- Beaker with a stirring rod -->
<T.Group position={[2.05, 0, 0.75]}>
  <T.Mesh geometry={beaker} material={glass} renderOrder={3} />
  <T.Mesh
    position={[0.12, 0.62, 0]}
    rotation.z={-0.32}
    material={glass}
    renderOrder={3}
  >
    <T.CylinderGeometry args={[0.022, 0.022, 1.25, 16]} />
  </T.Mesh>
</T.Group>
