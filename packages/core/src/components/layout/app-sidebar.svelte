<script lang="ts">
  import MainNav from "@workspace/core/components/navigation/main-nav.svelte";
  import ProjectsNav from "@workspace/core/components/navigation/projects-nav.svelte";
  import SecondaryNav from "@workspace/core/components/navigation/secondary-nav.svelte";
  import UserNav from "@workspace/core/components/navigation/user-nav.svelte";
  import { navigationData } from "@workspace/core/config/navigation";
  import { siteConfig } from "@workspace/core/config/site";
  import { useMounted } from "@workspace/core/hooks/use-mounted.svelte";
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import { sidebarStore } from "@workspace/core/stores/sidebar-store.svelte";
  import Logo from "@workspace/ui/components/landing/logo.svelte";
  import * as Sidebar from "@workspace/ui/components/sidebar";
  import type { ComponentProps } from "svelte";

  let { ...restProps }: ComponentProps<typeof Sidebar.Root> = $props();

  const nav = getAppNavigation();
  const sidebar = Sidebar.useSidebar();
  const mounted = useMounted();

  const handleLinkClick = () => {
    if (sidebar.isMobile) {
      sidebar.setOpenMobile(false);
    }
  };
</script>

{#if mounted.current}
  <Sidebar.Root
    collapsible="icon"
    variant={sidebarStore.variant}
    {...restProps}
  >
    <Sidebar.Header>
      <Sidebar.Menu>
        <Sidebar.MenuItem>
          <Sidebar.MenuButton class="data-[slot=sidebar-menu-button]:!p-1.5">
            {#snippet child({ props })}
              <a {...props} href={nav.href("/")} onclick={handleLinkClick}>
                <Logo class="!size-5" />
                <span
                  class="font-heading font-semibold text-[15px] tracking-tight"
                  >{siteConfig.name}</span
                >
              </a>
            {/snippet}
          </Sidebar.MenuButton>
        </Sidebar.MenuItem>
      </Sidebar.Menu>
    </Sidebar.Header>
    <Sidebar.Content>
      <MainNav items={navigationData.navMain} />
      <ProjectsNav projects={navigationData.projects} />
      <SecondaryNav class="mt-auto" items={navigationData.navSecondary} />
    </Sidebar.Content>
    <Sidebar.Footer>
      <UserNav user={navigationData.user} />
    </Sidebar.Footer>
  </Sidebar.Root>
{/if}
