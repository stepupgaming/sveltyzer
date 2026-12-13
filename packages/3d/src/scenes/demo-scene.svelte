<!--
  Showcase scene. Show it with <SceneViewport> (it runs inside the app's shared
  canvas); it doesn't create a canvas itself.

  A studio still life in three materials (design.md section 10): a hero in
  glazed vermilion enamel (click it to switch shape), a matte chalk ceramic
  sphere (click to change its glaze) and a clear borosilicate glass ring
  (IOR 1.47, click to change its tint). The enamel follows the theme's primary
  color. Nothing moves on its own unless auto-rotate is on, and hover and
  shape changes snap instantly when the user prefers reduced motion.
-->
<script lang="ts">
  import { T, useThrelte } from "@threlte/core";
  import {
    ContactShadows,
    interactivity,
    OrbitControls,
    RoundedBoxGeometry,
  } from "@threlte/extras";
  import { untrack } from "svelte";
  import { expoOut } from "svelte/easing";
  import { prefersReducedMotion, Tween } from "svelte/motion";
  import { DoubleSide, PMREMGenerator, WebGLRenderer } from "three";
  import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
  import type {} from "../lib/interactivity-types";
  import { type DemoShape, nextDemoShape } from "../lib/shapes";
  import { useThemeColors } from "../lib/theme-colors.svelte";

  interface Props {
    /** Slowly orbit the camera. Ignored when reduced motion is preferred. */
    autoRotate?: boolean;
    /** Called when the user clicks the hero to change shape. */
    onshapechange?: (shape: DemoShape) => void;
    /** The hero shape. Clicking it moves to the next one. */
    shape?: DemoShape;
  }

  let {
    shape = $bindable("torusKnot"),
    autoRotate = false,
    onshapechange,
  }: Props = $props();

  interactivity();

  const { renderer, scene, dom, size, invalidate } = useThrelte();
  const theme = useThemeColors();

  const motion = $derived(!prefersReducedMotion.current);

  // Image-based lighting from three's built-in room, no HDR file to download.
  $effect(() => {
    if (!(renderer instanceof WebGLRenderer)) {
      return;
    }
    const pmrem = new PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const envMap = pmrem.fromScene(room, 0.04).texture;
    scene.environment = envMap;
    invalidate();
    return () => {
      scene.environment = null;
      envMap.dispose();
      room.dispose();
      pmrem.dispose();
    };
  });

  $effect(() => {
    scene.environmentIntensity = theme.dark ? 0.7 : 0.75;
    invalidate();
  });

  // Pull the camera back on narrow screens so everything fits.
  const cameraZ = $derived(size.current.width < 640 ? 10.5 : 7.5);

  // Hover and click state ------------------------------------------------------
  type Target = "hero" | "left" | "right";
  let hovered = $state<Target | null>(null);

  $effect(() => {
    dom.style.cursor = hovered ? "pointer" : "";
    return () => {
      dom.style.cursor = "";
    };
  });

  // Damped snaps, no springs: 190ms on the spec's expo-out curve.
  const snap = { duration: 190, easing: expoOut };
  const heroScale = new Tween(1, snap);
  const leftScale = new Tween(1, snap);
  const rightScale = new Tween(1, snap);

  $effect(() => {
    const opts = motion ? {} : { duration: 0 };
    heroScale.set(hovered === "hero" ? 1.04 : 1, opts);
    leftScale.set(hovered === "left" ? 1.06 : 1, opts);
    rightScale.set(hovered === "right" ? 1.06 : 1, opts);
  });

  // Pop the hero in when its shape changes.
  let lastShape = untrack(() => shape);
  $effect(() => {
    if (shape === lastShape) {
      return;
    }
    lastShape = shape;
    if (!motion) {
      return;
    }
    heroScale.set(0.9, { duration: 0 });
    heroScale.set(hovered === "hero" ? 1.04 : 1, { duration: 340 });
  });

  // Ceramic glazes: chalk, stone, kiln, then the theme's enamel.
  const glazes = ["#ece7e0", "#a8a29e", "#292524"] as const;
  // Glass tints: clear, smoke, a faint vermilion cast. On porcelain, clear
  // glass needs a mineral body or it vanishes into the background.
  const tints = $derived(
    theme.dark
      ? (["#ffffff", "#a8a29e", "#ffb79e"] as const)
      : (["#b8b1a8", "#78716c", "#ff9a75"] as const)
  );
  let glaze = $state(0);
  let tint = $state(0);
  const ceramic = $derived(
    glaze < glazes.length ? glazes[glaze] : theme.primary
  );

  const enter = (target: Target) => (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    hovered = target;
  };
  const leave = (target: Target) => () => {
    if (hovered === target) {
      hovered = null;
    }
  };

  // Contact shadows: re-render every frame while things move, otherwise bake
  // them and refresh when something changes.
  let shadows = $state<ReturnType<typeof ContactShadows>>();
  $effect(() => {
    // Read what the shadows depend on, so they refresh when any of it changes.
    const deps = [
      shape,
      theme.primary,
      ceramic,
      tint,
      heroScale.current,
      leftScale.current,
      rightScale.current,
    ];
    if (!motion && deps.length > 0) {
      shadows?.refresh();
    }
  });
</script>

<T.PerspectiveCamera makeDefault position={[0, 1.4, cameraZ]} fov={38}>
  <OrbitControls
    enableDamping
    dampingFactor={0.08}
    enablePan={false}
    autoRotate={autoRotate && motion}
    autoRotateSpeed={0.6}
    minDistance={4}
    maxDistance={14}
    maxPolarAngle={Math.PI / 1.95}
    target={[0, 0.1, 0]}
  />
</T.PerspectiveCamera>

<!-- High-key softbox: a key from above right, a neutral fill, no colored light. -->
<T.HemisphereLight
  color={theme.background}
  groundColor={theme.muted}
  intensity={0.6}
/>
<T.DirectionalLight position={[4, 7, 3]} intensity={theme.dark ? 1.6 : 1.5} />
<T.DirectionalLight position={[-5, 3, -4]} intensity={0.5} color="#fff4ec" />

<!-- Hero: glazed vermilion enamel -->
<T.Group position={[0, 0.35, 0]}>
  <!-- Keyed: swapping only the geometry child leaves the mesh empty. -->
  {#key shape}
    <T.Mesh
      scale={heroScale.current}
      onpointerenter={enter("hero")}
      onpointerleave={leave("hero")}
      onclick={(e) => {
      e.stopPropagation();
      shape = nextDemoShape(shape);
      onshapechange?.(shape);
    }}
    >
      {#if shape === "torusKnot"}
        <T.TorusKnotGeometry args={[0.75, 0.26, 220, 32]} />
      {:else if shape === "roundedBox"}
        <RoundedBoxGeometry
          args={[1.5, 1.5, 1.5]}
          radius={0.22}
          smoothness={5}
        />
      {:else}
        <T.IcosahedronGeometry args={[1.05, 0]} />
      {/if}
      <T.MeshPhysicalMaterial
        color={theme.primary}
        roughness={0.28}
        metalness={0}
        clearcoat={1}
        clearcoatRoughness={0.04}
        flatShading={shape === "icosahedron"}
      />
    </T.Mesh>
  {/key}
</T.Group>

<!-- Left: matte chalk ceramic -->
<T.Group position={[-2.2, -0.65, 0.5]}>
  <T.Mesh
    scale={leftScale.current}
    onpointerenter={enter("left")}
    onpointerleave={leave("left")}
    onclick={(e) => {
      e.stopPropagation();
      glaze = (glaze + 1) % (glazes.length + 1);
    }}
  >
    <T.SphereGeometry args={[0.5, 64, 48]} />
    <T.MeshStandardMaterial color={ceramic} roughness={0.92} metalness={0} />
  </T.Mesh>
</T.Group>

<!-- Right: clear borosilicate glass, real wall thickness at IOR 1.47 -->
<T.Group position={[1.05, -0.45, 2]}>
  <T.Mesh
    rotation={[-0.25, -0.35, 0]}
    scale={rightScale.current}
    onpointerenter={enter("right")}
    onpointerleave={leave("right")}
    onclick={(e) => {
      e.stopPropagation();
      tint = (tint + 1) % tints.length;
    }}
  >
    <T.TorusGeometry args={[0.5, 0.2, 48, 128]} />
    <!-- Clear glass without three's transmission pass, which renders black
         through the shared transparent canvas: a thin transparent body with a
         clear coat, so the reflections carry the material. -->
    <T.MeshPhysicalMaterial
      color={tints[tint]}
      transparent
      opacity={theme.dark ? 0.14 : 0.3}
      side={DoubleSide}
      depthWrite={false}
      ior={1.47}
      roughness={0.02}
      metalness={0}
      clearcoat={1}
      clearcoatRoughness={0}
      specularIntensity={1}
      envMapIntensity={2.4}
    />
  </T.Mesh>
</T.Group>

<ContactShadows
  bind:this={shadows}
  position.y={-1.15}
  scale={9}
  blur={1.1}
  far={2}
  opacity={theme.dark ? 0.75 : 0.5}
  frames={motion ? Number.POSITIVE_INFINITY : 1}
/>
