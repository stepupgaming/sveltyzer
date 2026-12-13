<script lang="ts">
  import type { SecondaryNavItem } from "@workspace/core/config/navigation";
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import { resolveHref } from "@workspace/core/lib/link-utils";
  import { type MessageKey, useTranslations } from "@workspace/i18n";
  import * as Sidebar from "@workspace/ui/components/sidebar";
  import type { ComponentProps } from "svelte";

  let {
    items,
    ...restProps
  }: { items: SecondaryNavItem[] } & ComponentProps<typeof Sidebar.Group> =
    $props();

  const nav = getAppNavigation();
  const sidebar = Sidebar.useSidebar();
  const t = useTranslations("Navigation");
  const tr = (key: string) => t(key as MessageKey<"Navigation">);

  const handleLinkClick = () => {
    if (sidebar.isMobile) {
      sidebar.setOpenMobile(false);
    }
  };
</script>

<Sidebar.Group {...restProps}>
  <Sidebar.GroupContent>
    <Sidebar.Menu>
      {#each items as item (item.title)}
        {@const active = nav.pathname === item.url || (item.url !== "/" && nav.pathname.startsWith(item.url))}
        <Sidebar.MenuItem>
          <Sidebar.MenuButton
            isActive={active}
            onclick={handleLinkClick}
            size="sm"
          >
            {#snippet child({ props })}
              <a
                {...props}
                data-active={active}
                data-tooltip={tr(item.translationKey)}
                href={resolveHref(nav, item.url)}
                rel={item.external ? "noopener noreferrer" : undefined}
                target={item.external ? "_blank" : undefined}
              >
                <item.icon />
                <span>{tr(item.translationKey)}</span>
              </a>
            {/snippet}
          </Sidebar.MenuButton>
        </Sidebar.MenuItem>
      {/each}
    </Sidebar.Menu>
  </Sidebar.GroupContent>
</Sidebar.Group>
