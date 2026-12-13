<script lang="ts">
  import Greet from "@workspace/core/components/common/greet.svelte";
  import { m } from "@workspace/i18n";
</script>

<div class="flex flex-1 flex-col gap-6 p-6 md:p-8">
  <h1
    class="text-balance border-b pb-4 font-heading font-semibold text-2xl tracking-[-0.02em]"
  >
    {m.home_page_title()}
  </h1>
  <div class="max-w-md"><Greet /></div>
</div>
