import type { DrawerComponentProps } from "@harshmandan/svaul";
import { getContext, setContext } from "svelte";

export type DrawerDirection = NonNullable<DrawerComponentProps["direction"]>;

/** Options set on <Drawer.Root> and applied by <Drawer.Content>. */
export type DrawerRootOptions = Omit<
  DrawerComponentProps,
  | "open"
  | "children"
  | "class"
  | "style"
  | "trigger"
  | "content"
  | "overlay"
  | "title"
  | "description"
  | "header"
  | "footer"
  | "handle"
>;

export interface DrawerContext {
  readonly direction: DrawerDirection;
  open: boolean;
  readonly options: DrawerRootOptions;
  setOpen(value: boolean): void;
}

const KEY = Symbol("drawer");

export const setDrawerContext = (ctx: DrawerContext) => setContext(KEY, ctx);

export function getDrawerContext(): DrawerContext {
  const ctx = getContext<DrawerContext | undefined>(KEY);
  if (!ctx) {
    throw new Error("Drawer parts must be inside <Drawer.Root>");
  }
  return ctx;
}
