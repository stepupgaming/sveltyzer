<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import AppLayout from "@workspace/core/components/layout/app-layout.svelte";
  import { createAppNavigation } from "@workspace/core/lib/create-app-navigation";
  import { setI18n } from "@workspace/i18n";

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

<AppLayout {nav}>
  {@render children()}
</AppLayout>
