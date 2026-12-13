<script lang="ts">
  import HotkeyRow from "@workspace/core/components/common/hotkey-row.svelte";
  import { hotkeys } from "@workspace/core/config/hotkeys";
  import { hotkeysDialogStore } from "@workspace/core/stores/hotkeys-store.svelte";
  import { m } from "@workspace/i18n";
  import * as Dialog from "@workspace/ui/components/dialog";
  import * as Drawer from "@workspace/ui/components/drawer";
  import { Separator } from "@workspace/ui/components/separator";
  import { IsMobile } from "@workspace/ui/hooks/is-mobile.svelte";

  const isMobile = new IsMobile();

  const generalHotkeys = hotkeys.filter((h) => h.category === "general");
  const navigationHotkeys = hotkeys.filter((h) => h.category === "navigation");

  const getOpen = () => hotkeysDialogStore.isOpen;
  const setOpen = (open: boolean) => {
    if (!open) {
      hotkeysDialogStore.close();
    }
  };
</script>

{#snippet hotkeysList()}
  <div class="space-y-4">
    {#if generalHotkeys.length > 0}
      <div>
        <h3
          class="mb-2 font-semibold text-muted-foreground text-xs uppercase tracking-wider"
        >
          {m.hotkeys_dialog_general()}
        </h3>
        <div class="space-y-0.5">
          {#each generalHotkeys as hotkey (hotkey.id)}
            <HotkeyRow {hotkey} />
          {/each}
        </div>
      </div>
    {/if}

    {#if generalHotkeys.length > 0 && navigationHotkeys.length > 0}
      <Separator />
    {/if}

    {#if navigationHotkeys.length > 0}
      <div>
        <h3
          class="mb-2 font-semibold text-muted-foreground text-xs uppercase tracking-wider"
        >
          {m.hotkeys_dialog_navigation()}
        </h3>
        <div class="space-y-0.5">
          {#each navigationHotkeys as hotkey (hotkey.id)}
            <HotkeyRow {hotkey} />
          {/each}
        </div>
      </div>
    {/if}
  </div>
{/snippet}

{#if isMobile.current}
  <Drawer.Root bind:open={getOpen, setOpen}>
    <Drawer.Content class="p-4">
      <Drawer.Header>
        <Drawer.Title>{m.hotkeys_dialog_title()}</Drawer.Title>
        <Drawer.Description
          >{m.hotkeys_dialog_description()}</Drawer.Description
        >
      </Drawer.Header>
      <div class="no-scrollbar mx-auto w-full max-w-sm overflow-y-auto">
        {@render hotkeysList()}
      </div>
    </Drawer.Content>
  </Drawer.Root>
{:else}
  <Dialog.Root bind:open={getOpen, setOpen}>
    <Dialog.Content class="flex max-h-[85vh] flex-col sm:max-w-md">
      <Dialog.Header class="shrink-0">
        <Dialog.Title>{m.hotkeys_dialog_title()}</Dialog.Title>
        <Dialog.Description
          >{m.hotkeys_dialog_description()}</Dialog.Description
        >
      </Dialog.Header>
      <div class="no-scrollbar -mx-6 flex-1 overflow-y-auto px-6">
        {@render hotkeysList()}
      </div>
    </Dialog.Content>
  </Dialog.Root>
{/if}
