import { PersistedState } from "@workspace/core/lib/persisted-state.svelte";

export type SidebarVariant = "sidebar" | "floating" | "inset";

class SidebarStore {
  readonly #persisted = new PersistedState<{ variant: SidebarVariant }>(
    "sidebar-storage",
    { variant: "sidebar" }
  );

  get variant(): SidebarVariant {
    return this.#persisted.current.variant;
  }

  setVariant = (variant: SidebarVariant) => {
    this.#persisted.set({ variant });
  };
}

export const sidebarStore = new SidebarStore();
