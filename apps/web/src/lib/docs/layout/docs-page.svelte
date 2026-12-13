<script lang="ts">
  import ChevronLeft from "@lucide/svelte/icons/chevron-left";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import SquarePen from "@lucide/svelte/icons/square-pen";
  import { siteConfig } from "@workspace/core/config/site";
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import { mode } from "mode-watcher";
  import type { Component } from "svelte";
  import { renderMermaid } from "../mermaid";
  import { type DocPage, docHref, type TocItem } from "../source";
  import DocsToc from "./docs-toc.svelte";

  let {
    page,
    toc,
    previous,
    next,
    editUrl,
    content: Content,
  }: {
    page: DocPage;
    toc: TocItem[];
    previous?: DocPage;
    next?: DocPage;
    editUrl: string;
    content: Component;
  } = $props();

  const nav = getAppNavigation();
  let body = $state<HTMLElement>();

  // Mermaid diagrams follow light/dark mode and re-render when the page changes.
  $effect(() => {
    const dark = mode.current === "dark";
    // Content is read so the effect re-runs when the page changes.
    const page = Content;
    if (body && page !== undefined) {
      renderMermaid(body, dark);
    }
  });

  // The copy buttons of the code blocks (rendered by the highlighter in mdsvex.config.ts).
  async function onclick(event: MouseEvent) {
    const button = (event.target as Element | null)?.closest<HTMLButtonElement>(
      "button.docs-copy"
    );
    const code = button
      ?.closest("figure.docs-code")
      ?.querySelector("pre")?.textContent;
    if (!button || code == null) {
      return;
    }
    await navigator.clipboard.writeText(code);
    button.dataset.copied = "";
    button.setAttribute("aria-label", "Copied");
    setTimeout(() => {
      delete button.dataset.copied;
      button.setAttribute("aria-label", "Copy code");
    }, 1500);
  }
</script>

<svelte:head>
  <title>{page.title} | {siteConfig.name} Docs</title>
  {#if page.description}
    <meta name="description" content={page.description}>
  {/if}
</svelte:head>

<div class="flex w-full gap-10 px-4 py-8 md:px-8 lg:py-10">
  <article class="mx-auto flex w-full max-w-[68ch] min-w-0 flex-col">
    {#if toc.length > 0}
      <details
        class="mb-6 rounded-md border bg-card px-4 py-2.5 text-sm shadow-xs xl:hidden"
      >
        <summary class="cursor-pointer font-medium">On this page</summary>
        <div class="mt-3">
          <DocsToc items={toc} />
        </div>
      </details>
    {/if}

    <h1 class="font-semibold text-[2.25rem] leading-tight tracking-[-0.03em]">
      {page.title}
    </h1>
    {#if page.description}
      <p class="mt-2 text-lg text-muted-foreground">{page.description}</p>
    {/if}

    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <div
      bind:this={body}
      {onclick}
      class="docs-prose prose mt-8 max-w-none dark:prose-invert"
    >
      <Content />
    </div>

    <footer class="mt-12 flex flex-col gap-6 border-t pt-6">
      <a
        href={editUrl}
        target="_blank"
        rel="noreferrer noopener"
        class="inline-flex w-fit items-center gap-2 rounded-md border px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
      >
        <SquarePen class="size-3.5" />
        Edit on GitHub
      </a>

      {#if previous || next}
        <nav
          aria-label="Previous and next page"
          class="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {#if previous}
            <a
              href={nav.href(docHref(previous.slug))}
              class="flex flex-col gap-1 rounded-md border bg-card p-4 text-sm shadow-xs transition-colors hover:border-border-strong"
            >
              <span class="flex items-center gap-1 text-muted-foreground"
                ><ChevronLeft class="size-4" />Previous</span
              >
              <span class="font-medium">{previous.title}</span>
            </a>
          {:else}
            <span class="hidden sm:block"></span>
          {/if}
          {#if next}
            <a
              href={nav.href(docHref(next.slug))}
              class="flex flex-col items-end gap-1 rounded-md border bg-card p-4 text-end text-sm shadow-xs transition-colors hover:border-border-strong"
            >
              <span class="flex items-center gap-1 text-muted-foreground"
                >Next<ChevronRight class="size-4" /></span
              >
              <span class="font-medium">{next.title}</span>
            </a>
          {/if}
        </nav>
      {/if}
    </footer>
  </article>

  <aside
    class="sticky top-22 hidden h-[calc(100svh-7rem)] w-56 shrink-0 overflow-y-auto xl:block"
  >
    <DocsToc items={toc} />
  </aside>
</div>
