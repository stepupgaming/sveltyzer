<script lang="ts">
  import CircleAlert from "@lucide/svelte/icons/circle-alert";
  import CircleCheck from "@lucide/svelte/icons/circle-check";
  import CircleX from "@lucide/svelte/icons/circle-x";
  import Info from "@lucide/svelte/icons/info";
  import TriangleAlert from "@lucide/svelte/icons/triangle-alert";
  import { cn } from "@workspace/ui/lib/utils";
  import type { Snippet } from "svelte";

  type CalloutType =
    | "info"
    | "note"
    | "warn"
    | "warning"
    | "error"
    | "success"
    | "idea";

  let {
    type = "info",
    title,
    children,
  }: { type?: CalloutType; title?: string; children?: Snippet } = $props();

  const ALIASES: Partial<Record<CalloutType, CalloutType>> = {
    warning: "warn",
    note: "info",
    idea: "info",
  };
  const kind = $derived(ALIASES[type] ?? type);
  const ICONS: Partial<Record<CalloutType, typeof Info>> = {
    info: Info,
    warn: TriangleAlert,
    error: CircleX,
    success: CircleCheck,
  };
  const Icon = $derived(ICONS[kind] ?? CircleAlert);
</script>

<div
  role="note"
  data-type={kind}
  class={cn(
    "not-prose my-6 flex gap-3 rounded-xl border bg-card p-4 text-sm text-card-foreground shadow-xs",
    "border-s-4",
    kind === "info" && "border-s-blue-500",
    kind === "warn" && "border-s-amber-500",
    kind === "error" && "border-s-red-500",
    kind === "success" && "border-s-emerald-500"
  )}
>
  <Icon
    class={cn(
      "mt-0.5 size-4 shrink-0",
      kind === "info" && "text-blue-500",
      kind === "warn" && "text-amber-500",
      kind === "error" && "text-red-500",
      kind === "success" && "text-emerald-500"
    )}
  />
  <div
    class="docs-callout-body min-w-0 flex-1 space-y-2 leading-relaxed text-muted-foreground"
  >
    {#if title}
      <p class="font-medium text-foreground">{title}</p>
    {/if}
    {@render children?.()}
  </div>
</div>
