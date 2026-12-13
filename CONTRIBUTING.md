# Contributing to Sveltyzer

First off, thank you for considering contributing to this project!

## Development Process

We use GitHub flow, so all code changes happen through pull requests.

1. Fork the repo and create your branch from `master`.
2. Make your changes and add tests if applicable.
3. Ensure the test suite passes.
4. Ensure your code lints.
5. Issue that pull request!

## Development Setup

This project uses:

- **pnpm** for package management
- **Turbo** for monorepo build orchestration
- **Tauri** for desktop app development
- **SvelteKit** and **Svelte 5** for the web and native frontends

### Prerequisites

- Node.js 22+
- pnpm 10+
- Rust (for Tauri development)

### Setup

```bash
# Clone the repository
git clone https://github.com/stepupgaming/sveltyzer.git
cd sveltyzer

# Install dependencies
pnpm install

# Start development
pnpm dev
```

### Available Commands

- `pnpm dev` - Start development servers for all apps
- `pnpm build` - Build all apps and packages
- `pnpm check` - Check formatting and lint rules
- `pnpm fix` - Auto-fix formatting and lint issues
- `pnpm typecheck` - Run TypeScript type checking
- `pnpm clean` - Clean all build outputs
- `pnpm tauri` - Run Tauri CLI commands

### Project Structure

```
├── apps/
│   ├── native/              # Tauri + SvelteKit desktop and mobile app
│   └── web/                 # SvelteKit web app and docs
├── packages/
│   ├── core/                # Shared pages, components and state
│   ├── ui/                  # Shared UI components
│   ├── i18n/                # Shared internationalization
│   ├── 3d/                  # Optional Threlte 3D scenes
│   ├── cli/                 # create-sveltyzer scaffolding CLI
│   └── typescript-config/   # Shared TypeScript configuration
└── .github/                 # GitHub workflows and templates
```

## Pull Request Process

1. Update the README.md with details of changes to the interface (if applicable).
2. Update version numbers in package.json files following [SemVer](http://semver.org/).
3. The PR will be merged once you have the sign-off of at least one maintainer.

## Coding Standards

- Use TypeScript for all new code
- Follow the existing code style (we use Biome via Ultracite)
- Write meaningful commit messages
- Keep PRs focused and atomic

## Reporting Bugs

We use GitHub issues to track public bugs. Report a bug by opening a new issue with our bug report template.

## Feature Requests

We welcome feature requests! Please open an issue with our feature request template.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
