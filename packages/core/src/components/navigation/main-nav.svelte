<script lang="ts">
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import type { MainNavItem } from "@workspace/core/config/navigation";
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import { resolveHref } from "@workspace/core/lib/link-utils";
  import { type MessageKey, useTranslations } from "@workspace/i18n";
  import * as Collapsible from "@workspace/ui/components/collapsible";
  import * as Sidebar from "@workspace/ui/components/sidebar";

  let { items }: { items: MainNavItem[] } = $props();

  const nav = getAppNavigation();
  const sidebar = Sidebar.useSidebar();
  const t = useTranslations("Navigation");
  const tr = (key: string) => t(key as MessageKey<"Navigation">);

  const isActive = (url: string) => {
    const pathname = nav.pathname;
    return pathname === url || (url !== "/" && pathname.startsWith(url));
  };

  const handleLinkClick = () => {
    if (sidebar.isMobile) {
      sidebar.setOpenMobile(false);
    }
  };
</script>

<Sidebar.Group>
  <Sidebar.GroupLabel>{t("platform")}</Sidebar.GroupLabel>
  <Sidebar.Menu>
    {#each items as item (item.title)}
      {@const active = isActive(item.url)}
      {@const href = resolveHref(nav, item.href ?? item.url)}
      <!-- Re-mount when the active state changes so the default open state follows the route. -->
      {#key active}
        <Collapsible.Root open={active}>
          {#snippet child({ props })}
            <Sidebar.MenuItem {...props}>
              <Sidebar.MenuButton
                isActive={active}
                onclick={handleLinkClick}
                tooltipContent={tr(item.translationKey)}
              >
                {#snippet child({ props: buttonProps })}
                  <a {...buttonProps} data-active={active} {href}>
                    <item.icon />
                    <span>{tr(item.translationKey)}</span>
                  </a>
                {/snippet}
              </Sidebar.MenuButton>
              {#if item.items?.length}
                <Collapsible.Trigger>
                  {#snippet child({ props: triggerProps })}
                    <Sidebar.MenuAction
                      {...triggerProps}
                      class="data-[state=open]:rotate-90"
                    >
                      <ChevronRight />
                    </Sidebar.MenuAction>
                  {/snippet}
                </Collapsible.Trigger>
                <Collapsible.Content>
                  <Sidebar.MenuSub>
                    {#each item.items as subItem (subItem.title)}
                      <Sidebar.MenuSubItem>
                        <Sidebar.MenuSubButton
                          href={resolveHref(nav, subItem.url)}
                          isActive={isActive(subItem.url)}
                          onclick={handleLinkClick}
                        >
                          <span>{tr(subItem.translationKey)}</span>
                        </Sidebar.MenuSubButton>
                      </Sidebar.MenuSubItem>
                    {/each}
                  </Sidebar.MenuSub>
                </Collapsible.Content>
              {/if}
            </Sidebar.MenuItem>
          {/snippet}
        </Collapsible.Root>
      {/key}
    {/each}
  </Sidebar.Menu>
</Sidebar.Group>
