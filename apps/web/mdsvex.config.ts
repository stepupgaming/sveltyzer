import type { MdsvexOptions } from "mdsvex";
import { createHighlighter } from "shiki";

/**
 * mdsvex 1.x is a Vite plugin with its own markdown parser (PFM), not a
 * remark/rehype preprocessor:
 * - `*text*` is bold and `_text_` is italic;
 * - `heading_ids` gives headings GitHub-style ids (no rehype-slug needed);
 * - `?metadata` and `?text` imports give the frontmatter and the plain text
 *   (by heading section) of a document, used for the docs nav, TOC and search.
 *
 * Code fences are highlighted with one dark Shiki theme: design.md puts code
 * on crucible slate in light and dark mode alike. Each block gets a header
 * strip with its filename (`title="..."` in the fence meta) or language.
 * ```mermaid fences become a placeholder the docs page renders on the client.
 */

const CODE_THEME = "vesper";
const TITLE_META = /title="([^"]*)"/;

const LANGS = [
  "bash",
  "css",
  "html",
  "javascript",
  "json",
  "jsonc",
  "markdown",
  "powershell",
  "properties",
  "rust",
  "svelte",
  "toml",
  "tsx",
  "typescript",
  "yaml",
] as const;

const shiki = await createHighlighter({
  themes: [CODE_THEME],
  langs: [...LANGS],
});

const ALIASES: Record<string, string> = {
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  ts: "typescript",
  js: "javascript",
  yml: "yaml",
  ps1: "powershell",
  md: "markdown",
};

/** Header label for untitled blocks; shell blocks read as a terminal. */
const LANG_LABELS: Record<string, string> = {
  bash: "Terminal",
  sh: "Terminal",
  shell: "Terminal",
  zsh: "Terminal",
  powershell: "PowerShell",
  ps1: "PowerShell",
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// Handled by a click listener on the docs page (src/lib/docs/layout/docs-page.svelte).
const SVG =
  'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
const COPY_BUTTON =
  `<button type="button" class="docs-copy" aria-label="Copy code">` +
  `<svg class="docs-copy-idle" ${SVG}><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>` +
  `<svg class="docs-copy-done" ${SVG}><path d="M20 6 9 17l-5-5"/></svg>` +
  "</button>";

function resolveLang(lang: string): string {
  const name = ALIASES[lang] ?? lang;
  return shiki.getLoadedLanguages().includes(name) ? name : "text";
}

function highlight(
  code: string,
  { lang, meta, inline }: { lang: string; meta: string; inline: boolean }
) {
  if (inline) {
    return null;
  }
  if (lang === "mermaid") {
    return `<div class="docs-mermaid not-prose" data-chart="${escapeHtml(code)}"></div>`;
  }
  const html = shiki
    .codeToHtml(code, {
      lang: resolveLang(lang),
      theme: CODE_THEME,
    })
    // Svelte flags tabindex on <pre> (a11y_no_noninteractive_tabindex).
    .replace(' tabindex="0"', "");
  const title = TITLE_META.exec(meta)?.[1];
  const label = title ?? LANG_LABELS[lang] ?? (lang || "text");
  const caption = `<figcaption class="docs-code-title"><span${title ? ' class="docs-code-file"' : ""}>${escapeHtml(label)}</span>${COPY_BUTTON}</figcaption>`;
  return `<figure class="docs-code not-prose" data-lang="${escapeHtml(lang)}">${caption}${html}</figure>`;
}

export const mdsvexConfig: MdsvexOptions = {
  extensions: [".svx", ".md"],
  heading_ids: true,
  highlight,
  // `a` and `table` replacements for every markdown document (locale-aware links, scrollable tables).
  components: [new URL("./src/lib/docs/markdown.ts", import.meta.url)],
  // Search reads `?text`; code blocks would only add noise there.
  text: { code_blocks: false },
};
