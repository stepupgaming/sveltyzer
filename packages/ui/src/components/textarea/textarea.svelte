<script lang="ts">
  import type { HTMLTextareaAttributes } from "svelte/elements";
  import {
    cn,
    type WithElementRef,
    type WithoutChildren,
  } from "../../lib/utils.js";

  let {
    ref = $bindable(null),
    value = $bindable(),
    class: className,
    "data-slot": dataSlot = "textarea",
    ...restProps
  }: WithoutChildren<WithElementRef<HTMLTextareaAttributes>> = $props();
</script>

<textarea
  bind:this={ref}
  data-slot={dataSlot}
  class={cn(
		"border-input bg-input-well focus-visible:border-ring focus-visible:ring-ring aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 rounded-md border px-2.5 py-2 text-base transition-[color,box-shadow] focus-visible:ring-1 focus-visible:bg-card aria-invalid:ring-3 md:text-sm flex field-sizing-content min-h-16 w-full outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
		className
	)}
  bind:value
  {...restProps}
></textarea>
