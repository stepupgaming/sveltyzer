<script lang="ts">
  import DashboardTabsNav from "@workspace/core/components/navigation/dashboard-tabs-nav.svelte";

  let { children } = $props();
</script>

<div class="flex min-h-0 flex-1 flex-col">
  <DashboardTabsNav />
  {@render children()}
</div>
