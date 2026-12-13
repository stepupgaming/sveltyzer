<script lang="ts">
  import FileText from "@lucide/svelte/icons/file-text";
  import Hash from "@lucide/svelte/icons/hash";
  import TextIcon from "@lucide/svelte/icons/text";
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import * as Command from "@workspace/ui/components/command";
  import { goto } from "$app/navigation";
  import { type SearchDocument, searchDocs } from "../search";
  import { docHref, orderedPages } from "../source";

  let { open = $bindable(false) }: { open?: boolean } = $props();

  const nav = getAppNavigation();

  let query = $state("");
  let index = $state<SearchDocument[] | null>(null);
  let failed = $state(false);
  let loading: Promise<void> | undefined;

  function loadIndex() {
    loading ??= fetch("/docs-search")
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json() as Promise<SearchDocument[]>;
      })
      .then((docs) => {
        index = docs;
      })
      .catch(() => {
        failed = true;
        loading = undefined;
      });
  }

  $effect(() => {
    if (open) {
      loadIndex();
    } else {
      query = "";
    }
  });

  // Ctrl/Cmd+K anywhere in the docs.
  $effect(() => {
    const onKeydown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        open = !open;
      }
    };
    window.addEventListener("keydown", onKeydown);
    return () => window.removeEventListener("keydown", onKeydown);
  });

  const results = $derived(
    index && query.trim() ? searchDocs(index, query) : []
  );

  function select(href: string) {
    open = false;
    goto(nav.href(href));
  }
</script>

<Command.Dialog
  bind:open
  shouldFilter={false}
  title="Search documentation"
  description="Search titles, headings and text of every docs page"
  class="sm:max-w-xl"
>
  <Command.Input placeholder="Search documentation…" bind:value={query} />
  <Command.List class="max-h-[min(60vh,28rem)]">
    {#if query.trim() === ""}
      <Command.Group heading="Pages">
        {#each orderedPages as page (page.slug)}
          <Command.Item
            value={page.slug || "index"}
            onSelect={() => select(docHref(page.slug))}
          >
            <FileText />
            <span class="truncate">{page.title}</span>
          </Command.Item>
        {/each}
      </Command.Group>
    {:else if failed}
      <div class="py-6 text-center text-sm text-muted-foreground">
        Could not load the search index.
      </div>
    {:else if index === null}
      <div class="py-6 text-center text-sm text-muted-foreground">Loading…</div>
    {:else if results.length === 0}
      <div class="py-6 text-center text-sm text-muted-foreground">
        No results for “{query}”.
      </div>
    {:else}
      <Command.Group heading="Results">
        {#each results as result (result.key)}
          <Command.Item
            value={result.key}
            onSelect={() => select(result.href)}
            class="items-start"
          >
            {#if result.kind === "page"}
              <FileText class="mt-0.5" />
            {:else if result.kind === "heading"}
              <Hash class="mt-0.5" />
            {:else}
              <TextIcon class="mt-0.5" />
            {/if}
            <div class="flex min-w-0 flex-col gap-0.5">
              <span class="truncate">
                {#if result.heading}
                  <span class="text-muted-foreground">{result.page} ›</span>
                  {result.heading}
                {:else}
                  {result.page}
                {/if}
              </span>
              {#if result.snippet}
                <span class="line-clamp-2 text-xs text-muted-foreground"
                  >{result.snippet}</span
                >
              {/if}
            </div>
          </Command.Item>
        {/each}
      </Command.Group>
    {/if}
  </Command.List>
</Command.Dialog>
