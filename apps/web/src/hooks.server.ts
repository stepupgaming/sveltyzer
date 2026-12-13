import { redirect } from "@sveltejs/kit";
import type { Handle } from "@sveltejs/kit/hooks";
import {
  defaultLocale,
  isLocale,
  localizePath,
  negotiateLocale,
} from "@workspace/i18n/routing";
import { withLocale } from "@workspace/i18n/server";

// Paths that never get a locale prefix.
const UNLOCALIZED = /^\/(api|_app|docs-search)(\/|$)|\.[a-z0-9]+$/i;

export const handle: Handle = ({ event, resolve }) => {
  // Only read `url.search` inside the redirect: prerendering forbids it.
  const { pathname } = event.url;
  const first = pathname.split("/")[1];

  // Like next-intl's middleware: `/settings` → `/en/settings`, picked from Accept-Language.
  if (!(isLocale(first) || UNLOCALIZED.test(pathname))) {
    const locale = negotiateLocale(
      event.request.headers.get("accept-language")
    );
    redirect(307, localizePath(pathname, locale) + event.url.search);
  }

  const lang = isLocale(first) ? first : defaultLocale;
  // Paraglide's `m.*()` calls read the request's locale from AsyncLocalStorage.
  return withLocale(lang, event.url.origin, () =>
    resolve(event, {
      transformPageChunk: ({ html }) => html.replace("%lang%", lang),
    })
  );
};
