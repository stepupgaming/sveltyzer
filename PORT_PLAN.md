# Sveltyzer port plan

Sveltyzer is a fork of [catalyzer](https://github.com/odest/catalyzer) (MIT): one codebase for web, desktop and mobile, rebuilt on Svelte.
Work happens on the `svelte-port` branch. `upstream` points at the original repo.

## Stack swaps

| Catalyzer (React)              | Sveltyzer (Svelte)                                  |
| ------------------------------ | --------------------------------------------------- |
| Next.js 16 (app router)        | SvelteKit 3 + Svelte 5 (runes)                      |
| Next static export for Tauri   | `adapter-static`, `ssr = false`, fallback page      |
| shadcn/ui on Radix             | shadcn-svelte on **bits-ui**                        |
| lucide-react                   | `@lucide/svelte`                                    |
| next-themes                    | `mode-watcher`                                      |
| sonner                         | `svelte-sonner`                                     |
| vaul (drawer)                  | `vaul-svelte`                                       |
| cmdk                           | bits-ui Command (via shadcn-svelte)                 |
| zustand + persist              | `.svelte.ts` rune stores saved to localStorage      |
| react-hotkeys-hook             | small keydown helper in core                        |
| motion                         | Svelte transitions / CSS                            |
| next-intl                      | small runes-based i18n reading the same JSON files  |
| fumadocs (MDX)                 | mdsvex + our own docs layout                        |
| serwist (PWA)                  | later: `@vite-pwa/sveltekit`                        |
| Tailwind 4 via PostCSS         | Tailwind 4 via `@tailwindcss/vite`                  |
| (none)                         | **Threlte** 3D, as optional `packages/3d`           |

The Tauri Rust side (`apps/native/src-tauri`) stays as it is. Only the dev URL, port and `frontendDist` change.

## Packages

- `packages/ui`: shadcn-svelte components, `cn()` helper, `globals.css` and `themes.css` (the theme CSS is kept unchanged), landing effects, SVG logos.
- `packages/i18n`: the same 10 locale JSON files, plus a `t()` / locale store and locale routing helpers.
- `packages/core`: shared app shell (sidebar, header, mobile nav, command palette, hotkeys, profile drawer, notifications), settings (language, mode, sidebar variant, themes), pages, stores and config.
- `packages/3d`: Threlte scene components and a demo page. Apps that don't import it don't pay for it.
- `packages/cli`: the `create-sveltyzer` scaffolder. It gets an "include 3D?" prompt. Ported last.

## Apps

- `apps/native`: SvelteKit SPA for Tauri, with routes `/[locale]/home`, `/dashboard/{overview,analytics,reports}`, `/settings` and `/3d`.
- `apps/web`: SvelteKit site with a landing page, download page, docs (mdsvex), the same app routes, and `/api/greet`.

## Order

1. Branch, workspace config, Biome/TS settings for Svelte
2. `packages/ui`
3. `packages/i18n` + `packages/core`
4. `apps/native` (+ Tauri config)
5. `apps/web` (landing, download, docs, API)
6. `packages/3d` (Threlte)
7. Build, `svelte-check`, run in the browser and in Tauri
8. Later: CLI, PWA, docs rewrite for Svelte

## Parked

- **gpuix-svelte** (native GPUI desktop target): no DOM and no WebGL, so no bits-ui or Threlte, and no mobile build. It would be an opt-in extra target with its own components, added after the main port works.
