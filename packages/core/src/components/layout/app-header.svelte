<script lang="ts">
  import Search from "@lucide/svelte/icons/search";
  import LanguageToggle from "@workspace/core/components/common/language-toggle.svelte";
  import ModeToggle from "@workspace/core/components/common/mode-toggle.svelte";
  import NotificationCenter from "@workspace/core/components/common/notification-center.svelte";
  import { navigationData } from "@workspace/core/config/navigation";
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import { formatHotkeyDisplay } from "@workspace/core/lib/utils";
  import { commandPaletteStore } from "@workspace/core/stores/command-palette-store.svelte";
  import { m, scoped } from "@workspace/i18n";
  import * as Breadcrumb from "@workspace/ui/components/breadcrumb";
  import { Button } from "@workspace/ui/components/button";
  import { Kbd } from "@workspace/ui/components/kbd";
  import { Separator } from "@workspace/ui/components/separator";
  import { SidebarTrigger } from "@workspace/ui/components/sidebar";

  const nav = getAppNavigation();
  const t = scoped("navigation");

  function formatSegment(segment: string): string {
    return segment
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  // Translate a path segment when it is a navigation message (directly, or via
  // the top-level nav item it is the URL of, e.g. `3d` → `threeD`), else prettify it.
  const segmentLabel = (segment: string) => {
    const navItem = navigationData.navMain.find(
      (item) => item.url === `/${segment}`
    );
    const label = t(navItem?.translationKey ?? segment);
    return label === (navItem?.translationKey ?? segment)
      ? formatSegment(segment)
      : label;
  };

  const getBreadcrumbHref = (href: string) => {
    const navItem = navigationData.navMain.find((item) => item.url === href);
    return navItem?.href ?? href;
  };

  const segments = $derived(
    nav.pathname.split("/").filter((s) => Boolean(s) && s !== "home")
  );
  const isHome = $derived(nav.pathname === "/home" || nav.pathname === "/");
</script>

<header
  class="hidden h-12 shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:flex"
>
  <div class="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
    <SidebarTrigger class="-ml-1 cursor-pointer" />
    <Separator
      class="mx-2 data-vertical:h-4 data-vertical:self-center"
      orientation="vertical"
    />

    <Breadcrumb.Root>
      <Breadcrumb.List>
        <Breadcrumb.Item class="hidden md:block">
          {#if isHome}
            <Breadcrumb.Page>{m.navigation_home()}</Breadcrumb.Page>
          {:else}
            <a href={nav.href("/home")}>{m.navigation_home()}</a>
          {/if}
        </Breadcrumb.Item>

        {#each segments as segment, index (`/${segments.slice(0, index + 1).join("/")}`)}
          {@const href = `/${segments.slice(0, index + 1).join("/")}`}
          {@const isLast = index === segments.length - 1}
          <Breadcrumb.Separator class="hidden md:block" />
          <Breadcrumb.Item>
            {#if isLast}
              <Breadcrumb.Page>{segmentLabel(segment)}</Breadcrumb.Page>
            {:else}
              <a
                class="hidden md:block"
                href={nav.href(getBreadcrumbHref(href))}
              >
                {segmentLabel(segment)}
              </a>
            {/if}
          </Breadcrumb.Item>
        {/each}
      </Breadcrumb.List>
    </Breadcrumb.Root>

    <div class="ml-auto flex items-center gap-1">
      <Button
        class="hidden w-64 justify-between lg:flex"
        onclick={commandPaletteStore.toggle}
        size="sm"
        variant="outline"
      >
        <span class="flex items-center gap-2">
          <Search class="size-4 text-muted-foreground" />
          <span class="font-normal text-muted-foreground"
            >{m.navigation_search()}</span
          >
        </span>
        <span class="flex items-center gap-1">
          <Kbd>{formatHotkeyDisplay("mod")}</Kbd>
          <Kbd>K</Kbd>
        </span>
      </Button>
      <Button
        class="flex lg:hidden"
        onclick={commandPaletteStore.toggle}
        size="icon"
        variant="ghost"
      >
        <Search class="size-4" />
      </Button>
      <Separator
        class="mx-2 hidden data-vertical:h-4 data-vertical:self-center lg:block"
        orientation="vertical"
      />
      <NotificationCenter />
      <LanguageToggle />
      <ModeToggle />
    </div>
  </div>
</header>
