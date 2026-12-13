<script lang="ts">
  import MoreHorizontal from "@lucide/svelte/icons/ellipsis";
  import Folder from "@lucide/svelte/icons/folder";
  import Share from "@lucide/svelte/icons/share";
  import Trash2 from "@lucide/svelte/icons/trash";
  import type { ProjectNavItem } from "@workspace/core/config/navigation";
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import { resolveHref } from "@workspace/core/lib/link-utils";
  import { m, scoped } from "@workspace/i18n";
  import * as DropdownMenu from "@workspace/ui/components/dropdown-menu";
  import * as Sidebar from "@workspace/ui/components/sidebar";

  let { projects }: { projects: ProjectNavItem[] } = $props();

  const nav = getAppNavigation();
  const sidebar = Sidebar.useSidebar();
  const t = scoped("navigation");
  const tr = (key: string) => t(key);

  const handleLinkClick = () => {
    if (sidebar.isMobile) {
      sidebar.setOpenMobile(false);
    }
  };
</script>

<Sidebar.Group class="group-data-[collapsible=icon]:hidden">
  <Sidebar.GroupLabel>{m.navigation_projects()}</Sidebar.GroupLabel>
  <Sidebar.Menu>
    {#each projects as item (item.name)}
      {@const active = nav.pathname === item.url || (item.url !== "/" && nav.pathname.startsWith(item.url))}
      <Sidebar.MenuItem>
        <Sidebar.MenuButton isActive={active} onclick={handleLinkClick}>
          {#snippet child({ props })}
            <a
              {...props}
              data-tooltip={tr(item.translationKey)}
              href={resolveHref(nav, item.url)}
            >
              <item.icon />
              <span>{tr(item.translationKey)}</span>
            </a>
          {/snippet}
        </Sidebar.MenuButton>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger>
            {#snippet child({ props })}
              <Sidebar.MenuAction {...props} showOnHover={true}>
                <MoreHorizontal />
              </Sidebar.MenuAction>
            {/snippet}
          </DropdownMenu.Trigger>
          <DropdownMenu.Content
            align={sidebar.isMobile ? "end" : "start"}
            class="w-48"
            side={sidebar.isMobile ? "bottom" : "right"}
          >
            <DropdownMenu.Item>
              <Folder class="text-muted-foreground" />
              <span>{m.navigation_view_project()}</span>
            </DropdownMenu.Item>
            <DropdownMenu.Item>
              <Share class="text-muted-foreground" />
              <span>{m.navigation_share_project()}</span>
            </DropdownMenu.Item>
            <DropdownMenu.Separator />
            <DropdownMenu.Item>
              <Trash2 class="text-muted-foreground" />
              <span>{m.navigation_delete_project()}</span>
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      </Sidebar.MenuItem>
    {/each}
    <Sidebar.MenuItem>
      <Sidebar.MenuButton>
        <MoreHorizontal />
        <span>{m.navigation_more()}</span>
      </Sidebar.MenuButton>
    </Sidebar.MenuItem>
  </Sidebar.Menu>
</Sidebar.Group>
