<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { getDrawerContext } from "./context.js";

  let { children, onclick, ...restProps }: HTMLButtonAttributes = $props();
  const ctx = getDrawerContext();
</script>

<button
  type="button"
  data-slot="drawer-close"
  onclick={(e) => {
		onclick?.(e);
		if (!e.defaultPrevented) ctx.open = false;
	}}
  {...restProps}
>
  {@render children?.()}
</button>
