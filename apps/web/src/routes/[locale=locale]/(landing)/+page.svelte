<script lang="ts">
  import { siteConfig } from "@workspace/core/config/site";
  import HeroSection from "#lib/landing/hero-section.svelte";

  let { data } = $props();

  const title = `${siteConfig.name}: ${siteConfig.headline}`;
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={siteConfig.description}>
  <meta property="og:title" content={title}>
  <meta property="og:description" content={siteConfig.description}>
</svelte:head>

<HeroSection latestVersion={data.latestVersion} />
