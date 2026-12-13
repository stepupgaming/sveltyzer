<script lang="ts">
  import * as UiTabs from "@workspace/ui/components/tabs";
  import type { Snippet } from "svelte";

  let {
    items = [],
    defaultValue,
    children,
  }: { items?: string[]; defaultValue?: string; children?: Snippet } = $props();

  // svelte-ignore state_referenced_locally
  let value = $state(defaultValue ?? items[0] ?? "");
</script>

<UiTabs.Root
  bind:value
  class="docs-tabs not-prose my-6 gap-0 overflow-hidden rounded-xl border bg-card"
>
  <div class="overflow-x-auto border-b bg-muted/40 px-2 py-1.5">
    <UiTabs.List variant="line" class="h-8 w-max">
      {#each items as item (item)}
        <UiTabs.Trigger value={item} class="px-2.5 text-xs"
          >{item}</UiTabs.Trigger
        >
      {/each}
    </UiTabs.List>
  </div>
  {@render children?.()}
</UiTabs.Root>
