---
title: Adding UI Components
description: How to add, use, and customize shadcn/ui components in the monorepo.
icon: Puzzle
---

<script lang="ts">
  import { Callout, Files, Folder, File, Steps, Step } from "/src/lib/docs/components/index.ts";
</script>

UI primitives come from [shadcn-svelte](https://shadcn-svelte.com). They are copied into `packages/ui` as source files that you own and edit. Both apps and `packages/core` import them from `@workspace/ui`.

## How the command works

The root `package.json` forwards `pnpm shadcn` to the UI package:

```json title="package.json"
"shadcn": "pnpm --filter @workspace/ui shadcn"
```

`packages/ui/package.json` runs the shadcn-svelte CLI:

```json title="packages/ui/package.json"
"shadcn": "pnpm dlx shadcn-svelte@latest"
```

So `pnpm shadcn add tooltip` at the repo root runs `shadcn-svelte@latest add tooltip` inside `packages/ui`. Always run it from the root.

<Callout type="warn" title="components.json is missing">
  shadcn-svelte reads `components.json` in the folder it runs in. `packages/ui` currently has none, so `add` will ask you to run `init` first. Run `pnpm shadcn init` once and point it at this package's layout: components in `src/components`, the `cn` helper in `src/lib/utils.ts`, and the stylesheet at `src/styles/globals.css`. Do not let it overwrite `globals.css`, which holds the theme setup.
</Callout>

## Where components land

Each component gets its own folder with an `index.ts` that re-exports its parts:

<Files>
  <Folder name="packages/ui/src" defaultOpen>
    <Folder name="components" defaultOpen>
      <Folder name="button">
        <File name="button.svelte" />
        <File name="index.ts" />
      </Folder>
      <Folder name="card">
        <File name="card.svelte, card-header.svelte, card-title.svelte, ..." />
        <File name="index.ts" />
      </Folder>
      <Folder name="landing" />
      <Folder name="svgs" />
    </Folder>
    <Folder name="lib">
      <File name="utils.ts" />
    </Folder>
    <Folder name="hooks">
      <File name="is-mobile.svelte.ts" />
    </Folder>
  </Folder>
</Files>

The package already ships these: `avatar`, `breadcrumb`, `button`, `card`, `collapsible`, `command`, `dialog`, `drawer`, `dropdown-menu`, `empty`, `input`, `input-group`, `kbd`, `label`, `popover`, `radio-group`, `scroll-area`, `select`, `separator`, `sheet`, `sidebar`, `skeleton`, `sonner`, `tabs`, `textarea`, `tooltip`.

<Callout type="info">
  `drawer` is not the shadcn-svelte version. It is built on svaul instead of vaul-svelte. Don't re-add it with the CLI, or you will replace it.
</Callout>

## Adding a component

<Steps>
  <Step>
    ### Run the CLI
    ```bash
    pnpm shadcn add switch
    ```
    New dependencies (usually `bits-ui`, already installed) go into `packages/ui/package.json`.
  </Step>
  <Step>
    ### Check the imports
    The existing components import helpers by relative path, for example `import { cn, type WithElementRef } from "../../lib/utils.js";`. `packages/ui` is not a SvelteKit app, so a `$lib/...` import in a new file will not resolve. Change it to the relative path.
  </Step>
  <Step>
    ### Format
    ```bash
    pnpm fix
    ```
    `biome.jsonc` relaxes several lint rules for `packages/ui/src/components/**`, since generated code uses patterns like compound re-exports.
  </Step>
</Steps>

No `exports` change is needed. The UI package maps every folder at once:

```json title="packages/ui/package.json"
"./components/*": "./src/components/*/index.ts"
```

## Using a component

Import from `@workspace/ui/components/<name>`. Single components export a named part; compound components are imported as a namespace.

```svelte
<script lang="ts">
  import { Button } from "@workspace/ui/components/button";
  import * as Card from "@workspace/ui/components/card";
  import { cn } from "@workspace/ui/lib/utils";
</script>

<Card.Root>
  <Card.Header>
    <Card.Title>Title</Card.Title>
  </Card.Header>
  <Card.Content>
    <Button variant="outline" size="sm">Save</Button>
  </Card.Content>
</Card.Root>
```

Tailwind scans `packages/ui`, `packages/core`, `packages/3d` and the apps through the `@source` lines in `globals.css`, so classes used anywhere in those folders are generated.

## Customizing

The files are yours, so edit them in place. A change in `packages/ui` shows up in the web app, the desktop app and the mobile apps.

- *Variants*: components like `button` define their styles with `tv()` from tailwind-variants. Add or change entries under `variants` in `button.svelte`; `ButtonVariant` and `ButtonSize` types follow.
- *Colors*: use theme tokens such as `bg-primary` or `text-muted-foreground`, not fixed colors, so the component follows every theme and dark mode. See [Theming](/docs/guides/theming).
- *One-off changes*: pass `class`. Components merge it with `cn()`, so your classes win over the defaults.
