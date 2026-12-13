---
title: Tech Stack
description: Technologies, versions, and the reasoning behind each choice.
icon: Layers
---

Versions below come from the workspace `package.json` files on the `svelte-port` branch.

## Web

| Technology | Version | Role |
|---|---|---|
| [SvelteKit](https://svelte.dev/docs/kit) | 3.5 | Routing, SSR for web, static SPA build for native |
| [Svelte](https://svelte.dev) | 5.61 | UI rendering with runes (`$state`, `$derived`, `$effect`) |
| [Vite](https://vite.dev) | 8.4 | Dev server and bundler (Rolldown) |
| [TypeScript](https://www.typescriptlang.org) | 6.0 | Strict type safety across every package |

SvelteKit handles both sides of this stack. The web app uses `@sveltejs/adapter-auto` with SSR. The native app uses `@sveltejs/adapter-static` with `ssr = false` and an `index.html` fallback, producing a static SPA that Tauri loads into a webview. SvelteKit 3 keeps its config inside `vite.config.ts`; there is no `svelte.config.js`.

## Native

| Technology | Version | Role |
|---|---|---|
| [Tauri](https://tauri.app) | 2 | Desktop and mobile runtime (Rust core + system webview) |
| [Rust](https://www.rust-lang.org) | stable | Native backend, IPC commands |
| [serde](https://serde.rs) | 1 | JSON serialization for IPC payloads |

Tauri delegates rendering to the OS-native webview instead of bundling Chromium, significantly reducing the final binary footprint.

## Styling and UI

| Technology | Version | Role |
|---|---|---|
| [Tailwind CSS](https://tailwindcss.com) | 4.3 | Utility-first CSS with `@theme` and native CSS variables |
| [shadcn-svelte](https://shadcn-svelte.com) | latest | Copy-in components that live in `packages/ui` |
| [bits-ui](https://bits-ui.com) | 2.24 | Accessible, unstyled primitives (dialog, dropdown menu, select, command, and more) |
| [tailwind-variants](https://www.tailwind-variants.org) | 3.3 | Component variants |
| [Lucide](https://lucide.dev) (`@lucide/svelte`) | 1.91 | Icon set |
| [svelte-sonner](https://github.com/wobsoriano/svelte-sonner) | 1.2 | Toast notifications |
| [svaul](https://github.com/harshmandan/svaul) | latest | Drawer component (runes-native) |

The command palette (⌘K) uses the bits-ui `Command` component. Landing page animations use plain CSS and `IntersectionObserver`, with a reduced-motion check. Themes are pure CSS custom properties scoped by `data-theme` attributes, which drives the dynamic theme architecture.

## State

| Technology | Version | Role |
|---|---|---|
| Svelte runes stores | — | Client state (`*.svelte.ts` stores for theme, sidebar, hotkeys, command palette) persisted to localStorage |
| [mode-watcher](https://mode-watcher.svecosystem.com) | 1.1 | Light/dark/system mode switching |
| [runed](https://runed.dev) | 0.38 | Runes utilities |

## Internationalization

| Technology | Version | Role |
|---|---|---|
| `@workspace/i18n` | — | Built-in runes-based runtime: 10 locales, JSON messages, locale routing helpers (`localizePath`, `stripLocale`, `negotiateLocale`) |

Both apps share the same locale config and messages. Web routes live under `/[locale]/...`. A move to [Paraglide JS](https://inlang.com/m/gerre34r/library-inlang-paraglideJs) compiled from the same JSON files is planned.

## 3D (optional)

| Technology | Version | Role |
|---|---|---|
| [Threlte](https://threlte.xyz) | 8 | Svelte bindings for three.js, in the optional `packages/3d` |
| [three.js](https://threejs.org) | 0.187 | WebGL rendering |

Apps that never import `@workspace/3d` ship no three.js. When they do, it loads as a separate chunk the first time a viewport appears.

## PWA

The web app uses SvelteKit's built-in `src/service-worker.ts` for precaching and offline support (no extra PWA plugin).

## Documentation

| Technology | Version | Role |
|---|---|---|
| [mdsvex](https://mdsvex.pngwn.io) | 1.2 | Markdown pages compiled to Svelte components |
| [Shiki](https://shiki.style) | 4.6 | Build-time syntax highlighting (light and dark themes) |
| [Mermaid](https://mermaid.js.org) | 11 | Diagrams, rendered in the browser and following light/dark mode |

## Infrastructure

| Technology | Version | Role |
|---|---|---|
| [Turborepo](https://turborepo.dev/) | 2.11 | Monorepo task orchestration with dependency-aware caching |
| [pnpm](https://pnpm.io) | 10 | Package manager (workspaces, strict hoisting) |
| [Biome](https://biomejs.dev) | 2.4 | Fast code formatting and linting (via Ultracite preset) |
| [svelte-check](https://github.com/sveltejs/language-tools) | 4.8 | Type checking for `.svelte` and `.ts` files |
| [GitHub Actions](https://github.com/features/actions) | — | CI/CD (PR checks, desktop/Android builds) |
| [Release Please](https://github.com/googleapis/release-please) | — | Conventional Commits-based versioning and changelogs |

## CLI

| Technology | Version | Role |
|---|---|---|
| [Commander](https://github.com/tj/commander.js) | 15 | Argument parsing |
| [@clack/prompts](https://github.com/bombshell-dev/clack) | 1.8 | Interactive prompts |
| [giget](https://github.com/unjs/giget) | 3.3 | Downloads the latest source from GitHub |
| [tsup](https://github.com/egoist/tsup) | 8 | Bundles the CLI to a single file |

The scaffolding CLI is independently versioned and published to npm. It is still the Catalyzer CLI (`create-catalyzer`); the Svelte version, `create-sveltyzer` with an "include 3D?" prompt, is ported last.
