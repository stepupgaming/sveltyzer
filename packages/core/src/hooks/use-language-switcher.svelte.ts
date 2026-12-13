import { getAppNavigation } from "@workspace/core/lib/app-navigation";
import {
  isLocale,
  type Locale,
  localeConfig,
  useLocale,
} from "@workspace/i18n";

/** Call during component init (needs the app navigation and i18n contexts). */
export function useLanguageSwitcher() {
  const nav = getAppNavigation();
  const locale = useLocale();
  let pendingLocale = $state<Locale | null>(null);

  // The switch is done once the route reports the new locale.
  $effect(() => {
    if (pendingLocale && locale.current === pendingLocale) {
      pendingLocale = null;
    }
  });

  const changeLanguage = (newLocale: string) => {
    if (!isLocale(newLocale) || newLocale === locale.current || pendingLocale) {
      return;
    }
    pendingLocale = newLocale;
    nav.switchLocale(newLocale);
  };

  return {
    get locale(): Locale {
      return locale.current;
    },
    get currentConfig() {
      return localeConfig[locale.current];
    },
    get isPending() {
      return pendingLocale !== null;
    },
    changeLanguage,
  };
}
