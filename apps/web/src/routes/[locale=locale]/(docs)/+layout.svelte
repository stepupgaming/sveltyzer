<script lang="ts">
  import DocsLayout from "../../../lib/docs/layout/docs-layout.svelte";

  let { children } = $props();
</script>

<DocsLayout> {@render children()} </DocsLayout>
