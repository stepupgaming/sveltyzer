<!--
  Showcase scene. Show it with <SceneViewport> (it runs inside the app's shared
  canvas); it doesn't create a canvas itself.

  A hero shape in the middle (click it to switch shape) with two smaller shapes
  beside it (click to change their color). Every color comes from the app
  theme and follows light/dark mode and the color theme. Floating and
  auto-rotation are turned off when the user prefers reduced motion.
-->
<script lang="ts">
  import { T, useThrelte } from "@threlte/core";
  import {
    ContactShadows,
    Float,
    interactivity,
    OrbitControls,
    RoundedBoxGeometry,
  } from "@threlte/extras";
  import { type Snippet, untrack } from "svelte";
  import { prefersReducedMotion, Spring } from "svelte/motion";
  import { PMREMGenerator, WebGLRenderer } from "three";
  import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
  import type {} from "../lib/interactivity-types";
  import { type DemoShape, nextDemoShape } from "../lib/shapes";
  import {
    type ThemeColorName,
    useThemeColors,
  } from "../lib/theme-colors.svelte";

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
    autoRotate = true,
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
    scene.environmentIntensity = theme.dark ? 0.55 : 0.9;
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

  const heroScale = new Spring(1, { stiffness: 0.15, damping: 0.35 });
  const leftScale = new Spring(1, { stiffness: 0.15, damping: 0.35 });
  const rightScale = new Spring(1, { stiffness: 0.15, damping: 0.35 });

  $effect(() => {
    const opts = { instant: !motion };
    heroScale.set(hovered === "hero" ? 1.08 : 1, opts);
    leftScale.set(hovered === "left" ? 1.15 : 1, opts);
    rightScale.set(hovered === "right" ? 1.15 : 1, opts);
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
    heroScale.set(0.6, { instant: true });
    heroScale.set(hovered === "hero" ? 1.08 : 1);
  });

  const palette: ThemeColorName[] = [
    "chart1",
    "chart2",
    "chart3",
    "primary",
    "accent",
  ];
  let leftColor = $state(1);
  let rightColor = $state(2);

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
      heroScale.current,
      leftScale.current,
      rightScale.current,
    ];
    if (!motion && deps.length > 0) {
      shadows?.refresh();
    }
  });
</script>

{#snippet floating(children: Snippet, speed: number, seed: number)}
  {#if motion}
    <Float
      {speed}
      {seed}
      floatIntensity={1.5}
      floatingRange={[-0.08, 0.12]}
      rotationIntensity={0.6}
      rotationSpeed={1}
    >
      {@render children()}
    </Float>
  {:else}
    {@render children()}
  {/if}
{/snippet}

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

<T.HemisphereLight
  color={theme.background}
  groundColor={theme.muted}
  intensity={0.5}
/>
<T.DirectionalLight position={[4, 6, 3]} intensity={theme.dark ? 1.4 : 1.8} />
<T.DirectionalLight
  position={[-5, 2, -4]}
  intensity={0.6}
  color={theme.primary}
/>

<!-- Hero -->
{#snippet hero()}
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
        roughness={0.22}
        metalness={0.1}
        clearcoat={1}
        clearcoatRoughness={0.15}
        flatShading={shape === "icosahedron"}
      />
    </T.Mesh>
  {/key}
{/snippet}
<T.Group position={[0, 0.35, 0]}> {@render floating(hero, 1.2, 1)} </T.Group>

<!-- Left: sphere -->
{#snippet left()}
  <T.Mesh
    scale={leftScale.current}
    onpointerenter={enter("left")}
    onpointerleave={leave("left")}
    onclick={(e) => {
      e.stopPropagation();
      leftColor = (leftColor + 1) % palette.length;
    }}
  >
    <T.SphereGeometry args={[0.45, 48, 32]} />
    <T.MeshStandardMaterial
      color={theme[palette[leftColor] ?? "chart1"]}
      roughness={0.35}
      metalness={0.05}
    />
  </T.Mesh>
{/snippet}
<T.Group position={[-2.3, -0.3, 0.4]}>
  {@render floating(left, 1.6, 2)}
</T.Group>

<!-- Right: torus -->
{#snippet right()}
  <T.Mesh
    rotation={[Math.PI / 3, 0.3, 0]}
    scale={rightScale.current}
    onpointerenter={enter("right")}
    onpointerleave={leave("right")}
    onclick={(e) => {
      e.stopPropagation();
      rightColor = (rightColor + 1) % palette.length;
    }}
  >
    <T.TorusGeometry args={[0.42, 0.17, 32, 96]} />
    <T.MeshStandardMaterial
      color={theme[palette[rightColor] ?? "chart2"]}
      roughness={0.3}
      metalness={0.15}
    />
  </T.Mesh>
{/snippet}
<T.Group position={[2.3, -0.2, -0.3]}>
  {@render floating(right, 1.4, 3)}
</T.Group>

<ContactShadows
  bind:this={shadows}
  position.y={-1.15}
  scale={9}
  blur={2.4}
  far={3}
  opacity={theme.dark ? 0.7 : 0.45}
  frames={motion ? Number.POSITIVE_INFINITY : 1}
/>
