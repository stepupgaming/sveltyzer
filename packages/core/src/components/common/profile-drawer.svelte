<script lang="ts">
  import {
    navigationData,
    type UserNavItem,
  } from "@workspace/core/config/navigation";
  import { useDrawerHistory } from "@workspace/core/hooks/use-drawer-history.svelte";
  import { profileDrawerStore } from "@workspace/core/stores/profile-drawer-store.svelte";
  import { m, scoped } from "@workspace/i18n";
  import * as Avatar from "@workspace/ui/components/avatar";
  import { Button } from "@workspace/ui/components/button";
  import * as Drawer from "@workspace/ui/components/drawer";
  import { Separator } from "@workspace/ui/components/separator";

  let { user }: { user: UserNavItem } = $props();

  useDrawerHistory(() => profileDrawerStore.isOpen, profileDrawerStore.setOpen);
  const t = scoped("navigation");
</script>

<Drawer.Root
  bind:open={() => profileDrawerStore.isOpen, profileDrawerStore.setOpen}
>
  <!-- Ends above the mobile bottom bar, which stays tappable over drawers. -->
  <Drawer.Content
    class="bottom-[calc(3.5rem+1px+env(safe-area-inset-bottom))] p-2"
  >
    <Drawer.Header class="sr-only">
      <Drawer.Title>{m.navigation_account()}</Drawer.Title>
      <Drawer.Description>{user.name}</Drawer.Description>
    </Drawer.Header>
    <div class="flex items-center gap-2 px-2 py-1.5 text-left">
      <Avatar.Root class="size-8 rounded-lg">
        <Avatar.Image alt={user.name} src={user.avatar} />
        <Avatar.Fallback class="rounded-lg">
          {user.name.slice(0, 2).toUpperCase()}
        </Avatar.Fallback>
      </Avatar.Root>
      <div class="grid flex-1 text-left text-sm">
        <span class="truncate font-medium">{user.name}</span>
        <span class="truncate text-xs">{user.email}</span>
      </div>
    </div>
    <Separator class="my-1 h-px bg-border" />
    <div class="flex flex-col">
      {#each navigationData.navProfile as group, index (group.id)}
        <div class="contents">
          {#each group.items as item (item.translationKey)}
            <Button
              class="justify-start"
              onclick={() => profileDrawerStore.setOpen(false)}
              variant="ghost"
            >
              <item.icon strokeWidth={2} />
              {t(item.translationKey)}
            </Button>
          {/each}
          {#if index < navigationData.navProfile.length - 1}
            <Separator />
          {/if}
        </div>
      {/each}
    </div>
  </Drawer.Content>
</Drawer.Root>
