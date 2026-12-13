import type { Attachment } from "svelte/attachments";

/** Sets `data-in-view` once the element scrolls into view (one-shot). */
export const inView: Attachment<HTMLElement> = (node) => {
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        node.dataset.inView = "";
        observer.disconnect();
      }
    },
    { threshold: 0.35 }
  );
  observer.observe(node);
  return () => observer.disconnect();
};
