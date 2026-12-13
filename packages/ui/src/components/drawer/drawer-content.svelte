<script lang="ts">
  import Svaul from "@harshmandan/svaul";
  import type { Snippet } from "svelte";
  import { cn } from "../../lib/utils.js";
  import { getDrawerContext } from "./context.js";

  let {
    class: className,
    children,
    onOpenAutoFocus,
    ...restProps
  }: {
    class?: string;
    children?: Snippet;
    /** bits-ui compatibility: calling `preventDefault()` disables auto focus. */
    onOpenAutoFocus?: (e: Event) => void;
    [key: string]: unknown;
  } = $props();

  const ctx = getDrawerContext();

  // Mirror bits-ui's onOpenAutoFocus: if the handler prevents default, don't auto-focus.
  const autoFocus = $derived.by(() => {
    if (!onOpenAutoFocus) {
      return ctx.options.autoFocus;
    }
    const probe = new Event("openautofocus", { cancelable: true });
    onOpenAutoFocus(probe);
    return !probe.defaultPrevented;
  });

  const dir = $derived(ctx.direction);
</script>

<Svaul
  bind:open={() => ctx.open, (v) => (ctx.open = v)}
  {...ctx.options}
  {autoFocus}
  data-slot="drawer-content"
  data-direction={dir}
  class={cn(
		"bg-popover text-popover-foreground group/drawer-content z-50 flex h-auto flex-col text-sm outline-none",
		dir === "bottom" && "max-h-[80vh] rounded-t-lg border-t",
		dir === "top" && "max-h-[80vh] rounded-b-lg border-b",
		dir === "left" && "w-3/4 rounded-r-lg border-r sm:max-w-sm",
		dir === "right" && "w-3/4 rounded-l-lg border-l sm:max-w-sm",
		className
	)}
  {...restProps}
>
  {@render children?.()}
</Svaul>
