<script lang="ts">
  import { navigationData } from "@workspace/core/config/navigation";
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import { type MessageKey, useTranslations } from "@workspace/i18n";
  import * as Tabs from "@workspace/ui/components/tabs";

  const DASHBOARD_ITEMS =
    navigationData.navMain.find((item) => item.url === "/dashboard")?.items ??
    [];

  const nav = getAppNavigation();
  const t = useTranslations("Navigation");

  const activeTab = $derived(
    nav.pathname.endsWith("/") ? nav.pathname.slice(0, -1) : nav.pathname
  );
</script>

<div class="flex justify-center md:hidden">
  <Tabs.Root
    onValueChange={(nextValue) => {
      if (nextValue !== nav.pathname) {
        nav.navigate(nextValue);
      }
    }}
    value={activeTab}
  >
    <Tabs.List variant="line">
      {#each DASHBOARD_ITEMS as item (item.url)}
        <Tabs.Trigger class="after:bg-primary" value={item.url}>
          {t(item.translationKey as MessageKey<"Navigation">)}
        </Tabs.Trigger>
      {/each}
    </Tabs.List>
  </Tabs.Root>
</div>
