import { getContext, setContext } from "svelte";
import {
  type MessageKey,
  type Messages,
  messages,
  type Namespace,
} from "./messages";
import { defaultLocale, type Locale } from "./routing";

export type { MessageKey, Messages, Namespace } from "./messages";
// biome-ignore lint/performance/noBarrelFile: wrapper package
export { messages } from "./messages";
export * from "./routing";

export type TranslationValues = Record<string, string | number>;

const I18N_KEY = Symbol("i18n");

interface I18nContext {
  readonly locale: Locale;
}

/** Fills `{name}` placeholders. */
export function format(template: string, values?: TranslationValues): string {
  if (!values) {
    return template;
  }
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  );
}

/** Looks up a message without a component context (for load functions, server code). */
export function translate<N extends Namespace>(
  locale: Locale,
  namespace: N,
  key: MessageKey<N>,
  values?: TranslationValues
): string {
  const table = (messages[locale] ?? messages[defaultLocale])[namespace] as
    | Record<string, string>
    | undefined;
  const fallback = messages[defaultLocale][namespace] as Record<string, string>;
  const template = table?.[key] ?? fallback[key] ?? `${namespace}.${key}`;
  return format(template, values);
}

/**
 * Call once in the root layout. `getLocale` is read lazily, so passing
 * `() => params.locale` keeps every `t()` call reactive to route changes.
 */
export function setI18n(getLocale: () => Locale): I18nContext {
  const ctx: I18nContext = {
    get locale() {
      return getLocale();
    },
  };
  setContext(I18N_KEY, ctx);
  return ctx;
}

function getI18n(): I18nContext {
  return (
    getContext<I18nContext | undefined>(I18N_KEY) ?? { locale: defaultLocale }
  );
}

/** Current locale. Read `.current` inside markup or `$derived` to stay reactive. */
export function useLocale(): { readonly current: Locale } {
  const ctx = getI18n();
  return {
    get current() {
      return ctx.locale;
    },
  };
}

/**
 * Same shape as next-intl: `const t = useTranslations("HomePage"); t("title")`.
 * Calls made in markup re-run when the locale changes.
 */
export function useTranslations<N extends Namespace>(namespace: N) {
  const ctx = getI18n();
  return (key: MessageKey<N>, values?: TranslationValues): string =>
    translate(ctx.locale, namespace, key, values);
}
