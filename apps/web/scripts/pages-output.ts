// Turns the Cloudflare adapter's Worker output into a Cloudflare Pages folder,
// so the site can be served from the free <project>.pages.dev address.
// Run after `vite build`; `pnpm web deploy` does both and then uploads the folder.
import { cpSync, existsSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const workerOutput = ".cloudflare/output/v1/workers/default";
const pagesOutput = ".cloudflare/pages";

if (!existsSync(workerOutput)) {
  throw new Error(`${workerOutput} not found. Run \`vite build\` first.`);
}

rmSync(pagesOutput, { recursive: true, force: true });
cpSync(join(workerOutput, "assets"), pagesOutput, { recursive: true });
// Pages runs a `_worker.js` folder as the site's server code.
cpSync(join(workerOutput, "bundle"), join(pagesOutput, "_worker.js"), {
  recursive: true,
});
// Serve built assets and images straight from the CDN; everything else goes to SvelteKit.
const routes = {
  version: 1,
  include: ["/*"],
  exclude: ["/_app/*", "/*.png", "/*.webp", "/*.ico", "/*.svg"],
};
writeFileSync(join(pagesOutput, "_routes.json"), JSON.stringify(routes));
