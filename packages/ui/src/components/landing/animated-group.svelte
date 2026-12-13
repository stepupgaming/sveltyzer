<script lang="ts" module>
  import type { Frame, GroupVariants, ItemVariants } from "./motion.js";

  export type { Frame, GroupVariants, ItemVariants };

  export type PresetType =
    | "fade"
    | "slide"
    | "scale"
    | "blur"
    | "blur-slide"
    | "zoom"
    | "flip"
    | "bounce"
    | "rotate"
    | "swing";

  const presetVariants: Record<PresetType, ItemVariants> = {
    fade: {},
    slide: { hidden: { y: 20 }, visible: { y: 0 } },
    scale: { hidden: { scale: 0.8 }, visible: { scale: 1 } },
    blur: { hidden: { filter: "blur(4px)" }, visible: { filter: "blur(0px)" } },
    "blur-slide": {
      hidden: { filter: "blur(4px)", y: 20 },
      visible: { filter: "blur(0px)", y: 0 },
    },
    zoom: {
      hidden: { scale: 0.5 },
      visible: { scale: 1 },
      transition: { type: "spring", stiffness: 300, damping: 20 },
    },
    flip: {
      hidden: { rotateX: -90 },
      visible: { rotateX: 0 },
      transition: { type: "spring", stiffness: 300, damping: 20 },
    },
    bounce: {
      hidden: { y: -50 },
      visible: { y: 0 },
      transition: { type: "spring", stiffness: 400, damping: 10 },
    },
    rotate: {
      hidden: { rotate: -180 },
      visible: { rotate: 0 },
      transition: { type: "spring", stiffness: 200, damping: 15 },
    },
    swing: {
      hidden: { rotate: -10 },
      visible: { rotate: 0 },
      transition: { type: "spring", stiffness: 300, damping: 8 },
    },
  };

  export interface AnimatedGroupProps {
    /** Element used for the group (each direct child element is animated). */
    as?: string;
    children?: import("svelte").Snippet;
    class?: string;
    preset?: PresetType;
    variants?: GroupVariants;
  }
</script>

<script lang="ts">
  import { onMount } from "svelte";
  import { cn } from "../../lib/utils.js";
  import {
    completeFrames,
    prefersReducedMotion,
    resolveTiming,
    toKeyframe,
  } from "./motion.js";

  let {
    as = "div",
    children,
    class: className,
    preset,
    variants,
  }: AnimatedGroupProps = $props();

  let element = $state<HTMLElement>();
  let pending = $state(true);

  onMount(() => {
    const node = element;
    if (!node) {
      return;
    }
    const base = preset ? presetVariants[preset] : {};
    const item: ItemVariants = variants?.item ?? base;
    const container = variants?.container ?? {};
    const stagger = (container.staggerChildren ?? 0.1) * 1000;
    const delay = (container.delayChildren ?? 0) * 1000;

    const [hidden, visible] = completeFrames(
      { opacity: 0, ...item.hidden },
      { opacity: 1, ...item.visible }
    );
    const keyframes = [toKeyframe(hidden), toKeyframe(visible)];
    const { duration, easing } = resolveTiming(item.transition);

    const reduced = prefersReducedMotion();
    const animations: Animation[] = [];
    Array.from(node.children).forEach((child, index) => {
      if (
        reduced ||
        !(child instanceof HTMLElement || child instanceof SVGElement)
      ) {
        return;
      }
      animations.push(
        child.animate(keyframes, {
          delay: delay + index * stagger,
          duration,
          easing,
          fill: "backwards",
        })
      );
    });
    // The CSS rule that hides the children before hydration can go now:
    // the animations' backwards fill holds the hidden frame until they start.
    pending = false;

    return () => {
      for (const animation of animations) {
        animation.cancel();
      }
    };
  });
</script>

<svelte:element
  this={as}
  bind:this={element}
  class={cn(className)}
  data-animated-group={pending ? "pending" : undefined}
>
  {@render children?.()}
</svelte:element>

<style>
  /* Hide children until the group starts animating, so there is no flash of
             final content between server render and hydration. */
  [data-animated-group="pending"] > :global(*) {
    opacity: 0;
  }
  @media (prefers-reduced-motion: reduce) {
    [data-animated-group="pending"] > :global(*) {
      opacity: 1;
    }
  }
</style>
