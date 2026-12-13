<script lang="ts">
  import SceneViewport from "@workspace/3d/components/scene-viewport.svelte";
  import { Button } from "@workspace/ui/components/button";

  let heat = $state(true);
  let autoRotate = $state(false);

  // Lazy, so three.js only loads once this page is opened. The app's single
  // canvas (<SceneHost> in the layout) draws it over the viewport below.
  const loadDemo = () => import("@workspace/3d/scenes/lab-scene.svelte");
</script>

<svelte:head>
  <title>3D</title>
</svelte:head>

<div class="flex h-full min-h-0 flex-1 flex-col gap-4 p-4 pb-28 md:pb-4">
  <div class="flex flex-wrap items-end justify-between gap-3">
    <div class="space-y-1">
      <h1 class="font-heading text-2xl font-semibold tracking-[-0.02em]">3D</h1>
      <p class="text-muted-foreground text-sm">
        The Sveltyzer elixir, built with Threlte. Click the flask to turn the
        heat on or off. Drag to orbit, scroll to zoom.
      </p>
    </div>
    <div class="flex flex-wrap gap-2">
      <Button
        variant={heat ? "secondary" : "outline"}
        size="sm"
        aria-pressed={heat}
        onclick={() => (heat = !heat)}
      >
        Heat: {heat ? "on" : "off"}
      </Button>
      <Button
        variant={autoRotate ? "secondary" : "outline"}
        size="sm"
        aria-pressed={autoRotate}
        onclick={() => (autoRotate = !autoRotate)}
      >
        Auto-rotate: {autoRotate ? "on" : "off"}
      </Button>
    </div>
  </div>

  <SceneViewport
    load={loadDemo}
    props={{ heat, autoRotate, onheatchange: (next: boolean) => (heat = next) }}
    class="min-h-[24rem] flex-1 md:min-h-[32rem]"
  />
</div>
