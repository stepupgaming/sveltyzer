<script lang="ts">
  import type { Snippet } from "svelte";
  import { onMount } from "svelte";
  import { cn } from "../../lib/utils.js";

  interface InfiniteSliderProps {
    children?: Snippet;
    class?: string;
    direction?: "horizontal" | "vertical";
    gap?: number;
    reverse?: boolean;
    /** Pixels per second. */
    speed?: number;
    /** Pixels per second while hovered. */
    speedOnHover?: number;
  }

  let {
    children,
    gap = 16,
    speed = 100,
    speedOnHover,
    direction = "horizontal",
    reverse = false,
    class: className,
  }: InfiniteSliderProps = $props();

  let width = $state(0);
  let height = $state(0);
  let hovered = $state(false);
  let offset = $state(0);

  // Runs a requestAnimationFrame loop; the content is rendered twice and
  // wraps after half of its length, so the loop is seamless.
  onMount(() => {
    let frame = 0;
    let last = performance.now();
    let currentSpeed = speed;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const target =
        hovered && speedOnHover !== undefined ? speedOnHover : speed;
      // Ease toward the target speed instead of jumping.
      currentSpeed += (target - currentSpeed) * Math.min(1, dt * 4);

      const size = direction === "horizontal" ? width : height;
      const half = (size + gap) / 2;
      if (half > 0) {
        let next = offset - currentSpeed * dt;
        if (next <= -half) {
          next += half;
        }
        offset = next;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  });

  const translate = $derived.by(() => {
    const size = direction === "horizontal" ? width : height;
    const half = (size + gap) / 2;
    // Reverse runs from -half to 0 instead of 0 to -half.
    const value = reverse ? -half - offset : offset;
    return direction === "horizontal"
      ? `translate3d(${value}px, 0, 0)`
      : `translate3d(0, ${value}px, 0)`;
  });
</script>

<div class={cn("overflow-hidden", className)}>
  <div
    class="flex w-max"
    style:gap={`${gap}px`}
    style:flex-direction={direction === "horizontal" ? "row" : "column"}
    style:transform={translate}
    bind:clientWidth={width}
    bind:clientHeight={height}
    onpointerenter={() => (hovered = true)}
    onpointerleave={() => (hovered = false)}
    role="presentation"
  >
    {@render children?.()}
    {@render children?.()}
  </div>
</div>
