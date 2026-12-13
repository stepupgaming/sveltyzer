<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import Copy from "@lucide/svelte/icons/copy";
  import { cn } from "@workspace/ui/lib/utils";

  let {
    lines,
    label,
    class: className,
  }: { lines: string[]; label?: string; class?: string } = $props();

  const COPIED_MS = 1600;
  let copied = $state(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      copied = true;
      setTimeout(() => (copied = false), COPIED_MS);
    } catch {
      // Clipboard blocked (insecure context): the text stays selectable.
    }
  }
</script>

<!-- A crucible-slate vessel for commands, dark in both modes. -->
<div
  class={cn(
    "overflow-hidden rounded-md border border-(--svz-code-border) bg-code text-code-foreground shadow-xs",
    className
  )}
>
  {#if label}
    <div
      class="flex h-8 items-center justify-between border-(--svz-code-border) border-b pr-1 pl-3"
    >
      <span
        class="font-mono text-[11px] text-stone-400 uppercase tracking-[0.08em]"
        >{label}</span
      >
      {@render copyButton()}
    </div>
  {/if}
  <div class="flex items-start gap-2 py-2.5 pr-1 pl-3">
    <pre
      class="min-w-0 flex-1 overflow-x-auto font-mono text-[13px] leading-6"
    ><code
        >{#each lines as line, i (i)}<span class="select-none text-stone-500">$ </span
          >{line}{#if i < lines.length - 1}{"\n"}{/if}{/each}</code
      ></pre>
    {#if !label}
      {@render copyButton()}
    {/if}
  </div>
</div>

{#snippet copyButton()}
  <button
    aria-label={copied ? "Copied" : "Copy command"}
    class="inline-flex size-7 shrink-0 items-center justify-center rounded-sm text-stone-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    onclick={copy}
    type="button"
  >
    {#if copied}
      <Check class="size-3.5 text-teal-400" />
    {:else}
      <Copy class="size-3.5" />
    {/if}
  </button>
{/snippet}
