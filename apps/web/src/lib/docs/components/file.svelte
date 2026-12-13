<script lang="ts">
  import FileIcon from "@lucide/svelte/icons/file";

  let { name }: { name: string } = $props();
</script>

<div
  role="treeitem"
  aria-selected="false"
  class="flex items-center gap-2 rounded-md px-2 py-1 ps-7.5"
>
  <FileIcon class="size-4 shrink-0 text-muted-foreground" />
  <span class="truncate">{name}</span>
</div>
