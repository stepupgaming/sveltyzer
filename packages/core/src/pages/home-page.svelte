<script lang="ts">
  import Greet from "@workspace/core/components/common/greet.svelte";
  import { m } from "@workspace/i18n";
</script>

<div class="flex flex-1 flex-col items-center justify-center gap-4 p-4">
  <h1 class="text-balance text-center font-bold text-xl">
    {m.home_page_title()}
  </h1>
  <Greet />
</div>
