# Changelog

## 0.2.1 (2026-12-13)

### Bug Fixes

* Bun projects: `bun run tauri` and the other workspace scripts ran `bun --cwd <dir> run`, which printed Bun's help instead of running the script. They now run `bun run --cwd <dir>`.
* The default app identifier drops hyphens and underscores (`my-app` becomes `com.myapp.app`). Tauri rejected the old `com.my_app.app` and the native builds failed. The identifier prompt and `--identifier` now reject underscores too.
* Yarn projects: install now generates the Paraglide messages and SvelteKit types, which Yarn skipped, so native builds failed with "Could not resolve './paraglide/messages.js'".

## 0.2.0 (2026-12-13)

### Features

* New projects use the package manager that ran the create command: npm, pnpm, Yarn or Bun. The CLI rewrites the workspace scripts, lockfile, Tauri hooks (desktop, Android and iOS), GitHub workflows and docs to match. Pick one by hand with `--package-manager`.

### Bug Fixes

* When pnpm is picked but not installed, dependencies are installed with `npx pnpm@10`.

## 0.1.0 (2026-12-12)

* First release of `create-sveltyzer`.
