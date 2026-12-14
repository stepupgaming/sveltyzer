import { describe, expect, it } from "vitest";
import {
  detectPackageManager,
  rewriteCommands,
  rewriteWorkflow,
} from "./package-manager.js";

const npm = { name: "npm", version: "10.9.2" } as const;
const bun = { name: "bun", version: "1.3.1" } as const;
const yarnClassic = { name: "yarn", version: "1.22.22" } as const;
const yarnBerry = { name: "yarn", version: "4.5.0" } as const;

describe("detectPackageManager", () => {
  it("reads the user agent of each package manager", () => {
    expect(
      detectPackageManager("bun/1.3.1 npm/? node/v24.3.0 win32 x64")
    ).toEqual(bun);
    expect(detectPackageManager("pnpm/10.34.9 npm/? node/v22.0.0")).toEqual({
      name: "pnpm",
      version: "10.34.9",
    });
    expect(detectPackageManager("yarn/1.22.22 npm/? node/v22.0.0")).toEqual(
      yarnClassic
    );
  });

  it("falls back to npm without a user agent", () => {
    expect(detectPackageManager("")).toEqual({ name: "npm" });
  });
});

describe("rewriteCommands", () => {
  it("leaves pnpm commands alone for pnpm", () => {
    const text = "pnpm tauri android build --apk";
    expect(rewriteCommands(text, { name: "pnpm" })).toBe(text);
  });

  it("uses each tool's script runner", () => {
    expect(rewriteCommands("`pnpm web dev`", npm)).toBe("`npm run web dev`");
    expect(rewriteCommands("`pnpm build`", bun)).toBe("`bun run build`");
    expect(rewriteCommands("`pnpm build`", yarnClassic)).toBe(
      "`yarn run build`"
    );
  });

  it("adds -- before flags for npm only", () => {
    expect(rewriteCommands("pnpm tauri android build --apk", npm)).toBe(
      "npm run tauri -- android build --apk"
    );
    expect(rewriteCommands("pnpm tauri android build --apk", bun)).toBe(
      "bun run tauri android build --apk"
    );
  });

  it("rewrites install and dlx", () => {
    expect(rewriteCommands("pnpm install\npnpm dlx ultracite fix", bun)).toBe(
      "bun install\nbunx ultracite fix"
    );
    expect(rewriteCommands("pnpm dlx ultracite fix", yarnClassic)).toBe(
      "npx ultracite fix"
    );
    expect(rewriteCommands("pnpm dlx ultracite fix", yarnBerry)).toBe(
      "yarn dlx ultracite fix"
    );
  });

  it("stops at comments and table pipes", () => {
    expect(rewriteCommands("pnpm dev        # Start", npm)).toBe(
      "npm run dev        # Start"
    );
    expect(rewriteCommands("| `pnpm tauri dev` | x |", npm)).toBe(
      "| `npm run tauri dev` | x |"
    );
  });
});

// GitHub expressions in the sample workflow are not template literals.
const EXPR = "$";

describe("rewriteWorkflow", () => {
  const workflow = [
    "    steps:",
    "      - name: Setup pnpm",
    "        uses: pnpm/action-setup@v4",
    "",
    "      - name: Setup Node.js",
    "        uses: actions/setup-node@v4",
    "        with:",
    "          node-version: 22",
    '          cache: "pnpm"',
    "",
    "      - name: Install dependencies",
    "        run: pnpm install --frozen-lockfile",
    "",
    "      - name: Cache pnpm store",
    "        uses: actions/cache@v4",
    "        with:",
    '          path: "~/.pnpm-store"',
    `          key: ${EXPR}{{ runner.os }}-pnpm-store-${EXPR}{{ hashFiles('**/pnpm-lock.yaml') }}`,
    "          restore-keys: |",
    `            ${EXPR}{{ runner.os }}-pnpm-store-`,
    "",
    "      - name: Build",
    "        run: pnpm build",
    "",
  ].join("\n");

  it("switches npm to npm ci and its cache", () => {
    const out = rewriteWorkflow(workflow, npm);
    expect(out).not.toContain("pnpm");
    expect(out).toContain('cache: "npm"');
    expect(out).toContain("run: npm ci");
    expect(out).toContain("run: npm run build");
  });

  it("sets up bun", () => {
    const out = rewriteWorkflow(workflow, bun);
    expect(out).not.toContain("pnpm");
    expect(out).toContain("uses: oven-sh/setup-bun@v2");
    expect(out).toContain("run: bun install --frozen-lockfile");
    expect(out).not.toContain("cache:");
  });
});
