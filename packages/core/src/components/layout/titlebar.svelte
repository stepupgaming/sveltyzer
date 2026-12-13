<!--
  The integrated desktop titlebar (design.md: a compact 38px bar with a
  hairline bottom border that blends into the app background). Renders only
  inside the Tauri desktop app; on the web and on mobile it renders nothing.

  The window has no native decorations (tauri.conf.json), so this bar is the
  drag region and, on Windows and Linux, holds the window controls. On macOS
  the native traffic lights sit over its left edge (titleBarStyle "Overlay").
  While it is shown it sets --titlebar-height on <html>, which the app shell
  and the fixed sidebar use to start below it.
-->
<script lang="ts">
  import Copy from "@lucide/svelte/icons/copy";
  import Minus from "@lucide/svelte/icons/minus";
  import Square from "@lucide/svelte/icons/square";
  import X from "@lucide/svelte/icons/x";
  import { isTauri } from "@tauri-apps/api/core";
  import { getCurrentWindow } from "@tauri-apps/api/window";
  import { siteConfig } from "@workspace/core/config/site";
  import { m } from "@workspace/i18n";
  import Logo from "@workspace/ui/components/landing/logo.svelte";
  import { cn } from "@workspace/ui/lib/utils";
  import { onMount } from "svelte";

  type DesktopPlatform = "windows" | "macos" | "linux";

  const TITLEBAR_HEIGHT = "38px";
  const MOBILE_UA = /Android|iPhone|iPad|iPod/i;

  let platform = $state<DesktopPlatform | null>(null);
  let maximized = $state(false);

  const detectPlatform = (): DesktopPlatform | null => {
    const ua = navigator.userAgent;
    if (MOBILE_UA.test(ua)) {
      return null;
    }
    if (ua.includes("Mac")) {
      // iPadOS reports a Mac user agent; a touch screen gives it away.
      return navigator.maxTouchPoints > 1 ? null : "macos";
    }
    if (ua.includes("Windows")) {
      return "windows";
    }
    if (ua.includes("Linux")) {
      return "linux";
    }
    return null;
  };

  onMount(() => {
    if (!isTauri()) {
      return;
    }
    const detected = detectPlatform();
    if (!detected) {
      return;
    }
    platform = detected;

    const root = document.documentElement;
    root.style.setProperty("--titlebar-height", TITLEBAR_HEIGHT);

    const appWindow = getCurrentWindow();
    const syncMaximized = async () => {
      maximized = await appWindow.isMaximized();
    };
    syncMaximized();

    let unlisten: (() => void) | undefined;
    let disposed = false;
    appWindow.onResized(syncMaximized).then((fn) => {
      if (disposed) {
        fn();
      } else {
        unlisten = fn;
      }
    });

    return () => {
      disposed = true;
      unlisten?.();
      root.style.removeProperty("--titlebar-height");
    };
  });

  const minimize = () => getCurrentWindow().minimize();
  const toggleMaximize = () => getCurrentWindow().toggleMaximize();
  const close = () => getCurrentWindow().close();

  const controlClass =
    "flex h-full w-[46px] items-center justify-center text-muted-foreground transition-colors duration-[110ms] hover:bg-muted hover:text-foreground focus-visible:bg-muted focus-visible:outline-none";
</script>

{#if platform}
  <header
    class="fixed inset-x-0 top-0 z-40 flex h-[38px] select-none items-center border-b bg-background"
    data-tauri-drag-region
  >
    <div
      class={cn(
        "pointer-events-none flex items-center gap-2",
        platform === "macos" ? "ps-[78px]" : "ps-3"
      )}
    >
      <Logo class="size-4" />
      <span class="font-medium text-[13px] text-foreground tracking-[-0.01em]">
        {siteConfig.name}
      </span>
    </div>
    <div class="h-full flex-1" data-tauri-drag-region></div>
    {#if platform !== "macos"}
      <div class="flex h-full">
        <button
          aria-label={m.titlebar_minimize()}
          class={controlClass}
          onclick={minimize}
          type="button"
        >
          <Minus class="size-4" strokeWidth={1.5} />
        </button>
        <button
          aria-label={maximized ? m.titlebar_restore() : m.titlebar_maximize()}
          class={controlClass}
          onclick={toggleMaximize}
          type="button"
        >
          {#if maximized}
            <Copy class="size-3.5 -scale-x-100" strokeWidth={1.5} />
          {:else}
            <Square class="size-3.5" strokeWidth={1.5} />
          {/if}
        </button>
        <button
          aria-label={m.titlebar_close()}
          class={cn(
            controlClass,
            "hover:bg-destructive hover:text-white focus-visible:bg-destructive focus-visible:text-white"
          )}
          onclick={close}
          type="button"
        >
          <X class="size-4" strokeWidth={1.5} />
        </button>
      </div>
    {/if}
  </header>
{/if}
