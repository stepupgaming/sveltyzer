<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import { siteConfig } from "@workspace/core/config/site";
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import { Button } from "@workspace/ui/components/button";
  import CommandBlock from "./command-block.svelte";
  import SectionHead from "./section-head.svelte";

  const nav = getAppNavigation();
</script>

<section class="border-t bg-card">
  <div class="mx-auto max-w-300 px-6 py-20 lg:py-28">
    <SectionHead
      index="05"
      label="Install"
      lede="Node 22+, a package manager (npm, pnpm, Yarn or Bun) and, for native builds, the Rust toolchain. The dev script starts the web app and the desktop app side by side."
      title="Start from the template."
    />
    <div class="mt-12 grid gap-6 lg:grid-cols-12">
      <CommandBlock
        class="min-w-0 lg:col-span-7"
        label="Terminal"
        lines={[siteConfig.installCommand, "cd my-app && pnpm install", "pnpm dev"]}
      />
      <div
        class="flex flex-wrap items-start gap-3 lg:col-span-5 lg:justify-end"
      >
        <Button href={nav.href("/docs/quick-start")} size="lg">
          Read the quick start
          <ArrowRight data-icon="inline-end" />
        </Button>
        <Button href={nav.href("/download")} size="lg" variant="outline">
          Download the app
        </Button>
      </div>
    </div>
  </div>
</section>
