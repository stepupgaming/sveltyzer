import type { DocumentText } from "mdsvex";
import { CONTENT_ROOT, type DocPage, type TocItem } from "./source";

// The plain text of each page by heading section (mdsvex `?text`), only on the server / at build time.
const texts = import.meta.glob<DocumentText>("/content/docs/**/*.md", {
  query: "?text",
  import: "default",
});

export function getText(page: DocPage): Promise<DocumentText> {
  const load = texts[`${CONTENT_ROOT}${page.file}`];
  if (!load) {
    throw new Error(`No text for ${page.file}`);
  }
  return load();
}

/** `##` and `###` headings, as the "On this page" list. */
export async function getToc(page: DocPage): Promise<TocItem[]> {
  const { sections } = await getText(page);
  return sections
    .filter((s) => s.id && (s.depth === 2 || s.depth === 3))
    .map((s) => ({ id: s.id as string, title: s.heading, depth: s.depth }));
}
