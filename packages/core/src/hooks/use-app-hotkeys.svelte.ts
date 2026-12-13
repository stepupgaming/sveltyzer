import { hotkeys } from "@workspace/core/config/hotkeys";
import {
  handleThemeChange,
  useThemeTransition,
} from "@workspace/core/hooks/use-theme-transition.svelte";
import type { AppNavigation } from "@workspace/core/lib/app-navigation";
import { commandPaletteStore } from "@workspace/core/stores/command-palette-store.svelte";
import { hotkeysDialogStore } from "@workspace/core/stores/hotkeys-store.svelte";
import { useSidebar } from "@workspace/ui/components/sidebar";

/** How long the second key of a sequence like `g>h` may follow the first. */
const SEQUENCE_TIMEOUT_MS = 1000;

interface Chord {
  alt: boolean;
  ctrl: boolean;
  key: string;
  meta: boolean;
  mod: boolean;
  shift: boolean;
}

type ParsedHotkey =
  | { type: "chord"; chord: Chord }
  | { type: "sequence"; keys: string[] };

function parseChord(keys: string): Chord {
  const parts = keys.toLowerCase().split("+");
  const key = parts.at(-1) ?? "";
  const mods = new Set(parts.slice(0, -1));
  return {
    key,
    mod: mods.has("mod"),
    shift: mods.has("shift"),
    alt: mods.has("alt"),
    ctrl: mods.has("ctrl"),
    meta: mods.has("meta"),
  };
}

function parseHotkey(keys: string): ParsedHotkey {
  if (keys.includes(">")) {
    return { type: "sequence", keys: keys.toLowerCase().split(">") };
  }
  return { type: "chord", chord: parseChord(keys) };
}

const SINGLE_LETTER = /^[a-z]$/;
const LETTER_OR_DIGIT = /^[a-z0-9]$/;

function keyMatches(e: KeyboardEvent, key: string): boolean {
  if (e.key.toLowerCase() === key) {
    return true;
  }
  // Letters by physical key too, so layouts and Shift don't get in the way.
  return SINGLE_LETTER.test(key) && e.code === `Key${key.toUpperCase()}`;
}

function chordMatches(e: KeyboardEvent, chord: Chord): boolean {
  if (!keyMatches(e, chord.key)) {
    return false;
  }
  const isLetterOrDigit = LETTER_OR_DIGIT.test(chord.key);
  if (chord.mod) {
    if (!(e.ctrlKey || e.metaKey)) {
      return false;
    }
  } else if (e.ctrlKey !== chord.ctrl || e.metaKey !== chord.meta) {
    return false;
  }
  if (e.altKey !== chord.alt) {
    return false;
  }
  // Symbols like `?` need Shift on most layouts: only check Shift for letters/digits.
  if (isLetterOrDigit && e.shiftKey !== chord.shift) {
    return false;
  }
  return true;
}

function hasModifier(e: KeyboardEvent) {
  return e.ctrlKey || e.metaKey || e.altKey;
}

function isFormTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  if (target.isContentEditable) {
    return true;
  }
  return ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

/**
 * Registers the app-wide shortcuts from `config/hotkeys.ts`.
 * Call during init of a component inside `Sidebar.Provider`.
 */
export function useAppHotkeys(nav: AppNavigation) {
  const sidebar = useSidebar();
  const themeState = useThemeTransition();

  const actions: Record<string, () => void> = {
    "command-palette": () => commandPaletteStore.toggle(),
    "toggle-sidebar": () => sidebar.toggle(),
    "toggle-mode": () =>
      handleThemeChange(themeState.theme === "dark" ? "light" : "dark"),
    "go-home": () => nav.navigate("/home"),
    "go-dashboard": () => nav.navigate("/dashboard/overview"),
    "go-overview": () => nav.navigate("/dashboard/overview"),
    "go-analytics": () => nav.navigate("/dashboard/analytics"),
    "go-reports": () => nav.navigate("/dashboard/reports"),
    "go-settings": () => nav.navigate("/settings"),
    "show-hotkeys": () => hotkeysDialogStore.toggle(),
  };

  const bindings = hotkeys
    .filter((hotkey) => hotkey.id in actions)
    .map((hotkey) => ({
      id: hotkey.id,
      parsed: parseHotkey(hotkey.keys),
      run: actions[hotkey.id] as () => void,
    }));

  $effect(() => {
    let lastKey: { key: string; time: number } | null = null;

    // biome-ignore lint/complexity/noExcessiveCognitiveComplexity: one keydown handler for chords, sequences and modifiers reads clearer than split pieces.
    const onKeydown = (e: KeyboardEvent) => {
      if (e.isComposing || isFormTarget(e.target)) {
        return;
      }

      for (const binding of bindings) {
        if (
          binding.parsed.type === "chord" &&
          chordMatches(e, binding.parsed.chord)
        ) {
          e.preventDefault();
          // Keep the sidebar's own Ctrl+B listener from toggling it a second time.
          if (binding.id === "toggle-sidebar") {
            e.stopPropagation();
          }
          lastKey = null;
          binding.run();
          return;
        }
      }

      if (hasModifier(e) || e.key.length !== 1) {
        if (!["Shift", "Control", "Alt", "Meta"].includes(e.key)) {
          lastKey = null;
        }
        return;
      }

      const key = e.key.toLowerCase();
      const now = Date.now();

      if (lastKey && now - lastKey.time <= SEQUENCE_TIMEOUT_MS) {
        const first = lastKey.key;
        for (const binding of bindings) {
          if (
            binding.parsed.type === "sequence" &&
            binding.parsed.keys[0] === first &&
            binding.parsed.keys[1] === key
          ) {
            e.preventDefault();
            lastKey = null;
            binding.run();
            return;
          }
        }
      }

      lastKey = { key, time: now };
    };

    window.addEventListener("keydown", onKeydown, { capture: true });
    return () =>
      window.removeEventListener("keydown", onKeydown, { capture: true });
  });
}
