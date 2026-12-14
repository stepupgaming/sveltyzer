import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import {
  cancel,
  confirm,
  isCancel,
  log,
  note,
  outro,
  spinner,
} from "@clack/prompts";
import fs from "fs-extra";
import { cleanFiles } from "./actions/clean.js";
import { cloneTemplate } from "./actions/clone.js";
import { initGit } from "./actions/git.js";
import { installDeps } from "./actions/install.js";
import {
  adaptPackageManager,
  type PackageManager,
  renderForPackageManager,
  runCommand,
} from "./actions/package-manager.js";
import { renameProject } from "./actions/rename/index.js";
import type { ScaffoldOptions } from "./prompts.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function guardDirectory(opts: ScaffoldOptions): Promise<void> {
  const projectDir = path.resolve(opts.directory);
  if (!(await fs.pathExists(projectDir))) {
    return;
  }
  const entries = await fs.readdir(projectDir);
  if (entries.length === 0) {
    return;
  }
  const overwrite = await confirm({
    message: `Directory ${opts.directory} is not empty. Overwrite?`,
    initialValue: false,
  });
  if (isCancel(overwrite) || !overwrite) {
    cancel("Setup cancelled.");
    process.exit(1);
  }
}

async function downloadFiles(
  projectDir: string,
  branch: string,
  s: ReturnType<typeof spinner>
): Promise<void> {
  s.start("Downloading project files…");
  try {
    await cloneTemplate(projectDir, branch);
  } catch (err) {
    throw new Error(
      err instanceof Error ? err.message : "Failed to download project files."
    );
  }
  s.stop("Project files downloaded.");
}

async function renderTemplate(
  from: string,
  to: string,
  projectName: string,
  pm: PackageManager
): Promise<void> {
  const template = await fs.readFile(from, "utf-8");
  await fs.writeFile(
    to,
    renderForPackageManager(
      template.replace(/\{\{PROJECT_NAME\}\}/g, projectName),
      pm
    )
  );
}

async function applyTemplates(
  projectDir: string,
  opts: ScaffoldOptions,
  s: ReturnType<typeof spinner>
): Promise<void> {
  s.start("Applying project templates…");
  const templatesDir = path.resolve(__dirname, "..", "templates");

  const docsTarget = path.join(projectDir, "apps", "web", "content", "docs");
  await fs.remove(docsTarget);
  await fs.copy(path.join(templatesDir, "docs"), docsTarget);
  for (const file of await fs.readdir(docsTarget)) {
    if (file.endsWith(".md")) {
      const docPath = path.join(docsTarget, file);
      await renderTemplate(
        docPath,
        docPath,
        opts.projectName,
        opts.packageManager
      );
    }
  }

  for (const file of ["README.md", "AGENTS.md"]) {
    await renderTemplate(
      path.join(templatesDir, file),
      path.join(projectDir, file),
      opts.projectName,
      opts.packageManager
    );
  }
  s.stop("Templates applied.");
}

async function tryInitGit(
  projectDir: string,
  s: ReturnType<typeof spinner>
): Promise<void> {
  s.start("Initialising git…");
  try {
    await initGit(projectDir);
    s.stop("Git ready.");
  } catch (err: unknown) {
    s.stop("Skipped git init.");
    log.warn(
      `Could not initialize git: ${err instanceof Error ? err.message : String(err)}`
    );
  }
}

async function tryInstallDeps(
  projectDir: string,
  s: ReturnType<typeof spinner>,
  pm: PackageManager
): Promise<boolean> {
  s.start(`Installing dependencies with ${pm.name}…`);
  try {
    await installDeps(projectDir, pm);
    s.stop("Dependencies installed.");
    return true;
  } catch (err: unknown) {
    s.stop("Dependency installation failed.");
    log.warn(
      `Could not install dependencies: ${err instanceof Error ? err.message : String(err)}`
    );
    return false;
  }
}

export async function scaffold(opts: ScaffoldOptions): Promise<void> {
  const projectDir = path.resolve(opts.directory);

  await guardDirectory(opts);

  const s = spinner();
  let depsInstalled = false;
  const pm = opts.packageManager;

  try {
    await downloadFiles(projectDir, opts.branch, s);
    await applyTemplates(projectDir, opts, s);

    s.start("Configuring project…");
    await renameProject(projectDir, opts);
    s.stop("Project configured.");

    s.start("Cleaning up…");
    await cleanFiles(projectDir);
    await adaptPackageManager(projectDir, pm);
    s.stop("Done.");

    if (opts.initGit) {
      await tryInitGit(projectDir, s);
    }

    if (opts.installDeps) {
      depsInstalled = await tryInstallDeps(projectDir, s, pm);
    }
  } catch (err: unknown) {
    s.stop("Setup failed.");
    await fs.remove(projectDir);
    cancel(
      err instanceof Error
        ? err.message
        : "An unexpected error occurred during setup."
    );
    process.exit(1);
  }

  // Done
  note(
    [
      `cd ${opts.directory}`,
      depsInstalled ? "" : `${pm.name} install`,
      `${runCommand(pm)} dev`,
    ]
      .filter(Boolean)
      .join("\n"),
    "Next steps"
  );

  outro("Your project is ready! 🚀");
}
