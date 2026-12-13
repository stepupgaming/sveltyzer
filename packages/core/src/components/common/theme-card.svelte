<script lang="ts">
  import type { Themes } from "@workspace/core/config/themes";
  import { themeStore } from "@workspace/core/stores/theme-store.svelte";
  import { Button } from "@workspace/ui/components/button";
  import * as Card from "@workspace/ui/components/card";
  import { cn } from "@workspace/ui/lib/utils";

  let {
    themeLabel,
    themeName,
    palette,
  }: { palette: readonly string[]; themeLabel: string; themeName: Themes } =
    $props();

  const swatchDefinitions = [
    { name: "Primary", index: 0 },
    { name: "Secondary", index: 1 },
    { name: "Accent", index: 2 },
    { name: "Muted", index: 3 },
    { name: "Background", index: 4 },
  ];

  const colorSwatches = $derived(
    swatchDefinitions.map((definition) => ({
      name: definition.name,
      bg: palette[definition.index],
    }))
  );
</script>

<Card.Root
  class={cn("gap-0 rounded-lg p-1", "[contain-intrinsic-size:200px] [content-visibility:auto]")}
>
  <div class="relative flex h-36">
    {#each colorSwatches as swatch (swatch.name + swatch.bg)}
      <div
        class={cn(
          "group/swatch relative ml-1 h-full flex-1 rounded-sm border transition-[flex-grow] duration-190 first:ml-0",
          "hover:grow-[1.5]"
        )}
        style:background-color={swatch.bg}
      >
        <div
          class={cn(
            "absolute inset-0 flex items-center justify-center",
            "opacity-0 group-hover/swatch:opacity-100",
            "transition-opacity",
            "pointer-events-none -rotate-90 whitespace-nowrap tracking-wider"
          )}
        >
          <span
            class="rounded-xs bg-[#1c1917] px-1.5 py-0.5 font-mono text-[10px] text-white uppercase tracking-[0.08em]"
          >
            {swatch.name}
          </span>
        </div>
      </div>
    {/each}
  </div>

  <Button
    class={cn(
      "mt-1 h-12 w-full border font-medium text-sm",
      themeStore.selectedTheme === themeName
        ? "bg-primary text-primary-foreground"
        : "bg-background text-foreground"
    )}
    onclick={() => themeStore.setSelectedTheme(themeName)}
  >
    {themeLabel}
  </Button>
</Card.Root>
