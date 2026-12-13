/**
 * Types the pointer event props (onclick, onpointerenter, ...) that
 * `interactivity()` from @threlte/extras adds to <T> components.
 * Import it type-only where those props are used:
 * `import type {} from "../lib/interactivity-types";`
 */
import type { InteractivityProps } from "@threlte/extras";

declare global {
  // biome-ignore lint/style/noNamespace: Threlte types its props through this global namespace.
  namespace Threlte {
    interface UserProps extends InteractivityProps {}
  }
}
