<script lang="ts">
  import ArrowDownAZ from "@lucide/svelte/icons/arrow-down-a-z";
  import ArrowUpAZ from "@lucide/svelte/icons/arrow-up-a-z";
  import ArrowUpDown from "@lucide/svelte/icons/arrow-up-down";
  import XCircle from "@lucide/svelte/icons/circle-x";
  import Search from "@lucide/svelte/icons/search";
  import ThemeCard from "@workspace/core/components/common/theme-card.svelte";
  import { themes } from "@workspace/core/config/themes";
  import { useMounted } from "@workspace/core/hooks/use-mounted.svelte";
  import { useThemeTransition } from "@workspace/core/hooks/use-theme-transition.svelte";
  import { themeStore } from "@workspace/core/stores/theme-store.svelte";
  import { m, scoped } from "@workspace/i18n";
  import * as Card from "@workspace/ui/components/card";
  import * as Empty from "@workspace/ui/components/empty";
  import * as InputGroup from "@workspace/ui/components/input-group";
  import * as Select from "@workspace/ui/components/select";
  import { Skeleton } from "@workspace/ui/components/skeleton";

  const themeState = useThemeTransition();
  const mounted = useMounted();
  const t = scoped("themes_list");

  let searchTerm = $state("");

  const sortOptions = [
    { value: "default", icon: ArrowUpDown, labelKey: "sortDefault" },
    { value: "az", icon: ArrowDownAZ, labelKey: "sortAZ" },
    { value: "za", icon: ArrowUpAZ, labelKey: "sortZA" },
  ] as const;

  const currentSort = $derived(
    sortOptions.find((option) => option.value === themeStore.sortOption)
  );

  const filteredThemes = $derived.by(() => {
    const filtered = themes.filter((theme) =>
      theme.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return [...filtered].sort((a, b) => {
      switch (themeStore.sortOption) {
        case "az":
          return (a.name || "").localeCompare(b.name || "");
        case "za":
          return (b.name || "").localeCompare(a.name || "");
        default:
          return 0;
      }
    });
  });

  const isDark = $derived(themeState.resolvedTheme === "dark");
</script>

{#if !mounted.current}
  <Card.Root>
    <Card.Header class="space-y-4">
      <div
        class="flex flex-col gap-4 md:flex-row md:items-start md:justify-between"
      >
        <div>
          <Skeleton class="mb-2 h-6 w-20" />
          <Skeleton class="h-4 w-48" />
        </div>

        <div class="flex flex-col gap-4 sm:flex-row md:items-center">
          <div class="relative flex-1">
            <Skeleton class="h-9 w-full min-w-[140px] max-w-full rounded-md" />
          </div>
          <Skeleton class="h-9 w-full rounded-md sm:w-40 md:w-[180px]" />
        </div>
      </div>
    </Card.Header>

    <Card.Content class="space-y-4">
      <div
        class="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 md:gap-4"
      >
        {#each Array.from({ length: 6 }, (_, n) => n) as i (i)}
          <div class="space-y-3">
            <Skeleton class="aspect-video rounded-lg" />
            <div class="space-y-2">
              <Skeleton class="h-4 w-20" />
              <Skeleton class="h-3 w-16" />
            </div>
          </div>
        {/each}
      </div>
    </Card.Content>
  </Card.Root>
{:else}
  <Card.Root>
    <Card.Header class="space-y-4">
      <div
        class="flex flex-col gap-4 md:flex-row md:items-start md:justify-between"
      >
        <div>
          <Card.Title>{m.themes_list_title()}</Card.Title>
          <Card.Description>{m.themes_list_description()}</Card.Description>
        </div>

        <div class="flex flex-col gap-4 sm:flex-row md:items-center">
          <div class="relative flex-1">
            <InputGroup.Root>
              <InputGroup.Input
                bind:value={searchTerm}
                class="w-full min-w-[140px] max-w-full text-ellipsis break-all"
                id="inline-start-input"
                placeholder={m.themes_list_search_placeholder()}
              />
              <InputGroup.Addon align="inline-start">
                <Search class="text-muted-foreground" />
              </InputGroup.Addon>
              {#if searchTerm}
                <InputGroup.Addon align="inline-end">
                  <InputGroup.Button
                    aria-label="Copy"
                    onclick={() => (searchTerm = "")}
                    size="icon-xs"
                    title="Copy"
                  >
                    <XCircle />
                  </InputGroup.Button>
                </InputGroup.Addon>
              {/if}
            </InputGroup.Root>
          </div>

          <Select.Root
            onValueChange={themeStore.setSortOption}
            type="single"
            value={themeStore.sortOption}
          >
            <Select.Trigger class="w-full gap-2 sm:w-40 md:w-[180px]">
              <span data-slot="select-value">
                {#if currentSort}
                  <currentSort.icon class="mr-2 h-4 w-4" />
                  {t(currentSort.labelKey)}
                {:else}
                  {m.themes_list_sort_by()}
                {/if}
              </span>
            </Select.Trigger>
            <Select.Content>
              {#each sortOptions as option (option.value)}
                <Select.Item label={t(option.labelKey)} value={option.value}>
                  <option.icon class="mr-2 h-4 w-4" />
                  {t(option.labelKey)}
                </Select.Item>
              {/each}
            </Select.Content>
          </Select.Root>
        </div>
      </div>
    </Card.Header>

    <Card.Content class="space-y-4">
      {#if filteredThemes.length === 0 && searchTerm}
        <Empty.Root class="border border-dashed">
          <Empty.Header>
            <Empty.Media variant="icon">
              <Search />
            </Empty.Media>
            <Empty.Title>{m.themes_list_no_themes_title()}</Empty.Title>
            <Empty.Description
              >{m.themes_list_no_themes_description()}</Empty.Description
            >
          </Empty.Header>
        </Empty.Root>
      {:else}
        <div
          class="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 md:gap-4"
        >
          {#each filteredThemes as theme (theme.name)}
            <ThemeCard
              palette={isDark ? theme.darkPalette : theme.lightPalette}
              themeLabel={theme.label}
              themeName={theme.name}
            />
          {/each}
        </div>
      {/if}
    </Card.Content>
  </Card.Root>
{/if}
