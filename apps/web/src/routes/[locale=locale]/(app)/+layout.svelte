<script lang="ts">
  import SceneHost from "@workspace/3d/components/scene-host.svelte";
  import AppLayout from "@workspace/core/components/layout/app-layout.svelte";
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";

  let { children } = $props();

  const nav = getAppNavigation();
</script>

<!-- The in-browser version of the app (same shell as the Tauri build). -->
<div class="h-dvh overflow-hidden">
  <AppLayout {nav}> {@render children()} </AppLayout>
</div>
<!-- One shared 3D canvas for the whole app; loads three.js only when a page shows a scene. -->
<SceneHost />
