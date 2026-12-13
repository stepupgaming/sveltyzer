/**
 * App theme colors as THREE.Color, kept in sync with the page.
 *
 * The theme defines its colors as CSS variables in oklch(), which three.js
 * can't parse. We read the variables from <html>, convert oklch to linear sRGB
 * ourselves, and read them again whenever the `class` (light/dark mode) or
 * `data-theme` (color theme) attribute of <html> changes.
 *
 * Call `useThemeColors()` during component init (it sets up an $effect).
 */
import { Color, LinearSRGBColorSpace } from "three";

export const THEME_COLOR_VARS = {
  primary: "--primary",
  foreground: "--foreground",
  muted: "--muted",
  mutedForeground: "--muted-foreground",
  background: "--background",
  accent: "--accent",
  chart1: "--chart-1",
  chart2: "--chart-2",
  chart3: "--chart-3",
} as const;

export type ThemeColorName = keyof typeof THEME_COLOR_VARS;
export type ThemeColorMap = Record<ThemeColorName, Color>;

/** Whether the page is in dark mode, read alongside the colors. */
export interface ThemeColors extends ThemeColorMap {
  readonly dark: boolean;
}

const FALLBACK = "#808080";

/** Parses one CSS number, allowing percentages and `none`. */
const num = (token: string | undefined, percentScale: number): number => {
  if (!token || token === "none") {
    return 0;
  }
  if (token.endsWith("%")) {
    return (Number.parseFloat(token) / 100) * percentScale;
  }
  if (token.endsWith("deg")) {
    return Number.parseFloat(token);
  }
  if (token.endsWith("turn")) {
    return Number.parseFloat(token) * 360;
  }
  if (token.endsWith("rad")) {
    return (Number.parseFloat(token) * 180) / Math.PI;
  }
  return Number.parseFloat(token);
};

const OKLCH_FN = /^oklch\(\s*([^)]*)\)$/i;
const CHANNEL_SEPARATOR = /[\s,]+/;
const CSS_COLOR_FN = /^(#|rgba?\(|hsla?\()/i;
const NAMED_COLOR = /^[a-z]+$/i;

/**
 * Converts `oklch(L C H [/ A])` to linear-sRGB channels in [0, 1], clamped to
 * the sRGB gamut. Returns null when the string isn't oklch().
 */
export function oklchToLinearSrgb(
  value: string
): [number, number, number] | null {
  const match = value.trim().match(OKLCH_FN);
  if (!match?.[1]) {
    return null;
  }
  const [channels] = match[1].split("/");
  const parts = (channels ?? "").trim().split(CHANNEL_SEPARATOR);
  if (parts.length < 3) {
    return null;
  }

  const L = num(parts[0], 1);
  const C = num(parts[1], 0.4);
  const h = (num(parts[2], 1) * Math.PI) / 180;
  if (![L, C, h].every(Number.isFinite)) {
    return null;
  }

  // OKLCH -> OKLab
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);

  // OKLab -> LMS (cube roots) -> LMS
  const l = (L + 0.396_337_777_4 * a + 0.215_803_757_3 * b) ** 3;
  const m = (L - 0.105_561_345_8 * a - 0.063_854_172_8 * b) ** 3;
  const s = (L - 0.089_484_177_5 * a - 1.291_485_548 * b) ** 3;

  // LMS -> linear sRGB
  const r = 4.076_741_662_1 * l - 3.307_711_591_3 * m + 0.230_969_929_2 * s;
  const g = -1.268_438_004_6 * l + 2.609_757_401_1 * m - 0.341_319_396_5 * s;
  const bl = -0.004_196_086_3 * l - 0.703_418_614_7 * m + 1.707_614_701 * s;

  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  return [clamp(r), clamp(g), clamp(bl)];
}

let probe: CanvasRenderingContext2D | null | undefined;

/** Last resort for formats three can't parse: let a 2D canvas paint it. */
function viaCanvas(value: string, target: Color): boolean {
  if (probe === undefined) {
    probe = document
      .createElement("canvas")
      .getContext("2d", { willReadFrequently: true });
  }
  if (!probe) {
    return false;
  }
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "#000";
  probe.fillStyle = value;
  probe.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0] = probe.getImageData(0, 0, 1, 1).data;
  target.setRGB(r / 255, g / 255, b / 255, "srgb");
  return true;
}

/** Converts any CSS color string (oklch, hex, rgb, hsl, ...) to a THREE.Color. */
export function cssColorToThree(value: string, target = new Color()): Color {
  const v = value.trim();
  if (!v) {
    return target.set(FALLBACK);
  }

  const lin = oklchToLinearSrgb(v);
  if (lin) {
    return target.setRGB(lin[0], lin[1], lin[2], LinearSRGBColorSpace);
  }

  // three handles hex, rgb(), hsl() and named colors. It warns (but doesn't
  // throw) on unknown formats, so only try it on the formats it knows.
  if (CSS_COLOR_FN.test(v) || NAMED_COLOR.test(v)) {
    return target.setStyle(v);
  }
  if (typeof document !== "undefined" && viaCanvas(v, target)) {
    return target;
  }
  return target.set(FALLBACK);
}

/** Reads the theme variables from an element (default: <html>) once. */
export function readThemeColors(element?: Element): ThemeColorMap {
  const style =
    typeof window === "undefined"
      ? null
      : getComputedStyle(element ?? document.documentElement);
  const out = {} as ThemeColorMap;
  for (const [name, cssVar] of Object.entries(THEME_COLOR_VARS) as [
    ThemeColorName,
    string,
  ][]) {
    out[name] = cssColorToThree(style?.getPropertyValue(cssVar) ?? "");
  }
  return out;
}

/**
 * Reactive theme colors. Each read returns a fresh THREE.Color instance after
 * a theme change, so `<T.MeshStandardMaterial color={theme.primary} />`
 * updates on its own. Must be called during component initialisation.
 */
export function useThemeColors(): ThemeColors {
  let colors = $state.raw<ThemeColorMap>(readThemeColors());
  let dark = $state(
    typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark")
  );

  $effect(() => {
    const root = document.documentElement;
    const refresh = () => {
      colors = readThemeColors(root);
      dark = root.classList.contains("dark");
    };
    refresh();

    const observer = new MutationObserver(refresh);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "style"],
    });
    return () => observer.disconnect();
  });

  const result = {
    get dark() {
      return dark;
    },
  } as ThemeColors;
  for (const name of Object.keys(THEME_COLOR_VARS) as ThemeColorName[]) {
    Object.defineProperty(result, name, {
      enumerable: true,
      get: () => colors[name],
    });
  }
  return result;
}
