---
title: CLI Package
description: Scaffolding CLI. Downloads, renames, and configures Sveltyzer projects.
icon: Terminal
---

<script lang="ts">
  import { Callout, Tabs, Tab, Files, Folder, File } from "/src/lib/docs/components/index.ts";
</script>

Published to npm as [`create-sveltyzer`](https://www.npmjs.com/package/create-sveltyzer). It downloads the latest source, renames the project identity in a fixed set of files, sets the Android and iOS identifiers, and can init git and install dependencies.

## Usage

<Tabs items={["npm", "pnpm", "yarn", "bun"]}>
  <Tab value="npm">
    ```bash
    npm create sveltyzer@latest
    ```
  </Tab>
  <Tab value="pnpm">
    ```bash
    pnpm create sveltyzer@latest
    ```
  </Tab>
  <Tab value="yarn">
    ```bash
    yarn create sveltyzer@latest
    ```
  </Tab>
  <Tab value="bun">
    ```bash
    bunx create-sveltyzer@latest
    ```
  </Tab>
</Tabs>

The CLI asks its questions interactively by default. To skip the prompts, pass `--name`. With npm, put the flags after `--` so npm passes them on to the CLI:

```bash
npm create sveltyzer@latest -- --name my-app --github-user <your-github-username> --no-install --no-git
```

| Flag | Description |
|---|---|
| `-n, --name <name>` | Project name. Turns on non-interactive mode |
| `-d, --directory <dir>` | Output directory (defaults to `./<name>`) |
| `-i, --identifier <id>` | App identifier, reverse-domain (defaults to `com.<name>.app` with hyphens and underscores removed, e.g. `com.myapp.app`) |
| `-g, --github-user <user>` | GitHub username or org (defaults to `your-github-username`) |
| `-v, --app-version <ver>` | Initial version (defaults to `0.1.0`) |
| `--no-install` | Skip the dependency install |
| `-p, --package-manager <pm>` | `npm`, `pnpm`, `yarn` or `bun` (defaults to the one that ran the command) |
| `--no-git` | Skip `git init` |
| `-b, --branch <branch>` | Template branch to download (defaults to `master`) |
| `-V, --version` | Print the CLI version |

<Callout type="warn">
Only `--directory` and `--package-manager` are used in interactive mode. The other flags take effect only together with `--name`. Without it, the prompts decide, and the branch is always `master`.
</Callout>

Project names may use lowercase letters, numbers, hyphens and underscores, and cannot start or end with a hyphen or underscore. The identifier must have at least three dot-separated parts, each starting with a lowercase letter.

## Directory Structure

<Files>
  <Folder name="packages/cli" defaultOpen>
    <Folder name="src" defaultOpen>
      <File name="index.ts" />
      <File name="scaffold.ts" />
      <File name="prompts.ts" />
      <File name="consts.ts" />
      <Folder name="actions" defaultOpen>
        <File name="clone.ts" />
        <Folder name="rename" defaultOpen>
          <File name="index.ts" />
          <File name="native.ts" />
          <File name="web.ts" />
          <File name="version.ts" />
          <File name="utils.ts" />
        </Folder>
        <File name="clean.ts" />
        <File name="git.ts" />
        <File name="install.ts" />
        <File name="package-manager.ts" />
        <File name="package-manager.test.ts" />
      </Folder>
      <Folder name="utils">
        <File name="validate.ts" />
        <File name="validate.test.ts" />
      </Folder>
    </Folder>
    <Folder name="templates">
      <File name="AGENTS.md" />
      <File name="README.md" />
      <Folder name="docs">
        <File name="index.md" />
        <File name="quick-start.md" />
        <File name="meta.json" />
      </Folder>
    </Folder>
    <File name="package.json" />
    <File name="tsconfig.json" />
    <File name="tsup.config.ts" />
  </Folder>
</Files>

## How It Works

`scaffold.ts` first checks the output directory. If it exists and is not empty, the CLI asks before it overwrites it. Then it runs six steps in order:

<Tabs items={["1. Download", "2. Templates", "3. Rename", "4. Clean", "5. Git", "6. Install"]}>
  <Tab value="1. Download">

```typescript title="actions/clone.ts"
import { downloadTemplate } from "giget";
import { TEMPLATE_SOURCE } from "../consts.js";

export async function cloneTemplate(
  directory: string,
  branch = "master"
): Promise<string> {
  const { dir } = await downloadTemplate(`${TEMPLATE_SOURCE}#${branch}`, {
    dir: directory,
    force: true,
  });
  return dir;
}
```

Downloads the source from `github:stepupgaming/sveltyzer` with giget. The branch defaults to `master` and can be changed with `--branch`. No git history is carried over.

  </Tab>
  <Tab value="2. Templates">

Replaces Sveltyzer's own content with starter files from `templates/`:

- `apps/web/content/docs/` is replaced with the starter docs in `templates/docs/` (an index page and a quick start).
- The root `README.md` and `AGENTS.md` are replaced with the templates. `{{PROJECT_NAME}}` in them becomes the project name.

The new project starts with its own small docs instead of the Sveltyzer docs.

  </Tab>
  <Tab value="3. Rename">

The rename step does not run a find-replace over the whole project. It edits known files only. The modules live in `actions/rename/`:

- `index.ts` runs the steps below in order.
- `web.ts` updates `packages/core/src/config/site.ts`, the web app's hosting name and docs edit link, the `name` in the root `package.json`, and `package-name` and `component` for `"."` in `release-please-config.json`.
- `native.ts` replaces text in every file under `apps/native/src-tauri/`, fills in `description` and `authors` in `Cargo.toml`, moves the Android `java` package folders to match the new identifier, and renames files and folders under `gen/apple/`.
- `version.ts` sets the version in every `package.json` that has one, in `.release-please-manifest.json`, `Cargo.toml`, `Cargo.lock` and `tauri.conf.json`.
- `utils.ts` holds the shared helpers (`shouldSkip`, `walkFiles`, `applyReplacements` and others).

The search terms come from `SEARCH_TERMS` in `consts.ts`:

```typescript title="consts.ts"
export const SEARCH_TERMS = {
  name: "sveltyzer",
  namePascal: "Sveltyzer",
  identifier: "com.sveltyzer.app",
  githubUser: "stepupgaming",
} as const;
```

In `packages/core/src/config/site.ts`:

| Search term | Replaced with |
|---|---|
| `Sveltyzer` | PascalCase project name |
| `stepupgaming/sveltyzer` | `<github-user>/<project-name>` |
| `stepupgaming` | GitHub username |
| `sveltyzer` | Project name |

In `apps/web`, so the site deploys to `<project-name>.pages.dev` and the docs link to your repository:

| File | Change |
|---|---|
| `cloudflare.config.ts` | `name: "sveltyzer"` becomes the project name |
| `package.json` | `--project-name sveltyzer` in the `deploy` script becomes the project name |
| `src/lib/docs/source.ts` | `stepupgaming/sveltyzer` in the "Edit on GitHub" link becomes `<github-user>/<project-name>` |

In every file under `apps/native/src-tauri/`, in this order:

| Search term | Replaced with |
|---|---|
| `com.sveltyzer.app` | App identifier |
| `sveltyzer_lib` | `<project_name_snake>_lib` |
| `Sveltyzer` | PascalCase project name |
| `sveltyzer` | snake_case project name |

In `Cargo.toml`, `description = "A Tauri App"` becomes the PascalCase project name and `authors = ["you"]` becomes the GitHub username.

Files and folders that match `SKIP_PATTERNS` are left alone: `node_modules`, `.git`, `target`, `dist`, `.turbo`, `.svelte-kit`, binary files such as images and fonts, and `pnpm-lock.yaml`.

  </Tab>
  <Tab value="4. Clean">

Removes files that only belong to the Sveltyzer repo:

```typescript title="consts.ts"
export const FILES_TO_CLEAN = [
  "CHANGELOG.md",
  "CONTRIBUTING.md",
  "PORT_PLAN.md",
  "design.md",
  "packages/cli",
  ".github/FUNDING.yml",
  ".github/workflows/publish-cli.yml",
  ".github/assets",
] as const;
```

It also removes the `packages/cli` entries from `release-please-config.json` and `.release-please-manifest.json`.

Then `package-manager.ts` adapts the project to the package manager. The CLI reads it from `npm_config_user_agent`, which npm, pnpm, Yarn and Bun all set when they run a create command, or from `--package-manager`. For pnpm nothing changes. For the others it:

| What | Change |
|---|---|
| Root `package.json` | Adds `"workspaces": ["apps/*", "packages/*"]`, sets `packageManager` to the tool and version, and rewrites the `web`, `tauri`, `shadcn` and `deploy:web` scripts (`npm run -w apps/web`, `yarn workspace web`, `bun run --cwd apps/web`) |
| `workspace:*` versions | Become `*` for npm and Yarn 1, which do not support the protocol |
| `prepare` scripts | Yarn skips `prepare` in workspaces, so Paraglide messages and SvelteKit types would not be generated on install. For Yarn 2+ they become `postinstall`; for Yarn 1 a root `postinstall` runs them after the install |
| pnpm files | Deletes `pnpm-lock.yaml`, `pnpm-workspace.yaml` and `.npmrc`. The first install writes the new lockfile |
| `tauri.conf.json` | `beforeDevCommand` and `beforeBuildCommand` use the new script runner |
| Workflows | Swap the pnpm setup step and store cache for npm's cache, `corepack enable` (Yarn) or `oven-sh/setup-bun` |
| README, AGENTS.md, docs | Every `pnpm <script>` becomes `npm run`, `yarn` or `bun run`, and `pnpm dlx` becomes `npx`, `yarn dlx` or `bunx` |
| Yarn 2+ | Writes `.yarnrc.yml` with `nodeLinker: node-modules`, because the Svelte tooling does not support Plug'n'Play |

  </Tab>
  <Tab value="5. Git">

Runs `git init`, `git add .` and a first commit with the message `chore: initialize project using create-sveltyzer`. Skipped with `--no-git` or when the user answers "No" to the prompt. If git fails, the CLI prints a warning and goes on.

  </Tab>
  <Tab value="6. Install">

Runs `<package manager> install` unless `--no-install` was passed. If pnpm was picked but is not installed, it runs `npx pnpm@10 install` instead. If the install fails, the project is still created and the CLI prints a warning.

  </Tab>
</Tabs>

If any of steps 1 to 4 fails, the CLI deletes the output directory and exits with an error. At the end it prints the next steps: `cd` into the project, the install command if it did not run, and the dev command for the chosen package manager.

## Interactive Prompts

In interactive mode, the CLI asks these questions:

| Prompt | Default |
|---|---|
| What is your project name? | None (required) |
| App identifier (reverse-domain)? | `com.<name>.app`, hyphens and underscores removed |
| GitHub username / org (optional)? | `your-github-username` |
| Initial version? | `0.1.0` |
| Install dependencies? | Yes |
| Initialize a new git repository? | Yes |

The output directory is `./<project-name>`, or the `--directory` value if one was passed. After the last question, the CLI shows a summary. Answer "No" to "Proceed with these settings?" to start over.

## Build and Development

The CLI is built with tsup and published on its own, separate from the monorepo:

| Script | Command |
|---|---|
| `build` | `tsup` (bundles `src/index.ts` to `dist/index.js` as minified ESM) |
| `dev` | `tsup --watch` |
| `start` | `node ./dist/index.js` |
| `typecheck` | `tsc --noEmit` |
| `test` | `vitest run` |

Run the tests from the repo root with `pnpm --filter create-sveltyzer test`. `tsup.config.ts` injects the version from `package.json` as `__CLI_VERSION__` at build time, so `--version` always matches the published package.

<Callout type="info">
The CLI has its own version, separate from the monorepo version. The `publish-cli.yml` GitHub Actions workflow publishes it to npm.
</Callout>
