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

  const isItemActive = (item: MobileBottomNavItem) =>
    nav.pathname === item.url ||
    (item.url !== "/" && nav.pathname.startsWith(item.url));

  const handleClick = (item: MobileBottomNavItem, event: MouseEvent) => {
    if (item.url === "#search") {
      event.preventDefault();
      commandPaletteStore.open();
    }
    if (item.url === "#profile") {
      event.preventDefault();
      profileDrawerStore.open();
    }
  };
</script>

<nav
  class={cn(
    "fixed inset-x-0 bottom-0 z-50 border-t bg-background md:hidden",
    "pb-[env(safe-area-inset-bottom)]",
    "[-webkit-tap-highlight-color:transparent]",
    className
  )}
>
  <div
    class="mx-auto flex h-14 max-w-[480px] items-stretch justify-around px-2"
  >
    {#each items as item (item.url)}
      {@const isActive = isItemActive(item)}
      <a
        aria-current={isActive ? "page" : undefined}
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
