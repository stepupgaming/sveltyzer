<script lang="ts">
  import TextAlignStart from "@lucide/svelte/icons/text-align-start";
  import { cn } from "@workspace/ui/lib/utils";
  import type { TocItem } from "../source";

  let { items }: { items: TocItem[] } = $props();

  let activeId = $state<string | undefined>();

  // Scroll spy: the last heading above the top quarter of the viewport is active.
  $effect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (headings.length === 0) {
      activeId = undefined;
      return;
    }
    const update = () => {
      const line = window.innerHeight / 4;
      let current = headings[0]?.id;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= line) {
          current = heading.id;
        }
      }
      activeId = current;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  });
</script>

{#if items.length > 0}
  <nav aria-label="On this page" class="text-sm">
    <p class="mb-3 flex items-center gap-2 font-medium">
      <TextAlignStart class="size-4" />
      On this page
    </p>
    <ul class="flex flex-col border-s">
      {#each items as item (item.id)}
        <li>
          <a
            href={`#${item.id}`}
            class={cn(
              "-ms-px block border-s border-transparent py-1 text-muted-foreground transition-colors hover:text-foreground",
              item.depth === 3 ? "ps-6" : "ps-3",
              activeId === item.id && "border-primary font-medium text-primary hover:text-primary"
            )}
            >{item.title}</a
          >
        </li>
      {/each}
    </ul>
  </nav>
{/if}
