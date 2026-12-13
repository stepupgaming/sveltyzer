<script lang="ts">
  import Greet from "@workspace/core/components/common/greet.svelte";
  import { useTranslations } from "@workspace/i18n";

  const t = useTranslations("HomePage");
</script>

<div class="flex flex-1 flex-col items-center justify-center gap-4 p-4">
  <h1 class="text-balance text-center font-bold text-xl">
    {t("title")}
  </h1>
  <Greet />
</div>
