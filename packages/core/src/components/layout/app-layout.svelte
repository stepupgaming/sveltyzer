<script lang="ts">
  import CommandPalette from "@workspace/core/components/common/command-palette.svelte";
  import HotkeysDialog from "@workspace/core/components/common/hotkeys-dialog.svelte";
  import ProfileDrawer from "@workspace/core/components/common/profile-drawer.svelte";
  import AppHeader from "@workspace/core/components/layout/app-header.svelte";
  import AppSidebar from "@workspace/core/components/layout/app-sidebar.svelte";
  import HotkeysRegistrar from "@workspace/core/components/layout/hotkeys-registrar.svelte";
  import Titlebar from "@workspace/core/components/layout/titlebar.svelte";
  import MobileBottomNav from "@workspace/core/components/navigation/mobile-bottom-nav.svelte";
  import { navigationData } from "@workspace/core/config/navigation";
  import {
    type AppNavigation,
    setAppNavigation,
  } from "@workspace/core/lib/app-navigation";
  import * as Sidebar from "@workspace/ui/components/sidebar";
  import { Toaster } from "@workspace/ui/components/sonner";
  import type { Snippet } from "svelte";

  let { nav, children }: { nav: AppNavigation; children: Snippet } = $props();

  // svelte-ignore state_referenced_locally
  setAppNavigation(nav);
</script>

<Titlebar />
<Sidebar.Provider
  class="h-screen pt-[calc(env(safe-area-inset-top)+var(--titlebar-height))] pb-[env(safe-area-inset-bottom)]"
>
  <HotkeysRegistrar {nav} />
  <AppSidebar />
  <Sidebar.Inset>
    <AppHeader />
    {@render children()}
    <!-- Keeps the last content clear of the docked mobile tab bar. -->
    <div aria-hidden="true" class="h-14 shrink-0 md:hidden"></div>
    <Toaster />
    <MobileBottomNav items={navigationData.navMobile} />
  </Sidebar.Inset>
  <HotkeysDialog />
  <CommandPalette />
  <ProfileDrawer user={navigationData.user} />
</Sidebar.Provider>
