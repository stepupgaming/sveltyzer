<script lang="ts">
  import type { Snippet } from "svelte";

  let { children }: { children?: Snippet } = $props();
</script>

<div class="not-prose my-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
  {@render children?.()}
</div>
