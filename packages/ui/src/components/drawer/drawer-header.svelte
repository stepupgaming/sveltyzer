<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn, type WithElementRef } from "../../lib/utils.js";

  let {
    ref = $bindable(null),
    class: className,
    children,
    ...restProps
  }: WithElementRef<HTMLAttributes<HTMLDivElement>> = $props();
</script>

<div
  bind:this={ref}
  data-slot="drawer-header"
  class={cn(
		"flex flex-col gap-0.5 p-4 md:gap-1.5 md:text-left group-data-[direction=bottom]/drawer-content:text-center group-data-[direction=top]/drawer-content:text-center",
		className
	)}
  {...restProps}
>
  {@render children?.()}
</div>
