<script lang="ts">
  import SectionHead from "./section-head.svelte";

  const features = [
    {
      title: "Shared core",
      body: "Pages, stores, hooks and the app shell live in one package. Both apps import them, so a fix lands everywhere.",
      meta: "packages/core",
    },
    {
      title: "Native shell",
      body: "Tauri 2 with a Rust command bridge and a release profile tuned for size.",
      meta: "src-tauri · LTO · strip",
    },
    {
      title: "Optional 3D",
      body: "Threlte scenes share one canvas. three.js only loads on pages that show a scene.",
      meta: "packages/3d",
    },
    {
      title: "Components",
      body: "shadcn-svelte on bits-ui, plus a drawer, command menu, sidebar and toasts.",
      meta: "packages/ui",
    },
    {
      title: "Translations",
      body: "Ten languages with typed messages compiled by Paraglide. The locale lives in the URL.",
      meta: "paraglide · 10 locales",
    },
    {
      title: "Themes",
      body: "Porcelain and Crucible by default, light and dark, with 40 alternates in the picker.",
      meta: "globals.css · themes.css",
    },
    {
      title: "Command palette",
      body: "Ctrl K to jump between pages and switch themes, plus app-wide keyboard shortcuts.",
      meta: "ctrl k",
    },
    {
      title: "Docs site",
      body: "Markdown docs through mdsvex, with search, callouts, steps, tabs and file trees.",
      meta: "mdsvex",
    },
  ];
</script>

<section class="border-y bg-card">
  <div class="mx-auto max-w-300 px-6 py-20 lg:py-28">
    <SectionHead
      index="03"
      label="Specification"
      lede="Each of these is wired up in the template today, not left as a TODO."
      title="What comes in the template."
    />

    <ul class="mt-12 grid border-t border-l sm:grid-cols-2 lg:grid-cols-4">
      {#each features as feature, i (feature.title)}
        <li class="flex flex-col border-r border-b p-6">
          <span class="svz-index">{String(i + 1).padStart(2, "0")}</span>
          <h3 class="mt-4 font-semibold text-base tracking-[-0.01em]">
            {feature.title}
          </h3>
          <p class="mt-1.5 text-muted-foreground text-sm leading-relaxed">
            {feature.body}
          </p>
          <span class="mt-auto pt-5 font-mono text-[11px] text-muted-foreground"
            >{feature.meta}</span
          >
        </li>
      {/each}
    </ul>
  </div>
</section>
