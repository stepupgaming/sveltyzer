<script lang="ts">
  import { cubicOut } from "svelte/easing";
  import { Tween } from "svelte/motion";

  let {
    text,
    duration = 0,
  }: {
    text: string;
    /** Seconds the colour spot takes to follow the cursor (0 = instantly). */
    duration?: number;
  } = $props();

  const uid = $props.id();
  let svg = $state<SVGSVGElement>();
  let hovered = $state(false);
  const mask = new Tween({ cx: 50, cy: 50 }, { easing: cubicOut });

  function onmousemove(event: MouseEvent) {
    if (!svg) {
      return;
    }
    const rect = svg.getBoundingClientRect();
    mask.set(
      {
        cx: ((event.clientX - rect.left) / rect.width) * 100,
        cy: ((event.clientY - rect.top) / rect.height) * 100,
      },
      { duration: duration * 1000 }
    );
  }
</script>

<!-- Big outlined word: traced in on load, and lit up with a colour gradient around the cursor. -->
<svg
  bind:this={svg}
  aria-hidden="true"
  class="select-none"
  height="100%"
  onmouseenter={() => (hovered = true)}
  onmouseleave={() => (hovered = false)}
  {onmousemove}
  role="presentation"
  viewBox="0 -12 385 60"
  width="100%"
  xmlns="http://www.w3.org/2000/svg"
>
  <defs>
    <linearGradient id="{uid}-text" gradientUnits="userSpaceOnUse">
      {#if hovered}
        <stop offset="0%" stop-color="#eab308" />
        <stop offset="25%" stop-color="#ef4444" />
        <stop offset="50%" stop-color="#3b82f6" />
        <stop offset="75%" stop-color="#06b6d4" />
        <stop offset="100%" stop-color="#8b5cf6" />
      {/if}
    </linearGradient>
    <radialGradient
      id="{uid}-reveal"
      cx="{mask.current.cx}%"
      cy="{mask.current.cy}%"
      gradientUnits="userSpaceOnUse"
      r="20%"
    >
      <stop offset="0%" stop-color="white" />
      <stop offset="100%" stop-color="black" />
    </radialGradient>
    <mask id="{uid}-mask">
      <rect fill="url(#{uid}-reveal)" height="100%" width="100%" x="0" y="0" />
    </mask>
  </defs>
  <text
    class="fill-transparent stroke-neutral-200 thf font-black text-7xl dark:stroke-neutral-800"
    dominant-baseline="middle"
    stroke-width="0.3"
    style:opacity={hovered ? 0.7 : 0}
    text-anchor="middle"
    x="50%"
    y="50%"
  >
    {text}
  </text>
  <text
    class="trace fill-transparent stroke-neutral-200 thf font-black text-7xl dark:stroke-neutral-800"
    dominant-baseline="middle"
    stroke-width="0.3"
    text-anchor="middle"
    x="50%"
    y="50%"
  >
    {text}
  </text>
  <text
    class="fill-transparent thf font-black text-7xl"
    dominant-baseline="middle"
    mask="url(#{uid}-mask)"
    stroke="url(#{uid}-text)"
    stroke-width="0.3"
    text-anchor="middle"
    x="50%"
    y="50%"
  >
    {text}
  </text>
</svg>

<style>
  .thf {
    font-family: "Geist Variable", Geist, ui-sans-serif, system-ui, sans-serif;
  }
  .trace {
    stroke-dasharray: 1000;
    animation: trace 4s ease-in-out both;
  }
  @keyframes trace {
    from {
      stroke-dashoffset: 1000;
    }
    to {
      stroke-dashoffset: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .trace {
      animation: none;
    }
  }
</style>
