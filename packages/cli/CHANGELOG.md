# Changelog

## 0.2.0 (2026-12-13)

### Features

* New projects use the package manager that ran the create command: npm, pnpm, Yarn or Bun. The CLI rewrites the workspace scripts, lockfile, Tauri hooks (desktop, Android and iOS), GitHub workflows and docs to match. Pick one by hand with `--package-manager`.

### Bug Fixes

* When pnpm is picked but not installed, dependencies are installed with `npx pnpm@10`.

## 0.1.0 (2026-12-12)

* First release of `create-sveltyzer`.
