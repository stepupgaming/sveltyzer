<script lang="ts">
  import Download from "@lucide/svelte/icons/download";
  import { cn } from "@workspace/ui/lib/utils";
  import { platformCards } from "./platform-mappings";
  import SectionHead from "./section-head.svelte";

  let { assets }: { assets: Record<string, string> } = $props();

  const colSpanClass = { 2: "lg:col-span-2", 3: "lg:col-span-3" } as const;

  const resolve = (assetKey: string) =>
    assetKey.startsWith("http") ? assetKey : assets[assetKey];
</script>

<section class="mx-auto max-w-300 px-6 py-20 lg:py-24">
  <SectionHead
    index="01"
    label="Platforms"
    lede="Every build comes from the same source and the same release workflow."
    title="Every target, one release."
  />

  <ul class="mt-12 grid border-t border-l sm:grid-cols-2 lg:grid-cols-6">
    {#each platformCards as platform (platform.name)}
      {@const links = platform.downloads
        .map((dl) => ({ ...dl, href: resolve(dl.assetKey) }))
        .filter((dl) => dl.href)}
      <li
        class={cn(
          "flex flex-col border-r border-b bg-card p-6",
          colSpanClass[platform.colSpan]
        )}
      >
        <div class="flex items-center gap-3">
          <span
            class="flex size-9 items-center justify-center rounded-md border bg-muted"
          >
            <platform.icon aria-hidden="true" class="size-4.5" />
          </span>
          <h3 class="font-semibold tracking-[-0.01em]">{platform.name}</h3>
        </div>

        <ul class="mt-5 divide-y border-y">
          {#each links as dl (dl.assetKey + dl.label)}
            {@const external = dl.href.startsWith("http")}
            <li>
              <a
                class="group flex items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:text-link"
                href={dl.href}
                rel={external ? "noopener noreferrer" : undefined}
                target={external ? "_blank" : undefined}
              >
                <span>{dl.label}</span>
                <span
                  class="flex items-center gap-2 font-mono text-muted-foreground text-xs"
                >
                  {dl.ext}
                  <Download
                    class="size-3.5 transition-colors group-hover:text-link"
                  />
                </span>
              </a>
            </li>
          {:else}
            <li class="py-2.5 text-muted-foreground text-sm">Not built yet</li>
          {/each}
        </ul>
      </li>
    {/each}
  </ul>
</section>
