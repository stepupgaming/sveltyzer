<script lang="ts">
  import * as UiTabs from "@workspace/ui/components/tabs";
  import type { Snippet } from "svelte";

  let { value, children }: { value: string; children?: Snippet } = $props();
</script>

<UiTabs.Content
  {value}
  class="docs-tab prose prose-sm max-w-none p-4 dark:prose-invert"
>
  {@render children?.()}
</UiTabs.Content>
