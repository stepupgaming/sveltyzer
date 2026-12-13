<script lang="ts">
  import Bell from "@lucide/svelte/icons/bell";
  import NotificationList from "@workspace/core/components/common/notification-list.svelte";
  import { notifications } from "@workspace/core/config/notifications";
  import { m } from "@workspace/i18n";
  import { Button } from "@workspace/ui/components/button";
  import * as Popover from "@workspace/ui/components/popover";
  import { ScrollArea } from "@workspace/ui/components/scroll-area";
  import * as Tabs from "@workspace/ui/components/tabs";

  const unreadNotifications = notifications.filter((item) => item.unread);
  const hasUnread = unreadNotifications.length > 0;

  let tab = $state("all");
</script>

<Popover.Root>
  <Popover.Trigger>
    {#snippet child({ props })}
      <Button
        {...props}
        aria-label="Notifications"
        class="relative"
        size="icon"
        type="button"
        variant="ghost"
      >
        <Bell class="size-4" />
        {#if hasUnread}
          <span
            class="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary"
          ></span>
        {/if}
      </Button>
    {/snippet}
  </Popover.Trigger>

  <Popover.Content align="end" class="hidden w-96 gap-0 p-0 md:flex">
    <div class="flex items-center justify-between border-b p-4">
      <span class="font-semibold text-sm">{m.notification_center_title()}</span>
      <Button class="h-auto p-0 text-xs" variant="link">
        {m.notification_center_mark_all_read()}
      </Button>
    </div>

    <Tabs.Root bind:value={tab} class="gap-0">
      <div class="p-3">
        <Tabs.List class="w-full">
          <Tabs.Trigger value="all">{m.notification_center_all()}</Tabs.Trigger>
          <Tabs.Trigger value="unread"
            >{m.notification_center_unread()}</Tabs.Trigger
          >
        </Tabs.List>
      </div>

      <Tabs.Content value="all">
        <ScrollArea class="h-80 p-3 pt-0">
          <NotificationList items={notifications} />
        </ScrollArea>
      </Tabs.Content>

      <Tabs.Content value="unread">
        <ScrollArea class="h-80 p-3 pt-0">
          <NotificationList items={unreadNotifications} />
        </ScrollArea>
      </Tabs.Content>
    </Tabs.Root>

    <div class="border-t px-3 py-2">
      <Button class="w-full justify-center text-xs" size="sm" variant="ghost">
        {m.notification_center_see_all()}
      </Button>
    </div>
  </Popover.Content>
</Popover.Root>
