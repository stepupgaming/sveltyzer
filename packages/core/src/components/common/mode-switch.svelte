<script lang="ts">
  import Monitor from "@lucide/svelte/icons/monitor";
  import Moon from "@lucide/svelte/icons/moon";
  import Sun from "@lucide/svelte/icons/sun";
  import { useMounted } from "@workspace/core/hooks/use-mounted.svelte";
  import {
    type ThemeOption,
    useThemeTransition,
  } from "@workspace/core/hooks/use-theme-transition.svelte";
  import { cn } from "@workspace/ui/lib/utils";
  import { cubicOut } from "svelte/easing";
  import { crossfade } from "svelte/transition";

  let { class: className }: { class?: string } = $props();

  const modes = [
    { value: "system", icon: Monitor },
    { value: "light", icon: Sun },
    { value: "dark", icon: Moon },
  ] as const satisfies readonly { value: ThemeOption; icon: unknown }[];

  const mounted = useMounted();
  const themeState = useThemeTransition();
  const selected = $derived(themeState.theme ?? "system");

  // Slides the active pill between buttons (like motion's shared layoutId).
  const [send, receive] = crossfade({ duration: 250, easing: cubicOut });
</script>

{#if mounted.current}
  <div
    class={cn(
      "inline-flex items-center gap-1 rounded-full border border-border bg-background p-1 backdrop-blur-sm",
      className
    )}
  >
    {#each modes as mode (mode.value)}
      {@const Icon = mode.icon}
      {@const isActive = selected === mode.value}
      <button
        aria-label={`Switch to ${mode.value} mode`}
        class={cn(
          "relative z-10 flex size-7 cursor-pointer items-center justify-center rounded-full transition-colors duration-200",
          isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground/70"
        )}
        onclick={(e) => themeState.handleThemeChange(mode.value, e)}
        type="button"
      >
        {#if isActive}
          <span
            class="absolute inset-0 rounded-full bg-background shadow-sm ring-1 ring-border"
            in:receive={{ key: "mode-switch-indicator" }}
            out:send={{ key: "mode-switch-indicator" }}
          ></span>
        {/if}
        <Icon class="relative z-10 h-4 w-4" />
      </button>
    {/each}
  </div>
{/if}
