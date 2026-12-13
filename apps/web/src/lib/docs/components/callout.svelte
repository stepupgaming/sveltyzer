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

<!-- Flat strips with a 2px left rail: quartz for context, vermilion wash for critical build notes. -->
<div
  role="note"
  data-type={kind}
  class={cn(
    "not-prose my-6 flex gap-3 rounded-r-md border-s-2 py-3.5 pr-4 pl-4 text-sm",
    kind === "info" && "border-s-border-strong bg-muted",
    kind === "warn" && "border-s-primary bg-accent-wash",
    kind === "error" && "border-s-destructive bg-destructive/8",
    kind === "success" && "border-s-success bg-success/8"
  )}
>
  <Icon
    class={cn(
      "mt-0.5 size-4 shrink-0",
      kind === "info" && "text-muted-foreground",
      kind === "warn" && "text-link",
      kind === "error" && "text-destructive",
      kind === "success" && "text-success"
    )}
  />
  <div
    class="docs-callout-body min-w-0 flex-1 space-y-2 text-foreground/80 leading-relaxed"
  >
    {#if title}
      <p class="font-semibold text-foreground">{title}</p>
    {/if}
    {@render children?.()}
  </div>
</div>
