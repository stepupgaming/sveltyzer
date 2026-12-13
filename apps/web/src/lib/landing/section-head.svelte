<script lang="ts">
  import { cn } from "@workspace/ui/lib/utils";

  let {
    index,
    label,
    title,
    lede,
    class: className,
  }: {
    index: string;
    label: string;
    title: string;
    lede?: string;
    class?: string;
  } = $props();
</script>

<!-- Graduated section marker over a hairline rule, then the heading. -->
<header class={cn("grid gap-6 lg:grid-cols-12", className)}>
  <div class="flex items-center gap-3 border-t pt-3 lg:col-span-12">
    <span class="svz-index">{index} / {label}</span>
  </div>
  <h2
    class="text-balance font-semibold text-3xl leading-tight tracking-[-0.03em] md:text-4xl lg:col-span-6"
  >
    {title}
  </h2>
  {#if lede}
    <p class="max-w-prose text-muted-foreground lg:col-span-5 lg:col-start-8">
      {lede}
    </p>
  {/if}
</header>
