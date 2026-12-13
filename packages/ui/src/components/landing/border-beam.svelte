<script lang="ts">
  import { cn } from "../../lib/utils.js";

  interface BorderBeamProps {
    /** Border width of the beam in px. */
    borderWidth?: number;
    /** Classes for the moving beam (e.g. its gradient). */
    class?: string;
    /** Color the beam starts with. */
    colorFrom?: string;
    /** Color the beam fades to. */
    colorTo?: string;
    /** Delay in seconds. */
    delay?: number;
    /** Seconds for one lap. */
    duration?: number;
    /** Starting position along the border (0-100). */
    initialOffset?: number;
    /** Run counter-clockwise. */
    reverse?: boolean;
    /** Size of the beam in px. */
    size?: number;
    /** Extra inline style for the beam. */
    style?: string;
  }

  let {
    class: className,
    size = 50,
    delay = 0,
    duration = 6,
    colorFrom = "#ffaa40",
    colorTo = "#9c40ff",
    style = "",
    reverse = false,
    initialOffset = 0,
    borderWidth = 1,
  }: BorderBeamProps = $props();

  const from = $derived(
    reverse ? `${100 - initialOffset}%` : `${initialOffset}%`
  );
  const to = $derived(
    reverse ? `${-initialOffset}%` : `${100 + initialOffset}%`
  );
</script>

<!-- A light that runs around the border of its (relative, rounded) parent. -->
<div
  class="border-(length:--border-beam-width) mask-[linear-gradient(transparent,transparent),linear-gradient(#000,#000)] mask-intersect pointer-events-none absolute inset-0 rounded-[inherit] border-transparent [mask-clip:padding-box,border-box]"
  style:--border-beam-width={`${borderWidth}px`}
>
  <div
    class={cn(
      "border-beam absolute aspect-square",
      "bg-linear-to-l from-(--color-from) via-(--color-to) to-transparent",
      className
    )}
    style:width={`${size}px`}
    style:offset-path={`rect(0 auto auto 0 round ${size}px)`}
    style:--color-from={colorFrom}
    style:--color-to={colorTo}
    style:--beam-from={from}
    style:--beam-to={to}
    style:animation-duration={`${duration}s`}
    style:animation-delay={`${-delay}s`}
    {style}
  ></div>
</div>

<style>
  .border-beam {
    animation-name: border-beam;
    animation-timing-function: linear;
    animation-iteration-count: infinite;
    offset-distance: var(--beam-from);
  }
  @keyframes border-beam {
    from {
      offset-distance: var(--beam-from);
    }
    to {
      offset-distance: var(--beam-to);
    }
  }
</style>
