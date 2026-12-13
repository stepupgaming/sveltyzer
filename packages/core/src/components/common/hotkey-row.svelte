<script lang="ts">
  import type { HotkeyDefinition } from "@workspace/core/config/hotkeys";
  import { formatHotkeyDisplay } from "@workspace/core/lib/utils";
  import { type MessageKey, useTranslations } from "@workspace/i18n";
  import * as Kbd from "@workspace/ui/components/kbd";

  let { hotkey }: { hotkey: HotkeyDefinition } = $props();

  const t = useTranslations("HotkeysDialog");
  const keys = $derived(formatHotkeyDisplay(hotkey.keys));
  const isSequence = $derived(hotkey.keys.includes(">"));
</script>

<div class="flex items-center justify-between py-2">
  <span class="text-sm"
    >{t(hotkey.translationKey as MessageKey<"HotkeysDialog">)}</span
  >
  <Kbd.Group class="gap-0.5">
    {#each keys as key, i (key)}
      <Kbd.Root>{key}</Kbd.Root>
      {#if isSequence && i < keys.length - 1}
        <span
          class="mx-1.5 font-mono text-[10px] text-muted-foreground opacity-70"
        >
          {t("then")}
        </span>
      {/if}
    {/each}
  </Kbd.Group>
</div>
