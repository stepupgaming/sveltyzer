<script lang="ts">
  import LineChart from "@lucide/svelte/icons/chart-line";
  import Check from "@lucide/svelte/icons/check";
  import CornerDownLeftIcon from "@lucide/svelte/icons/corner-down-left";
  import FileText from "@lucide/svelte/icons/file-text";
  import Home from "@lucide/svelte/icons/house";
  import Keyboard from "@lucide/svelte/icons/keyboard";
  import LayoutDashboard from "@lucide/svelte/icons/layout-dashboard";
  import LayoutTemplate from "@lucide/svelte/icons/layout-template";
  import Moon from "@lucide/svelte/icons/moon";
  import MoveDown from "@lucide/svelte/icons/move-down";
  import MoveUp from "@lucide/svelte/icons/move-up";
  import Palette from "@lucide/svelte/icons/palette";
  import PanelLeft from "@lucide/svelte/icons/panel-left";
  import Settings from "@lucide/svelte/icons/settings";
  import Sun from "@lucide/svelte/icons/sun";
  import View from "@lucide/svelte/icons/view";
  import CommandMenuItem from "@workspace/core/components/common/command-menu-item.svelte";
  import { hotkeys } from "@workspace/core/config/hotkeys";
  import { themes } from "@workspace/core/config/themes";
  import { useDrawerHistory } from "@workspace/core/hooks/use-drawer-history.svelte";
  import { useLanguageSwitcher } from "@workspace/core/hooks/use-language-switcher.svelte";
  import { useThemeTransition } from "@workspace/core/hooks/use-theme-transition.svelte";
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import { formatHotkeyDisplay } from "@workspace/core/lib/utils";
  import { commandPaletteStore } from "@workspace/core/stores/command-palette-store.svelte";
  import { hotkeysDialogStore } from "@workspace/core/stores/hotkeys-store.svelte";
  import { sidebarStore } from "@workspace/core/stores/sidebar-store.svelte";
  import { themeStore } from "@workspace/core/stores/theme-store.svelte";
  import { localeConfig, locales, useTranslations } from "@workspace/i18n";
  import * as Command from "@workspace/ui/components/command";
  import * as Dialog from "@workspace/ui/components/dialog";
  import * as Drawer from "@workspace/ui/components/drawer";
  import { Kbd } from "@workspace/ui/components/kbd";
  import { useSidebar } from "@workspace/ui/components/sidebar";
  import { IsMobile } from "@workspace/ui/hooks/is-mobile.svelte";
  import { cn } from "@workspace/ui/lib/utils";

  const t = useTranslations("CommandPalette");
  const nav = getAppNavigation();
  useDrawerHistory(() => commandPaletteStore.isOpen, commandPaletteStore.close);
  const isMobile = new IsMobile();
  const themeState = useThemeTransition();
  const sidebar = useSidebar();
  const switcher = useLanguageSwitcher();

  const sidebarVariants = ["sidebar", "floating", "inset"] as const;

  const runCommand = (command: () => unknown) => {
    commandPaletteStore.close();
    setTimeout(() => {
      command();
    }, 300);
  };

  const getOpen = () => commandPaletteStore.isOpen;
  const setOpen = (open: boolean) => {
    if (!open) {
      commandPaletteStore.close();
    }
  };

  const isDark = $derived(themeState.resolvedTheme === "dark");

  const groupClasses =
    "p-0! **:data-command-group-heading:scroll-mt-16 **:data-command-group-heading:p-3! **:data-command-group-heading:pb-1!";
</script>

{#snippet keysDisplay(id: string)}
  {@const hk = hotkeys.find((h) => h.id === id)}
  {#if hk}
    {@const keys = formatHotkeyDisplay(hk.keys)}
    {@const isSequence = hk.keys.includes(">")}
    <Command.Shortcut class="ml-auto hidden items-center gap-1 md:flex">
      {#each keys as key, i (key)}
        <Kbd>{key}</Kbd>
        {#if isSequence && i < keys.length - 1}
          <span
            class="mx-1.5 font-mono text-[10px] text-muted-foreground opacity-70"
          >
            {t("then")}
          </span>
        {/if}
      {/each}
    </Command.Shortcut>
  {/if}
{/snippet}

{#snippet paletteContent()}
  <Command.Root
    class={cn(
      "rounded-none bg-transparent p-2",
      "**:data-[slot=command-input-wrapper]:p-0!",
      "**:data-[slot=command-input]:h-9! **:data-[slot=command-input]:py-0",
      "**:data-[slot=input-group]:h-9! **:data-[slot=input-group]:rounded-md **:data-[slot=input-group]:border-input **:data-[slot=input-group]:bg-input/50",
      isMobile.current && "h-full"
    )}
  >
    <Command.Input placeholder={t("search")} />
    <Command.List
      class={cn(
        "no-scrollbar scroll-pt-2 scroll-pb-1.5",
        isMobile.current ? "max-h-none min-h-0 flex-1" : "min-h-80"
      )}
    >
      <Command.Empty class="py-12 text-center text-muted-foreground text-sm">
        {t("noResults")}
      </Command.Empty>

      <Command.Group class={groupClasses} heading={t("general")}>
        <CommandMenuItem
          onSelect={() =>
            runCommand(() =>
              themeState.handleThemeChange(themeState.theme === "dark" ? "light" : "dark")
            )}
          value="system dark light theme mode"
        >
          {#if themeState.theme === "dark"}
            <Moon />
          {:else}
            <Sun />
          {/if}
          <span>{t("toggleMode")}</span>
          {@render keysDisplay("toggle-mode")}
        </CommandMenuItem>

        {#if !isMobile.current}
          <CommandMenuItem onSelect={() => runCommand(() => sidebar.toggle())}>
            <PanelLeft />
            <span>{t("toggleSidebar")}</span>
            {@render keysDisplay("toggle-sidebar")}
          </CommandMenuItem>

          <CommandMenuItem
            onSelect={() => runCommand(() => hotkeysDialogStore.toggle())}
          >
            <Keyboard />
            <span>{t("showHotkeys")}</span>
            {@render keysDisplay("show-hotkeys")}
          </CommandMenuItem>
        {/if}
      </Command.Group>

      <Command.Separator class="my-2" />

      <Command.Group class={groupClasses} heading={t("navigation")}>
        <CommandMenuItem
          onSelect={() => runCommand(() => nav.navigate("/home"))}
        >
          <Home />
          <span>{t("goHome")}</span>
          {@render keysDisplay("go-home")}
        </CommandMenuItem>
        <CommandMenuItem
          onSelect={() => runCommand(() => nav.navigate("/dashboard/overview"))}
        >
          <LayoutDashboard />
          <span>{t("goDashboard")}</span>
          {@render keysDisplay("go-dashboard")}
        </CommandMenuItem>
        <CommandMenuItem
          onSelect={() => runCommand(() => nav.navigate("/dashboard/overview"))}
        >
          <View />
          <span>{t("goOverview")}</span>
          {@render keysDisplay("go-overview")}
        </CommandMenuItem>
        <CommandMenuItem
          onSelect={() => runCommand(() => nav.navigate("/dashboard/analytics"))}
        >
          <LineChart />
          <span>{t("goAnalytics")}</span>
          {@render keysDisplay("go-analytics")}
        </CommandMenuItem>
        <CommandMenuItem
          onSelect={() => runCommand(() => nav.navigate("/dashboard/reports"))}
        >
          <FileText />
          <span>{t("goReports")}</span>
          {@render keysDisplay("go-reports")}
        </CommandMenuItem>
        <CommandMenuItem
          onSelect={() => runCommand(() => nav.navigate("/settings"))}
        >
          <Settings />
          <span>{t("goSettings")}</span>
          {@render keysDisplay("go-settings")}
        </CommandMenuItem>
      </Command.Group>

      <Command.Separator class="my-2" />

      <Command.Group class={groupClasses} heading={t("language")}>
        {#each locales as loc (loc)}
          {@const config = localeConfig[loc]}
          <CommandMenuItem
            data-checked={switcher.locale === loc}
            disabled={switcher.isPending}
            onSelect={() => runCommand(() => switcher.changeLanguage(loc))}
            value={`${config.nativeName} ${config.label}`}
          >
            <span class="mr-2 text-base">{config.flag}</span>
            <span>{config.nativeName}</span>
          </CommandMenuItem>
        {/each}
      </Command.Group>

      {#if !isMobile.current}
        <Command.Separator class="my-2" />
        <Command.Group class={groupClasses} heading={t("sidebarVariants")}>
          {#each sidebarVariants as sidebarVariant (sidebarVariant)}
            <CommandMenuItem
              data-checked={sidebarStore.variant === sidebarVariant}
              onSelect={() => runCommand(() => sidebarStore.setVariant(sidebarVariant))}
              value={`sidebar ${sidebarVariant} ${t(sidebarVariant)}`}
            >
              <LayoutTemplate />
              <span class="capitalize">{t(sidebarVariant)}</span>
            </CommandMenuItem>
          {/each}
        </Command.Group>
      {/if}

      <Command.Separator class="my-2" />

      <Command.Group class={groupClasses} heading={t("themes")}>
        {#each themes as themeItem (themeItem.name)}
          {@const palette = isDark ? themeItem.darkPalette : themeItem.lightPalette}
          <CommandMenuItem
            onSelect={() => runCommand(() => themeStore.setSelectedTheme(themeItem.name))}
            value={`theme ${themeItem.label}`}
          >
            {#if themeStore.selectedTheme === themeItem.name}
              <Check />
            {:else}
              <Palette />
            {/if}
            <span>{themeItem.label}</span>
            <div class="ml-auto flex items-center gap-1">
              {#each palette.slice(0, 5) as color, index (`${themeItem.name}-${index}`)}
                <div
                  class="h-3 w-3 rounded-full border border-border"
                  data-slot="command-shortcut"
                  style:background-color={color}
                ></div>
              {/each}
            </div>
          </CommandMenuItem>
        {/each}
      </Command.Group>
    </Command.List>
  </Command.Root>

  <div
    class="absolute inset-x-0 bottom-0 z-20 hidden h-10 items-center justify-between rounded-b-xl border-border border-t bg-muted/50 px-4 font-medium text-muted-foreground text-xs md:flex"
  >
    <div class="flex items-center gap-2">
      <Kbd>
        <MoveUp />
      </Kbd>
      <Kbd>
        <MoveDown />
      </Kbd>
      <span>{t("navigate")}</span>
      <Kbd>
        <CornerDownLeftIcon />
      </Kbd>
      <span>{t("openOrSelect")}</span>
    </div>
    <div class="flex items-center gap-2">
      <Kbd>Esc</Kbd>
      <span>{t("close")}</span>
    </div>
  </div>
{/snippet}

{#if isMobile.current}
  <Drawer.Root bind:open={getOpen, setOpen}>
    <Drawer.Content
      class="h-[96dvh] overflow-hidden"
      onOpenAutoFocus={(e: Event) => e.preventDefault()}
    >
      <Drawer.Header class="sr-only">
        <Drawer.Title>{t("commandPalette")}</Drawer.Title>
        <Drawer.Description>{t("search")}</Drawer.Description>
      </Drawer.Header>
      {@render paletteContent()}
    </Drawer.Content>
  </Drawer.Root>
{:else}
  <Dialog.Root bind:open={getOpen, setOpen}>
    <Dialog.Content
      class="top-[15%] translate-y-0 overflow-hidden rounded-xl border-none bg-background bg-clip-padding p-0 pb-10 shadow-2xl ring-4 ring-border/80 sm:max-w-lg"
      showCloseButton={false}
    >
      <Dialog.Header class="sr-only">
        <Dialog.Title>{t("commandPalette")}</Dialog.Title>
        <Dialog.Description>{t("search")}</Dialog.Description>
      </Dialog.Header>
      {@render paletteContent()}
    </Dialog.Content>
  </Dialog.Root>
{/if}
