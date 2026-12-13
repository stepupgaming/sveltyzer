<script lang="ts" module>
  export type PresetType = "blur" | "fade-in-blur" | "scale" | "fade" | "slide";
  export type PerType = "word" | "char" | "line";

  const defaultStaggerTimes: Record<PerType, number> = {
    char: 0.03,
    word: 0.05,
    line: 0.1,
  };

  const WHITESPACE_REGEX = /(\s+)/;

  function splitText(text: string, per: PerType): string[] {
    return per === "line" ? text.split("\n") : text.split(WHITESPACE_REGEX);
  }
</script>

<script lang="ts">
  import { cn } from "../../lib/utils.js";

  interface TextEffectProps {
    /** Element to render, e.g. "h1" or "p". */
    as?: string;
    class?: string;
    /** Seconds before the first segment starts. */
    delay?: number;
    per?: PerType;
    preset?: PresetType;
    segmentWrapperClass?: string;
    /** Higher = segments start sooner after each other. */
    speedReveal?: number;
    /** Higher = each segment animates faster. */
    speedSegment?: number;
    /** Seconds between segments (default depends on `per`). */
    stagger?: number;
    style?: string;
    /** The text to animate. */
    text: string;
    /** Remount (and replay) the text when this turns true. */
    trigger?: boolean;
  }

  let {
    text,
    per = "word",
    as = "p",
    class: className,
    preset = "fade",
    delay = 0,
    stagger,
    speedReveal = 1,
    speedSegment = 1,
    trigger = true,
    segmentWrapperClass,
    style,
  }: TextEffectProps = $props();

  const segments = $derived(splitText(text, per));
  const step = $derived(stagger ?? defaultStaggerTimes[per] / speedReveal);
  const duration = $derived(0.3 / speedSegment);

  // Character offsets, so a per-char stagger runs across the whole text.
  const charStarts = $derived.by(() => {
    const starts: number[] = [];
    let count = 0;
    for (const segment of segments) {
      starts.push(count);
      count += segment.length;
    }
    return starts;
  });

  const timing = (index: number) =>
    `animation-delay: ${(delay + index * step).toFixed(3)}s; animation-duration: ${duration}s`;
</script>

<!-- CSS keyframes run on the server-rendered markup, so the text animates
     in from the first paint without waiting for hydration. -->
{#if trigger}
  <svelte:element this={as} class={className} {style}>
    {#if per !== "line"}
      <span class="sr-only">{text}</span>
    {/if}
    {#each segments as segment, index (index)}
      {#if per === "line"}
        <span class={cn("block", segmentWrapperClass)}>
          <span class="te-seg block" data-preset={preset} style={timing(index)}
            >{segment}</span
          >
        </span>
      {:else if per === "word"}
        <span
          aria-hidden="true"
          class={cn("te-seg inline-block whitespace-pre", segmentWrapperClass)}
          data-preset={preset}
          style={timing(index)}
          >{segment}</span
        >
      {:else}
        <span class={cn("inline-block whitespace-pre", segmentWrapperClass)}>
          {#each segment.split("") as char, charIndex (charIndex)}
            <span
              aria-hidden="true"
              class="te-seg inline-block whitespace-pre"
              data-preset={preset}
              style={timing(charStarts[index] + charIndex)}
              >{char}</span
            >
          {/each}
        </span>
      {/if}
    {/each}
  </svelte:element>
{/if}

<style>
  .te-seg {
    animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
    animation-fill-mode: both;
  }
  .te-seg[data-preset="fade"] {
    animation-name: te-fade;
  }
  .te-seg[data-preset="blur"] {
    animation-name: te-blur;
  }
  .te-seg[data-preset="fade-in-blur"] {
    animation-name: te-fade-in-blur;
  }
  .te-seg[data-preset="scale"] {
    animation-name: te-scale;
  }
  .te-seg[data-preset="slide"] {
    animation-name: te-slide;
  }
  @keyframes te-fade {
    from {
      opacity: 0;
    }
  }
  @keyframes te-blur {
    from {
      filter: blur(12px);
      opacity: 0;
    }
  }
  @keyframes te-fade-in-blur {
    from {
      filter: blur(12px);
      opacity: 0;
      transform: translateY(20px);
    }
  }
  @keyframes te-scale {
    from {
      opacity: 0;
      transform: scale(0);
    }
  }
  @keyframes te-slide {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .te-seg {
      animation: none;
    }
  }
</style>
