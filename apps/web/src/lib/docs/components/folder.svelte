<script lang="ts">
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import FolderClosed from "@lucide/svelte/icons/folder";
  import FolderOpen from "@lucide/svelte/icons/folder-open";
  import { cn } from "@workspace/ui/lib/utils";
  import type { Snippet } from "svelte";

  let {
    name,
    defaultOpen = false,
    children,
  }: { name: string; defaultOpen?: boolean; children?: Snippet } = $props();

  // svelte-ignore state_referenced_locally
  let open = $state(defaultOpen);
</script>

<div role="treeitem" aria-expanded={open} aria-selected="false">
  <button
    type="button"
    class="flex w-full items-center gap-2 rounded-md px-2 py-1 text-start hover:bg-accent hover:text-accent-foreground"
    onclick={() => (open = !open)}
  >
    <ChevronRight
      class={cn("size-3.5 shrink-0 text-muted-foreground transition-transform", open && "rotate-90")}
    />
    {#if open}
      <FolderOpen class="size-4 shrink-0 text-muted-foreground" />
    {:else}
      <FolderClosed class="size-4 shrink-0 text-muted-foreground" />
    {/if}
    <span class="truncate">{name}</span>
  </button>
  {#if open}
    <div class="ms-3.5 border-s ps-2" role="group">
      {@render children?.()}
    </div>
  {/if}
</div>
