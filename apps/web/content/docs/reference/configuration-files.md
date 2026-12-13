---
title: Configuration Files
description: Reference for all configuration files, turbo.json, tauri.conf.json, vite.config, and shared configs.
icon: FileCode
---

<script lang="ts">
  import { Callout } from "/src/lib/docs/components/index.ts";
</script>

Paths are relative to the repo root.

## Workspace

| File | Purpose |
|---|---|
| `package.json` | Root scripts (`dev`, `build`, `check`, `shadcn`, `tauri`, ...), shared dev tools, the pinned pnpm version and the Node.js engine (`>=22`). |
| `pnpm-workspace.yaml` | Declares the workspaces: `apps/*` and `packages/*`. |
| `turbo.json` | Turborepo tasks. `build` and `typecheck` run dependencies first (`^build`, `^typecheck`); `dev` and `clean` are never cached. |
| `biome.jsonc` | Lint and format rules. Extends the Ultracite presets `ultracite/biome/core` and `ultracite/biome/svelte`, with relaxed rules for `packages/ui/src/components/**` and `.svelte` files. |
| `.vscode/settings.json` | Sets Biome as the formatter and runs its fixes on save. |

## TypeScript

| File | Purpose |
|---|---|
| `packages/typescript-config/base.json` | Strict base preset: `ES2022`, `NodeNext` modules, `noUncheckedIndexedAccess`. |
| `packages/typescript-config/svelte-library.json` | Preset for the Svelte packages (`ui`, `core`, `i18n`, `3d`): `Bundler` resolution, `noEmit`, `verbatimModuleSyntax`. |
| `tsconfig.json` | Root config, extends `base.json`. |
| `apps/web/tsconfig.json`, `apps/native/tsconfig.json` | Extend `$app/tsconfig`, the config SvelteKit generates in `.svelte-kit`. |
| `packages/*/tsconfig.json` | Each package extends one of the presets above. |

## Apps

SvelteKit 3 keeps its options inside `vite.config.ts`. There is no `svelte.config.js`.

| File | Purpose |
|---|---|
| `apps/web/vite.config.ts` | Web app: `@sveltejs/adapter-cloudflare`, Tailwind, the mdsvex plugin for `.md` docs, runes mode for project files, dev port 3001. |
| `apps/web/mdsvex.config.ts` | Markdown options for the docs: heading ids, Shiki highlighting, code block headers, Mermaid blocks. |
| `apps/web/src/hooks.server.ts` | Redirects paths without a locale and sets the request locale for SSR. |
| `apps/native/vite.config.ts` | Native frontend: `@sveltejs/adapter-static` writing to `dist` with an `index.html` fallback, dev port 3000 (`strictPort`), `TAURI_DEV_HOST` for mobile dev. |
| `apps/*/src/app.html` | Page shell. Includes the inline script that applies the saved theme before first paint. |
| `apps/*/src/params.ts` | The `locale` route matcher used by `[locale=locale]`. |
| `apps/web/content/docs/**/meta.json` | Docs sidebar: section title, icon and page order. |

## Tauri

| File | Purpose |
|---|---|
| `apps/native/src-tauri/tauri.conf.json` | App name, version and identifier (`com.sveltyzer.app`), dev and build commands, `devUrl` (`http://localhost:3000`), `frontendDist` (`../dist`), window size, and bundle icons. The window has `decorations: false` because the app draws its own titlebar. |
| `apps/native/src-tauri/tauri.macos.conf.json` | macOS override: native decorations with an overlay titlebar. |
| `apps/native/src-tauri/capabilities/default.json` | Permissions for the main window: core defaults, the opener plugin, and window drag, minimize, maximize and close. |
| `apps/native/src-tauri/Cargo.toml` | Rust crate and its dependencies. |

## Shared packages

| File | Purpose |
|---|---|
| `packages/core/src/config/site.ts` | `siteConfig`: name, headline, description, install command and links (website, GitHub, issues, changelog). |
| `packages/core/src/config/themes.ts` | The `Themes` union and the `themes` list with preview palettes. See [Theming](/docs/guides/theming). |
| `packages/core/src/config/navigation.ts` | `navigationData`: main, secondary, project, mobile and profile menus, with icons and translation keys. |
| `packages/core/src/config/hotkeys.ts` | Keyboard shortcuts (`mod+k` for the command palette, and so on). |
| `packages/core/src/config/notifications.ts` | Demo items for the notification center. |
| `packages/ui/src/styles/globals.css` | Tailwind entry point, `@source` paths, the default theme and the `@theme inline` token mapping. |
| `packages/ui/src/styles/themes.css` | All other color themes, keyed by `data-theme`. |
| `packages/i18n/project.inlang/settings.json` | Paraglide project: base locale, locale list, and the message file path `./src/messages/{locale}.json`. |
| `packages/cli/tsup.config.ts` | Bundles the `create-sveltyzer` CLI to ESM and injects its version. |

<Callout type="warn" title="No components.json">
  `packages/ui` has no `components.json` at the moment. shadcn-svelte needs one before `pnpm shadcn add` works. See [Adding UI Components](/docs/guides/adding-ui-components).
</Callout>

## Release and CI

| File | Purpose |
|---|---|
| `release-please-config.json` | Release Please setup: one release for the root (which also bumps the version in the app and package manifests, `tauri.conf.json` and `Cargo.toml`) and a separate one for `packages/cli`. Also sets the changelog sections. |
| `.release-please-manifest.json` | Current version of each release: the root and `packages/cli`. |
| `.github/workflows/ci.yml` | Runs `pnpm check`, `pnpm typecheck` and `pnpm build` on pull requests to `master`. |
| `.github/workflows/release.yml` | Runs Release Please on pushes to `master`. |
| `.github/workflows/build-apps.yml` | Manual build of the release apps; calls `build-desktop.yml`, `build-split-apk.yml` and `build-universal-apk.yml`. |
| `.github/workflows/publish-cli.yml` | Publishes the CLI to npm when a release is published. |

<Callout type="info">
  Don't edit the release files or workflows without a reason. Release Please parses Conventional Commit messages, and a broken config stops releases.
</Callout>
