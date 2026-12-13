<script lang="ts">
  import Laptop from "@lucide/svelte/icons/laptop";
  import Moon from "@lucide/svelte/icons/moon";
  import Sun from "@lucide/svelte/icons/sun";
  import { useThemeTransition } from "@workspace/core/hooks/use-theme-transition.svelte";
  import { useTranslations } from "@workspace/i18n";
  import { Button } from "@workspace/ui/components/button";
  import * as DropdownMenu from "@workspace/ui/components/dropdown-menu";

  const themeState = useThemeTransition();
  const t = useTranslations("ModeCard");
</script>

<DropdownMenu.Root>
  <DropdownMenu.Trigger>
    {#snippet child({ props })}
      <Button {...props} size="icon" variant="ghost">
        <Sun
          class="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0"
        />
        <Moon
          class="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100"
        />
      </Button>
    {/snippet}
  </DropdownMenu.Trigger>
  <DropdownMenu.Content align="end" class="hidden min-w-40 md:block">
    <DropdownMenu.Group>
      <DropdownMenu.RadioGroup value={themeState.theme}>
        <DropdownMenu.RadioItem
          closeOnSelect={true}
          onclick={(e) => themeState.handleThemeChange("light", e)}
          value="light"
        >
          <Sun class="mr-2 size-4" />
          {t("light")}
        </DropdownMenu.RadioItem>

        <DropdownMenu.RadioItem
          closeOnSelect={true}
          onclick={(e) => themeState.handleThemeChange("dark", e)}
          value="dark"
        >
          <Moon class="mr-2 size-4" />
          {t("dark")}
        </DropdownMenu.RadioItem>

        <DropdownMenu.RadioItem
          closeOnSelect={true}
          onclick={(e) => themeState.handleThemeChange("system", e)}
          value="system"
        >
          <Laptop class="mr-2 size-4" />
          {t("system")}
        </DropdownMenu.RadioItem>
      </DropdownMenu.RadioGroup>
    </DropdownMenu.Group>
  </DropdownMenu.Content>
</DropdownMenu.Root>
