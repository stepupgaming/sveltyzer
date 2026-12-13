<script lang="ts">
  import { siteConfig } from "@workspace/core/config/site";
  import { setAppNavigation } from "@workspace/core/lib/app-navigation";
  import { createAppNavigation } from "@workspace/core/lib/create-app-navigation";
  import { setI18n } from "@workspace/i18n";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";

  let { data, children } = $props();

  setI18n(() => data.locale);

  // Shared by every route group: (landing), (docs) and (app).
  setAppNavigation(
    createAppNavigation({
      goto,
      getPathname: () => page.url.pathname,
      getLocale: () => page.params.locale,
    })
  );

  $effect(() => {
    document.documentElement.lang = data.locale;
  });
</script>

<svelte:head>
  <meta name="application-name" content={siteConfig.name}>
  <meta property="og:site_name" content={siteConfig.name}>
  <meta property="og:type" content="website">
  <meta
    property="og:image"
    content={`${siteConfig.links.website}/opengraph-image.png`}
  >
  <meta name="twitter:card" content="summary_large_image">
  <meta
    name="twitter:image"
    content={`${siteConfig.links.website}/twitter-image.png`}
  >
</svelte:head>

{@render children()}
