import adapter from "@sveltejs/adapter-cloudflare";
import { sveltekit } from "@sveltejs/kit/vite";
import tailwindcss from "@tailwindcss/vite";
import { mdsvex } from "mdsvex";
import { defineConfig } from "vite";
import { mdsvexConfig } from "./mdsvex.config.ts";

const PATH_SEPARATOR = /[/\\]/;

export default defineConfig({
  plugins: [
    tailwindcss(),
    // mdsvex 1.x is a Vite plugin (not a preprocessor) and must run before sveltekit().
    mdsvex(mdsvexConfig),
    sveltekit({
      extensions: [".svelte", ".svx", ".md"],
      compilerOptions: {
        runes: ({ filename }) =>
          filename.split(PATH_SEPARATOR).includes("node_modules")
            ? undefined
            : true,
      },
      adapter: adapter(),
    }),
  ],
  // Dev only: keep a single copy of three.js when @workspace/3d is used
  // (otherwise Vite pre-bundles one copy inside Threlte and serves another from source).
  optimizeDeps: {
    include: [
      "@workspace/3d > three",
      "@workspace/3d > three/examples/jsm/environments/RoomEnvironment.js",
    ],
  },
  server: {
    port: 3001,
    // Serve shared assets (e.g. packages/ui/src/assets) in dev.
    fs: { allow: ["../../packages"] },
  },
});
