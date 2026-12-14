# create-sveltyzer

Scaffolding CLI for [Sveltyzer](https://github.com/stepupgaming/sveltyzer). Creates a new cross-platform monorepo project (Web + Desktop + Mobile) from the Sveltyzer template (SvelteKit + Tauri 2).

## Usage

```bash
npm create sveltyzer@latest
```

<details>
<summary>Other package managers</summary>

```bash
pnpm create sveltyzer@latest
yarn create sveltyzer@latest
npx create-sveltyzer@latest
bunx create-sveltyzer@latest
```

</details>

<br>

The CLI walks you through project name, GitHub username, app identifier, and version interactively. You can also skip the prompts:

```bash
npm create sveltyzer@latest -- --name <your-project-name> --github-user <your-github-username> --no-install
```

### Options

| Flag                       | Description                         | Default                |
| -------------------------- | ----------------------------------- | ---------------------- |
| `-n, --name <name>`        | Project name                        | _(prompted)_           |
| `-d, --directory <dir>`    | Output directory                    | `./<name>`             |
| `-i, --identifier <id>`    | App identifier (reverse-domain)     | `com.<name>.app`       |
| `-g, --github-user <user>` | GitHub username or org              | `your-github-username` |
| `-v, --app-version <ver>`  | Initial version                     | `0.1.0`                |
| `--no-install`             | Skip dependency installation        |                        |
| `-p, --package-manager <pm>` | `npm`, `pnpm`, `yarn` or `bun`    | the one that ran the command |
| `--no-git`                 | Skip git initialization             |                        |
| `-b, --branch <branch>`    | Template branch to clone            | `master`               |

## What It Does

1. Downloads the Sveltyzer template from GitHub
2. Replaces branded content with clean starter files (shadow templates)
3. Replaces all project identifiers and names with your values
4. Restructures mobile directories (Android and iOS) and updates versions across all config files
5. Cleans up scaffold-only files and repo references
6. Adapts scripts, lockfile, workflows and docs to npm, Yarn or Bun when you use one of them instead of pnpm
7. Initializes git and optionally installs dependencies

## What's Next?

Once the project is scaffolded, navigate to your new directory and start the development servers:

```bash
cd <your-project-name>

# Run this only if you skipped dependency installation during scaffolding
pnpm install   # or npm install, yarn, bun install
```

### Start Developing

```bash
pnpm dev       # or npm run dev, yarn dev, bun run dev
```

### Configuration

Before deploying or sharing your project, update the site metadata (URLs, headline, and description) in:
`packages/core/src/config/site.ts`

## Links

- [Documentation](https://sveltyzer.pages.dev/en/docs)
- [GitHub](https://github.com/stepupgaming/sveltyzer)
- [Issues](https://github.com/stepupgaming/sveltyzer/issues)

## License

[MIT](https://github.com/stepupgaming/sveltyzer/blob/master/LICENSE)
