<script lang="ts">
  import { siteConfig } from "@workspace/core/config/site";
  import HeroSection from "#lib/landing/hero-section.svelte";
  import Install from "#lib/landing/install.svelte";
  import Pipeline from "#lib/landing/pipeline.svelte";
  import Showcase from "#lib/landing/showcase.svelte";
  import SpecMatrix from "#lib/landing/spec-matrix.svelte";
  import SpecSheet from "#lib/landing/spec-sheet.svelte";

  let { data } = $props();

  const title = `${siteConfig.name}: ${siteConfig.headline}`;
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={siteConfig.description}>
  <meta property="og:title" content={title}>
  <meta property="og:description" content={siteConfig.description}>
</svelte:head>

<main>
  <HeroSection latestVersion={data.latestVersion} />
  <Pipeline />
  <Showcase />
  <SpecMatrix />
  <SpecSheet />
  <Install />
</main>
