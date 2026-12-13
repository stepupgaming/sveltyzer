/**
 * Reactive state saved in localStorage, in the zustand `persist` format
 * `{"state": {...}, "version": 0}` so existing saved settings (and the inline
 * script in `app.html` that reads `theme-storage` before first paint) keep working.
 *
 * - SSR-safe: on the server it only holds the defaults and never touches storage.
 * - Saved values are merged over the defaults, so adding a field later is safe.
 * - Changes made in another tab arrive through the `storage` event.
 *
 * Make a new persisted store like this (`stores/<name>-store.svelte.ts`):
 *
 * ```ts
 * import { PersistedState } from "@workspace/core/lib/persisted-state.svelte";
 *
 * class FooStore {
 *   #persisted = new PersistedState("foo-storage", { size: "md" as "sm" | "md" });
 *
 *   get size() {
 *     return this.#persisted.current.size; // reactive in components
 *   }
 *
 *   setSize = (size: "sm" | "md") => this.#persisted.set({ size }); // saves too
 * }
 *
 * export const fooStore = new FooStore();
 * ```
 *
 * Always write through `set()`; mutating `current` directly is not saved.
 */
export interface PersistedStateOptions<T> {
  /** Called after every change, local or from another tab (not on the initial load). */
  onChange?: (value: T) => void;
  /** Written next to the state, as zustand did. Default 0. */
  version?: number;
}

const hasStorage = () =>
  typeof window !== "undefined" && typeof window.localStorage !== "undefined";

export class PersistedState<T extends object> {
  current = $state.raw<T>() as T;

  readonly #key: string;
  readonly #defaults: T;
  readonly #version: number;
  readonly #onChange?: (value: T) => void;
  #stopSync?: () => void;

  constructor(
    key: string,
    defaults: T,
    options: PersistedStateOptions<T> = {}
  ) {
    this.#key = key;
    this.#defaults = defaults;
    this.#version = options.version ?? 0;
    this.#onChange = options.onChange;
    this.current = this.#read(
      hasStorage() ? window.localStorage.getItem(key) : null
    );

    if (typeof window !== "undefined") {
      const onStorage = (event: StorageEvent) => {
        if (
          event.key !== this.#key ||
          event.storageArea !== window.localStorage
        ) {
          return;
        }
        this.current = this.#read(event.newValue);
        this.#onChange?.(this.current);
      };
      window.addEventListener("storage", onStorage);
      this.#stopSync = () => window.removeEventListener("storage", onStorage);
    }
  }

  /** Merges `patch` into the value, saves it and calls `onChange`. */
  set(patch: Partial<T>): void {
    this.current = { ...this.current, ...patch };
    this.#write();
    this.#onChange?.(this.current);
  }

  /** Stops listening for changes from other tabs. Module-level stores never need this. */
  destroy(): void {
    this.#stopSync?.();
    this.#stopSync = undefined;
  }

  #read(raw: string | null): T {
    if (!raw) {
      return { ...this.#defaults };
    }
    try {
      const state = JSON.parse(raw)?.state;
      return state && typeof state === "object"
        ? { ...this.#defaults, ...state }
        : { ...this.#defaults };
    } catch (error) {
      console.error(`[PersistedState] Could not read ${this.#key}:`, error);
      return { ...this.#defaults };
    }
  }

  #write(): void {
    if (!hasStorage()) {
      return;
    }
    try {
      window.localStorage.setItem(
        this.#key,
        JSON.stringify({ state: this.current, version: this.#version })
      );
    } catch (error) {
      console.error(`[PersistedState] Could not save ${this.#key}:`, error);
    }
  }
}
