import { mode, setMode, userPrefersMode } from "mode-watcher";

export type ThemeOption = "light" | "dark" | "system";

function resolveMode(value: ThemeOption): "light" | "dark" {
  if (value !== "system") {
    return value;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/**
 * mode-watcher updates the `<html>` class on the next animation frame, which is too late
 * for a view transition snapshot, so the class is applied here synchronously as well.
 */
function applyModeNow(value: ThemeOption) {
  const root = document.documentElement;
  const resolved = resolveMode(value);
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
}

/** Switches light/dark/system with a circular reveal (View Transitions API) from the click point. */
export function handleThemeChange(
  newTheme: ThemeOption,
  event?: { clientX: number; clientY: number }
) {
  if (typeof document === "undefined") {
    return;
  }

  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (!document.startViewTransition || prefersReducedMotion) {
    setMode(newTheme);
    return;
  }

  if (event && (event.clientX || event.clientY)) {
    root.style.setProperty("--x", `${event.clientX}px`);
    root.style.setProperty("--y", `${event.clientY}px`);
  } else {
    root.style.removeProperty("--x");
    root.style.removeProperty("--y");
  }

  document.startViewTransition(() => {
    applyModeNow(newTheme);
    setMode(newTheme);
  });
}

/**
 * `theme` is the user's choice (`light`, `dark` or `system`),
 * `resolvedTheme` the mode actually shown (`light` or `dark`).
 */
export function useThemeTransition() {
  return {
    get theme(): ThemeOption {
      return userPrefersMode.current;
    },
    get resolvedTheme(): "light" | "dark" | undefined {
      return mode.current;
    },
    handleThemeChange,
  };
}
