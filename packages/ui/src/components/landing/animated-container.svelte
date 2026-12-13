<script lang="ts">
  import type { Snippet } from "svelte";
  import { onMount } from "svelte";
  import { cn } from "../../lib/utils.js";
  import { prefersReducedMotion } from "./motion.js";

  let {
    class: className,
    delay = 0.1,
    children,
  }: { class?: string; delay?: number; children?: Snippet } = $props();

  let element = $state<HTMLElement>();
  // "idle" before hydration (hidden by CSS), "shown" once scrolled into view.
  let phase = $state<"idle" | "waiting" | "shown">("idle");

  onMount(() => {
    if (
      !element ||
      prefersReducedMotion() ||
      typeof IntersectionObserver === "undefined"
    ) {
      phase = "shown";
      return;
    }
    phase = "waiting";
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        phase = "shown";
        observer.disconnect();
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  });
</script>

<!-- Fades, un-blurs and slides its content in the first time it scrolls into view. -->
<div
  bind:this={element}
  class={cn("animated-container", className)}
  data-phase={phase}
  style:transition-delay={`${delay}s`}
>
  {@render children?.()}
</div>

<style>
  .animated-container {
    transition-timing-function: cubic-bezier(0.25, 0.1, 0.25, 1);
    transition-duration: 0.8s;
    transition-property: opacity, filter, transform;
  }
  .animated-container:not([data-phase="shown"]) {
    opacity: 0;
    filter: blur(4px);
    transform: translateY(-8px);
  }
  @media (prefers-reduced-motion: reduce) {
    .animated-container:not([data-phase="shown"]) {
      opacity: 1;
      filter: none;
      transform: none;
    }
  }
</style>
