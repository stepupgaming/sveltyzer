# Sveltyzer port plan

Sveltyzer is a fork of [catalyzer](https://github.com/odest/catalyzer) (MIT). It keeps one codebase for web, Tauri desktop and Tauri mobile, rebuilt on SvelteKit 3 + Svelte 5.
Work happens on the `svelte-port` branch, and `upstream` points at the original repo.

## Rules for all code

- **Svelte 5 runes only.** Use `$state`, `$derived`, `$effect` and `$props`. Don't use Svelte 4 `$:`, `export let` or `writable`/`readable` stores. Runes are forced on for app code in `vite.config.ts`.
- **SvelteKit 3 config lives in `vite.config.ts`** (`sveltekit({ adapter, extensions, preprocess, compilerOptions })`). There is no `svelte.config.js`. Vite 8 bundles with Rolldown.
- **App-local imports use Node subpath imports:** `#lib` and `#lib/*` map to `./src/lib/*` through `"imports"` in each app's `package.json`. Don't use the deprecated `$lib` alias.
- **Workspace packages import each other through `exports`** (`@workspace/ui/components/button`). Inside a package, use relative imports.
- **Route params use SvelteKit 3's single `src/params.ts`** with `defineParams({ locale })`. The old `src/params/<name>.ts` files no longer work.
- **SSR safety.** Guard every `window`, `document` and `localStorage` access with `typeof window !== "undefined"`. Prerender and the web SSR build must never crash. Module-level stores are client preference stores: on the server they only ever hold defaults.
- **Persisted state** follows `packages/core/src/lib/persisted-state.svelte.ts`: a rune class that is saved to localStorage under a fixed key in the `{ "state": {...}, "version": 0 }` shape, kept for compatibility with catalyzer's zustand data and the `app.html` theme script.
- **Tailwind v4 via `@tailwindcss/vite`** (no PostCSS config). `packages/ui/src/styles/globals.css` lists every package in `@source`.

## Stack swaps

| Catalyzer (React)            | Sveltyzer (Svelte)                                                           |
| ---------------------------- | ---------------------------------------------------------------------------- |
| Next.js 16 (app router)      | SvelteKit 3 + Svelte 5 (runes), Vite 8 / Rolldown                            |
| Next static export for Tauri | `@sveltejs/adapter-static`, `ssr = false`, `fallback: "index.html"` (SPA)    |
| shadcn/ui on Radix           | shadcn-svelte (vega style) on **bits-ui**                                    |
| vaul (drawer)                | **`@harshmandan/svaul`** (runes-native, zero deps), behind the shadcn-style `Drawer.*` API. **Not vaul-svelte.** |
| cmdk                         | bits-ui Command (via shadcn-svelte)                                          |
| lucide-react                 | `@lucide/svelte`                                                             |
| next-themes                  | `mode-watcher`                                                               |
| sonner                       | `svelte-sonner`                                                              |
| zustand + persist            | `.svelte.ts` rune store classes (`PersistedState`)                          |
| react-hotkeys-hook           | small keydown helper in core (runed where useful)                            |
| motion                       | Svelte transitions, `svelte/motion`, CSS                                     |
| next-intl                    | **Paraglide JS** (`@inlang/paraglide-js`) compiled from the same JSON files (see i18n below) |
| fumadocs (MDX)               | mdsvex + shiki, **if mdsvex works under Vite 8**; otherwise `marked` + `shiki` at build time |
| serwist (PWA)                | SvelteKit's built-in `src/service-worker.ts` (no `@vite-pwa/sveltekit`)      |
| (none)                       | **Threlte 8** 3D in optional `packages/3d`, one persistent canvas            |

The Tauri Rust side (`apps/native/src-tauri`) stays as it is. Only names change (crate `sveltyzer`, id `com.sveltyzer.app`).

## Packages

- **`packages/ui`:** shadcn-svelte components (`src/components/<name>/index.ts`), the `cn()` helper, the `is-mobile` hook, `globals.css` with catalyzer's 40+ OKLCh themes (`themes.css`, unchanged), landing effects and SVG logos.
- **`packages/i18n`:** 10 locales compiled by Paraglide (`m.*()`), plus locale routing helpers (`localizePath`, `stripLocale`, `negotiateLocale`).
- **`packages/core`:** the shared app shell (sidebar, header, mobile nav, command palette, hotkeys, profile drawer, notifications), settings (language, mode, sidebar variant, themes), pages, stores and config. It talks to the host app's router only through `AppNavigation` (`lib/app-navigation.ts`), so it has no `$app/*` imports.
- **`packages/3d`:** Threlte scenes (see below). Apps that never import it ship no three.js.
- **`packages/cli`:** the `create-sveltyzer` scaffolder, with an "include 3D?" prompt. It gets ported last.

## i18n

- ✅ **Paraglide JS 3.5** (`@inlang/paraglide-js` + `@inlang/plugin-message-format`, plugin loaded from `node_modules`, no CDN). `packages/i18n/project.inlang` compiles `src/messages/{locale}.json` into `src/paraglide/` (gitignored), on `pnpm install` (prepare), `build`, `typecheck` and `dev` (watch).
- Message ids are flat snake_case: `Navigation.threeD` became `navigation_three_d`. Static text uses `m.navigation_home()`; keys that live in config (nav items, mode/variant values, sort labels, notification data, the greet key from Rust) go through `scoped("navigation")(item.translationKey)`.
- Locale source: routing keeps the `/[locale=locale]/...` folders. On the client `setI18n(() => data.locale)` feeds Paraglide's `getLocale`, so `m.*()` in markup re-renders on a client-side locale switch (no reload). On the web server `hooks.server.ts` wraps `resolve` in `withLocale()` (`@workspace/i18n/server`, AsyncLocalStorage), so concurrent SSR requests stay separate. Native is client-only, so it needs nothing more.
- Adding a string: add the key to all 10 JSON files, then use `m.<id>()`; `pnpm dev` recompiles on save.

## 3D architecture (`packages/3d`)

- **One `<Canvas>` per app**, mounted once at layout level by `SceneHost`. Pages never create a Canvas. Because WebGL contexts are limited (especially in Tauri mobile and desktop WebViews), it's created lazily on the first use and then kept alive.
- Pages place `<SceneViewport scene={...} props={...}>`, which registers with a rune `sceneRegistry`. The host lays the fixed canvas over the viewport's rect, swaps the inner scene component, and stops the render loop (without disposing the context) when no viewport is on screen.
- three.js and Threlte load as a separate chunk only when a viewport first appears. In dev, `optimizeDeps.include` keeps a single three.js instance.
- Scene colors come from the theme's CSS variables (OKLCh converted to linear sRGB) and follow light/dark mode and `data-theme`.

## Apps

- **`apps/native`:** SvelteKit SPA for Tauri. Routes: `/[locale]/home`, `/dashboard/{overview,analytics,reports}`, `/settings` and `/3d`.
- **`apps/web`:** SvelteKit with SSR (adapter-auto). Landing page, download page, docs, the same app routes under `(app)`, `/api/greet`, and later a service worker.

## Order

1. ✅ Branch, workspace config, Biome (ultracite svelte preset), shared Svelte tsconfig
2. ✅ `packages/ui` on shadcn-svelte; drawer on svaul
3. ✅ i18n runtime, app skeletons, `AppNavigation` contract, `src/params.ts`, `#lib` imports
4. ✅ `packages/core`, landing + logos, docs (mdsvex runs fine under Vite 8 as a plugin), `packages/3d` (single canvas)
5. ✅ Integrate: `pnpm build`, `pnpm typecheck`, `pnpm check` all pass; web and native run in the browser; the Windows release build (`pnpm --filter native tauri build --no-bundle`, 4.4 MB exe) runs with no console errors: navigation, 3D, the Rust `greet` command and a live language switch all work
   - Still to do: new app screenshots (`apps/web/static/app-screen-*.png` still show Catalyzer), translate the /3d page copy
6. ✅ Paraglide migration
7. Service worker (offline page) with SvelteKit's built-in support
8. README / AGENTS.md / docs rewrite for the Svelte stack
9. CLI (`create-sveltyzer`) with the 3D option

## Parked

- **gpuix-svelte** (native GPUI desktop target): no DOM and no WebGL, so no bits-ui or Threlte, and no mobile build. If added, it would be an opt-in extra target with its own components, after the main port works.
