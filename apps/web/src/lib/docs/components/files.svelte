<script lang="ts">
  import type { Snippet } from "svelte";

  let { children }: { children?: Snippet } = $props();
</script>

<div
  class="not-prose my-6 rounded-md border bg-card p-2 font-mono text-sm"
  role="tree"
>
  {@render children?.()}
</div>
