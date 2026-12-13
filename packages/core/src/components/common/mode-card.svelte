<script lang="ts">
  import Laptop from "@lucide/svelte/icons/laptop";
  import Moon from "@lucide/svelte/icons/moon";
  import Sun from "@lucide/svelte/icons/sun";
  import SettingsCardSkeleton from "@workspace/core/components/common/settings-card-skeleton.svelte";
  import { useMounted } from "@workspace/core/hooks/use-mounted.svelte";
  import {
    type ThemeOption,
    useThemeTransition,
  } from "@workspace/core/hooks/use-theme-transition.svelte";
  import { m, scoped } from "@workspace/i18n";
  import * as Card from "@workspace/ui/components/card";
  import { Label } from "@workspace/ui/components/label";
  import * as RadioGroup from "@workspace/ui/components/radio-group";
  import * as Select from "@workspace/ui/components/select";
  import { useSidebar } from "@workspace/ui/components/sidebar";

  const themeState = useThemeTransition();
  const sidebar = useSidebar();
  const mounted = useMounted();
  const t = scoped("mode_card");

  const options = [
    { value: "light", icon: Sun },
    { value: "dark", icon: Moon },
    { value: "system", icon: Laptop },
  ] as const;

  const gridClasses = $derived(
    sidebar.state === "collapsed"
      ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6"
      : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6"
  );

  const current = $derived(
    options.find((option) => option.value === themeState.theme) ?? options[2]
  );

  const onValueChange = (value: string) =>
    themeState.handleThemeChange(value as ThemeOption);
</script>

{#if !mounted.current}
  <SettingsCardSkeleton {gridClasses} />
{:else}
  <Card.Root>
    <Card.Header
      class="flex flex-row items-center justify-between gap-4 space-y-0"
    >
      <div class="space-y-1.5">
        <Card.Title>{m.mode_card_title()}</Card.Title>
        <Card.Description>{m.mode_card_description()}</Card.Description>
      </div>

      <div class="shrink-0 md:hidden">
        <Select.Root {onValueChange} type="single" value={themeState.theme}>
          <Select.Trigger class="w-[200px]">
            <span data-slot="select-value">
              <span class="flex items-center gap-2">
                <current.icon class="size-4" />
                <span>{t(current.value)}</span>
              </span>
            </span>
          </Select.Trigger>
          <Select.Content>
            {#each options as option (option.value)}
              <Select.Item label={t(option.value)} value={option.value}>
                <div class="flex items-center gap-2">
                  <option.icon class="size-4" />
                  <span>{t(option.value)}</span>
                </div>
              </Select.Item>
            {/each}
          </Select.Content>
        </Select.Root>
      </div>
    </Card.Header>

    <Card.Content class="hidden md:block">
      <RadioGroup.Root
        class={gridClasses}
        {onValueChange}
        value={themeState.theme}
      >
        <div class="flex flex-col gap-3">
          <label class="block w-full cursor-pointer" for="theme-light">
            <div class="relative w-full">
              <div
                class="aspect-video w-full overflow-hidden rounded-lg border-2 border-border bg-background transition-colors dark:border-muted-foreground dark:bg-foreground"
              >
                <div
                  class="h-5 border-border border-b bg-muted dark:border-muted-foreground dark:bg-muted-foreground/30"
                ></div>
                <div class="mt-2 space-y-1 p-2">
                  <div
                    class="h-2 w-3/4 rounded bg-muted-foreground/20 dark:bg-muted/30"
                  ></div>
                  <div
                    class="h-2 w-1/2 rounded bg-muted-foreground/20 dark:bg-muted/30"
                  ></div>
                  <div
                    class="h-2 w-2/3 rounded bg-muted-foreground/20 dark:bg-muted/30"
                  ></div>
                </div>
              </div>
              <div class="absolute top-2 left-2 flex gap-1">
                <div class="h-2 w-2 rounded-full bg-red-500"></div>
                <div class="h-2 w-2 rounded-full bg-yellow-500"></div>
                <div class="h-2 w-2 rounded-full bg-green-500"></div>
              </div>
            </div>
          </label>
          <div class="flex items-center gap-2">
            <RadioGroup.Item id="theme-light" value="light" />
            <Label class="cursor-pointer font-medium" for="theme-light">
              {m.mode_card_light()}
            </Label>
          </div>
        </div>
        <div class="flex flex-col gap-3">
          <label class="block w-full cursor-pointer" for="theme-dark">
            <div class="relative w-full">
              <div
                class="aspect-video w-full overflow-hidden rounded-lg border-2 border-muted-foreground bg-foreground transition-colors dark:border-border dark:bg-background"
              >
                <div
                  class="h-5 border-muted-foreground border-b bg-muted-foreground/30 dark:border-border dark:bg-muted"
                ></div>
                <div class="mt-2 space-y-1 p-2">
                  <div
                    class="h-2 w-3/4 rounded bg-muted/30 dark:bg-muted-foreground/20"
                  ></div>
                  <div
                    class="h-2 w-1/2 rounded bg-muted/30 dark:bg-muted-foreground/20"
                  ></div>
                  <div
                    class="h-2 w-2/3 rounded bg-muted/30 dark:bg-muted-foreground/20"
                  ></div>
                </div>
              </div>
              <div class="absolute top-2 left-2 flex gap-1">
                <div class="h-2 w-2 rounded-full bg-red-500"></div>
                <div class="h-2 w-2 rounded-full bg-yellow-500"></div>
                <div class="h-2 w-2 rounded-full bg-green-500"></div>
              </div>
            </div>
          </label>
          <div class="flex items-center gap-2">
            <RadioGroup.Item id="theme-dark" value="dark" />
            <Label class="cursor-pointer font-medium" for="theme-dark">
              {m.mode_card_dark()}
            </Label>
          </div>
        </div>
        <div class="flex flex-col gap-3">
          <label class="block w-full cursor-pointer" for="theme-system">
            <div class="relative w-full">
              <div
                class="relative aspect-video w-full overflow-hidden rounded-lg transition-colors"
              >
                <div
                  class="absolute inset-0 w-1/2 rounded-tl-lg rounded-bl-lg border-2 border-border border-r bg-background dark:border-muted-foreground dark:bg-foreground"
                ></div>
                <div
                  class="absolute inset-0 left-1/2 w-1/2 rounded-tr-lg rounded-br-lg border-2 border-muted-foreground border-l bg-foreground dark:border-border dark:bg-background"
                ></div>
                <div class="relative">
                  <div class="flex h-5">
                    <div
                      class="w-1/2 rounded-tl-lg border-2 border-border border-r bg-muted dark:border-muted-foreground dark:bg-muted/30"
                    ></div>
                    <div
                      class="w-1/2 rounded-tr-lg border-2 border-muted-foreground border-l bg-muted/30 dark:border-border dark:bg-muted"
                    ></div>
                  </div>
                  <div class="mt-2 space-y-1 p-2">
                    <div class="flex h-2 rounded-full">
                      <div
                        class="w-1/2 rounded-tl-md rounded-bl-md bg-muted-foreground/20 dark:bg-muted/30"
                      ></div>
                      <div
                        class="w-1/4 rounded-tr-md rounded-br-md bg-muted/30 dark:bg-muted-foreground/20"
                      ></div>
                    </div>
                    <div class="flex h-2 rounded-full">
                      <div
                        class="w-1/2 rounded-md bg-muted-foreground/20 dark:bg-muted/30"
                      ></div>
                    </div>
                    <div class="flex h-2 rounded-full">
                      <div
                        class="w-1/2 rounded-tl-md rounded-bl-md bg-muted-foreground/20 dark:bg-muted/30"
                      ></div>
                      <div
                        class="w-1/6 rounded-tr-md rounded-br-md bg-muted/30 dark:bg-muted-foreground/20"
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="absolute top-2 left-2 flex gap-1">
                <div class="h-2 w-2 rounded-full bg-red-500"></div>
                <div class="h-2 w-2 rounded-full bg-yellow-500"></div>
                <div class="h-2 w-2 rounded-full bg-green-500"></div>
              </div>
            </div>
          </label>
          <div class="flex items-center gap-2">
            <RadioGroup.Item id="theme-system" value="system" />
            <Label class="cursor-pointer font-medium" for="theme-system">
              {m.mode_card_system()}
            </Label>
          </div>
        </div>
      </RadioGroup.Root>
    </Card.Content>
  </Card.Root>
{/if}
