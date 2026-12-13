<script lang="ts">
  import SceneHost from "@workspace/3d/components/scene-host.svelte";
  import AppLayout from "@workspace/core/components/layout/app-layout.svelte";
  import { createAppNavigation } from "@workspace/core/lib/create-app-navigation";
  import { setI18n } from "@workspace/i18n";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";

  let { data, children } = $props();

  setI18n(() => data.locale);

  const nav = createAppNavigation({
    goto,
    getPathname: () => page.url.pathname,
    getLocale: () => page.params.locale,
  });

  $effect(() => {
    document.documentElement.lang = data.locale;
  });
</script>

<AppLayout {nav}> {@render children()} </AppLayout>
<!-- One shared 3D canvas for the whole app; loads three.js only when a page shows a scene. -->
<SceneHost />
