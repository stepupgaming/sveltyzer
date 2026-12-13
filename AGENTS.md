# Sveltyzer

Sveltyzer is a starter template for cross-platform apps, built with SvelteKit, Svelte 5 and Tauri 2 in a pnpm monorepo. It is a port of Catalyzer (Next.js). New projects are created with `npm create sveltyzer@latest`, which downloads this repo and renames it (`packages/cli`, published as `create-sveltyzer`). The site and docs are live at https://sveltyzer.pages.dev. The web app (`apps/web`) runs with server-side rendering and a Markdown docs site (mdsvex). The native app (`apps/native`) builds the same SvelteKit code as a static SPA, which Tauri 2 loads into the system webview on Windows, macOS, Linux, Android and iOS. Both apps import their pages, stores and layout from `packages/core`, and their design system from `packages/ui`. A change to a component in `packages/ui` shows up everywhere.

The project includes 40+ OKLCh colour themes with light and dark variants, i18n for 10 languages (Paraglide JS), a command palette (Cmd+K), keyboard shortcuts and a sidebar dashboard layout. State lives in Svelte runes stores (`*.svelte.ts`) persisted to localStorage. Styling uses Tailwind CSS v4 with shadcn-svelte components built on bits-ui. `packages/3d` holds optional Threlte (three.js) scenes.

## Setup and commands

```bash
# Install: always use pnpm, never npm/yarn
pnpm install

# Development (web on :3001, native frontend on :3000)
pnpm dev

# Individual targets
pnpm web dev               # Web only (http://localhost:3001)
pnpm tauri dev             # Desktop window (stop `pnpm dev` first: both use port 3000)
pnpm tauri android dev     # Android
pnpm tauri ios dev         # iOS

# Quality gates (CI runs these on every PR)
pnpm check                 # Biome/Ultracite check
pnpm typecheck             # svelte-check / tsc across all workspaces
pnpm build                 # Full production build

# Utilities
pnpm fix                   # Auto-format and fix lint issues
pnpm clean                 # Remove build artifacts
pnpm shadcn add <name>     # Add a shadcn-svelte component to packages/ui
pnpm deps:check            # Check for outdated deps
pnpm deps:update           # Interactive update
```

All tasks are Turborepo-aware. Run them from the repo root.

## Monorepo architecture

```
apps/
  web/                SvelteKit (SSR): web app, landing page, docs
  native/             SvelteKit (static SPA) + Tauri 2: desktop and mobile

packages/
  core/               Shared pages, components, stores, hooks, config
  ui/                 Design system: shadcn-svelte components, themes, global styles (Tailwind v4)
  i18n/               Paraglide JS messages for 10 languages, compiled to src/paraglide
  3d/                 Optional Threlte scenes (loaded only where used)
  cli/                create-sveltyzer scaffolding CLI (published to npm, versioned on its own)
  typescript-config/  Shared tsconfig presets
```

Both apps import from `@workspace/core`, which uses `@workspace/ui` and `@workspace/i18n`. Keep platform-specific code out of `packages/core`; guard Tauri calls with the `@tauri-apps/api` checks already in place.

## Coding standards

- TypeScript everywhere, strict mode on. No `.js` source files in `apps/` or `packages/`.
- Formatting and linting: Ultracite (Biome). Run `pnpm fix` before committing.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `chore:` and so on). Release Please reads them to version the project and write the changelog.

## Architecture boundaries

### Do

- Add UI components to `packages/ui/src/components/` with `pnpm shadcn add <name>`. `packages/ui` has no `components.json` yet, so run `pnpm shadcn init` there once first.
- Add shared pages to `packages/core/src/pages/`, stores to `stores/`, hooks to `hooks/`.
- Add every new translation to all 10 JSON files in `packages/i18n` (de, en, es, fr, it, ja, pt, ru, tr, zh).
- Import across packages with `@workspace/*`, never relative paths.
- Export new modules through the `exports` field of the package's `package.json`.

### Do not

- Do not modify `packages/typescript-config/`, `release-please-config.json`, `.release-please-manifest.json` or `.github/workflows/` without explicit approval.
- Do not use npm or yarn. This repo uses pnpm (v10+, via corepack).
- Do not add app-specific dependencies to shared packages (`core`, `ui`, `i18n`).
- Do not add server-only code (`+page.server.ts`, `+server.ts`) to `packages/core`: it must also run in the static native build.
- Do not edit generated directories: `.svelte-kit/`, `.cloudflare/`, `.turbo/`, `build/`, `dist/`, `node_modules/`, `packages/i18n/src/paraglide/`. Edit `apps/native/src-tauri/gen/` only by hand when renaming the app.

## Config locations

| What                | Where                                              |
| ------------------- | -------------------------------------------------- |
| Site metadata       | `packages/core/src/config/site.ts`                 |
| Theme definitions   | `packages/core/src/config/themes.ts`               |
| Navigation          | `packages/core/src/config/navigation.ts`           |
| Global CSS + themes | `packages/ui/src/styles/globals.css`, `themes.css` |
| Tauri config        | `apps/native/src-tauri/tauri.conf.json`            |
| Web SvelteKit/Vite  | `apps/web/vite.config.ts`                          |
| Web hosting         | `apps/web/cloudflare.config.ts`, `deploy` script   |
| Native SvelteKit    | `apps/native/vite.config.ts`                       |
| Docs content        | `apps/web/content/docs/`                           |

## Gotchas

- `apps/native` is a static SPA (`ssr = false`). Server routes and server load functions do not run there.
- SvelteKit's config lives in `vite.config.ts`; there is no `svelte.config.js`.
- Tailwind v4 is configured in `globals.css`, not a `tailwind.config` file.
- The web app builds with `@sveltejs/adapter-cloudflare`. `pnpm deploy:web` builds it and uploads it to Cloudflare Pages.
- Squash-merge pull requests with the PR title as the commit message, so Release Please sees a linear history.

## Testing

The CLI uses Vitest: `pnpm --filter create-sveltyzer test`. Other packages have no tests yet. When you add tests, use Vitest and put `*.test.ts` files next to the code they test.

The CLI downloads the template from GitHub (`github:stepupgaming/sveltyzer#master`), so changes to the template only reach new projects once they are pushed to `master`. Test a branch with `node packages/cli/dist/index.js --name test-app --no-install --no-git -b <branch>`.

# Ultracite Code Standards

This project uses **Ultracite**, a zero-config preset that enforces strict code quality standards through automated formatting and linting.

## Quick Reference

- **Format code**: `pnpm dlx ultracite fix`
- **Check for issues**: `pnpm dlx ultracite check`
- **Diagnose setup**: `pnpm dlx ultracite doctor`

Biome (the underlying engine) provides robust linting and formatting. Most issues are automatically fixable.

---

## Core Principles

Write code that is **accessible, performant, type-safe, and maintainable**. Focus on clarity and explicit intent over brevity.

### Type Safety & Explicitness

- Use explicit types for function parameters and return values when they enhance clarity
- Prefer `unknown` over `any` when the type is genuinely unknown
- Use const assertions (`as const`) for immutable values and literal types
- Leverage TypeScript's type narrowing instead of type assertions
- Use meaningful variable names instead of magic numbers - extract constants with descriptive names

### Modern JavaScript/TypeScript

- Use arrow functions for callbacks and short functions
- Prefer `for...of` loops over `.forEach()` and indexed `for` loops
- Use optional chaining (`?.`) and nullish coalescing (`??`) for safer property access
- Prefer template literals over string concatenation
- Use destructuring for object and array assignments
- Use `const` by default, `let` only when reassignment is needed, never `var`

### Async & Promises

- Always `await` promises in async functions - don't forget to use the return value
- Use `async/await` syntax instead of promise chains for better readability
- Handle errors appropriately in async code with try-catch blocks
- Don't use async functions as Promise executors

### Error Handling & Debugging

- Remove `console.log`, `debugger`, and `alert` statements from production code
- Throw `Error` objects with descriptive messages, not strings or other values
- Use `try-catch` blocks meaningfully - don't catch errors just to rethrow them
- Prefer early returns over nested conditionals for error cases

### Code Organization

- Keep functions focused and under reasonable cognitive complexity limits
- Extract complex conditions into well-named boolean variables
- Use early returns to reduce nesting
- Prefer simple conditionals over nested ternary operators
- Group related code together and separate concerns

### Security

- Add `rel="noopener"` when using `target="_blank"` on links
- Avoid `dangerouslySetInnerHTML` unless absolutely necessary
- Don't use `eval()` or assign directly to `document.cookie`
- Validate and sanitize user input

### Performance

- Avoid spread syntax in accumulators within loops
- Use top-level regex literals instead of creating them in loops
- Prefer specific imports over namespace imports
- Avoid barrel files (index files that re-export everything)

### Svelte

- Use Svelte 5 runes (`$state`, `$derived`, `$effect`, `$props`), not legacy `export let` or stores for new code
- Use `class` and `for` attributes (not `className` or `htmlFor`)
- Give every `{#each}` block a key

---

## Testing

- Write assertions inside `it()` or `test()` blocks
- Avoid done callbacks in async tests - use async/await instead
- Don't use `.only` or `.skip` in committed code
- Keep test suites reasonably flat - avoid excessive `describe` nesting

## When Biome Can't Help

Biome's linter will catch most issues automatically. Focus your attention on:

1. **Business logic correctness** - Biome can't validate your algorithms
2. **Meaningful naming** - Use descriptive names for functions, variables, and types
3. **Architecture decisions** - Component structure, data flow, and API design
4. **Edge cases** - Handle boundary conditions and error states
5. **User experience** - Accessibility, performance, and usability considerations
6. **Documentation** - Add comments for complex logic, but prefer self-documenting code

---

Most formatting and common issues are automatically fixed by Biome. Run `pnpm dlx ultracite fix` before committing to ensure compliance.
