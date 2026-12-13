<script lang="ts">
  import Menu from "@lucide/svelte/icons/menu";
  import X from "@lucide/svelte/icons/x";
  import { siteConfig } from "@workspace/core/config/site";
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import { Button } from "@workspace/ui/components/button";
  import Logo from "@workspace/ui/components/landing/logo.svelte";
  import Github from "@workspace/ui/components/svgs/github.svelte";
  import { cn } from "@workspace/ui/lib/utils";

  const nav = getAppNavigation();

  const menuItems = [
    { name: "Docs", href: "/docs" },
    { name: "Pricing", href: "/" },
    { name: "Download", href: "/download" },
    { name: "Showcase", href: "/" },
  ];

  let menuOpen = $state(false);
  let scrollY = $state(0);
  const isScrolled = $derived(scrollY > 50);
</script>

<svelte:window bind:scrollY />

<header>
  <nav
    class="fixed z-20 w-full px-2"
    data-state={menuOpen ? "active" : undefined}
  >
    <div
      class={cn(
        "mx-auto mt-2 max-w-6xl px-6 transition-all duration-300 lg:px-12",
        isScrolled && "max-w-4xl rounded-2xl border bg-background/50 backdrop-blur-lg lg:px-5"
      )}
    >
      <div
        class="relative flex flex-wrap items-center justify-between gap-6 py-3 lg:gap-0 lg:py-4"
      >
        <div class="flex w-full justify-between lg:w-auto">
          <a
            aria-label="home"
            class="flex items-center space-x-2"
            href={nav.href("/")}
          >
            <Logo />
          </a>

          <button
            aria-label={menuOpen ? "Close Menu" : "Open Menu"}
            aria-expanded={menuOpen}
            class="relative z-20 -m-2.5 -mr-4 block cursor-pointer p-2.5 lg:hidden"
            onclick={() => (menuOpen = !menuOpen)}
            type="button"
          >
            <Menu
              class="m-auto size-6 in-data-[state=active]:rotate-180 in-data-[state=active]:scale-0 in-data-[state=active]:opacity-0 duration-200"
            />
            <X
              class="absolute inset-0 m-auto size-6 -rotate-180 in-data-[state=active]:rotate-0 in-data-[state=active]:scale-100 scale-0 in-data-[state=active]:opacity-100 opacity-0 duration-200"
            />
          </button>
        </div>

        <div class="absolute inset-0 m-auto hidden size-fit lg:block">
          <ul class="flex gap-8 text-sm">
            {#each menuItems as item (item.name)}
              <li>
                <a
                  class="block text-muted-foreground duration-150 hover:text-accent-foreground"
                  href={nav.href(item.href)}
                >
                  <span>{item.name}</span>
                </a>
              </li>
            {/each}
          </ul>
        </div>

        <div
          class="mb-6 in-data-[state=active]:block hidden w-full flex-wrap items-center justify-end space-y-8 rounded-3xl border bg-background p-6 shadow-2xl shadow-zinc-300/20 md:flex-nowrap lg:m-0 lg:flex lg:in-data-[state=active]:flex lg:w-fit lg:gap-6 lg:space-y-0 lg:border-transparent lg:bg-transparent lg:p-0 lg:shadow-none dark:shadow-none dark:lg:bg-transparent"
        >
          <div class="lg:hidden">
            <ul class="space-y-6 text-base">
              {#each menuItems as item (item.name)}
                <li>
                  <a
                    class="block text-muted-foreground duration-150 hover:text-accent-foreground"
                    href={nav.href(item.href)}
                    onclick={() => (menuOpen = false)}
                  >
                    <span>{item.name}</span>
                  </a>
                </li>
              {/each}
            </ul>
          </div>
          <div
            class="flex w-full flex-col space-y-3 sm:flex-row sm:gap-3 sm:space-y-0 md:w-fit"
          >
            <Button
              href={siteConfig.links.github}
              rel="noopener noreferrer"
              size="sm"
              target="_blank"
            >
              <Github />
              <span>Star on GitHub</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  </nav>
</header>
