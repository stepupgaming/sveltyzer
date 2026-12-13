<!--
  A Threlte <Canvas> that fills its parent. Apps normally don't use it
  directly: <SceneHost> keeps one of these alive for the whole session and
  pages show scenes in it through <SceneViewport>.

  - Transparent background, so the app theme shows through.
  - Pixel ratio capped at 2 and `powerPreference: "default"` so laptops stay on
    the integrated GPU.
  - Renders on demand, and stops the animation loop completely while the canvas
    is off screen, the tab is hidden or `paused` is set (see render-gate.svelte).
-->
<script lang="ts">
  import { Canvas } from "@threlte/core";
  import type { Snippet } from "svelte";
  import { NeutralToneMapping, type ToneMapping, WebGLRenderer } from "three";
  import RenderGate from "./render-gate.svelte";

  interface Props {
    children?: Snippet;
    class?: string;
    /** Min and max device pixel ratio. */
    dpr?: number | [min: number, max: number];
    /** Stop the render loop (the WebGL context is kept). */
    paused?: boolean;
    /** "on-demand" (default) only draws when something changed. */
    renderMode?: "always" | "on-demand" | "manual";
    shadows?: boolean;
    /** Neutral keeps theme colors close to their CSS values. */
    toneMapping?: ToneMapping;
  }

  let {
    children,
    class: className = "",
    dpr = [1, 2],
    toneMapping = NeutralToneMapping,
    shadows = false,
    renderMode = "on-demand",
    paused = false,
  }: Props = $props();

  const createRenderer = (canvas: HTMLCanvasElement) => {
    const renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "default",
    });
    renderer.setClearColor(0x00_00_00, 0);
    return renderer;
  };
</script>

<div class="size-full min-h-0 overflow-hidden {className}">
  <Canvas {createRenderer} {dpr} {toneMapping} {shadows} {renderMode}>
    <RenderGate {renderMode} {paused} />
    {@render children?.()}
  </Canvas>
</div>
