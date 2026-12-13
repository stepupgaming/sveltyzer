<script lang="ts">
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import { cn } from "@workspace/ui/lib/utils";
  import type { Component, Snippet } from "svelte";

  let {
    title,
    description,
    href,
    icon: Icon,
    children,
  }: {
    title: string;
    description?: string;
    href?: string;
    // biome-ignore lint/suspicious/noExplicitAny: any icon component
    icon?: Component<any>;
    children?: Snippet;
  } = $props();

  const nav = getAppNavigation();
  const external = $derived(!!href && /^[a-z][a-z0-9+.-]*:/i.test(href));
  const target = $derived(
    href && !external && href.startsWith("/") ? nav.href(href) : href
  );
  const classes = $derived(
    cn(
      "flex flex-col gap-1.5 rounded-md border bg-card p-4 text-card-foreground text-sm shadow-xs transition-colors",
      href && "hover:border-border-strong"
    )
  );
</script>

{#snippet body()}
  {#if Icon}
    <div
      class="mb-1 w-fit rounded-md border bg-muted p-1.5 text-muted-foreground"
    >
      <Icon class="size-4" />
    </div>
  {/if}
  <p class="font-medium">{title}</p>
  {#if description}
    <p class="text-muted-foreground">{description}</p>
  {/if}
  {@render children?.()}
{/snippet}

{#if target}
  <a
    href={target}
    class={classes}
    target={external ? "_blank" : undefined}
    rel={external ? "noreferrer noopener" : undefined}
    >{@render body()}</a
  >
{:else}
  <div class={classes}>{@render body()}</div>
{/if}
