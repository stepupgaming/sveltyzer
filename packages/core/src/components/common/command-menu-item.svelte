<script lang="ts">
  import * as Command from "@workspace/ui/components/command";
  import { cn } from "@workspace/ui/lib/utils";
  import type { ComponentProps } from "svelte";

  let {
    children,
    class: className,
    ...restProps
  }: ComponentProps<typeof Command.Item> = $props();
</script>

<Command.Item
  class={cn(
    "h-9 rounded-md border border-transparent px-3! font-medium data-[selected]:border-input data-[selected]:bg-input/50",
    className
  )}
  {...restProps}
>
  {@render children?.()}
</Command.Item>
