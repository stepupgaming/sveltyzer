<script lang="ts">
  import ChevronsUpDown from "@lucide/svelte/icons/chevrons-up-down";
  import {
    navigationData,
    type UserNavItem,
  } from "@workspace/core/config/navigation";
  import { type MessageKey, useTranslations } from "@workspace/i18n";
  import * as Avatar from "@workspace/ui/components/avatar";
  import * as DropdownMenu from "@workspace/ui/components/dropdown-menu";
  import * as Sidebar from "@workspace/ui/components/sidebar";

  let { user }: { user: UserNavItem } = $props();

  const t = useTranslations("Navigation");
</script>

<Sidebar.Menu>
  <Sidebar.MenuItem>
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>
        {#snippet child({ props })}
          <Sidebar.MenuButton
            {...props}
            class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            size="lg"
          >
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
            <ChevronsUpDown class="ml-auto size-4" />
          </Sidebar.MenuButton>
        {/snippet}
      </DropdownMenu.Trigger>
      <DropdownMenu.Content
        align="end"
        class="w-(--bits-dropdown-menu-anchor-width) min-w-56 rounded-lg"
        side="right"
        sideOffset={4}
      >
        <DropdownMenu.Label class="p-0 font-normal">
          <div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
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
        </DropdownMenu.Label>
        <DropdownMenu.Separator />
        {#each navigationData.navProfile as group, index (group.id)}
          <div class="contents">
            <DropdownMenu.Group>
              {#each group.items as item (item.translationKey)}
                <DropdownMenu.Item>
                  <item.icon strokeWidth={2} />
                  {t(item.translationKey as MessageKey<"Navigation">)}
                </DropdownMenu.Item>
              {/each}
            </DropdownMenu.Group>
            {#if index < navigationData.navProfile.length - 1}
              <DropdownMenu.Separator />
            {/if}
          </div>
        {/each}
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  </Sidebar.MenuItem>
</Sidebar.Menu>
