---
title: UI Package
description: Design system primitives, global styles, and theme infrastructure.
icon: Component
---

<script lang="ts">
  import { Callout, Tabs, Tab, Files, Folder, File } from "/src/lib/docs/components/index.ts";
</script>

The design system layer. shadcn-svelte components, global styles and themes, the `cn()` helper and the `IsMobile` media query. Both apps and `packages/core` use this package for visual primitives. It has no build step: apps import its `.svelte`, `.ts` and `.css` files directly.

## Directory Structure

<Files>
  <Folder name="packages/ui/src" defaultOpen>
    <Folder name="components" defaultOpen>
      <Folder name="button">
        <File name="button.svelte" />
        <File name="index.ts" />
      </Folder>
      <File name="avatar/, card/, command/, dialog/, drawer/, sidebar/, tabs/, ... (26 primitives, one folder each)" />
      <Folder name="landing">
        <File name="logo.svelte" />
      </Folder>
      <Folder name="svgs">
        <File name="Brand and platform icons (svelte, sveltekit, tauri, windows, ...)" />
      </Folder>
    </Folder>
    <Folder name="hooks">
      <File name="is-mobile.svelte.ts" />
    </Folder>
    <Folder name="lib">
      <File name="utils.ts" />
    </Folder>
    <Folder name="styles">
      <File name="globals.css, shadcn-svelte.css, themes.css" />
    </Folder>
    <Folder name="assets">
      <File name="logo.png" />
    </Folder>
    <File name="assets.d.ts" />
  </Folder>
</Files>

## Components

<Tabs items={["Primitives", "Landing", "SVGs"]}>
  <Tab value="Primitives">

26 shadcn-svelte components, each in its own folder under `src/components/`. Every folder has an `index.ts` that exports the parts of the component.

`avatar`, `breadcrumb`, `button`, `card`, `collapsible`, `command`, `dialog`, `drawer`, `dropdown-menu`, `empty`, `input`, `input-group`, `kbd`, `label`, `popover`, `radio-group`, `scroll-area`, `select`, `separator`, `sheet`, `sidebar`, `skeleton`, `sonner`, `tabs`, `textarea`, `tooltip`

Most are built on [bits-ui](https://bits-ui.com) primitives. The exceptions:

| Component | Built on |
|---|---|
| `breadcrumb`, `button`, `card`, `empty`, `input`, `input-group`, `kbd`, `skeleton`, `textarea` | Plain HTML elements and Tailwind classes |
| `drawer` | [svaul](https://github.com/harshmandan/svaul) (`@harshmandan/svaul`) |
| `sonner` | [svelte-sonner](https://github.com/wobsoriano/svelte-sonner), following the current mode from `mode-watcher` |
| `sidebar` | A custom compound component with its own context (`useSidebar()`), using bits-ui parts inside |

Variants (`buttonVariants` and friends) use `tailwind-variants`. Icons come from `@lucide/svelte`.

  </Tab>
  <Tab value="Landing">

`logo.svelte` is the app logo. It renders `src/assets/logo.png` as an `<img>`. The landing header, footer, hero and showcase, the docs layout, the app sidebar and the desktop titlebar all use it.

The landing sections themselves live in `apps/web/src/lib/landing/`, since only the web app shows them.

  </Tab>
  <Tab value="SVGs">

Brand and platform icons as Svelte components in `components/svgs/`.

| Icon | Source |
|---|---|
| `svelte.svelte`, `sveltekit.svelte`, `vite.svelte`, `tauri.svelte`, `rust.svelte`, `turborepo.svelte`, `biome.svelte` | Tech stack logos |
| `tailwindcss.svelte`, `shadcn-svelte.svelte`, `three.svelte`, `threlte.svelte`, `github.svelte` | Library and service logos |
| `windows.svelte`, `linux.svelte`, `apple.svelte`, `android.svelte` | Platform icons |

  </Tab>
</Tabs>

## Hooks

| File | What it provides |
|---|---|
| `is-mobile.svelte.ts` | `IsMobile`, a `MediaQuery` from `svelte/reactivity`. `new IsMobile().current` is `true` below 768px. Pass another breakpoint to the constructor to change it. The sidebar uses it too |

```ts
import { IsMobile } from "@workspace/ui/hooks/is-mobile.svelte";

const isMobile = new IsMobile();
// isMobile.current is reactive in markup and $derived
```

## Utilities

| File | What it provides |
|---|---|
| `utils.ts` | `cn()`, the Tailwind class merge helper (re-exported from the `cn` package). Also the helper types `WithoutChild`, `WithoutChildren`, `WithoutChildrenOrChild` and `WithElementRef` that shadcn-svelte components use for their props |

## Exports

Wildcard exports in `package.json`. No barrel file for the package as a whole.

```json title="packages/ui/package.json (exports)"
{
  "./globals.css": "./src/styles/globals.css",
  "./components/landing/*": "./src/components/landing/*",
  "./components/svgs/*": "./src/components/svgs/*",
  "./components/*": "./src/components/*/index.ts",
  "./lib/*": "./src/lib/*.ts",
  "./hooks/*": "./src/hooks/*.ts"
}
```

A primitive is imported by its folder name, which resolves to that folder's `index.ts`. Single-part components export a named component. Compound components are imported as a namespace:

```ts
import { Button } from "@workspace/ui/components/button";
import * as Sidebar from "@workspace/ui/components/sidebar";
import * as Dialog from "@workspace/ui/components/dialog";
import Logo from "@workspace/ui/components/landing/logo.svelte";
import Github from "@workspace/ui/components/svgs/github.svelte";
import { cn } from "@workspace/ui/lib/utils";
```

```svelte
<Sidebar.Provider>
  <Sidebar.Root>...</Sidebar.Root>
  <Sidebar.Inset>...</Sidebar.Inset>
</Sidebar.Provider>
```

Landing and SVG components are imported by file name, with the `.svelte` extension.

<Callout type="info">
Each import pulls in one component folder or file, not the whole design system.
</Callout>

## Global Styles

```css title="packages/ui/src/styles/globals.css (top)"
@layer svaul;
@import "tailwindcss";
@import "tw-animate-css";
@import "./shadcn-svelte.css";
@import "./themes.css";

@source "../../../../apps/*/src/**/*.{svelte,ts,md,svx}";
@source "../../../core/src/**/*.{svelte,ts}";
@source "../../../3d/src/**/*.{svelte,ts}";
@source "../**/*.{svelte,ts}";

@custom-variant dark (&:is(.dark *));
```

The `@source` directives tell Tailwind to scan the apps (including the Markdown docs), `packages/core`, `packages/3d` and this package for class names.

| File | What it holds |
|---|---|
| `globals.css` | The default Sveltyzer theme: `--svz-*` design tokens, the shadcn variables mapped onto them for light (`:root`) and dark (`.dark`), and base styles. `--titlebar-height` starts at `0px` here |
| `shadcn-svelte.css` | Keyframes and custom variants (such as `data-open`) that the shadcn-svelte components need |
| `themes.css` | The other color themes, each scoped to a `[data-theme="..."]` selector with light and dark values |

The web app imports the stylesheet from `src/app.css` (`@import "@workspace/ui/globals.css";`). The native app imports `@workspace/ui/globals.css` in its root `+layout.svelte`. The theme picker in `packages/core` switches themes by setting `data-theme` on `<html>`. See the [Theming](/docs/guides/theming) guide for adding a theme.

<Callout type="warn">
Don't create separate Tailwind entry points in the apps. Use the shared `globals.css` so all workspaces share the same design tokens and utilities.
</Callout>

## Adding components

The root `pnpm shadcn` script runs `pnpm dlx shadcn-svelte@latest` inside `packages/ui`. See [Adding UI Components](/docs/guides/adding-ui-components).

<Callout type="warn">
`packages/ui` has no `components.json` yet, and `shadcn-svelte add` needs one to know where to write files. The guide above explains the one-time `pnpm shadcn init`. Whichever way a component arrives, keep the layout: one folder per component under `src/components/`, with an `index.ts`.
</Callout>
