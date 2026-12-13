<script lang="ts">
  // Root: holds open state and options. The panel itself is rendered by <Drawer.Content>
  // using svaul (runes-native, zero deps) instead of vaul-svelte.
  import type { Snippet } from "svelte";
  import {
    type DrawerDirection,
    type DrawerRootOptions,
    setDrawerContext,
  } from "./context.js";

  let {
    open = $bindable(false),
    onOpenChange,
    direction = "bottom",
    children,
    ...options
  }: DrawerRootOptions & {
    open?: boolean;
    direction?: DrawerDirection;
    children?: Snippet;
  } = $props();

  setDrawerContext({
    get open() {
      return open;
    },
    set open(value: boolean) {
      if (value !== open) {
        open = value;
        onOpenChange?.(value);
      }
    },
    get direction() {
      return direction;
    },
    get options() {
      return { ...options, direction };
    },
    setOpen(value: boolean) {
      this.open = value;
    },
  });
</script>

{@render children?.()}
