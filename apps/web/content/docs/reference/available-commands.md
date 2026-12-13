---
title: Available Commands
description: Complete list of all CLI commands for development, building, linting, and deployment.
icon: Terminal
---

<script lang="ts">
  import { Callout } from "/src/lib/docs/components/index.ts";
</script>

Run every command from the repo root. Root scripts go through Turborepo or pnpm's `--filter`, so you never need to `cd` into a package.

<Callout type="info">
  This repo uses pnpm only. Don't use npm or yarn inside it.
</Callout>

## Development

| Command | What it does |
|---|---|
| `pnpm install` | Installs all workspaces. Also compiles the i18n messages and runs `svelte-kit sync` in both apps (their `prepare` scripts). |
| `pnpm dev` | Runs `turbo dev`: the web dev server, the native frontend dev server, the i18n compiler in watch mode, and the CLI in watch mode. |
| `pnpm web dev` | Web app only, on port 3001. |
| `pnpm tauri dev` | Desktop app: starts the native frontend on port 3000 and opens the Tauri window. |
| `pnpm tauri android dev` | Android app on an emulator or device. |
| `pnpm tauri ios dev` | iOS app on a simulator or device (macOS only). |

<Callout type="warn">
  `pnpm dev` starts the native frontend on port 3000 but does not open a Tauri window. `pnpm tauri dev` starts its own copy on the same port (`--strictPort`), so stop `pnpm dev` first or run `pnpm web dev` next to it.
</Callout>

## Quality checks

CI runs `pnpm check`, `pnpm typecheck` and `pnpm build` on every pull request.

| Command | What it does |
|---|---|
| `pnpm check` | Lints and checks formatting with Ultracite (Biome). Changes nothing. |
| `pnpm fix` | Same checks, then applies fixes and formatting. |
| `pnpm typecheck` | Runs `turbo typecheck`: `svelte-check` in the apps and packages, `tsc --noEmit` in the CLI. |

## Building

| Command | What it does |
|---|---|
| `pnpm build` | Runs `turbo build` for every workspace that has a build script. |
| `pnpm web build` | Builds the web app only (`vite build`). |
| `pnpm web preview` | Serves the last web build locally. |
| `pnpm tauri build` | Builds the desktop app for the current OS. Runs the native `build` script first. |
| `pnpm tauri android build` | Builds the Android `.apk` and `.aab`. See [Android](/docs/deployment/android) for signing and `--debug`. |
| `pnpm tauri ios build` | Builds the iOS app (needs a provisioning profile). |

## Maintenance

| Command | What it does |
|---|---|
| `pnpm clean` | Runs `turbo run clean`: removes `.turbo`, `.svelte-kit`, build output, `src-tauri/target`, the CLI `dist` and the compiled i18n messages. |
| `pnpm shadcn add <name>` | Adds a shadcn-svelte component to `packages/ui`. See [Adding UI Components](/docs/guides/adding-ui-components). |
| `pnpm deps:check` | Lists outdated dependencies in every workspace (`taze -r`). |
| `pnpm deps:update` | Updates dependencies interactively and writes the changes (`taze -r -w -i -I`). |

## Package scripts

These are run with `pnpm --filter <package> <script>`. Most of them are already covered by the root commands above.

| Package | Scripts |
|---|---|
| `web` | `dev`, `build`, `preview`, `typecheck`, `clean` |
| `native` | `dev`, `build`, `preview`, `tauri`, `typecheck`, `clean` |
| `@workspace/i18n` | `compile` (and `build`) compiles the messages once; `dev` watches them; `typecheck`, `clean` |
| `@workspace/ui` | `shadcn`, `typecheck`, `clean` |
| `@workspace/core`, `@workspace/3d` | `typecheck`, `clean` |
| `create-sveltyzer` | `build` (tsup), `dev` (tsup watch), `start`, `test` (Vitest), `typecheck`, `clean` |

Some useful ones:

```bash
pnpm --filter @workspace/i18n compile   # rebuild messages after editing the JSON
pnpm --filter create-sveltyzer test     # run the CLI tests
pnpm --filter create-sveltyzer build    # build the CLI into packages/cli/dist
pnpm turbo build --filter=web           # web app plus the packages it depends on
```

The shortcuts `pnpm web <script>` and `pnpm tauri <args>` are the same as `pnpm --filter web <script>` and `pnpm --filter native tauri <args>`.
