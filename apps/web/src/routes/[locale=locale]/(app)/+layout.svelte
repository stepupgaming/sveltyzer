<script lang="ts">
  import AppLayout from "@workspace/core/components/layout/app-layout.svelte";
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";

  let { children } = $props();

  const nav = getAppNavigation();
</script>

<!-- The in-browser version of the app (same shell as the Tauri build). -->
<div class="h-dvh overflow-hidden">
  <AppLayout {nav}>
    {@render children()}
  </AppLayout>
</div>
