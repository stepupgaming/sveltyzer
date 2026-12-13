<script lang="ts">
  import { siteConfig } from "@workspace/core/config/site";
  import { Button } from "@workspace/ui/components/button";
  import * as Card from "@workspace/ui/components/card";
  import { cn } from "@workspace/ui/lib/utils";
  import { platformCards } from "./platform-mappings";

  let { assets }: { assets: Record<string, string> } = $props();

  const colSpanClass = { 2: "lg:col-span-2", 3: "lg:col-span-3" } as const;

  const resolve = (assetKey: string) =>
    assetKey.startsWith("http") ? assetKey : assets[assetKey];
</script>

<section class="py-16 md:py-32">
  <div class="mx-auto max-w-6xl px-6">
    <div class="text-center">
      <h2 class="text-balance font-semibold text-4xl lg:text-5xl">
        Available Platforms
      </h2>
      <p class="mt-4 text-muted-foreground">
        Download {siteConfig.name} for your platform.
      </p>
    </div>
    <div
      class="mx-auto mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 md:mt-16 lg:grid-cols-6"
    >
      {#each platformCards as platform (platform.name)}
        {@const links = platform.downloads
          .map((dl) => ({ ...dl, href: resolve(dl.assetKey) }))
          .filter((dl) => dl.href)}
        <Card.Root
          class={cn(
            "group overflow-hidden bg-background text-center shadow-foreground/5",
            colSpanClass[platform.colSpan]
          )}
        >
          <Card.Header class="pb-3">
            <div
              class="mask-radial-from-40% mask-radial-to-60% relative mx-auto size-36 duration-200 [--color-border:color-mix(in_oklab,var(--color-foreground)10%,transparent)] group-hover:[--color-border:color-mix(in_oklab,var(--color-foreground)20%,transparent)] dark:[--color-border:color-mix(in_oklab,var(--color-foreground)15%,transparent)] dark:group-hover:[--color-border:color-mix(in_oklab,var(--color-foreground)20%,transparent)]"
            >
              <div
                aria-hidden="true"
                class="absolute inset-0 bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-size-[24px_24px] dark:opacity-50"
              ></div>
              <div
                class="absolute inset-0 m-auto flex size-12 items-center justify-center border-t border-l bg-background"
              >
                <platform.icon aria-hidden="true" class="size-6" />
              </div>
            </div>
            <h3 class="mt-6 font-medium">{platform.name}</h3>
          </Card.Header>
          <Card.Content class="space-y-3">
            {#each links as dl (dl.assetKey + dl.label)}
              {@const external = dl.href.startsWith("http")}
              <Button
                class="w-full cursor-pointer justify-between"
                href={dl.href}
                rel={external ? "noopener noreferrer" : undefined}
                target={external ? "_blank" : undefined}
                variant="outline"
              >
                <span class="text-sm">{dl.label}</span>
                <span class="font-mono text-muted-foreground text-xs"
                  >{dl.ext}</span
                >
              </Button>
            {:else}
              <p class="py-2 text-muted-foreground text-sm">Coming soon</p>
            {/each}
          </Card.Content>
        </Card.Root>
      {/each}
    </div>
  </div>
</section>
