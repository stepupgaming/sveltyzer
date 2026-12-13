---
title: UI Package
description: Design system primitives, global styles, and theme infrastructure.
icon: Component
---

<script lang="ts">
  import { Callout, Tabs, Tab, Files, Folder, File } from "/src/lib/docs/components/index.ts";
</script>

The design system layer. shadcn/ui components, Tailwind themes, global styles, and the `cn()` utility. Both `apps/native` and `apps/web` consume this package for visual primitives.

## Directory Structure

<Files>
  <Folder name="packages/ui/src" defaultOpen>
    <Folder name="components" defaultOpen>
      <File name="button.tsx, card.tsx, command.tsx, dialog.tsx, drawer.tsx, tabs.tsx, ... (25+ primitives)" />
      <Folder name="landing">
        <File name="logo.svelte" />
      </Folder>
      <Folder name="svgs">
        <File name="Brand and platform SVG icons (biome, nextjs, react, tauri, windows, ...)" />
      </Folder>
    </Folder>
    <Folder name="hooks">
      <File name="use-mobile.ts" />
    </Folder>
    <Folder name="styles">
      <File name="globals.css, themes.css" />
    </Folder>
    <Folder name="lib">
      <File name="utils.ts" />
    </Folder>
  </Folder>
</Files>

## Components

<Tabs items={["Primitives", "Landing", "SVGs"]}>
  <Tab value="Primitives">

25+ shadcn/ui components (`radix-vega` style) in the root of `src/components/`:

`avatar`, `breadcrumb`, `button`, `card`, `collapsible`, `command`, `dialog`, `drawer`, `dropdown-menu`, `input`, `input-group`, `kbd`, `label`, `radio-group`, `scroll-area`, `select`, `separator`, `sheet`, `sidebar`, `skeleton`, `sonner`, `tabs`, `textarea`, `tooltip`

Most are built on Radix UI primitives. Exceptions: `card`, `input`, `breadcrumb` (native HTML), `skeleton` (CSS animation), `sidebar` (custom compound component), `command` (`cmdk`), `drawer` (`vaul`), `sonner` (toast library).

  </Tab>
  <Tab value="Landing">

`logo.svelte` is the app logo, used by the landing header, footer and hero readout. The landing sections themselves live in `apps/web/src/lib/landing/`, since only the web app shows them. They use plain CSS transitions on the design tokens, with no animation library.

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

| Hook | What it does |
|---|---|
| `use-mobile.ts` | Returns `true` below the mobile breakpoint (required by `sidebar.tsx`) |

## Utilities

| File | What it provides |
|---|---|
| `utils.ts` | `cn()` — Tailwind class merge utility (`clsx` + `tailwind-merge`) |

## Exports

Wildcard exports in `package.json`. No barrel files.

```json title="package.json (exports)"
{
  "./globals.css": "./src/styles/globals.css",
  "./postcss.config": "./postcss.config.mjs",
  "./components/*": "./src/components/*.tsx",
  "./lib/*": "./src/lib/*.ts",
  "./hooks/*": "./src/hooks/*.ts"
}
```

```tsx
// Usage
import { Button } from "@workspace/ui/components/button";
import { Sidebar } from "@workspace/ui/components/sidebar";
import { cn } from "@workspace/ui/lib/utils";
```

<Callout type="info">
Direct path imports (no barrel index). Tree-shaking works out of the box and circular dependency issues are avoided.
</Callout>

## Global Styles

```css title="packages/ui/src/styles/globals.css"
@import "tailwindcss";
@import "tw-animate-css";
@import "./themes.css";

@source "../../../../apps/**/*.{ts,tsx}";
@source "../../../core/src/**/*.{ts,tsx}";
@source "../**/*.{ts,tsx}";

@custom-variant dark (&:is(.dark *));
```

The `@source` directives tell Tailwind to scan the UI package, the core package, and all apps for class usage. Both apps import this stylesheet via `@workspace/ui/globals.css`.

<Callout type="warn">
Don't create separate Tailwind entry points in the apps. Use the shared `globals.css` so all workspaces share the same design tokens and utilities.
</Callout>
