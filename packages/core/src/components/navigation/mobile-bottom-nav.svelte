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
  import { type MessageKey, useTranslations } from "@workspace/i18n";
  import BorderBeam from "@workspace/ui/components/landing/border-beam.svelte";
  import { cn } from "@workspace/ui/lib/utils";
  import { cubicOut } from "svelte/easing";
  import { crossfade, type TransitionConfig } from "svelte/transition";

  let { items, class: className }: MobileBottomNavProps = $props();

  const nav = getAppNavigation();
  const t = useTranslations("Navigation");

  // Spring with no bounce, 0.6s, 0.1s delay in the React version.
  const timing = { delay: 100, duration: 600, easing: cubicOut };

  // Shared "layoutId" pill: it slides from the old active item to the new one.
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
    "fixed z-50 flex h-16 items-center justify-between md:hidden",
    "bottom-[calc(env(safe-area-inset-bottom)+1.5rem)]",
    "right-4 left-4 mx-auto max-w-[400px]",
    "p-2",
    "rounded-full border border-border",
    "bg-background/80 backdrop-blur-2xl",
    "shadow-[inset_0_1px_1px_rgba(255,255,255,1),inset_0_-1px_1px_rgba(0,0,0,0.05),0_12px_24px_-4px_rgba(0,0,0,0.15)]",
    "dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),inset_0_-1px_1px_rgba(0,0,0,0.5),0_8px_32px_rgba(0,0,0,0.4)]",
    "[-webkit-tap-highlight-color:transparent]",
    "transform-gpu",
    className
  )}
>
  {#each items as item (item.url)}
    {@const isActive = isItemActive(item)}
    <a
      class={cn(
        "flex h-full items-center justify-center outline-none",
        isActive ? "min-w-0 shrink" : "shrink-0"
      )}
      href={resolveHref(nav, item.href ?? item.url)}
      onclick={(event) => handleClick(item, event)}
    >
      <div
        class={cn(
          "relative flex h-full items-center justify-center rounded-full px-3.5 font-medium text-sm",
          "transition-[color,gap,scale] delay-100 duration-[600ms] ease-out active:scale-85 active:delay-0 active:duration-150",
          isActive
            ? "min-w-0 gap-2 text-foreground"
            : "shrink-0 gap-0 text-muted-foreground hover:text-foreground"
        )}
      >
        {#if isActive}
          <div
            class={cn(
              "absolute inset-0 z-0 rounded-full",
              "bg-linear-to-b from-foreground/5 to-foreground/10",
              "border border-border/50",
              "shadow-[inset_0_-1px_0_var(--color-border)]"
            )}
            in:receive={{ key: "mobile-nav-active-pill" }}
            out:send={{ key: "mobile-nav-active-pill" }}
          >
            <BorderBeam
              class="from-transparent via-primary to-transparent"
              duration={5}
              size={50}
            />
          </div>
        {/if}

        <item.icon
          class={cn(
            "relative z-10 h-5 w-5 shrink-0 transition-colors duration-300",
            isActive ? "stroke-[2.5px]" : "stroke-2"
          )}
        />
        {#if isActive}
          <span
            class="relative z-10 block min-w-0 truncate font-semibold text-sm"
            transition:labelReveal
          >
            {t(item.translationKey as MessageKey<"Navigation">)}
          </span>
        {/if}
      </div>
    </a>
  {/each}
</nav>
