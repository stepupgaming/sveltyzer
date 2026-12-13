<script lang="ts">
  import Menu from "@lucide/svelte/icons/menu";
  import X from "@lucide/svelte/icons/x";
  import { siteConfig } from "@workspace/core/config/site";
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import { Button } from "@workspace/ui/components/button";
  import Logo from "@workspace/ui/components/landing/logo.svelte";
  import Github from "@workspace/ui/components/svgs/github.svelte";

  const nav = getAppNavigation();

  const menuItems = [
    { name: "Docs", href: "/docs" },
    { name: "Demo", href: "/home" },
    { name: "Download", href: "/download" },
  ];

  let menuOpen = $state(false);
</script>

<header
  class="fixed inset-x-0 top-0 z-30 border-b bg-background/85 backdrop-blur-[8px]"
>
  <nav class="mx-auto flex h-14 max-w-300 items-center gap-8 px-6">
    <a
      aria-label="{siteConfig.name} home"
      class="flex items-center gap-2"
      href={nav.href("/")}
    >
      <Logo class="size-6" />
      <span class="font-heading font-semibold text-[15px] tracking-[-0.01em]"
        >{siteConfig.name}</span
      >
    </a>

    <ul class="hidden items-center gap-6 text-sm md:flex">
      {#each menuItems as item (item.name)}
        <li>
          <a
            class="text-muted-foreground transition-colors hover:text-foreground"
            href={nav.href(item.href)}
            >{item.name}</a
          >
        </li>
      {/each}
    </ul>

    <div class="ml-auto hidden md:block">
      <Button
        href={siteConfig.links.github}
        rel="noopener noreferrer"
        size="sm"
        target="_blank"
        variant="outline"
      >
        <Github />
        GitHub
      </Button>
    </div>

    <button
      aria-controls="landing-menu"
      aria-expanded={menuOpen}
      aria-label={menuOpen ? "Close menu" : "Open menu"}
      class="-mr-2 ml-auto inline-flex size-9 items-center justify-center rounded-md hover:bg-muted md:hidden"
      onclick={() => (menuOpen = !menuOpen)}
      type="button"
    >
      {#if menuOpen}
        <X class="size-5" />
      {:else}
        <Menu class="size-5" />
      {/if}
    </button>
  </nav>

  {#if menuOpen}
    <div class="border-t bg-background md:hidden" id="landing-menu">
      <ul class="mx-auto max-w-300 px-6 py-3">
        {#each menuItems as item (item.name)}
          <li>
            <a
              class="block py-2.5 text-foreground"
              href={nav.href(item.href)}
              onclick={() => (menuOpen = false)}
              >{item.name}</a
            >
          </li>
        {/each}
        <li>
          <a
            class="block py-2.5 text-foreground"
            href={siteConfig.links.github}
            rel="noopener noreferrer"
            target="_blank"
            >GitHub</a
          >
        </li>
      </ul>
    </div>
  {/if}
</header>
