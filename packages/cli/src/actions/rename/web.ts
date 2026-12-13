import path from "node:path";
import { log } from "@clack/prompts";
import fs from "fs-extra";
import type { ScaffoldOptions } from "../../prompts.js";

export async function updateSiteConfig(
  projectDir: string,
  opts: ScaffoldOptions
) {
  const sitePath = path.join(
    projectDir,
    "packages",
    "core",
    "src",
    "config",
    "site.ts"
  );
  if (!(await fs.pathExists(sitePath))) {
    return;
  }

  let content = await fs.readFile(sitePath, "utf-8");

  // Explicitly replace template identity within this single file
  content = content.replaceAll("Sveltyzer", opts.projectNamePascal);
  content = content.replaceAll(
    "stepupgaming/sveltyzer",
    `${opts.githubUser}/${opts.projectName}`
  );
  content = content.replaceAll("stepupgaming", opts.githubUser);
  content = content.replaceAll("sveltyzer", opts.projectName);

  await fs.writeFile(sitePath, content, "utf-8");
}

export async function updateRootPackageJson(
  projectDir: string,
  opts: ScaffoldOptions
) {
  const rootPkgPath = path.join(projectDir, "package.json");
  if (!(await fs.pathExists(rootPkgPath))) {
    return;
  }

  try {
    const pkg = await fs.readJson(rootPkgPath);
    pkg.name = opts.projectName;
    await fs.writeJson(rootPkgPath, pkg, { spaces: 2 });
  } catch (err: unknown) {
    log.warn(
      `Failed to update root package.json name: ${err instanceof Error ? err.message : String(err)}`
    );
  }
}

export async function updateReleasePleaseConfig(
  projectDir: string,
  opts: ScaffoldOptions
) {
  const configPath = path.join(projectDir, "release-please-config.json");
  if (!(await fs.pathExists(configPath))) {
    return;
  }

  try {
    const config = await fs.readJson(configPath);
    if (config.packages?.["."]) {
      config.packages["."]["package-name"] = opts.projectName;
      config.packages["."].component = opts.projectName;
    }
    await fs.writeJson(configPath, config, { spaces: 2 });
  } catch (err: unknown) {
    log.warn(
      `Failed to update release-please-config.json name: ${err instanceof Error ? err.message : String(err)}`
    );
  }
}

/**
 * Point the web app's hosting and docs links at the new project:
 * the Cloudflare project name (`<name>.pages.dev`) and the docs "Edit on GitHub" base URL.
 */
export async function updateWebHosting(
  projectDir: string,
  opts: ScaffoldOptions
) {
  const webDir = path.join(projectDir, "apps", "web");
  const replacements: [string, [string, string][]][] = [
    [
      "cloudflare.config.ts",
      [['name: "sveltyzer"', `name: "${opts.projectName}"`]],
    ],
    [
      "package.json",
      [["--project-name sveltyzer", `--project-name ${opts.projectName}`]],
    ],
    [
      path.join("src", "lib", "docs", "source.ts"),
      [["stepupgaming/sveltyzer", `${opts.githubUser}/${opts.projectName}`]],
    ],
  ];

  for (const [file, pairs] of replacements) {
    const filePath = path.join(webDir, file);
    if (!(await fs.pathExists(filePath))) {
      continue;
    }
    try {
      let content = await fs.readFile(filePath, "utf-8");
      for (const [from, to] of pairs) {
        content = content.replaceAll(from, to);
      }
      await fs.writeFile(filePath, content, "utf-8");
    } catch (err: unknown) {
      log.warn(
        `Failed to update ${file}: ${err instanceof Error ? err.message : String(err)}`
      );
    }
  }
}
