import type { Locale } from "@workspace/i18n";
import { getContext, setContext } from "svelte";

/**
 * How the shared app shell talks to the host app's router.
 * Each SvelteKit app builds one from `page` and `goto` and passes it to
 * `<AppLayout nav={...}>`. Paths here never include the locale prefix:
 * core works with `/settings`; the host turns it into `/tr/settings`.
 */
export interface AppNavigation {
  /** Turns a bare path (`/settings`) into a link for the current locale. */
  href(path: string): string;
  /** Current locale. */
  readonly locale: Locale;
  /** Goes to a bare path in the current locale. */
  navigate(path: string, options?: { replace?: boolean }): void;
  /** Current path without the locale prefix, no trailing slash (`/` for the root). */
  readonly pathname: string;
  /** Reloads the current page in another locale. */
  switchLocale(locale: Locale): void;
}

const KEY = Symbol("app-navigation");

export function setAppNavigation(nav: AppNavigation): AppNavigation {
  return setContext(KEY, nav);
}

export function getAppNavigation(): AppNavigation {
  const nav = getContext<AppNavigation | undefined>(KEY);
  if (!nav) {
    throw new Error(
      "getAppNavigation() needs <AppLayout> (or setAppNavigation) higher up the tree"
    );
  }
  return nav;
}
