import { m } from "./paraglide/messages.js";
import {
  isServer,
  overwriteGetLocale,
  getLocale as paraglideGetLocale,
} from "./paraglide/runtime.js";
import type { Locale } from "./routing";

// biome-ignore lint/performance/noBarrelFile: wrapper package
export { m } from "./paraglide/messages.js";
export * from "./routing";

/** Any message id, e.g. `"navigation_home"`. */
export type MessageId = keyof typeof m;
export type MessageInputs = Record<string, string | number>;

// Paraglide's own resolution: AsyncLocalStorage on the server (see
// `@workspace/i18n/server`), then the URL, then the base locale.
const fallbackGetLocale = paraglideGetLocale;
let routeLocale: (() => Locale) | undefined;

// On the client the locale comes from the route param. Reading it through the
// getter keeps every `m.*()` call in markup reactive to client-side navigation.
export function getLocale(): Locale {
  return (isServer ? undefined : routeLocale?.()) ?? fallbackGetLocale();
}
overwriteGetLocale(getLocale);

/**
 * Call once in the `[locale]` layout: `setI18n(() => data.locale)`.
 * Messages read the getter lazily, so a locale switch re-renders them in place.
 */
export function setI18n(locale: () => Locale): void {
  routeLocale = locale;
}

/** Current locale. Read `.current` inside markup or `$derived` to stay reactive. */
export function useLocale(): { readonly current: Locale } {
  return {
    get current() {
      return getLocale();
    },
  };
}

/** True when `id` names a compiled message. */
export function isMessageId(id: string): id is MessageId {
  return Object.hasOwn(m, id);
}

/**
 * Looks up a message by a key only known at runtime (nav config, store data).
 * Prefer `m.some_key()` when the key is static: it is type-checked and tree-shaken.
 */
export function msg(id: string, inputs?: MessageInputs): string {
  if (!isMessageId(id)) {
    return id;
  }
  const fn = m[id] as (inputs?: MessageInputs) => string;
  return fn(inputs);
}

const CAMEL_BOUNDARY = /(?<=[a-z0-9])([A-Z])/g;

/**
 * Message lookup for one prefix with keys from config: `scoped("navigation")("threeD")`
 * resolves `navigation_three_d`. Unknown keys come back unchanged.
 */
export function scoped(prefix: string) {
  return (key: string, inputs?: MessageInputs): string => {
    const id = `${prefix}_${key.replace(CAMEL_BOUNDARY, "_$1").toLowerCase()}`;
    return isMessageId(id) ? msg(id, inputs) : key;
  };
}
