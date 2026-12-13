<script lang="ts">
  import { cn } from "@workspace/ui/lib/utils";

  let { class: className }: { class?: string } = $props();
</script>

<!-- Dotted grid that fades out from the top centre. Lines use currentColor. -->
<div
  aria-hidden="true"
  class={cn("grid-background absolute inset-0 z-0", className)}
></div>

<style>
  .grid-background {
    --grid-mask:
      repeating-linear-gradient(
        to right,
        black 0px,
        black 3px,
        transparent 3px,
        transparent 8px
      ),
      repeating-linear-gradient(
        to bottom,
        black 0px,
        black 3px,
        transparent 3px,
        transparent 8px
      ),
      radial-gradient(ellipse 70% 60% at 50% 0%, #000 60%, transparent 100%);
    background-image:
      linear-gradient(to right, currentColor 1px, transparent 1px),
      linear-gradient(to bottom, currentColor 1px, transparent 1px);
    background-position:
      0 0,
      0 0;
    background-size: 20px 20px;
    -webkit-mask-image: var(--grid-mask);
    mask-image: var(--grid-mask);
    -webkit-mask-composite: source-in;
    mask-composite: intersect;
  }
</style>
