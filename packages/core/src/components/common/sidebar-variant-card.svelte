<script lang="ts">
  import LayoutTemplate from "@lucide/svelte/icons/layout-template";
  import PanelLeft from "@lucide/svelte/icons/panel-left";
  import Layout from "@lucide/svelte/icons/panels-top-left";
  import SettingsCardSkeleton from "@workspace/core/components/common/settings-card-skeleton.svelte";
  import { useMounted } from "@workspace/core/hooks/use-mounted.svelte";
  import {
    type SidebarVariant,
    sidebarStore,
  } from "@workspace/core/stores/sidebar-store.svelte";
  import { m, scoped } from "@workspace/i18n";
  import * as Card from "@workspace/ui/components/card";
  import { Label } from "@workspace/ui/components/label";
  import * as RadioGroup from "@workspace/ui/components/radio-group";
  import * as Select from "@workspace/ui/components/select";
  import { useSidebar } from "@workspace/ui/components/sidebar";

  const mounted = useMounted();
  const sidebar = useSidebar();
  const t = scoped("sidebar_variant_card");

  const options = [
    { value: "sidebar", icon: PanelLeft },
    { value: "floating", icon: Layout },
    { value: "inset", icon: LayoutTemplate },
  ] as const;

  const gridClasses = $derived(
    sidebar.state === "collapsed"
      ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6"
      : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6"
  );

  const current = $derived(
    options.find((option) => option.value === sidebarStore.variant) ??
      options[2]
  );

  const onValueChange = (value: string) =>
    sidebarStore.setVariant(value as SidebarVariant);
</script>

{#if !mounted.current}
  <SettingsCardSkeleton {gridClasses} />
{:else}
  <Card.Root>
    <Card.Header
      class="flex flex-row items-center justify-between gap-4 space-y-0"
    >
      <div class="space-y-1.5">
        <Card.Title>{m.sidebar_variant_card_title()}</Card.Title>
        <Card.Description
          >{m.sidebar_variant_card_description()}</Card.Description
        >
      </div>

      <div class="shrink-0 md:hidden">
        <Select.Root {onValueChange} type="single" value={sidebarStore.variant}>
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
        value={sidebarStore.variant}
      >
        <div class="flex flex-col gap-3">
          <label class="block w-full cursor-pointer" for="variant-sidebar">
            <div class="relative w-full">
              <div
                class="aspect-video overflow-hidden rounded-lg border-2 border-border bg-background transition-colors"
              >
                <div class="h-5 border-b bg-muted"></div>
                <div class="absolute top-2 left-2 flex gap-1">
                  <div class="h-2 w-2 rounded-full bg-red-500"></div>
                  <div class="h-2 w-2 rounded-full bg-yellow-500"></div>
                  <div class="h-2 w-2 rounded-full bg-green-500"></div>
                </div>
                <div class="flex h-full">
                  <div class="h-[calc(100%-1.2rem)] w-12 border-r bg-muted">
                    <div class="flex h-full flex-col justify-between p-1">
                      <div class="space-y-1">
                        <div class="h-1.5 rounded bg-muted-foreground/30"></div>
                        <div class="h-1.5 rounded bg-muted-foreground/30"></div>
                        <div class="h-1.5 rounded bg-muted-foreground/30"></div>
                      </div>
                      <div class="space-y-1">
                        <div class="h-1.5 rounded bg-muted-foreground/30"></div>
                        <div class="h-1.5 rounded bg-muted-foreground/30"></div>
                      </div>
                    </div>
                  </div>
                  <div class="flex-1 p-2">
                    <div class="space-y-1">
                      <div
                        class="h-2 w-3/4 rounded bg-muted-foreground/20"
                      ></div>
                      <div
                        class="h-2 w-1/2 rounded bg-muted-foreground/20"
                      ></div>
                      <div
                        class="h-2 w-2/3 rounded bg-muted-foreground/20"
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </label>
          <div class="flex items-center gap-2">
            <RadioGroup.Item id="variant-sidebar" value="sidebar" />
            <Label class="cursor-pointer font-medium" for="variant-sidebar">
              {m.sidebar_variant_card_sidebar()}
            </Label>
          </div>
        </div>
        <div class="flex flex-col gap-3">
          <label class="block w-full cursor-pointer" for="variant-floating">
            <div class="relative w-full">
              <div
                class="aspect-video overflow-hidden rounded-lg border-2 border-border bg-background transition-colors"
              >
                <div class="h-5 border-b bg-muted"></div>
                <div class="absolute top-2 left-2 flex gap-1">
                  <div class="h-2 w-2 rounded-full bg-red-500"></div>
                  <div class="h-2 w-2 rounded-full bg-yellow-500"></div>
                  <div class="h-2 w-2 rounded-full bg-green-500"></div>
                </div>
                <div class="flex h-full p-1">
                  <div
                    class="mr-1 h-[calc(100%-1.3rem)] w-12 rounded-md border bg-muted"
                  >
                    <div class="flex h-full flex-col justify-between p-1">
                      <div class="space-y-1">
                        <div class="h-1.5 rounded bg-muted-foreground/30"></div>
                        <div class="h-1.5 rounded bg-muted-foreground/30"></div>
                        <div class="h-1.5 rounded bg-muted-foreground/30"></div>
                      </div>
                      <div class="space-y-1">
                        <div class="h-1.5 rounded bg-muted-foreground/30"></div>
                        <div class="h-1.5 rounded bg-muted-foreground/30"></div>
                      </div>
                    </div>
                  </div>
                  <div class="flex-1 rounded-md bg-background p-1">
                    <div class="space-y-1">
                      <div
                        class="h-2 w-3/4 rounded bg-muted-foreground/20"
                      ></div>
                      <div
                        class="h-2 w-1/2 rounded bg-muted-foreground/20"
                      ></div>
                      <div
                        class="h-2 w-2/3 rounded bg-muted-foreground/20"
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </label>
          <div class="flex items-center gap-2">
            <RadioGroup.Item id="variant-floating" value="floating" />
            <Label class="cursor-pointer font-medium" for="variant-floating">
              {m.sidebar_variant_card_floating()}
            </Label>
          </div>
        </div>
        <div class="flex flex-col gap-3">
          <label class="block w-full cursor-pointer" for="variant-inset">
            <div class="relative w-full">
              <div
                class="aspect-video overflow-hidden rounded-lg border-2 border-border bg-muted transition-colors"
              >
                <div class="h-5 border-b bg-muted"></div>
                <div class="absolute top-2 left-2 flex gap-1">
                  <div class="h-2 w-2 rounded-full bg-red-500"></div>
                  <div class="h-2 w-2 rounded-full bg-yellow-500"></div>
                  <div class="h-2 w-2 rounded-full bg-green-500"></div>
                </div>
                <div class="flex h-full">
                  <div class="h-[calc(100%-1.3rem)] w-12 bg-muted">
                    <div
                      class="mt-1 flex h-full flex-col justify-between p-1 pb-2"
                    >
                      <div class="space-y-1">
                        <div class="h-1.5 rounded bg-muted-foreground/30"></div>
                        <div class="h-1.5 rounded bg-muted-foreground/30"></div>
                        <div class="h-1.5 rounded bg-muted-foreground/30"></div>
                      </div>
                      <div class="space-y-1">
                        <div class="h-1.5 rounded bg-muted-foreground/30"></div>
                        <div class="h-1.5 rounded bg-muted-foreground/30"></div>
                      </div>
                    </div>
                  </div>
                  <div
                    class="mt-1 mr-1 h-[calc(100%-1.7rem)] flex-1 rounded-md border border-border bg-background p-2"
                  >
                    <div class="space-y-1">
                      <div
                        class="h-2 w-3/4 rounded bg-muted-foreground/20"
                      ></div>
                      <div
                        class="h-2 w-1/2 rounded bg-muted-foreground/20"
                      ></div>
                      <div
                        class="h-2 w-2/3 rounded bg-muted-foreground/20"
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </label>
          <div class="flex items-center gap-2">
            <RadioGroup.Item id="variant-inset" value="inset" />
            <Label class="cursor-pointer font-medium" for="variant-inset">
              {m.sidebar_variant_card_inset()}
            </Label>
          </div>
        </div>
      </RadioGroup.Root>
    </Card.Content>
  </Card.Root>
{/if}
