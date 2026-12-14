import { execa } from "execa";
import type { PackageManager } from "./package-manager.js";

const PNPM_FALLBACK = "pnpm@10";

function isMissingCommand(err: unknown): boolean {
  return (
    err instanceof Error && (err as NodeJS.ErrnoException).code === "ENOENT"
  );
}

/**
 * Install dependencies with the project's package manager. When pnpm was chosen
 * but is not installed, run it through npx, which ships with Node.
 */
export async function installDeps(
  projectDir: string,
  pm: PackageManager
): Promise<void> {
  try {
    await execa(pm.name, ["install"], { cwd: projectDir });
  } catch (err: unknown) {
    if (!(pm.name === "pnpm" && isMissingCommand(err))) {
      throw err;
    }
    await execa("npx", ["--yes", PNPM_FALLBACK, "install"], {
      cwd: projectDir,
    });
  }
}
