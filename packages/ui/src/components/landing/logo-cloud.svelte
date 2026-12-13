<script lang="ts">
  import Biome from "../svgs/biome.svelte";
  import Rust from "../svgs/rust.svelte";
  import ShadcnSvelte from "../svgs/shadcn-svelte.svelte";
  import Svelte from "../svgs/svelte.svelte";
  import Sveltekit from "../svgs/sveltekit.svelte";
  import Tailwindcss from "../svgs/tailwindcss.svelte";
  import Tauri from "../svgs/tauri.svelte";
  import Threlte from "../svgs/threlte.svelte";
  import Turborepo from "../svgs/turborepo.svelte";
  import Vite from "../svgs/vite.svelte";
  import InfiniteSlider from "./infinite-slider.svelte";
  import ProgressiveBlur from "./progressive-blur.svelte";
</script>

<section class="bg-background pt-16 pb-16 md:pb-32">
  <div class="group relative m-auto max-w-6xl px-6">
    <div class="flex flex-col items-center md:flex-row">
      <div class="inline md:max-w-44 md:border-r md:pr-6">
        <p class="text-end text-sm">Powered by the best tools</p>
      </div>
      <div class="relative py-6 **:fill-foreground md:w-[calc(100%-11rem)]">
        <InfiniteSlider gap={112} speed={40} speedOnHover={20}>
          <Sveltekit height={24} width={118} />
          <Svelte height={24} width={80} />
          <Tauri height={24} width={80} />
          <Rust height={24} width={80} />
          <ShadcnSvelte height={24} width={80} />
          <Tailwindcss height={24} width={80} />
          <Vite height={24} width={80} />
          <Threlte height={24} width={80} />
          <Turborepo height={24} width={80} />
          <Biome height={24} width={80} />
        </InfiniteSlider>

        <div
          aria-hidden="true"
          class="absolute inset-y-0 left-0 w-20 bg-linear-to-r from-background"
        ></div>
        <div
          aria-hidden="true"
          class="absolute inset-y-0 right-0 w-20 bg-linear-to-l from-background"
        ></div>
        <ProgressiveBlur
          blurIntensity={1}
          class="pointer-events-none absolute top-0 left-0 h-full w-20"
          direction="left"
        />
        <ProgressiveBlur
          blurIntensity={1}
          class="pointer-events-none absolute top-0 right-0 h-full w-20"
          direction="right"
        />
      </div>
    </div>
  </div>
</section>
