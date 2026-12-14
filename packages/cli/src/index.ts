#!/usr/bin/env node
import { cancel, intro } from "@clack/prompts";
import { Command } from "commander";
import pc from "picocolors";
import {
  detectPackageManager,
  isPackageManagerName,
  PACKAGE_MANAGERS,
  type PackageManager,
  withVersion,
} from "./actions/package-manager.js";
import { runPrompts } from "./prompts.js";
import { scaffold } from "./scaffold.js";
import {
  defaultIdentifier,
  toPascalCase,
  toSnakeCase,
  validateIdentifier,
  validateProjectName,
  validateVersion,
} from "./utils/validate.js";

declare const __CLI_VERSION__: string;

import process from "node:process";
import { DEFAULT_VERSION } from "./consts.js";

const banner = `
███████╗██╗   ██╗███████╗██╗  ████████╗██╗   ██╗███████╗███████╗██████╗
██╔════╝██║   ██║██╔════╝██║  ╚══██╔══╝╚██╗ ██╔╝╚══███╔╝██╔════╝██╔══██╗
███████╗██║   ██║█████╗  ██║     ██║    ╚████╔╝   ███╔╝ █████╗  ██████╔╝
╚════██║╚██╗ ██╔╝██╔══╝  ██║     ██║     ╚██╔╝   ███╔╝  ██╔══╝  ██╔══██╗
███████║ ╚████╔╝ ███████╗███████╗██║      ██║   ███████╗███████╗██║  ██║
╚══════╝  ╚═══╝  ╚══════╝╚══════╝╚═╝      ╚═╝   ╚══════╝╚══════╝╚═╝  ╚═╝
`;

function resolvePackageManager(flag: string | undefined): PackageManager {
  if (flag === undefined) {
    return withVersion(detectPackageManager());
  }
  if (!isPackageManagerName(flag)) {
    cancel(
      `Unknown package manager "${flag}". Use ${PACKAGE_MANAGERS.join(", ")}.`
    );
    process.exit(1);
  }
  const detected = detectPackageManager();
  return withVersion(detected.name === flag ? detected : { name: flag });
}

const program = new Command()
  .name("create-sveltyzer")
  .description("Scaffold a new Sveltyzer project")
  .version(__CLI_VERSION__)
  .option("-n, --name <name>", "Project name")
  .option("-d, --directory <dir>", "Output directory")
  .option("-g, --github-user <user>", "GitHub username / org")
  .option("-i, --identifier <id>", "App identifier (reverse-domain)")
  .option("-v, --app-version <ver>", "Initial version")
  .option("--no-install", "Skip dependency installation")
  .option("--no-git", "Skip git initialization")
  .option(
    "-p, --package-manager <pm>",
    `Package manager for the new project (${PACKAGE_MANAGERS.join(", ")}). Defaults to the one that ran this command`
  )
  .option("-b, --branch <branch>", "Template branch to clone", "master")
  .action(async (flags) => {
    console.log(pc.red(banner));
    intro(pc.bold(pc.green("Sveltyzer")));

    const packageManager = resolvePackageManager(flags.packageManager);

    if (flags.name) {
      // Non-interactive mode
      const nameErr = validateProjectName(flags.name);
      if (nameErr) {
        cancel(nameErr);
        process.exit(1);
      }
      if (flags.appVersion) {
        const verErr = validateVersion(flags.appVersion);
        if (verErr) {
          cancel(verErr);
          process.exit(1);
        }
      }

      const identifier = flags.identifier ?? defaultIdentifier(flags.name);
      const idErr = validateIdentifier(identifier);
      if (idErr) {
        cancel(idErr);
        process.exit(1);
      }

      await scaffold({
        projectName: flags.name,
        projectNamePascal: toPascalCase(flags.name),
        projectNameSnake: toSnakeCase(flags.name),
        directory: flags.directory ?? `./${flags.name}`,
        githubUser: flags.githubUser ?? "your-github-username",
        identifier,
        version: flags.appVersion ?? DEFAULT_VERSION,
        installDeps: flags.install ?? true,
        initGit: flags.git ?? true,
        packageManager,
        branch: flags.branch,
      });
    } else {
      // Interactive mode
      const opts = await runPrompts(flags.directory, packageManager);
      await scaffold({ ...opts, branch: flags.branch });
    }
  });

program.parse();
