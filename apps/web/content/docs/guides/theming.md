---
title: Theming & Customization
description: Theme system, 42 built-in themes, sidebar variants, and how to customize the UI.
icon: Palette
---

<script lang="ts">
  import { Callout, Files, Folder, File, Steps, Step } from "/src/lib/docs/components/index.ts";
</script>

Theming has two separate parts. The *color theme* picks a palette (Sveltyzer, Catppuccin, Supabase, and so on). The *mode* picks light, dark, or system. Any theme works in either mode.

## Where things live

<Files>
  <Folder name="packages" defaultOpen>
    <Folder name="ui/src/styles" defaultOpen>
      <File name="globals.css" />
      <File name="themes.css" />
      <File name="shadcn-svelte.css" />
    </Folder>
    <Folder name="core/src" defaultOpen>
      <File name="config/themes.ts" />
      <File name="stores/theme-store.svelte.ts" />
      <File name="stores/sidebar-store.svelte.ts" />
      <File name="hooks/use-theme-transition.svelte.ts" />
    </Folder>
  </Folder>
</Files>

| File | Role |
|---|---|
| `globals.css` | Default theme on `:root` and `.dark`, the Tailwind `@theme inline` mapping, base styles |
| `themes.css` | Every other theme, as `html[data-theme="..."]` and `html[data-theme="..."].dark` blocks |
| `config/themes.ts` | The `Themes` union and the `themes` list shown in the picker and command palette |
| `theme-store.svelte.ts` | Saves the selected theme and applies it to `<html>` |
| `use-theme-transition.svelte.ts` | Switches light/dark/system with a circular reveal |

## How a theme is applied

Every theme is a set of CSS custom properties: `--background`, `--foreground`, `--primary`, `--sidebar`, `--chart-1` to `--chart-5`, `--radius`, fonts and shadows. `globals.css` maps them to Tailwind colors in `@theme inline`, so `bg-primary` or `text-muted-foreground` follow whatever theme is active.

The default theme ("Sveltyzer") has no `data-theme` attribute. Its values sit on `:root` and `.dark` in `globals.css`. Every other theme is selected by the `data-theme` attribute on `<html>`:

```css title="packages/ui/src/styles/themes.css"
html[data-theme="amber-minimal"] {
  --background: oklch(1 0 0);
  --primary: oklch(0.7686 0.1647 70.0804);
  /* ... */
}

html[data-theme="amber-minimal"].dark {
  --background: oklch(0.2046 0 0);
  /* ... */
}
```

`themeStore` in `packages/core/src/stores/theme-store.svelte.ts` holds the choice. It saves it to localStorage under `theme-storage` and calls `applyTheme()`, which sets `data-theme` (or removes it for `default`). It also passes the value to mode-watcher's `setTheme`, because `<ModeWatcher />` writes `data-theme` too and would otherwise reset it.

```ts
import { themeStore } from "@workspace/core/stores/theme-store.svelte";

themeStore.setSelectedTheme("catppuccin");
themeStore.selectedTheme; // "catppuccin", reactive in components
```

To avoid a flash of the wrong theme, `app.html` in both apps reads `theme-storage` with an inline script and sets `data-theme` before first paint.

## Light, dark and system

Mode is handled by [mode-watcher](https://mode-watcher.svecosystem.com). Both root layouts render `<ModeWatcher defaultMode="light" />`, which toggles the `dark` class on `<html>`. Tailwind's `dark:` variant is defined in `globals.css` as `@custom-variant dark (&:is(.dark *));`.

The mode buttons in settings call `handleThemeChange` from `useThemeTransition()`. When the browser supports the View Transitions API and reduced motion is off, the new mode is revealed as a circle that grows from the click point. Otherwise it switches at once.

```ts
import { useThemeTransition } from "@workspace/core/hooks/use-theme-transition.svelte";

const themeState = useThemeTransition();
themeState.handleThemeChange("dark", event);
themeState.resolvedTheme; // "light" or "dark"
```

## Where users pick a theme

- *Settings page*: `themes-list.svelte` shows every theme as a `theme-card.svelte` with five swatches, plus search and A-Z sorting.
- *Command palette* (`mod+k`): a Themes group lists every theme with its swatches.

Both read from the `themes` array in `config/themes.ts`.

## Adding a theme

<Steps>
  <Step>
    ### Add the CSS
    Add two blocks to `packages/ui/src/styles/themes.css`, one for light and one for dark. Copy an existing theme and change the values. Define the same variables the other themes do, or some components fall back to the default palette.
    ```css
    html[data-theme="my-theme"] { /* light values */ }
    html[data-theme="my-theme"].dark { /* dark values */ }
    ```
  </Step>
  <Step>
    ### Register it
    In `packages/core/src/config/themes.ts`, add `"my-theme"` to the `Themes` union and an entry to the `themes` array:
    ```ts
    {
      name: "my-theme",
      label: "My Theme",
      lightPalette: ["#...", "#...", "#...", "#...", "#..."],
      darkPalette: ["#...", "#...", "#...", "#...", "#..."],
    },
    ```
    The five palette colors are only used for the preview swatches, in this order: primary, secondary, accent, muted, background.
  </Step>
  <Step>
    ### Check it
    Run `pnpm dev`, open settings, pick the theme, and switch between light and dark.
  </Step>
</Steps>

<Callout type="info">
  `name` must match the `data-theme` value in the CSS exactly. Theme names that are not in `themes.css` silently show the default palette.
</Callout>

To change the default look itself, edit the `:root` and `.dark` blocks in `globals.css`. The `--svz-*` tokens there are the base values, and the shadcn variables are mapped onto them.

## Sidebar variants

The dashboard sidebar has three variants: `sidebar`, `floating` and `inset`. `sidebarStore` in `packages/core/src/stores/sidebar-store.svelte.ts` saves the choice under `sidebar-storage` (default `sidebar`), and `app-sidebar.svelte` passes it to the `Sidebar` component as `variant`.

```ts
import { sidebarStore } from "@workspace/core/stores/sidebar-store.svelte";

sidebarStore.setVariant("inset");
```

Users change it in settings (`sidebar-variant-card.svelte`) or from the command palette on desktop-sized screens.
