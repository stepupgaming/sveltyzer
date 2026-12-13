<script lang="ts">
  import { useLanguageSwitcher } from "@workspace/core/hooks/use-language-switcher.svelte";
  import { localeConfig, locales, useTranslations } from "@workspace/i18n";
  import * as Card from "@workspace/ui/components/card";
  import * as Select from "@workspace/ui/components/select";

  const switcher = useLanguageSwitcher();
  const t = useTranslations("LanguageCard");
</script>

<Card.Root>
  <Card.Content>
    <div class="flex items-center justify-between">
      <div class="space-y-2">
        <div class="flex items-center gap-2 font-semibold">
          {t("title")}
        </div>
        <div class="text-muted-foreground text-sm">
          {t("description")}
        </div>
      </div>
      <Select.Root
        disabled={switcher.isPending}
        onValueChange={switcher.changeLanguage}
        type="single"
        value={switcher.locale}
      >
        <Select.Trigger class="w-[200px]">
          <span data-slot="select-value">
            <span class="flex items-center gap-2">
              <span class="text-base">{switcher.currentConfig.flag}</span>
              <span>{switcher.currentConfig.nativeName}</span>
            </span>
          </span>
        </Select.Trigger>
        <Select.Content>
          {#each locales as loc (loc)}
            {@const config = localeConfig[loc]}
            <Select.Item label={config.nativeName} value={loc}>
              <div class="flex w-full items-center gap-2">
                <span class="text-base">{config.flag}</span>
                <span>{config.nativeName}</span>
              </div>
            </Select.Item>
          {/each}
        </Select.Content>
      </Select.Root>
    </div>
  </Card.Content>
</Card.Root>
