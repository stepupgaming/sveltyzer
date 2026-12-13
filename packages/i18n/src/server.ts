import { AsyncLocalStorage } from "node:async_hooks";
import {
  getServerAsyncLocalStorage,
  overwriteServerAsyncLocalStorage,
  type ParaglideAsyncLocalStorage,
} from "./paraglide/runtime.js";
import type { Locale } from "./routing";

/**
 * Runs `fn` (a SvelteKit `resolve`) with `locale` as the request's locale, so
 * `m.*()` calls during SSR use it even with many requests in flight.
 */
export function withLocale<T>(locale: Locale, origin: string, fn: () => T): T {
  let storage = getServerAsyncLocalStorage();
  if (!storage) {
    storage = new AsyncLocalStorage() as ParaglideAsyncLocalStorage;
    overwriteServerAsyncLocalStorage(storage);
  }
  return storage.run({ locale, origin }, fn);
}
