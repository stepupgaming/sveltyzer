<script lang="ts">
  import type { SVGAttributes } from "svelte/elements";

  let props: SVGAttributes<SVGSVGElement> = $props();
</script>

<!-- shadcn mark (shared by shadcn/ui and shadcn-svelte; components built on bits-ui). -->
<svg
  aria-label="shadcn-svelte icon"
  role="img"
  fill="none"
  stroke="currentColor"
  stroke-linecap="round"
  stroke-width="32"
  {...props}
  viewBox="0 0 256 256"
>
  <line x1="208" y1="128" x2="128" y2="208" />
  <line x1="192" y1="40" x2="40" y2="192" />
</svg>
