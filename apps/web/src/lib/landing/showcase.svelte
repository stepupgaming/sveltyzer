<script lang="ts">
  import Copy from "@lucide/svelte/icons/copy";
  import Minus from "@lucide/svelte/icons/minus";
  import X from "@lucide/svelte/icons/x";
  import Logo from "@workspace/ui/components/landing/logo.svelte";
  import { inView } from "./in-view";
  import SectionHead from "./section-head.svelte";

  const SHOT_WIDTH = 1440;
  const SHOT_HEIGHT = 900;
</script>

<!-- A real screenshot of the demo app in the desktop titlebar, on a quartz plane (design.md section 10). -->
<section class="border-t bg-muted">
  <div class="mx-auto max-w-300 px-6 py-20 lg:py-28">
    <SectionHead
      index="02"
      label="The starter"
      lede="The demo app's 3D page as the template ships it, captured at 1440 by 900. Switch this site between light and dark to see both modes."
      title="Open it and the shell is already there."
    />

    <figure class="showcase mt-12" {@attach inView}>
      <div class="overflow-hidden rounded-lg border bg-background shadow-lg">
        <div
          aria-hidden="true"
          class="flex h-[38px] items-center border-b bg-background ps-3"
        >
          <Logo class="size-4" />
          <span class="ms-2 font-medium text-[13px] tracking-[-0.01em]">
            Sveltyzer
          </span>
          <span class="ms-auto flex h-full text-muted-foreground">
            <span class="flex w-[46px] items-center justify-center">
              <Minus class="size-4" strokeWidth={1.5} />
            </span>
            <span class="flex w-[46px] items-center justify-center">
              <Copy class="size-3.5 -scale-x-100" strokeWidth={1.5} />
            </span>
            <span class="flex w-[46px] items-center justify-center">
              <X class="size-4" strokeWidth={1.5} />
            </span>
          </span>
        </div>
        <img
          alt="The Sveltyzer demo app in light mode, showing the sidebar and the 3D page: a glass flask of glowing vermilion elixir boiling on a hot plate."
          class="block h-auto w-full dark:hidden"
          decoding="async"
          height={SHOT_HEIGHT}
          loading="lazy"
          src="/app-screen-light.webp"
          width={SHOT_WIDTH}
        >
        <img
          alt="The Sveltyzer demo app in dark mode, showing the sidebar and the 3D page: a glass flask of glowing vermilion elixir boiling on a hot plate."
          class="hidden h-auto w-full dark:block"
          decoding="async"
          height={SHOT_HEIGHT}
          loading="lazy"
          src="/app-screen-dark.webp"
          width={SHOT_WIDTH}
        >
      </div>
      <figcaption
        class="mt-4 flex flex-wrap justify-between gap-x-6 gap-y-2 font-mono text-[11px] text-muted-foreground uppercase tracking-[0.08em]"
      >
        <span>apps/web · /3d · 1440 × 900</span>
        <span>Sidebar · command palette · themes · 3D</span>
      </figcaption>
    </figure>
  </div>
</section>

<style>
  /* Hidden until in view, only when scripts run, so it never stays hidden. */
  @media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
    .showcase {
      opacity: 0;
      transform: translateY(8px);
      transition:
        opacity 380ms var(--svz-ease),
        transform 380ms var(--svz-ease);
    }

    .showcase:global([data-in-view]) {
      opacity: 1;
      transform: none;
    }
  }
</style>
