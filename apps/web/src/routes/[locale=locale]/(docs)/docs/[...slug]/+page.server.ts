import { error } from "@sveltejs/kit";
import { locales } from "@workspace/i18n/routing";
import {
  editUrl,
  getNeighbours,
  getPage,
  pages,
} from "../../../../../lib/docs/source";
import { getToc } from "../../../../../lib/docs/text.server";
import type { EntryGenerator, PageServerLoad } from "./$types";

export const prerender = true;

// Content is English for every locale, like before.
export const entries: EntryGenerator = () =>
  locales.flatMap((locale) =>
    pages.map((page) => ({ locale, slug: page.slug }))
  );

export const load: PageServerLoad = async ({ params }) => {
  const page = getPage(params.slug);
  if (!page) {
    error(404, "Page not found");
  }
  const { previous, next } = getNeighbours(page.slug);
  return {
    page,
    toc: await getToc(page),
    previous,
    next,
    editUrl: editUrl(page),
  };
};
