<script lang="ts">
  import Bell from "@lucide/svelte/icons/bell";
  import type { NotificationItem } from "@workspace/core/config/notifications";
  import { m, scoped } from "@workspace/i18n";
  import * as Avatar from "@workspace/ui/components/avatar";
  import * as Empty from "@workspace/ui/components/empty";

  let { items }: { items: NotificationItem[] } = $props();

  const t = scoped("notification_center");
  const tr = (key: string) => t(key);
</script>

{#if !items.length}
  <Empty.Root class="rounded-md border border-dashed">
    <Empty.Header>
      <Empty.Media variant="icon">
        <Bell />
      </Empty.Media>
      <Empty.Title>{m.notification_center_empty_title()}</Empty.Title>
      <Empty.Description
        >{m.notification_center_empty_description()}</Empty.Description
      >
    </Empty.Header>
  </Empty.Root>
{:else}
  <div class="flex flex-col gap-2">
    {#each items as item (item.id)}
      <button
        class="flex w-full items-start gap-2 rounded-md border p-2 text-left transition-colors hover:bg-muted/50"
        type="button"
      >
        <Avatar.Root class="size-9 shrink-0">
          {#if item.avatar}
            <Avatar.Image alt={tr(item.title)} src={item.avatar} />
          {/if}
          <Avatar.Fallback class="bg-transparent">
            {#if item.icon}
              <item.icon class="size-4 text-muted-foreground" />
            {:else}
              <Bell class="size-4 text-muted-foreground" />
            {/if}
          </Avatar.Fallback>
        </Avatar.Root>

        <div class="flex min-w-0 flex-1 flex-col gap-1">
          <span
            class="truncate text-sm {item.unread
              ? 'font-medium text-foreground'
              : 'font-normal text-muted-foreground'}"
          >
            {tr(item.title)}
          </span>
          <p class="line-clamp-2 text-muted-foreground text-xs leading-snug">
            {tr(item.description)}
          </p>
        </div>

        <div class="flex shrink-0 flex-col items-end gap-3">
          <span class="text-muted-foreground text-xs">
            {tr(item.time)}
          </span>
          {#if item.unread}
            <span class="size-2 rounded-full bg-primary"></span>
          {:else}
            <span class="size-2 rounded-full bg-transparent"></span>
          {/if}
        </div>
      </button>
    {/each}
  </div>
{/if}
