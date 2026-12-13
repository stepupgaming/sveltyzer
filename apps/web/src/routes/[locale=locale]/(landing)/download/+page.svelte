<script lang="ts">
  import ArrowDown from "@lucide/svelte/icons/arrow-down";
  import { siteConfig } from "@workspace/core/config/site";
  import { Button } from "@workspace/ui/components/button";
  import AnimatedGroup from "@workspace/ui/components/landing/animated-group.svelte";
  import Logo from "@workspace/ui/components/landing/logo.svelte";
  import TextEffect from "@workspace/ui/components/landing/text-effect.svelte";
  import Github from "@workspace/ui/components/svgs/github.svelte";
  import { onMount } from "svelte";
  import {
    delayedTransitionVariants,
    transitionVariants,
  } from "#lib/landing/animations.ts";
  import {
    detectPlatform,
    type Platform,
  } from "#lib/landing/detect-platform.ts";
  import GridBackground from "#lib/landing/grid-background.svelte";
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

  function scrollToPlatforms(event: MouseEvent) {
    event.preventDefault();
    document
      .getElementById("platforms")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  const title = `Download ${siteConfig.name}`;
  const description = `Get the latest ${siteConfig.name} build for Windows, macOS, Linux and Android.`;
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description}>
  <meta property="og:title" content={title}>
  <meta property="og:description" content={description}>
</svelte:head>

<main class="overflow-hidden">
  <GridBackground class="text-stone-200 dark:text-white/10" />
  <section class="pt-24 md:pt-36">
    <div class="mx-auto max-w-6xl px-6 text-center">
      <AnimatedGroup variants={transitionVariants}>
        <Logo class="mx-auto size-20" />
      </AnimatedGroup>

      <TextEffect
        as="h1"
        class="mx-auto mt-8 max-w-4xl text-balance text-5xl max-md:font-semibold md:text-7xl lg:mt-16 xl:text-[5.25rem]"
        preset="fade-in-blur"
        speedSegment={0.3}
        text={title}
      />
      <TextEffect
        as="p"
        class="mx-auto mt-8 max-w-3xl text-balance text-lg"
        delay={0.5}
        per="line"
        preset="fade-in-blur"
        speedSegment={0.3}
        text="Get the latest version for your platform. One codebase for Web, Desktop, and Mobile."
      />

      <AnimatedGroup variants={transitionVariants}>
        <p class="mt-4 text-muted-foreground text-sm">
          {#if data.release}
            Latest release: v{data.release.version}
          {:else}
            No release builds yet. Follow the repo on GitHub to get the first
            one.
          {/if}
        </p>
      </AnimatedGroup>

      <AnimatedGroup
        class="mt-12 flex flex-col items-center justify-center gap-2 md:flex-row"
        variants={delayedTransitionVariants}
      >
        <Button
          class="cursor-pointer text-base"
          href={primaryUrl ?? siteConfig.links.releases}
          rel={primaryUrl ? undefined : "noopener noreferrer"}
          target={primaryUrl ? undefined : "_blank"}
          size="lg"
        >
          {#if primaryUrl}
            <config.icon class="size-5" />
          {:else}
            <Github class="size-5" />
          {/if}
          <span class="text-nowrap"
            >{primaryUrl ? config.label : "View releases on GitHub"}</span
          >
        </Button>
        <Button
          class="cursor-pointer text-base"
          onclick={scrollToPlatforms}
          size="lg"
          variant="outline"
        >
          <ArrowDown />
          <span class="text-nowrap">Other Platforms</span>
        </Button>
      </AnimatedGroup>
    </div>

    <AnimatedGroup variants={delayedTransitionVariants}>
      <div id="platforms">
        <PlatformCards assets={data.release?.assets ?? {}} />
      </div>
    </AnimatedGroup>
  </section>
</main>
