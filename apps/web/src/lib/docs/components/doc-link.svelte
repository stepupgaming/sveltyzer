<script lang="ts">
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import type { HTMLAnchorAttributes } from "svelte/elements";

  let { href = "", children, ...rest }: HTMLAnchorAttributes = $props();

  const nav = getAppNavigation();
  const external = $derived(
    /^[a-z][a-z0-9+.-]*:/i.test(href ?? "") || (href ?? "").startsWith("//")
  );
  // Content links are written without a locale (`/docs/quick-start`), like before.
  const target = $derived(
    !external && href?.startsWith("/") ? nav.href(href) : href
  );
</script>

<a
  href={target}
  target={external ? "_blank" : undefined}
  rel={external ? "noreferrer noopener" : undefined}
  {...rest}
  >{@render children?.()}</a
>
