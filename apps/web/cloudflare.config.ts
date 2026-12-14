import { defineConfig } from "cf/config";

// Build settings for @sveltejs/adapter-cloudflare. `pnpm deploy:web` builds the
// site, repackages it for Cloudflare Pages and uploads it to <name>.pages.dev.
export default defineConfig({
  worker: {
    name: "sveltyzer",
    compatibilityDate: "2026-12-01",
  },
});
