import { json } from "@sveltejs/kit";
import type { SearchDocument } from "../../lib/docs/search";
import { docHref, orderedPages } from "../../lib/docs/source";
import { getText } from "../../lib/docs/text.server";
import type { RequestHandler } from "./$types";

// The docs search index, built once at build time (prerendered to a static JSON file).
export const prerender = true;

export const GET: RequestHandler = async () => {
  const documents: SearchDocument[] = await Promise.all(
    orderedPages.map(async (page) => {
      const { sections } = await getText(page);
      return {
        href: docHref(page.slug),
        title: page.title,
        description: page.description ?? "",
        sections: sections
          .filter((s) => s.heading || s.text)
          .map((s) => ({
            id: s.id ?? "",
            heading: s.heading,
            text: s.text.replace(/\s+/g, " ").trim(),
          })),
      };
    })
  );
  return json(documents);
};
