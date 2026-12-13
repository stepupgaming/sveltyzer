---
title: Overview
description: Monorepo layout, workspace graph, and Turborepo pipeline.
icon: Package
---

<script lang="ts">
  import { Callout, Files, Folder, File } from "/src/lib/docs/components/index.ts";
</script>

The root monorepo uses pnpm workspaces with Turborepo on top. It holds two apps and six packages.

## Directory Structure

```yaml title="pnpm-workspace.yaml"
packages:
  - "apps/*"
  - "packages/*"
```

Internal packages reference each other with `"workspace:*"` in `package.json`. pnpm links them to the local copy, so a change in a package shows up in both apps without publishing anything.

<Files>
  <Folder name="apps" defaultOpen>
    <Folder name="native">
      <File name="Desktop and mobile app (SvelteKit static SPA + Tauri 2)" />
    </Folder>
    <Folder name="web">
      <File name="Web app, landing page, docs site (SvelteKit with SSR + mdsvex)" />
    </Folder>
  </Folder>
  <Folder name="packages" defaultOpen>
    <Folder name="core">
      <File name="Shared app shell: pages, layout, stores, navigation, config" />
    </Folder>
    <Folder name="ui">
      <File name="Design system: shadcn-svelte components, themes, global styles" />
    </Folder>
    <Folder name="i18n">
      <File name="Locales, messages (Paraglide JS), routing helpers" />
    </Folder>
    <Folder name="3d">
      <File name="Optional 3D scenes (Threlte + three.js)" />
    </Folder>
    <Folder name="cli">
      <File name="Scaffolding CLI (create-sveltyzer)" />
    </Folder>
    <Folder name="typescript-config">
      <File name="Shared tsconfig presets (base, svelte-library)" />
    </Folder>
  </Folder>
  <File name="turbo.json" />
  <File name="pnpm-workspace.yaml" />
  <File name="package.json" />
  <File name="tsconfig.json" />
  <File name="biome.jsonc" />
</Files>

## Dependency Graph

```mermaid
graph TD
  subgraph Apps
    native["apps/native"]
    web["apps/web"]
  end

  subgraph Packages
    core["packages/core"]
    ui["packages/ui"]
    i18n["packages/i18n"]
    three["packages/3d"]
    cli["packages/cli"]
  end

  subgraph Tooling
    ts["packages/typescript-config"]
  end

  native --> core
  native --> ui
  native --> i18n
  native --> three
  web --> core
  web --> ui
  web --> i18n
  web --> three
  core --> ui
  core --> i18n
  three -.-> ui

  core -.-> ts
  ui -.-> ts
  i18n -.-> ts
  three -.-> ts
  cli -.-> ts
```

Solid arrows are runtime dependencies. Dashed arrows are dev dependencies. The shared packages extend the presets in `packages/typescript-config`, and `packages/3d` lists `@workspace/ui` as a dev dependency only. The two apps extend SvelteKit's generated `$app/tsconfig` instead of a preset.

The `cli` package does not depend on any other workspace package at runtime. It is versioned on its own and published to npm.

<Callout type="info">
`packages/3d` is optional. An app that never imports `@workspace/3d` ships no three.js.
</Callout>

## Turborepo Pipeline

```json title="turbo.json"
{
  "$schema": "https://turbo.build/schema.json",
  "ui": "tui",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "inputs": ["$TURBO_DEFAULT$", ".env*"],
      "outputs": [".svelte-kit/**", "build/**", "dist/**", ".vercel/output/**"]
    },
    "typecheck": {
      "dependsOn": ["^typecheck"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "clean": {
      "cache": false
    }
  }
}
```

| Task | Behavior |
|---|---|
| `build` | Builds dependencies first (`^build`). Caches `.svelte-kit`, `build`, `dist` and `.vercel/output` |
| `dev` | Runs the dev servers in parallel, no caching |
| `typecheck` | Type-checks dependency packages first, cacheable |
| `clean` | Removes build artifacts, not cached |

Of the shared packages, only `packages/i18n` has a `build` script. It compiles the message files with Paraglide JS, so `^build` makes sure the generated `src/paraglide` folder exists before either app builds. The apps build with `vite build`, and the CLI builds with `tsup`.

## Code Quality and Formatting

Linting and formatting do not run through Turborepo. Sveltyzer uses Biome, with the Ultracite preset, as one tool at the root.

- `biome.jsonc` at the root holds every rule. It extends `ultracite/biome/core` and `ultracite/biome/svelte`, with overrides for the generated shadcn-svelte components and for `.svelte` files.
- Workspaces need no lint config or lint dependencies of their own.
- Biome checks the whole monorepo in one pass, so there is nothing for Turborepo to cache here.

Run `pnpm check` to find issues, or `pnpm fix` to format and fix them. Type checking is separate: `pnpm typecheck` runs `svelte-check` in each Svelte package and `tsc --noEmit` in the CLI.

## Root Files

| File | Purpose |
|---|---|
| `turbo.json` | Task pipeline, caching rules |
| `pnpm-workspace.yaml` | Workspace declarations |
| `package.json` | Root scripts, devDependencies, engine constraints (Node 22 or later) |
| `tsconfig.json` | Root TypeScript config, extends `@workspace/typescript-config/base.json` |
| `biome.jsonc` | Root Biome configuration |
| `release-please-config.json` | Versioning and changelog automation |
| `.release-please-manifest.json` | Current version for each tracked package |
