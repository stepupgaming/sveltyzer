<script lang="ts" module>
  import type { NavIcon } from "@workspace/core/config/navigation";

  export interface MobileBottomNavItem {
    href?: string;
    icon: NavIcon;
    isActive?: boolean;
    title: string;
    translationKey: string;
    url: string;
  }

  export interface MobileBottomNavProps {
    class?: string;
    items: MobileBottomNavItem[];
  }
</script>

<script lang="ts">
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import { resolveHref } from "@workspace/core/lib/link-utils";
  import { commandPaletteStore } from "@workspace/core/stores/command-palette-store.svelte";
  import { profileDrawerStore } from "@workspace/core/stores/profile-drawer-store.svelte";
  import { scoped } from "@workspace/i18n";
  import { cn } from "@workspace/ui/lib/utils";
  import { expoOut } from "svelte/easing";
  import { crossfade, type TransitionConfig } from "svelte/transition";

  let { items, class: className }: MobileBottomNavProps = $props();

  const nav = getAppNavigation();
  const t = scoped("navigation");

  // design.md motion: 190ms "base" duration, decisive ease-out, no springs.
  const timing = { duration: 190, easing: expoOut };

  // The vermilion indicator slides from the old active item to the new one.
  const [send, receive] = crossfade({
    ...timing,
    fallback: () => ({ duration: 0 }),
  });

  // Label grows from width 0 / opacity 0 to its natural width.
  function labelReveal(node: HTMLElement): TransitionConfig {
    const width = node.offsetWidth;
    return {
      ...timing,
      css: (progress) =>
        `width: ${progress * width}px; opacity: ${progress}; overflow: hidden;`,
    };
  }

  const isDrawerItem = (item: MobileBottomNavItem) =>
    item.url === "#search" || item.url === "#profile";

  // An open drawer owns the highlight; otherwise the tab for the current page.
  const openDrawerUrl = $derived.by(() => {
    if (commandPaletteStore.isOpen) {
      return "#search";
    }
    if (profileDrawerStore.isOpen) {
      return "#profile";
    }
    return null;
  });

  const isItemActive = (item: MobileBottomNavItem) => {
    if (openDrawerUrl) {
      return item.url === openDrawerUrl;
    }
    return (
      nav.pathname === item.url ||
      (item.url !== "/" && nav.pathname.startsWith(item.url))
    );
  };

  const CLOSE_TIMEOUT_MS = 300;

  const anyDrawerOpen = () =>
    commandPaletteStore.isOpen || profileDrawerStore.isOpen;

  // A drawer adds a history entry and goes back when it closes (see
  // useDrawerHistory). Wait for that before navigating, or the back step
  // would undo the navigation.
  const closeDrawers = async () => {
    if (!anyDrawerOpen()) {
      return;
    }
    const wentBack = new Promise<void>((resolve) => {
      window.addEventListener("popstate", () => resolve(), { once: true });
      setTimeout(resolve, CLOSE_TIMEOUT_MS);
    });
    commandPaletteStore.close();
    profileDrawerStore.close();
    await wentBack;
  };

  // The bar stays above an open drawer, so one tap always does what the tab
  // says: Search and Profile toggle their drawer, the other tabs close any
  // open drawer and go to their page.
  const handleClick = async (item: MobileBottomNavItem, event: MouseEvent) => {
    if (isDrawerItem(item)) {
      event.preventDefault();
      const store =
        item.url === "#search" ? commandPaletteStore : profileDrawerStore;
      const wasOpen = store.isOpen;
      await closeDrawers();
      if (!wasOpen) {
        store.open();
      }
      return;
    }
    if (anyDrawerOpen()) {
      event.preventDefault();
      await closeDrawers();
      nav.navigate(item.href ?? item.url);
    }
  };
</script>

<!-- data-svaul-ignore keeps the bar usable while a drawer is open; z-index
     puts it above the drawer overlay (svaul's starts at 999). -->
<nav
  class={cn(
    "fixed inset-x-0 bottom-0 z-[1001] border-t bg-background md:hidden",
    "pb-[env(safe-area-inset-bottom)]",
    "[-webkit-tap-highlight-color:transparent]",
    className
  )}
  data-svaul-ignore
>
  <div
    class="mx-auto flex h-14 max-w-[480px] items-stretch justify-around px-2"
  >
    {#each items as item (item.url)}
      {@const isActive = isItemActive(item)}
      <a
        aria-current={isActive && !isDrawerItem(item) ? "page" : undefined}
        aria-expanded={isDrawerItem(item) ? isActive : undefined}
        aria-label={t(item.translationKey)}
        class={cn(
          "relative flex min-w-0 items-center justify-center gap-0 px-3 font-medium text-sm outline-none",
          "transition-[color,gap] active:translate-y-px",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
          isActive
            ? "shrink gap-2 text-foreground"
            : "shrink-0 text-muted-foreground hover:text-foreground"
        )}
        href={resolveHref(nav, item.href ?? item.url)}
        onclick={(event) => handleClick(item, event)}
      >
        {#if isActive}
          <span
            aria-hidden="true"
            class="absolute inset-x-3 top-0 h-0.5 bg-primary"
            in:receive={{ key: "mobile-nav-indicator" }}
            out:send={{ key: "mobile-nav-indicator" }}
          ></span>
        {/if}

        <item.icon class="size-5 shrink-0" />
        {#if isActive}
          <span
            class="block min-w-0 truncate font-semibold text-sm"
            transition:labelReveal
          >
            {t(item.translationKey)}
          </span>
        {/if}
      </a>
    {/each}
  </div>
</nav>
