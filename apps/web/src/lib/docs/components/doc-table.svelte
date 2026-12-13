<script lang="ts">
  import type { HTMLTableAttributes } from "svelte/elements";

  let { children, ...rest }: HTMLTableAttributes = $props();
</script>

<div class="docs-table">
  <table {...rest}>
    {@render children?.()}
  </table>
</div>
