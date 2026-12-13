<!--
  Mount once in the app layout. Renders nothing and loads no three.js until a
  page shows a scene through <SceneViewport>. Then it loads the canvas chunk
  (scene-stage.svelte) and keeps that one canvas and WebGL context for the
  rest of the session, moving it over whichever placeholder is active.
-->
<script lang="ts">
  import type { Component } from "svelte";
  import { sceneRegistry } from "../lib/scene-registry.svelte";

  let Stage = $state<Component>();
  let loading = false;

  $effect(() => {
    if (!sceneRegistry.everUsed || Stage || loading) {
      return;
    }
    loading = true;
    import("./scene-stage.svelte")
      .then((mod) => {
        Stage = mod.default;
      })
      .catch((error: unknown) => {
        loading = false;
        if (sceneRegistry.active) {
          sceneRegistry.active.error = error;
        }
        console.error("[3d] could not load the 3D canvas", error);
      });
  });
</script>

{#if Stage}
  <Stage />
{/if}
