<script lang="ts">
  import LanguageCard from "@workspace/core/components/common/language-card.svelte";
  import ModeCard from "@workspace/core/components/common/mode-card.svelte";
  import SidebarVariantCard from "@workspace/core/components/common/sidebar-variant-card.svelte";
  import ThemesList from "@workspace/core/components/common/themes-list.svelte";
  import { ScrollArea } from "@workspace/ui/components/scroll-area";
</script>

<ScrollArea class="w-full overflow-y-auto" orientation="vertical">
  <div class="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4 pb-28 md:pb-4">
    <LanguageCard />
    <ModeCard />
    <div class="hidden md:block">
      <SidebarVariantCard />
    </div>
    <ThemesList />
  </div>
</ScrollArea>
