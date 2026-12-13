export const localeConfig = {
  en: { flag: "🇬🇧", label: "English", nativeName: "English" },
  tr: { flag: "🇹🇷", label: "Turkish", nativeName: "Türkçe" },
  es: { flag: "🇪🇸", label: "Spanish", nativeName: "Español" },
  fr: { flag: "🇫🇷", label: "French", nativeName: "Français" },
  de: { flag: "🇩🇪", label: "German", nativeName: "Deutsch" },
  pt: { flag: "🇵🇹", label: "Portuguese", nativeName: "Português" },
  it: { flag: "🇮🇹", label: "Italian", nativeName: "Italiano" },
  ru: { flag: "🇷🇺", label: "Russian", nativeName: "Русский" },
  ja: { flag: "🇯🇵", label: "Japanese", nativeName: "日本語" },
  zh: { flag: "🇨🇳", label: "Chinese", nativeName: "中文" },
} as const;

export type Locale = keyof typeof localeConfig;

export const locales = Object.keys(localeConfig) as Locale[];

export const defaultLocale: Locale = "en";

export const routing = { locales, defaultLocale } as const;

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && value in localeConfig;
}

/** Removes a leading `/<locale>` segment: `/tr/settings` → `/settings`. */
export function stripLocale(pathname: string): string {
  const [, first, ...rest] = pathname.split("/");
  if (isLocale(first)) {
    return `/${rest.join("/")}`;
  }
  return pathname;
}

/** Puts `locale` in front of a path: `/settings`, `tr` → `/tr/settings`. */
export function localizePath(pathname: string, locale: Locale): string {
  const bare = stripLocale(pathname);
  return bare === "/" ? `/${locale}` : `/${locale}${bare}`;
}

/** Picks the best supported locale from an Accept-Language header. */
export function negotiateLocale(acceptLanguage: string | null): Locale {
  if (!acceptLanguage) {
    return defaultLocale;
  }
  for (const part of acceptLanguage.split(",")) {
    const tag = part.split(";")[0]?.trim().toLowerCase().split("-")[0];
    if (isLocale(tag)) {
      return tag;
    }
  }
  return defaultLocale;
}
