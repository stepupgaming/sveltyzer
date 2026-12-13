<!--
  Shows a 3D scene in the app's shared canvas (see <SceneHost>). Renders a
  placeholder card; the canvas is positioned over it while it's mounted.

    <SceneViewport load={() => import("@workspace/3d/scenes/demo-scene.svelte")} props={{ shape }} />

  Pass `load` (lazy, keeps three.js out of the page chunk) or `scene` (a
  component you already imported). The scene must not create its own Canvas.
  Without a <SceneHost> in the layout nothing is drawn.
-->
<script lang="ts" generics="P extends Record<string, unknown>">
  import type { Component, Snippet } from "svelte";
  import { untrack } from "svelte";
  import {
    type SceneHandle,
    sceneRegistry,
  } from "../lib/scene-registry.svelte";

  interface Props {
    class?: string;
    /** Shown if the scene fails to load. */
    failed?: Snippet<[unknown]>;
    load?: () => Promise<{ default: Component<P> }>;
    /** Shown until the scene is drawn. */
    loading?: Snippet;
    props?: P;
    scene?: Component<P>;
  }

  let {
    scene,
    load,
    props,
    class: className = "",
    loading,
    failed,
  }: Props = $props();

  let element = $state<HTMLDivElement>();
  let handle = $state.raw<SceneHandle>();

  // Register while mounted. Re-registers if the scene itself changes.
  $effect(() => {
    if (!element) {
      return;
    }
    const h = sceneRegistry.show({
      scene,
      load,
      props: untrack(() => props),
      element,
    });
    handle = h;
    return () => {
      h.release();
      handle = undefined;
    };
  });

  $effect(() => {
    const p = props ?? {};
    untrack(() => handle)?.update(p);
  });

  const ready = $derived(handle?.entry.ready ?? false);
  const error = $derived(handle?.entry.error);
</script>

<div
  bind:this={element}
  data-scene-viewport
  class="bg-card relative overflow-hidden rounded-lg border shadow-xs {className}"
>
  {#if error !== undefined}
    <div
      class="text-muted-foreground absolute inset-0 grid place-items-center p-4 text-center text-sm"
    >
      {#if failed}
        {@render failed(error)}
      {:else}
        Could not load the 3D scene.
      {/if}
    </div>
  {:else if !ready}
    <div
      class="text-muted-foreground absolute inset-0 grid place-items-center font-mono text-xs uppercase tracking-[0.08em]"
    >
      {#if loading}
        {@render loading()}
      {:else}
        Loading 3D…
      {/if}
    </div>
  {/if}
</div>
