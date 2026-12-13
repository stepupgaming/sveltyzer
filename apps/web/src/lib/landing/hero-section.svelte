<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import { siteConfig } from "@workspace/core/config/site";
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import { Button } from "@workspace/ui/components/button";
  import Logo from "@workspace/ui/components/landing/logo.svelte";
  import CommandBlock from "./command-block.svelte";
  import { measurements } from "./measurements";

  let { latestVersion }: { latestVersion: string | null } = $props();

  const nav = getAppNavigation();

  // Graduated tube: 0–10 MB, one tick per MB.
  const SCALE_MAX_MB = 10;
  const ticks = Array.from({ length: SCALE_MAX_MB + 1 }, (_, i) => i);
  const fill = `${(Number(measurements.binaryMb) / SCALE_MAX_MB) * 100}%`;

  const readouts = [
    { label: "First paint", value: measurements.firstPaintS, unit: "s" },
    { label: "Idle memory", value: measurements.idleMemoryMb, unit: "MB" },
    { label: "Targets", value: "6", unit: "platforms" },
    { label: "Languages", value: "10", unit: "built in" },
  ];
</script>

<section class="relative border-b">
  <div
    class="mx-auto grid max-w-300 gap-12 px-6 pt-28 pb-20 lg:grid-cols-12 lg:gap-6 lg:pt-36 lg:pb-28"
  >
    <div class="min-w-0 lg:col-span-7 lg:pr-10">
      <a
        class="svz-rise inline-flex items-center gap-2 rounded-sm border bg-card px-2 py-1 shadow-xs transition-colors hover:border-border-strong"
        href={latestVersion ? siteConfig.links.releases : siteConfig.links.github}
        rel="noopener noreferrer"
        target="_blank"
      >
        <span class="size-1.5 rounded-full bg-primary"></span>
        <span class="svz-index text-foreground">
          {latestVersion ? `v${latestVersion}` : "Open source"}
          / SvelteKit + Tauri 2
        </span>
      </a>

      <h1
        class="svz-rise mt-6 text-balance font-semibold text-[2.75rem] leading-[1.02] tracking-[-0.035em] md:text-6xl"
        style="--d: 40ms"
      >
        {siteConfig.headline}
      </h1>
      <p
        class="svz-rise mt-6 max-w-xl text-lg text-muted-foreground leading-relaxed"
        style="--d: 80ms"
      >
        {siteConfig.description}
      </p>

      <div
        class="svz-rise mt-9 flex flex-wrap items-center gap-3"
        style="--d: 120ms"
      >
        <Button href={nav.href("/docs/quick-start")} size="lg">
          Start building
          <ArrowRight data-icon="inline-end" />
        </Button>
        <Button href={nav.href("/home")} size="lg" variant="outline">
          Open the demo
        </Button>
      </div>

      <div class="svz-rise mt-6 max-w-xl" style="--d: 160ms">
        <CommandBlock lines={[siteConfig.installCommand]} />
      </div>
    </div>

    <!-- Instrument readout: real numbers from a release build. -->
    <div class="svz-rise min-w-0 lg:col-span-5" style="--d: 120ms">
      <div class="rounded-lg border bg-card shadow-xs">
        <div class="flex h-9 items-center justify-between border-b px-4">
          <span class="svz-index">Release build / Windows x64</span>
          <span class="svz-index text-success">Measured</span>
        </div>

        <div class="px-5 pt-6 pb-5">
          <div class="flex items-start justify-between gap-4">
            <div>
              <div
                class="font-bold font-heading text-6xl tabular-nums tracking-[-0.035em]"
              >
                {measurements.binaryMb}
                <span
                  class="ml-1.5 font-medium text-2xl text-muted-foreground tracking-normal"
                  >MB</span
                >
              </div>
              <p class="mt-2 text-muted-foreground text-sm">
                Native binary. One file, no runtime to install.
              </p>
            </div>
            <Logo class="size-16" />
          </div>

          <div class="mt-7" aria-hidden="true">
            <div
              class="relative h-2 overflow-hidden rounded-full border bg-muted"
            >
              <div
                class="svz-fill absolute inset-y-0 left-0 bg-primary"
                style:width={fill}
              ></div>
            </div>
            <div class="mt-1.5 flex justify-between">
              {#each ticks as tick (tick)}
                <span
                  class={[
                    "w-px bg-border-strong",
                    tick % 5 === 0 ? "h-2" : "h-1",
                  ]}
                ></span>
              {/each}
            </div>
            <div
              class="mt-1 flex justify-between font-mono text-[11px] text-muted-foreground tabular-nums"
            >
              <span>0</span><span>5</span><span>10 MB</span>
            </div>
          </div>
        </div>

        <dl class="grid grid-cols-2 border-t">
          {#each readouts as item, i (item.label)}
            <div
              class={[
                "px-5 py-4",
                i % 2 === 0 && "border-r",
                i < 2 && "border-b",
              ]}
            >
              <dt class="svz-index">{item.label}</dt>
              <dd class="mt-1.5 flex items-baseline gap-1.5">
                <span
                  class="font-heading font-semibold text-2xl tabular-nums tracking-tight"
                  >{item.value}</span
                >
                <span class="text-muted-foreground text-sm">{item.unit}</span>
              </dd>
            </div>
          {/each}
        </dl>
      </div>
    </div>
  </div>
</section>

<style>
  /* Hero reveal: a short rise with the spec curve, staggered by --d. */
  .svz-rise {
    animation: svz-rise var(--svz-dur-slow) var(--svz-ease) both;
    animation-delay: var(--d, 0ms);
  }

  .svz-fill {
    transform-origin: left;
    animation: svz-fill 420ms var(--svz-ease) 200ms both;
  }

  @keyframes svz-rise {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
  }

  @keyframes svz-fill {
    from {
      transform: scaleX(0);
    }
  }
</style>
