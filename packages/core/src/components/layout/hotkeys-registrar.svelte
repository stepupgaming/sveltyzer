<script lang="ts">
  import { useAppHotkeys } from "@workspace/core/hooks/use-app-hotkeys.svelte";
  import type { AppNavigation } from "@workspace/core/lib/app-navigation";

  // Renders nothing: registers the global hotkeys inside the Sidebar provider.
  let { nav }: { nav: AppNavigation } = $props();

  // svelte-ignore state_referenced_locally
  useAppHotkeys(nav);
</script>
