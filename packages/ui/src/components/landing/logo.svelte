<script lang="ts">
  import logoUrl from "../../assets/logo.png";
  import { cn } from "../../lib/utils.js";

  let { class: className }: { class?: string } = $props();
</script>

<img
  alt="Sveltyzer"
  class={cn("size-6 shrink-0 object-contain", className)}
  decoding="async"
  draggable="false"
  height="24"
  src={logoUrl}
  width="24"
>
