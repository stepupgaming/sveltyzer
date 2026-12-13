---
title: Core Package
description: Shared pages, app shell, runes stores, hooks, and configuration.
icon: Cpu
---

<script lang="ts">
  import { Callout, Tabs, Tab, Files, Folder, File } from "/src/lib/docs/components/index.ts";
</script>

The shared app layer. Pages, the app shell, runes stores, hooks, navigation config and feature components live here. Both apps render the same core pages, so a change here shows up on web, desktop and mobile. Core depends on [`packages/ui`](/docs/architecture/ui-package) for design system primitives and [`packages/i18n`](/docs/architecture/i18n-package) for messages and locale helpers.

Core has no build step. Apps import its `.svelte` and `.ts` files directly and Vite compiles them. The only script besides `clean` is `typecheck`, which runs `svelte-check`.

## Directory Structure

<Files>
  <Folder name="packages/core/src" defaultOpen>
    <Folder name="components" defaultOpen>
      <Folder name="common">
        <File name="greet.svelte, command-palette.svelte, hotkeys-dialog.svelte, profile-drawer.svelte, notification-center.svelte, ..." />
      </Folder>
      <Folder name="layout">
        <File name="app-layout.svelte, app-header.svelte, app-sidebar.svelte, titlebar.svelte, hotkeys-registrar.svelte" />
      </Folder>
      <Folder name="navigation">
        <File name="main-nav.svelte, dashboard-tabs-nav.svelte, mobile-bottom-nav.svelte, projects-nav.svelte, secondary-nav.svelte, user-nav.svelte" />
      </Folder>
    </Folder>
    <Folder name="pages">
      <File name="home-page.svelte, settings-page.svelte" />
      <Folder name="subpages">
        <File name="overview-page.svelte, analytics-page.svelte, reports-page.svelte" />
      </Folder>
    </Folder>
    <Folder name="stores">
      <File name="sidebar-store.svelte.ts, theme-store.svelte.ts, command-palette-store.svelte.ts, hotkeys-store.svelte.ts, profile-drawer-store.svelte.ts" />
    </Folder>
    <Folder name="hooks">
      <File name="use-app-hotkeys.svelte.ts, use-drawer-history.svelte.ts, use-language-switcher.svelte.ts, use-mounted.svelte.ts, use-theme-transition.svelte.ts" />
    </Folder>
    <Folder name="config">
      <File name="hotkeys.ts, navigation.ts, notifications.ts, site.ts, themes.ts" />
    </Folder>
    <Folder name="lib">
      <File name="app-navigation.ts, create-app-navigation.ts, link-utils.ts, persisted-state.svelte.ts, utils.ts" />
    </Folder>
  </Folder>
</Files>

Files that use runes outside a component end in `.svelte.ts`. Svelte only compiles `$state`, `$derived` and `$effect` in `.svelte` and `.svelte.ts` files.

## Components

<Tabs items={["Layout", "Common", "Navigation"]}>
  <Tab value="Layout">

The app shell. `app-layout.svelte` puts the other pieces together into the sidebar dashboard layout used by both apps.

| Component | What it renders |
|---|---|
| `app-layout.svelte` | Full shell: titlebar, `Sidebar.Provider`, sidebar, header, content, toaster, mobile bottom nav, and the hotkeys dialog, command palette and profile drawer. Takes a `nav` prop (see [App navigation](#app-navigation)) |
| `app-header.svelte` | Top bar with sidebar trigger, breadcrumbs, notification center, language toggle and mode toggle |
| `app-sidebar.svelte` | Sidebar that mounts the main, projects, secondary and user navigation |
| `titlebar.svelte` | Custom 38px desktop titlebar with window controls. Renders only inside Tauri on desktop, and sets `--titlebar-height` on `<html>` while shown |
| `hotkeys-registrar.svelte` | Renders nothing. Calls `useAppHotkeys(nav)` inside the sidebar provider |

  </Tab>
  <Tab value="Common">

Feature components used by the shell and the pages.

| Component | What it does |
|---|---|
| `greet.svelte` | Greeting form with toasts. Calls the Tauri `greet` command inside Tauri, and `POST /api/greet` on the web |
| `command-palette.svelte` | Global command palette (⌘K) for navigation, mode, theme, sidebar and language actions |
| `command-menu-item.svelte` | Styled `Command.Item` used by the palette |
| `hotkeys-dialog.svelte` | Keyboard shortcuts reference dialog |
| `hotkey-row.svelte` | One shortcut row in the hotkeys dialog |
| `profile-drawer.svelte` | User profile drawer |
| `notification-center.svelte` | Notification popover in the header, with all and unread tabs |
| `notification-list.svelte` | List of notifications used by the notification center |
| `language-card.svelte` | Language picker card (settings page) |
| `language-toggle.svelte` | Compact language menu (header) |
| `mode-card.svelte` | Light, dark and system selector card (settings page) |
| `mode-switch.svelte` | Three-button mode switch (used in the landing footer) |
| `mode-toggle.svelte` | Light/dark toggle button (header) |
| `theme-card.svelte` | Single theme preview with color swatches |
| `themes-list.svelte` | Searchable, sortable theme gallery (settings page) |
| `sidebar-variant-card.svelte` | Sidebar style picker: sidebar, floating or inset |
| `settings-card-skeleton.svelte` | Loading skeleton shown before the settings cards mount |

  </Tab>
  <Tab value="Navigation">

Sidebar and mobile navigation sections. The sidebar sections are mounted inside `app-sidebar.svelte`.

| Component | What it renders |
|---|---|
| `main-nav.svelte` | Primary links (Home, Dashboard, 3D) from `navigationData.navMain` |
| `dashboard-tabs-nav.svelte` | Dashboard sub-page tabs (Overview, Analytics, Reports). Used by each app's `dashboard/+layout.svelte` |
| `mobile-bottom-nav.svelte` | Bottom navigation bar for mobile viewports |
| `projects-nav.svelte` | Project list with dropdown actions |
| `secondary-nav.svelte` | Secondary links at the bottom of the sidebar |
| `user-nav.svelte` | User avatar with account menu |

  </Tab>
</Tabs>

## Pages

Full page components shared by both apps. Each app route is a thin wrapper that imports one of them:

```svelte title="apps/web/src/routes/[locale=locale]/(app)/home/+page.svelte"
<script lang="ts">
  import HomePage from "@workspace/core/pages/home-page.svelte";
</script>

<HomePage />
```

| Page | Route |
|---|---|
| `home-page.svelte` | `/[locale]/home` |
| `settings-page.svelte` | `/[locale]/settings` |
| `subpages/overview-page.svelte` | `/[locale]/dashboard/overview` |
| `subpages/analytics-page.svelte` | `/[locale]/dashboard/analytics` |
| `subpages/reports-page.svelte` | `/[locale]/dashboard/reports` |

`/[locale]/dashboard` redirects to `/[locale]/dashboard/overview` in each app's `dashboard/+page.ts`. The `/[locale]/3d` page is not in core: it lives in the apps, because it uses the optional `@workspace/3d` package.

## App navigation

Core never imports `$app/navigation` or `$app/state`. Those modules belong to a SvelteKit app, and core has to stay app-agnostic. Instead, each app builds an `AppNavigation` object and hands it to core through Svelte context.

| File | What it provides |
|---|---|
| `lib/app-navigation.ts` | The `AppNavigation` interface (`href`, `locale`, `navigate`, `pathname`, `switchLocale`), plus `setAppNavigation()` and `getAppNavigation()` |
| `lib/create-app-navigation.ts` | `createAppNavigation({ goto, getPathname, getLocale })` builds an `AppNavigation` for apps with `/[locale]/...` routes |
| `lib/link-utils.ts` | `isAppPath()` and `resolveHref()` turn bare paths into locale links and leave external URLs and `#hash` links alone |

Paths in core never include the locale. Core works with `/settings`, and `nav.href("/settings")` turns that into `/tr/settings`. Each app sets this up once in its `[locale=locale]/+layout.svelte`:

```svelte title="apps/web/src/routes/[locale=locale]/+layout.svelte (excerpt)"
<script lang="ts">
  import { setAppNavigation } from "@workspace/core/lib/app-navigation";
  import { createAppNavigation } from "@workspace/core/lib/create-app-navigation";
  import { setI18n } from "@workspace/i18n";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";

  let { data, children } = $props();

  setI18n(() => data.locale);

  setAppNavigation(
    createAppNavigation({
      goto,
      getPathname: () => page.url.pathname,
      getLocale: () => page.params.locale,
    })
  );
</script>
```

Components then call `getAppNavigation()`. It throws if no navigation was set higher up the tree.

## Hooks

Hooks are plain functions that use runes. Call them during component init.

| Hook | What it does |
|---|---|
| `use-app-hotkeys.svelte.ts` | `useAppHotkeys(nav)` registers the shortcuts from `config/hotkeys.ts`, including chords (`mod+k`) and two-key sequences (`g>h`). Must run inside `Sidebar.Provider` |
| `use-drawer-history.svelte.ts` | `useDrawerHistory(isOpen, onOpenChange)` pushes a history entry while a drawer or dialog is open, so the back button closes it |
| `use-language-switcher.svelte.ts` | `useLanguageSwitcher()` returns `locale`, `currentConfig`, `isPending` and `changeLanguage()` |
| `use-mounted.svelte.ts` | `useMounted()` returns an object whose `current` is `true` after mount (false during SSR) |
| `use-theme-transition.svelte.ts` | `useThemeTransition()` and `handleThemeChange()` switch light, dark and system mode with a circular View Transitions reveal. Falls back to an instant switch under reduced motion |

## Stores

Stores are classes with `$state` fields, exported as single instances. They work in any component without a provider.

| Store | Export | State |
|---|---|---|
| `sidebar-store.svelte.ts` | `sidebarStore` | Sidebar variant (`sidebar`, `floating` or `inset`), saved to `localStorage` |
| `theme-store.svelte.ts` | `themeStore`, `applyTheme` | Selected color theme and theme list sort order, saved to `localStorage`. Applies the theme as `data-theme` on `<html>` |
| `command-palette-store.svelte.ts` | `commandPaletteStore` | Command palette open/closed |
| `hotkeys-store.svelte.ts` | `hotkeysDialogStore` | Hotkeys dialog open/closed |
| `profile-drawer-store.svelte.ts` | `profileDrawerStore` | Profile drawer open/closed |

The sidebar's own open/collapsed state is not in `sidebarStore`. It belongs to the `Sidebar` component in `packages/ui`.

### Persisted state

`lib/persisted-state.svelte.ts` exports `PersistedState`, the class behind the two saved stores. It stores values in `localStorage` as `{"state": {...}, "version": 0}`, the format the old Zustand `persist` middleware used, so existing saved settings keep working. The inline script in each app's `app.html` reads `theme-storage` before first paint to avoid a flash of the wrong theme.

It is safe during SSR (it only holds the defaults there), merges saved values over the defaults, and picks up changes from other tabs through the `storage` event. Always write through `set()`. Changing `current` directly is not saved.

```ts
import { PersistedState } from "@workspace/core/lib/persisted-state.svelte";

class FooStore {
  #persisted = new PersistedState("foo-storage", { size: "md" as "sm" | "md" });

  get size() {
    return this.#persisted.current.size;
  }

  setSize = (size: "sm" | "md") => this.#persisted.set({ size });
}

export const fooStore = new FooStore();
```

## Configuration

| File | What it defines |
|---|---|
| `hotkeys.ts` | `hotkeys`: shortcut definitions (`id`, `keys`, `translationKey`, `category`) |
| `navigation.ts` | `navigationData`: user, main, mobile, profile and secondary navigation, and projects |
| `notifications.ts` | `notifications`: sample items for the notification center |
| `site.ts` | `siteConfig`: app name, owner, headline, description, install command and links |
| `themes.ts` | `themes` and the `Themes` type: the theme registry (40+ color schemes) with light and dark preview palettes |

Navigation and hotkey entries hold a `translationKey`, not display text. Components turn it into a message with `scoped()` from `@workspace/i18n`.

## Utilities

| File | What it provides |
|---|---|
| `utils.ts` | `fetchLatestGithubVersion()` fetches the latest release tag. `formatHotkeyDisplay()` builds platform-aware hotkey labels (⌘ on Mac, Ctrl elsewhere) |

## Platform code

Core may call Tauri, but only behind a runtime check. `greet.svelte` and `titlebar.svelte` import `isTauri()` from `@tauri-apps/api/core` and fall back to web behavior (or render nothing) outside Tauri. Follow the same pattern for any new native call, so the web app keeps working.

## Exports

Wildcard exports in `package.json`. No barrel files.

```json title="packages/core/package.json (exports)"
{
  "./components/*": "./src/components/*",
  "./pages/*": "./src/pages/*",
  "./lib/*": "./src/lib/*.ts",
  "./hooks/*": "./src/hooks/*.ts",
  "./stores/*": "./src/stores/*.ts",
  "./config/*": "./src/config/*.ts"
}
```

Components and pages are imported with their `.svelte` extension. For `.ts` files the extension is added by the export map, so a `.svelte.ts` file is imported as `<name>.svelte`:

```ts
import AppLayout from "@workspace/core/components/layout/app-layout.svelte";
import HomePage from "@workspace/core/pages/home-page.svelte";
import { themeStore } from "@workspace/core/stores/theme-store.svelte";
import { useMounted } from "@workspace/core/hooks/use-mounted.svelte";
import { siteConfig } from "@workspace/core/config/site";
```

<Callout type="info">
Direct path imports (no barrel index). Each import pulls in only the file it names.
</Callout>

## Dependency Flow

```mermaid
graph LR
  core["@workspace/core"] --> ui["@workspace/ui"]
  core --> i18n["@workspace/i18n"]
```

<Callout type="warn">
`ui` must never import from `core`. The dependency flow is one-directional: `core → ui`. This prevents circular dependencies and keeps the design system independent.
</Callout>
