// biome-ignore-all lint/performance/noBarrelFile: mdsvex needs one module that exports the element overrides.
// Element replacements for every mdsvex document (see `components` in mdsvex.config.ts).
export { default as a } from "./components/doc-link.svelte";
export { default as table } from "./components/doc-table.svelte";
