<script lang="ts">
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import { cn } from "@workspace/ui/lib/utils";
  import { docsIcon } from "../icons";
  import { docHref, type TreeNode } from "../source";
  import SidebarTree from "./sidebar-tree.svelte";

  let {
    nodes,
    depth = 0,
    onnavigate,
  }: { nodes: TreeNode[]; depth?: number; onnavigate?: () => void } = $props();

  const nav = getAppNavigation();

  function isActive(slug: string): boolean {
    return nav.pathname === docHref(slug);
  }

  function containsActive(node: TreeNode): boolean {
    if (node.type === "page") {
      return isActive(node.page.slug);
    }
    return node.type === "folder" && node.children.some(containsActive);
  }

  type Folder = Extract<TreeNode, { type: "folder" }>;

  // Open/closed by hand, or opened once because it held the active page (it stays open after).
  const toggled = $state<Record<string, boolean>>({});

  $effect(() => {
    for (const node of nodes) {
      if (node.type === "folder" && containsActive(node)) {
        toggled[node.title] = true;
      }
    }
  });

  function isOpen(node: Folder): boolean {
    return toggled[node.title] ?? (node.defaultOpen || containsActive(node));
  }
</script>

<ul class={cn("flex flex-col gap-0.5", depth > 0 && "ms-3 border-s ps-2")}>
  {#each nodes as node, i (i)}
    {#if node.type === "separator"}
      <li class={cn("svz-index px-2 pb-1.5", i > 0 && "mt-5")}>
        {node.title}
      </li>
    {:else if node.type === "page"}
      {@const Icon = docsIcon(node.page.icon)}
      {@const active = isActive(node.page.slug)}
      <li>
        <a
          href={nav.href(docHref(node.page.slug))}
          aria-current={active ? "page" : undefined}
          onclick={() => onnavigate?.()}
          class={cn(
            "relative flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent/60 hover:text-accent-foreground",
            active &&
              "bg-accent font-medium text-foreground before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:bg-primary hover:bg-accent hover:text-foreground"
          )}
        >
          {#if Icon && depth === 0}
            <Icon class="size-4 shrink-0" />
          {/if}
          <span class="truncate">{node.page.title}</span>
        </a>
      </li>
    {:else}
      {@const Icon = docsIcon(node.icon)}
      {@const open = isOpen(node)}
      <li>
        <button
          type="button"
          aria-expanded={open}
          onclick={() => (toggled[node.title] = !open)}
          class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-start text-sm text-muted-foreground transition-colors hover:bg-accent/60 hover:text-accent-foreground"
        >
          {#if Icon}
            <Icon class="size-4 shrink-0" />
          {/if}
          <span class="flex-1 truncate">{node.title}</span>
          <ChevronRight
            class={cn("size-4 shrink-0 transition-transform", open && "rotate-90")}
          />
        </button>
        {#if open}
          <div class="mt-0.5">
            <SidebarTree nodes={node.children} depth={depth + 1} {onnavigate} />
          </div>
        {/if}
      </li>
    {/if}
  {/each}
</ul>
