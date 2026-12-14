<div align="center">
  <img src="https://raw.githubusercontent.com/stepupgaming/sveltyzer/master/apps/web/static/web-app-manifest-192x192.png" alt="Sveltyzer" width="96" height="96">

  <h1>Sveltyzer</h1>

  <p>
    <strong>One Svelte codebase. Native on every platform.</strong><br>
    A SvelteKit and Tauri 2 starter for web, desktop and mobile.
  </p>

[![CI](https://github.com/stepupgaming/sveltyzer/actions/workflows/ci.yml/badge.svg)](https://github.com/stepupgaming/sveltyzer/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![CLI](https://img.shields.io/npm/v/create-sveltyzer?label=CLI&color=FF3E00)](https://www.npmjs.com/package/create-sveltyzer)
[![Website](https://img.shields.io/badge/Website-live-success)](https://sveltyzer.pages.dev)
[![Docs](https://img.shields.io/badge/Docs-online-blue)](https://sveltyzer.pages.dev/en/docs)

  <br />

  <picture>
    <source srcset="https://raw.githubusercontent.com/stepupgaming/sveltyzer/master/apps/web/static/app-screen-light.webp" media="(prefers-color-scheme: light)">
    <source srcset="https://raw.githubusercontent.com/stepupgaming/sveltyzer/master/apps/web/static/app-screen-dark.webp" media="(prefers-color-scheme: dark)">
    <a href="https://sveltyzer.pages.dev" target="_blank" rel="noopener">
      <img src="https://raw.githubusercontent.com/stepupgaming/sveltyzer/master/apps/web/static/app-screen-dark.webp" alt="The Sveltyzer app showing its 3D page: a glass flask of glowing vermilion elixir boiling on a hot plate" width="800">
    </a>
  </picture>
</div>

<br>

Sveltyzer is a starting point for cross-platform apps. The same pages, components, themes and state ship as a server-rendered web app, a desktop app for Windows, macOS and Linux, and a mobile app for Android and iOS. It is a Svelte rebuild of [Catalyzer](https://github.com/odest/catalyzer) (MIT), which does the same with Next.js.

## Quick start

```bash
npm create sveltyzer@latest
```

Or with another package manager:

```bash
pnpm create sveltyzer@latest
yarn create sveltyzer@latest
bunx create-sveltyzer@latest
```

The new project uses the package manager that ran the command: its scripts, lockfile, CI workflows and docs are set up for npm, pnpm, Yarn or Bun. The CLI asks for a project name, app identifier and GitHub user, downloads the template, renames everything to match, and can set up git and install dependencies. To skip the questions:

```bash
npm create sveltyzer@latest -- --name my-app --github-user my-name --no-install
```

Then:

```bash
cd my-app
npm install    # if you skipped it
npm run dev    # web and desktop together
```

The rest of this README uses pnpm, which this repo itself uses. You need Node.js 22+ and, for native builds, Rust and the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/) for your OS.

## What's in it

- **One codebase, five targets.** `packages/core` holds the pages, stores and layout; `apps/web` and `apps/native` are thin shells around it.
- **Small native apps.** The Windows release build is a single 4.5 MB executable that uses the system webview.
- **40+ themes** in OKLCh, each with light and dark variants.
- **10 languages** that work with both SSR (web) and the static native build.
- **Design system** in `packages/ui`: shadcn-svelte components on bits-ui, styled with Tailwind CSS v4.
- **Landing page and docs.** A marketing page and a Markdown docs site (mdsvex, Shiki, Mermaid) ready for your own content.
- **Command palette** (Ctrl/Cmd+K), keyboard shortcuts and a sidebar dashboard layout.
- **Optional 3D** in `packages/3d`: Threlte scenes that load only on pages that use them.
- **Tooling:** Turborepo, strict TypeScript, Biome via Ultracite, Release Please and GitHub Actions for builds.

## Commands

```bash
pnpm dev                   # web + desktop in parallel
pnpm web dev               # web only
pnpm tauri dev             # desktop only
pnpm tauri android dev     # Android
pnpm tauri ios dev         # iOS

pnpm check                 # lint and format check
pnpm typecheck             # type check every package
pnpm build                 # production build
pnpm fix                   # fix lint and formatting
```

## Layout

```
apps/
  web/                SvelteKit (SSR): web app, landing page, docs
  native/             SvelteKit (static SPA) + Tauri 2: desktop and mobile

packages/
  core/               Shared pages, components, stores, hooks, config
  ui/                 Design system and themes
  i18n/               Translations for 10 languages
  3d/                 Optional Threlte scenes
  cli/                create-sveltyzer, the scaffolding CLI
  typescript-config/  Shared tsconfig presets
```

## Documentation

Setup, architecture, theming, i18n and deployment guides are at **[sveltyzer.pages.dev/en/docs](https://sveltyzer.pages.dev/en/docs)**.

## License

[MIT](LICENSE). Based on [Catalyzer](https://github.com/odest/catalyzer) by odest, also MIT.
