<script lang="ts">
  import ArrowDown from "@lucide/svelte/icons/arrow-down";
  import { siteConfig } from "@workspace/core/config/site";
  import { Button } from "@workspace/ui/components/button";
  import Github from "@workspace/ui/components/svgs/github.svelte";
  import { onMount } from "svelte";
  import {
    detectPlatform,
    type Platform,
  } from "#lib/landing/detect-platform.ts";
  import { measurements } from "#lib/landing/measurements.ts";
  import PlatformCards from "#lib/landing/platform-cards.svelte";
  import { platformConfig } from "#lib/landing/platform-mappings.ts";

  let { data } = $props();

  let platform = $state<Platform>("unknown");
  onMount(() => {
    platform = detectPlatform();
  });

  const config = $derived(platformConfig[platform]);
  const primaryUrl = $derived(
    (config.primaryAssetKey && data.release?.assets[config.primaryAssetKey]) ||
      null
  );

  const title = `Download ${siteConfig.name}`;
  const description = `Get the latest ${siteConfig.name} build for Windows, macOS, Linux and Android.`;
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description}>
  <meta property="og:title" content={title}>
  <meta property="og:description" content={description}>
</svelte:head>

<main>
  <section class="border-b">
    <div
      class="mx-auto grid max-w-300 gap-12 px-6 pt-28 pb-20 lg:grid-cols-12 lg:gap-6 lg:pt-36"
    >
      <div class="lg:col-span-7">
        <span class="svz-index">Download / Demo app</span>
        <h1
          class="mt-5 text-balance font-semibold text-[2.75rem] leading-[1.02] tracking-[-0.035em] md:text-6xl"
        >
          The demo app, built for your platform.
        </h1>
        <p class="mt-6 max-w-xl text-lg text-muted-foreground leading-relaxed">
          This is the template exactly as it ships, compiled by the release
          workflow. Install it to see the shell, themes and pages running
          natively.
        </p>
        <div class="mt-9 flex flex-wrap items-center gap-3">
          <Button
            href={primaryUrl ?? siteConfig.links.releases}
            rel={primaryUrl ? undefined : "noopener noreferrer"}
            size="lg"
            target={primaryUrl ? undefined : "_blank"}
          >
            {#if primaryUrl}
              <config.icon />
              {config.label}
            {:else}
              <Github />
              View releases on GitHub
            {/if}
          </Button>
          <Button href="#platforms" size="lg" variant="outline">
            <ArrowDown />
            All platforms
          </Button>
        </div>
      </div>

      <dl
        class="self-end rounded-lg border bg-card shadow-xs lg:col-span-4 lg:col-start-9"
      >
        <div class="flex items-baseline justify-between border-b px-5 py-4">
          <dt class="svz-index">Latest release</dt>
          <dd class="font-mono text-sm tabular-nums">
            {data.release ? `v${data.release.version}` : "None yet"}
          </dd>
        </div>
        <div class="flex items-baseline justify-between border-b px-5 py-4">
          <dt class="svz-index">Windows binary</dt>
          <dd class="font-mono text-sm tabular-nums">
            {measurements.binaryMb}
            MB
          </dd>
        </div>
        <div class="flex items-baseline justify-between px-5 py-4">
          <dt class="svz-index">License</dt>
          <dd class="font-mono text-sm">MIT</dd>
        </div>
      </dl>
    </div>
  </section>

  <div class="scroll-mt-16" id="platforms">
    <PlatformCards assets={data.release?.assets ?? {}} />
  </div>
</main>
