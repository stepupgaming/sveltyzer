<script lang="ts">
  import Languages from "@lucide/svelte/icons/languages";
  import { useLanguageSwitcher } from "@workspace/core/hooks/use-language-switcher.svelte";
  import { localeConfig, locales } from "@workspace/i18n";
  import { Button } from "@workspace/ui/components/button";
  import * as DropdownMenu from "@workspace/ui/components/dropdown-menu";

  const switcher = useLanguageSwitcher();
</script>

<DropdownMenu.Root>
  <DropdownMenu.Trigger>
    {#snippet child({ props })}
      <Button {...props} size="icon" variant="ghost">
        <Languages class="size-4" />
      </Button>
    {/snippet}
  </DropdownMenu.Trigger>

  <DropdownMenu.Content align="end" class="hidden min-w-40 md:block">
    <DropdownMenu.Group>
      <DropdownMenu.RadioGroup
        onValueChange={switcher.changeLanguage}
        value={switcher.locale}
      >
        {#each locales as loc (loc)}
          {@const config = localeConfig[loc]}
          <DropdownMenu.RadioItem
            closeOnSelect={true}
            disabled={switcher.isPending}
            value={loc}
          >
            <span class="mr-2 text-base">{config.flag}</span>
            {config.nativeName}
          </DropdownMenu.RadioItem>
        {/each}
      </DropdownMenu.RadioGroup>
    </DropdownMenu.Group>
  </DropdownMenu.Content>
</DropdownMenu.Root>
