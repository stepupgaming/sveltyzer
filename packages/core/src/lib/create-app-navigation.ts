import {
  isLocale,
  type Locale,
  localizePath,
  stripLocale,
} from "@workspace/i18n";
import type { AppNavigation } from "./app-navigation";

interface Options {
  /** Returns the current locale, e.g. from route params. */
  getLocale: () => string | undefined;
  /** Returns the full current pathname, e.g. `page.url.pathname`. */
  getPathname: () => string;
  /** SvelteKit's `goto`. */
  goto: (url: string, opts?: { replace?: boolean; reset?: boolean }) => unknown;
}

/** Builds an `AppNavigation` for a SvelteKit app with `/[locale]/...` routes. */
export function createAppNavigation({
  goto,
  getPathname,
  getLocale,
}: Options): AppNavigation {
  const locale = (): Locale => {
    const value = getLocale();
    return isLocale(value) ? value : "en";
  };
  return {
    get locale() {
      return locale();
    },
    get pathname() {
      const bare = stripLocale(getPathname());
      return bare.length > 1 && bare.endsWith("/") ? bare.slice(0, -1) : bare;
    },
    href: (path) => localizePath(path, locale()),
    navigate: (path, options) => {
      goto(localizePath(path, locale()), { replace: options?.replace });
    },
    switchLocale: (next) => {
      goto(localizePath(getPathname(), next), { replace: true, reset: false });
    },
  };
}
