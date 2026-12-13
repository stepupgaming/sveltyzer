import { type Handle, redirect } from "@sveltejs/kit";
import { isLocale, localizePath, negotiateLocale } from "@workspace/i18n/routing";

// Paths that never get a locale prefix.
const UNLOCALIZED = /^\/(api|_app|docs-search)(\/|$)|\.[a-z0-9]+$/i;

export const handle: Handle = async ({ event, resolve }) => {
  const { pathname, search } = event.url;
  const first = pathname.split("/")[1];

  // Like next-intl's middleware: `/settings` → `/en/settings`, picked from Accept-Language.
  if (!(isLocale(first) || UNLOCALIZED.test(pathname))) {
    const locale = negotiateLocale(event.request.headers.get("accept-language"));
    redirect(307, localizePath(pathname, locale) + search);
  }

  const lang = isLocale(first) ? first : "en";
  return resolve(event, {
    transformPageChunk: ({ html }) => html.replace("%lang%", lang),
  });
};
