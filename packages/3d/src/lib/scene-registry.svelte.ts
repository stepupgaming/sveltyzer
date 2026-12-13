/**
 * Which 3D scene the app's single, persistent canvas shows, and where.
 *
 * Every app mounts one <SceneHost> in its layout. Pages never create a canvas:
 * they render a <SceneViewport>, which registers a scene here together with
 * its placeholder element. The host draws the active scene over that element.
 * Keeping one WebGL context for the whole session avoids running out of
 * contexts in Tauri WebViews when users move between pages.
 *
 * The registry keeps a stack: the newest registration is shown, and releasing
 * it falls back to the one before (if still registered).
 *
 * Client-only: only call `show()` from effects or event handlers. This module
 * imports no three.js, so pages can use it without loading the 3D chunk.
 */
import { type Component, untrack } from "svelte";

// biome-ignore lint/suspicious/noExplicitAny: scenes have arbitrary props.
export type AnyComponent = Component<any>;
export type SceneLoader = () => Promise<{ default: AnyComponent }>;

export interface SceneEntryInit {
  /** The placeholder the canvas is positioned over. */
  element: HTMLElement;
  /** Or a lazy import of it, e.g. `() => import("./my-scene.svelte")`. */
  load?: SceneLoader;
  props?: Record<string, unknown>;
  /** The scene component, rendered inside the shared <Canvas>. */
  scene?: AnyComponent;
}

export class SceneEntry {
  readonly id: number;
  readonly scene: AnyComponent | undefined;
  readonly load: SceneLoader | undefined;
  readonly element: HTMLElement;
  props = $state.raw<Record<string, unknown>>({});
  /** Set by the host once the scene component is mounted in the canvas. */
  ready = $state(false);
  /** Set by the host when the scene (or three.js) failed to load. */
  error = $state<unknown>(undefined);

  constructor(id: number, init: SceneEntryInit) {
    this.id = id;
    this.scene = init.scene;
    this.load = init.load;
    this.element = init.element;
    this.props = init.props ?? {};
  }
}

export interface SceneHandle {
  readonly entry: SceneEntry;
  /** Stop showing this scene. Safe to call more than once. */
  release(): void;
  /** Replace the scene's props. */
  update(props: Record<string, unknown>): void;
}

class SceneRegistry {
  #stack = $state.raw<SceneEntry[]>([]);
  #nextId = 1;

  /** The scene to draw, or null when the canvas should be hidden. */
  get active(): SceneEntry | null {
    return this.#stack.at(-1) ?? null;
  }

  /** Whether any scene was ever registered (the host loads three.js then). */
  everUsed = $state(false);

  /**
   * Show a scene. Doesn't track any state, so it's safe to call from an
   * $effect (release it in the effect's cleanup).
   */
  show(init: SceneEntryInit): SceneHandle {
    if (!(init.scene || init.load)) {
      throw new Error("show() needs `scene` or `load`.");
    }
    const entry = new SceneEntry(this.#nextId++, init);
    untrack(() => {
      this.#stack = [...this.#stack, entry];
      this.everUsed = true;
    });
    return {
      entry,
      update: (props) => {
        entry.props = props;
      },
      release: () => {
        untrack(() => {
          this.#stack = this.#stack.filter((e) => e !== entry);
        });
      },
    };
  }
}

export const sceneRegistry = new SceneRegistry();
