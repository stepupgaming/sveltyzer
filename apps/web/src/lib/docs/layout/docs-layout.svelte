<script lang="ts">
  import Menu from "@lucide/svelte/icons/menu";
  import Moon from "@lucide/svelte/icons/moon";
  import Search from "@lucide/svelte/icons/search";
  import Sun from "@lucide/svelte/icons/sun";
  import { siteConfig } from "@workspace/core/config/site";
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import { Button } from "@workspace/ui/components/button";
  import { Kbd } from "@workspace/ui/components/kbd";
  import * as Sheet from "@workspace/ui/components/sheet";
  import { toggleMode } from "mode-watcher";
  import type { Snippet } from "svelte";
  import "../docs.css";
  import Logo from "@workspace/ui/components/landing/logo.svelte";
  import { tree } from "../source";
  import DocsSearch from "./docs-search.svelte";
  import SidebarTree from "./sidebar-tree.svelte";

  let { children }: { children: Snippet } = $props();

  const nav = getAppNavigation();
  const APPLE_PLATFORM = /mac|iphone|ipad/i;

  let searchOpen = $state(false);
  let menuOpen = $state(false);
  let isMac = $state(false);

  $effect(() => {
    isMac = APPLE_PLATFORM.test(navigator.platform || navigator.userAgent);
  });
</script>

{#snippet brand()}
  <a href={nav.href("/")} class="flex items-center gap-2 font-semibold">
    <Logo class="size-5" />
    <span>{siteConfig.name}</span>
  </a>
{/snippet}

{#snippet searchButton(className: string)}
  <button
    type="button"
    onclick={() => (searchOpen = true)}
    class="flex h-8 items-center gap-2 rounded-lg border bg-muted/50 px-2.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground {className}"
  >
    <Search class="size-4" />
    <span class="flex-1 text-start">Search docs…</span>
    <Kbd>{isMac ? "⌘" : "Ctrl"} K</Kbd>
  </button>
{/snippet}

<div class="min-h-svh bg-background text-foreground">
  <header
    class="sticky top-0 z-40 h-14 border-b bg-background/80 backdrop-blur supports-backdrop-filter:bg-background/60"
  >
    <div
      class="mx-auto flex h-full max-w-[96rem] items-center gap-3 px-4 md:px-6"
    >
      <Sheet.Root bind:open={menuOpen}>
        <Sheet.Trigger>
          {#snippet child({ props })}
            <Button
              {...props}
              variant="ghost"
              size="icon-sm"
              class="md:hidden"
              aria-label="Open navigation"
            >
              <Menu />
            </Button>
          {/snippet}
        </Sheet.Trigger>
        <Sheet.Content side="left" class="w-72 gap-0 p-0">
          <Sheet.Header class="border-b px-4 py-3">
            <Sheet.Title>{@render brand()}</Sheet.Title>
            <Sheet.Description class="sr-only"
              >Documentation navigation</Sheet.Description
            >
          </Sheet.Header>
          <div class="overflow-y-auto p-3">
            <SidebarTree nodes={tree} onnavigate={() => (menuOpen = false)} />
          </div>
        </Sheet.Content>
      </Sheet.Root>

      {@render brand()}
      <span
        class="hidden rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground sm:inline"
        >Docs</span
      >

      <div class="flex flex-1 justify-end md:justify-center">
        {@render searchButton("hidden w-full max-w-sm md:flex")}
        <Button
          variant="ghost"
          size="icon-sm"
          class="md:hidden"
          aria-label="Search docs"
          onclick={() => (searchOpen = true)}
        >
          <Search />
        </Button>
      </div>

      <div class="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          href={siteConfig.links.github}
          target="_blank"
          rel="noreferrer noopener"
          aria-label="GitHub repository"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path
              d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
            />
          </svg>
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onclick={toggleMode}
          aria-label="Toggle light/dark mode"
        >
          <Sun class="dark:hidden" />
          <Moon class="hidden dark:block" />
        </Button>
      </div>
    </div>
  </header>

  <div class="mx-auto flex max-w-[96rem]">
    <aside
      class="sticky top-14 hidden h-[calc(100svh-3.5rem)] w-64 shrink-0 overflow-y-auto border-e px-3 py-6 md:block"
      aria-label="Documentation"
    >
      <SidebarTree nodes={tree} />
    </aside>
    <main class="min-w-0 flex-1">
      {@render children()}
    </main>
  </div>
</div>

<DocsSearch bind:open={searchOpen} />
