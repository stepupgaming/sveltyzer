import type { Themes } from "@workspace/core/config/themes";
import { PersistedState } from "@workspace/core/lib/persisted-state.svelte";
import { setTheme } from "mode-watcher";

interface PersistedThemeState {
  selectedTheme: Themes;
  sortOption: string;
}

/**
 * Sets `data-theme` on `<html>` ("default" means no theme).
 * `<ModeWatcher />` also writes `data-theme` (its own "theme" feature), so the value is
 * handed to mode-watcher's `setTheme` too; otherwise it would reset the attribute to "".
 */
export const applyTheme = (theme: Themes) => {
  if (typeof document === "undefined") {
    return;
  }
  const value = theme === "default" || !theme ? "" : theme;
  setTheme(value);
  const root = document.documentElement;
  if (value) {
    root.setAttribute("data-theme", value);
  } else {
    root.removeAttribute("data-theme");
  }
};

class ThemeStore {
  readonly #persisted = new PersistedState<PersistedThemeState>(
    "theme-storage",
    { selectedTheme: "default", sortOption: "default" },
    { onChange: (state) => applyTheme(state.selectedTheme) }
  );

  constructor() {
    applyTheme(this.selectedTheme);
  }

  get selectedTheme(): Themes {
    return this.#persisted.current.selectedTheme;
  }

  get sortOption(): string {
    return this.#persisted.current.sortOption;
  }

  setSelectedTheme = (selectedTheme: Themes) => {
    this.#persisted.set({ selectedTheme });
  };

  setSortOption = (sortOption: string) => {
    this.#persisted.set({ sortOption });
  };
}

export const themeStore = new ThemeStore();
