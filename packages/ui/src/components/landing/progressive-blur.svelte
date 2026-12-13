<script lang="ts" module>
  export const GRADIENT_ANGLES = {
    top: 0,
    right: 90,
    bottom: 180,
    left: 270,
  };
</script>

<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "../../lib/utils.js";

  type ProgressiveBlurProps = {
    direction?: keyof typeof GRADIENT_ANGLES;
    blurLayers?: number;
    class?: string;
    blurIntensity?: number;
  } & HTMLAttributes<HTMLDivElement>;

  let {
    direction = "bottom",
    blurLayers = 8,
    class: className,
    blurIntensity = 0.25,
    ...props
  }: ProgressiveBlurProps = $props();

  const layers = $derived.by(() => {
    const count = Math.max(blurLayers, 2);
    const segmentSize = 1 / (blurLayers + 1);
    const angle = GRADIENT_ANGLES[direction];
    return Array.from({ length: count }, (_, index) => {
      const stops = [index, index + 1, index + 2, index + 3].map(
        (step, posIndex) =>
          `rgba(255, 255, 255, ${posIndex === 1 || posIndex === 2 ? 1 : 0}) ${step * segmentSize * 100}%`
      );
      return {
        gradient: `linear-gradient(${angle}deg, ${stops.join(", ")})`,
        blur: `blur(${index * blurIntensity}px)`,
      };
    });
  });
</script>

<div class={cn("relative", className)}>
  {#each layers as layer, index (index)}
    <div
      class="pointer-events-none absolute inset-0 rounded-[inherit]"
      style:mask-image={layer.gradient}
      style:-webkit-mask-image={layer.gradient}
      style:backdrop-filter={layer.blur}
      style:-webkit-backdrop-filter={layer.blur}
      {...props}
    ></div>
  {/each}
</div>
