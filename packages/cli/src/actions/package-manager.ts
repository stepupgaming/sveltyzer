import { execSync } from "node:child_process";
import path from "node:path";
import process from "node:process";
import fs from "fs-extra";

export const PACKAGE_MANAGERS = ["npm", "pnpm", "yarn", "bun"] as const;
export type PackageManagerName = (typeof PACKAGE_MANAGERS)[number];

export interface PackageManager {
  name: PackageManagerName;
  /** Full version, e.g. "10.9.2". Undefined when it could not be found. */
  version?: string;
}

const USER_AGENT_RE = /^(npm|pnpm|yarn|bun)\/(\d+\.\d+\.\d+[^\s]*)/;
const VERSION_RE = /^\d+\.\d+\.\d+[^\s]*$/;
// `pnpm <command> <args>` in Markdown and workflow files. Arguments stop at
// whitespace runs, backticks, comments and table pipes.
const PNPM_COMMAND_RE = /\bpnpm ([a-z][\w:-]*)((?: [^\s`#|]+)*)/g;
const WORKSPACE_PROTOCOL_RE = /"workspace:\*"/g;
const PREPARE_SCRIPT_RE = /"prepare":/g;
const PACKAGE_MANAGER_FIELD_RE = /"packageManager": "[^"]*"/;
const PACKAGE_MANAGER_LINE_RE = /\n\s*"packageManager": "[^"]*",?/;
const PNPM_SETUP_STEP_RE =
  / {6}- name: (?:Setup|Install) pnpm\n {8}uses: pnpm\/action-setup@v\d+\n\n/g;
const PNPM_CACHE_STEP_RE =
  / {6}- name: Cache pnpm store\n[\s\S]*?pnpm-store-\n\n/g;
const PNPM_NODE_CACHE_RE = / {10}cache: "pnpm"\n/g;
const PNPM_INSTALL_RE = /pnpm install(?: --frozen-lockfile)?/g;
const PM_PLACEHOLDER_RE = /\{\{PM\}\}/g;
const PM_PREREQ_PLACEHOLDER_RE = /\{\{PM_PREREQ\}\}/g;
const PNPM_DLX_SCRIPT_RE = /"pnpm dlx /g;
const PNPM_COMPILE_RE = /pnpm compile/g;
const REGEX_SPECIAL_RE = /[.*+?^${}()|[\]\\]/g;

export function isPackageManagerName(
  value: string
): value is PackageManagerName {
  return (PACKAGE_MANAGERS as readonly string[]).includes(value);
}

/**
 * Work out which package manager started the CLI from `npm_config_user_agent`,
 * which npm, pnpm, yarn and bun all set (e.g. "bun/1.3.1 npm/? node/v24.3.0").
 */
export function detectPackageManager(
  userAgent = process.env.npm_config_user_agent
): PackageManager {
  const match = userAgent ? USER_AGENT_RE.exec(userAgent) : null;
  if (match) {
    return { name: match[1] as PackageManagerName, version: match[2] };
  }
  return { name: "npm" };
}

/** Fill in the version by asking the package manager, when it is installed. */
export function withVersion(pm: PackageManager): PackageManager {
  if (pm.version) {
    return pm;
  }
  try {
    const version = execSync(`${pm.name} --version`, {
      encoding: "utf-8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return VERSION_RE.test(version) ? { ...pm, version } : pm;
  } catch {
    return pm;
  }
}

function isYarnClassic(pm: PackageManager): boolean {
  return pm.name === "yarn" && (pm.version?.startsWith("1.") ?? true);
}

/** Whether the package manager understands the `workspace:*` protocol. */
function supportsWorkspaceProtocol(pm: PackageManager): boolean {
  return pm.name !== "npm" && !isYarnClassic(pm);
}

/** The command that runs a package.json script, e.g. `npm run`. */
export function runCommand(pm: PackageManager): string {
  switch (pm.name) {
    case "npm":
      return "npm run";
    case "bun":
      return "bun run";
    case "yarn":
      // Yarn 1 has built-in commands such as `yarn check` that shadow scripts.
      return "yarn run";
    default:
      return pm.name;
  }
}

/** The command that runs a package without installing it, e.g. `npx`. */
export function dlxCommand(pm: PackageManager): string {
  switch (pm.name) {
    case "pnpm":
      return "pnpm dlx";
    case "bun":
      return "bunx";
    case "yarn":
      return isYarnClassic(pm) ? "npx" : "yarn dlx";
    default:
      return "npx";
  }
}

/** The command that runs a script inside one workspace package. */
function workspaceRun(pm: PackageManager, name: string, dir: string): string {
  switch (pm.name) {
    case "pnpm":
      return `pnpm --filter ${name}`;
    case "npm":
      return `npm run -w ${dir}`;
    case "yarn":
      return `yarn workspace ${name}`;
    default:
      return `bun run --cwd ${dir}`;
  }
}

/**
 * Rewrite `pnpm <command> <args>` for another package manager.
 * npm needs `--` before arguments that start with a dash.
 */
export function rewriteCommands(text: string, pm: PackageManager): string {
  if (pm.name === "pnpm") {
    return text;
  }
  return text.replace(
    PNPM_COMMAND_RE,
    (_match, command: string, args: string) => {
      if (command === "install") {
        return `${pm.name} install${args}`;
      }
      if (command === "dlx") {
        return `${dlxCommand(pm)}${args}`;
      }
      const passArgs =
        pm.name === "npm" && args.split(" ").some((arg) => arg.startsWith("-"));
      return `${runCommand(pm)} ${command}${passArgs ? " --" : ""}${args}`;
    }
  );
}

const PREREQUISITES: Record<PackageManagerName, string> = {
  pnpm: "**[pnpm](https://pnpm.io/installation)** v10 or higher",
  npm: "**npm** (comes with Node.js)",
  yarn: "**[Yarn](https://yarnpkg.com/getting-started/install)**",
  bun: "**[Bun](https://bun.sh/)** v1.2 or higher",
};

/** Fill the package manager placeholders in a template and rewrite its commands. */
export function renderForPackageManager(
  text: string,
  pm: PackageManager
): string {
  return rewriteCommands(
    text
      .replace(PM_PLACEHOLDER_RE, pm.name)
      .replace(PM_PREREQ_PLACEHOLDER_RE, PREREQUISITES[pm.name]),
    pm
  );
}

async function editFile(
  filePath: string,
  edit: (text: string) => string
): Promise<void> {
  if (!(await fs.pathExists(filePath))) {
    return;
  }
  const text = await fs.readFile(filePath, "utf-8");
  const next = edit(text);
  if (next !== text) {
    await fs.writeFile(filePath, next);
  }
}

function setScript(text: string, name: string, command: string): string {
  const re = new RegExp(
    `("${name.replace(REGEX_SPECIAL_RE, "\\$&")}": )"[^"]*"`
  );
  return text.replace(re, `$1${JSON.stringify(command)}`);
}

async function workspacePackageJsons(projectDir: string): Promise<string[]> {
  const files = [path.join(projectDir, "package.json")];
  for (const group of ["apps", "packages"]) {
    const groupDir = path.join(projectDir, group);
    if (!(await fs.pathExists(groupDir))) {
      continue;
    }
    for (const entry of await fs.readdir(groupDir)) {
      const file = path.join(groupDir, entry, "package.json");
      if (await fs.pathExists(file)) {
        files.push(file);
      }
    }
  }
  return files;
}

async function updateRootPackageJson(
  projectDir: string,
  pm: PackageManager
): Promise<void> {
  const npmArgs = pm.name === "npm" ? " --" : "";
  await editFile(path.join(projectDir, "package.json"), (text) => {
    let next = text;
    next = setScript(
      next,
      "deploy:web",
      `${workspaceRun(pm, "web", "apps/web")} deploy`
    );
    next = setScript(
      next,
      "shadcn",
      `${workspaceRun(pm, "@workspace/ui", "packages/ui")} shadcn${npmArgs}`
    );
    next = setScript(
      next,
      "tauri",
      `${workspaceRun(pm, "native", "apps/native")} tauri${npmArgs}`
    );
    next = setScript(next, "web", workspaceRun(pm, "web", "apps/web"));
    // Yarn 1 skips `prepare` in workspaces, and a workspace `postinstall` can
    // run before every package is linked. The root `postinstall` runs last, so
    // it runs the workspaces' `prepare` (Paraglide messages, SvelteKit types).
    if (isYarnClassic(pm) && !next.includes('"postinstall"')) {
      const steps = ["@workspace/i18n", "web", "native"]
        .map((name) => `yarn workspace ${name} run prepare`)
        .join(" && ");
      next = next.replace(
        '"scripts": {',
        `"scripts": {\n    "postinstall": ${JSON.stringify(steps)},`
      );
    }
    if (!next.includes('"workspaces"')) {
      next = next.replace(
        '"private": true,',
        '"private": true,\n  "workspaces": [\n    "apps/*",\n    "packages/*"\n  ],'
      );
    }
    // Turborepo needs the packageManager field to find the workspaces.
    next = pm.version
      ? next.replace(
          PACKAGE_MANAGER_FIELD_RE,
          `"packageManager": "${pm.name}@${pm.version}"`
        )
      : next.replace(PACKAGE_MANAGER_LINE_RE, "");
    return next;
  });
}

const WORKFLOW_SETUP: Record<Exclude<PackageManagerName, "pnpm">, string> = {
  npm: "",
  yarn: "      - name: Enable Corepack\n        run: corepack enable\n\n",
  bun: "      - name: Setup Bun\n        uses: oven-sh/setup-bun@v2\n\n",
};

/** Swap the pnpm setup, cache and commands in the GitHub workflows. */
export function rewriteWorkflow(text: string, pm: PackageManager): string {
  if (pm.name === "pnpm") {
    return text;
  }
  const setup = WORKFLOW_SETUP[pm.name];
  const install = {
    npm: "npm ci",
    yarn: isYarnClassic(pm)
      ? "yarn install --frozen-lockfile"
      : "yarn install --immutable",
    bun: "bun install --frozen-lockfile",
  }[pm.name];
  const cache = pm.name === "npm" ? '          cache: "npm"\n' : "";
  return rewriteCommands(
    text
      .replace(PNPM_SETUP_STEP_RE, setup)
      .replace(PNPM_CACHE_STEP_RE, "")
      .replace(PNPM_NODE_CACHE_RE, cache)
      .replace(PNPM_INSTALL_RE, install),
    pm
  );
}

async function findFiles(dir: string, name: string): Promise<string[]> {
  if (!(await fs.pathExists(dir))) {
    return [];
  }
  const found: string[] = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      found.push(...(await findFiles(full, name)));
    } else if (entry.name === name) {
      found.push(full);
    }
  }
  return found;
}

/** The Android Gradle task and the Xcode build phase call the Tauri CLI through the package manager. */
async function updateNativeBuildScripts(
  projectDir: string,
  pm: PackageManager
): Promise<void> {
  const gen = path.join(projectDir, "apps", "native", "src-tauri", "gen");
  const tauriArgs = {
    npm: '"run", "tauri", "--", ',
    yarn: '"tauri", ',
    bun: '"run", "tauri", ',
  }[pm.name as Exclude<PackageManagerName, "pnpm">];
  for (const file of await findFiles(
    path.join(gen, "android", "buildSrc"),
    "BuildTask.kt"
  )) {
    await editFile(file, (text) =>
      text
        .replace(
          'val executable = """pnpm""";',
          `val executable = """${pm.name}""";`
        )
        .replace('listOf("tauri", ', `listOf(${tauriArgs}`)
    );
  }
  const apple = path.join(gen, "apple");
  const appleFiles = [
    path.join(apple, "project.yml"),
    ...(await findFiles(apple, "project.pbxproj")),
  ];
  for (const file of appleFiles) {
    await editFile(file, (text) => rewriteCommands(text, pm));
  }
}

async function updateLaunchConfig(
  projectDir: string,
  pm: PackageManager
): Promise<void> {
  const args = (name: string, dir: string): string[] => {
    switch (pm.name) {
      case "npm":
        return ["run", "dev", "-w", dir];
      case "yarn":
        return ["workspace", name, "dev"];
      default:
        return ["run", "--cwd", dir, "dev"];
    }
  };
  await editFile(path.join(projectDir, ".claude", "launch.json"), (text) =>
    text
      .replace(
        /"runtimeExecutable": "pnpm"/g,
        `"runtimeExecutable": "${pm.name}"`
      )
      .replace(
        '["--filter", "native", "dev"]',
        JSON.stringify(args("native", "apps/native")).replace(/,/g, ", ")
      )
      .replace(
        '["--filter", "web", "dev"]',
        JSON.stringify(args("web", "apps/web")).replace(/,/g, ", ")
      )
  );
}

/**
 * Turn the pnpm template into a project for another package manager:
 * workspaces field, scripts, lockfile, Tauri hooks, workflows and docs.
 */
export async function adaptPackageManager(
  projectDir: string,
  pm: PackageManager
): Promise<void> {
  if (pm.name === "pnpm") {
    return;
  }

  await updateRootPackageJson(projectDir, pm);

  const packageJsons = await workspacePackageJsons(projectDir);
  await Promise.all(
    packageJsons.map((file) =>
      editFile(file, (text) => {
        let next = text.replace(PNPM_DLX_SCRIPT_RE, `"${dlxCommand(pm)} `);
        next = next.replace(PNPM_COMPILE_RE, `${runCommand(pm)} compile`);
        if (!supportsWorkspaceProtocol(pm)) {
          next = next.replace(WORKSPACE_PROTOCOL_RE, '"*"');
        }
        // Yarn 2+ never runs `prepare`, so the Paraglide messages and SvelteKit
        // types would not be generated. Yarn 1 is handled in the root package.
        if (pm.name === "yarn" && !isYarnClassic(pm)) {
          next = next.replace(PREPARE_SCRIPT_RE, '"postinstall":');
        }
        return next;
      })
    )
  );

  await editFile(
    path.join(projectDir, "apps", "native", "src-tauri", "tauri.conf.json"),
    (text) =>
      text
        .replace(
          '"beforeDevCommand": "pnpm dev"',
          `"beforeDevCommand": "${runCommand(pm)} dev"`
        )
        .replace(
          '"beforeBuildCommand": "pnpm build"',
          `"beforeBuildCommand": "${runCommand(pm)} build"`
        )
  );

  const workflowsDir = path.join(projectDir, ".github", "workflows");
  if (await fs.pathExists(workflowsDir)) {
    const workflows = (await fs.readdir(workflowsDir)).filter((f) =>
      f.endsWith(".yml")
    );
    await Promise.all(
      workflows.map((f) =>
        editFile(path.join(workflowsDir, f), (text) =>
          rewriteWorkflow(text, pm)
        )
      )
    );
  }

  await updateNativeBuildScripts(projectDir, pm);
  await updateLaunchConfig(projectDir, pm);

  await editFile(path.join(projectDir, "biome.jsonc"), (text) =>
    rewriteCommands(text, pm)
  );

  await Promise.all(
    ["pnpm-lock.yaml", "pnpm-workspace.yaml", ".npmrc"].map((f) =>
      fs.remove(path.join(projectDir, f))
    )
  );

  if (pm.name === "npm" || pm.name === "yarn") {
    // npm and Yarn hoist the inlang plugin to the root node_modules.
    await editFile(
      path.join(
        projectDir,
        "packages",
        "i18n",
        "project.inlang",
        "settings.json"
      ),
      (text) =>
        text.replace('"./node_modules/@inlang/', '"../../node_modules/@inlang/')
    );
  }

  if (isYarnClassic(pm)) {
    // Yarn 1 fails on an engines mismatch where npm, pnpm and Bun only warn.
    await fs.writeFile(
      path.join(projectDir, ".yarnrc"),
      "ignore-engines true\n"
    );
  }

  if (pm.name === "yarn" && !isYarnClassic(pm)) {
    // Svelte tooling does not support Plug'n'Play.
    await fs.writeFile(
      path.join(projectDir, ".yarnrc.yml"),
      "nodeLinker: node-modules\n"
    );
    await editFile(path.join(projectDir, ".gitignore"), (text) =>
      text.includes(".yarn/") ? text : `${text.trimEnd()}\n\n# Yarn\n.yarn/\n`
    );
  }
}
