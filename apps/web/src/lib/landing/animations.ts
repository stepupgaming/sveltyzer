import type { GroupVariants } from "@workspace/ui/components/landing/animated-group.svelte";

/** Blur + rise entrance shared by the landing and download pages. */
export const transitionVariants: GroupVariants = {
  container: {
    staggerChildren: 0.1,
    delayChildren: 0.3,
  },
  item: {
    hidden: { opacity: 0, filter: "blur(12px)", y: 12 },
    visible: { opacity: 1, filter: "blur(0px)", y: 0 },
    transition: { type: "spring", bounce: 0.3, duration: 1.5 },
  },
};

/** Same entrance, starting later (for the call-to-action row and the screenshot). */
export const delayedTransitionVariants: GroupVariants = {
  container: { staggerChildren: 0.05, delayChildren: 0.75 },
  item: transitionVariants.item,
};
