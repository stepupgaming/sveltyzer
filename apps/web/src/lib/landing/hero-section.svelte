<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Play from "@lucide/svelte/icons/play";
  import Rocket from "@lucide/svelte/icons/rocket";
  import { siteConfig } from "@workspace/core/config/site";
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import { Button } from "@workspace/ui/components/button";
  import AnimatedGroup from "@workspace/ui/components/landing/animated-group.svelte";
  import BorderBeam from "@workspace/ui/components/landing/border-beam.svelte";
  import LogoCloud from "@workspace/ui/components/landing/logo-cloud.svelte";
  import TextEffect from "@workspace/ui/components/landing/text-effect.svelte";
  import { delayedTransitionVariants, transitionVariants } from "./animations";
  import GridBackground from "./grid-background.svelte";

  let { latestVersion }: { latestVersion: string | null } = $props();

  const nav = getAppNavigation();

  const stack = [
    "SvelteKit",
    "Svelte 5",
    "Tauri 2",
    "shadcn-svelte on bits-ui",
    "optional Threlte 3D",
  ];
</script>

<main class="overflow-hidden">
  <div
    aria-hidden="true"
    class="absolute inset-0 isolate hidden opacity-65 contain-strict lg:block"
  >
    <div
      class="absolute top-0 left-0 h-320 w-140 -translate-y-87.5 -rotate-45 rounded-full bg-[radial-gradient(68.54%_68.72%_at_55.02%_31.46%,hsla(0,0%,85%,.08)_0,hsla(0,0%,55%,.02)_50%,hsla(0,0%,45%,0)_80%)]"
    ></div>
    <div
      class="absolute top-0 left-0 h-320 w-60 -rotate-45 rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,hsla(0,0%,85%,.06)_0,hsla(0,0%,45%,.02)_80%,transparent_100%)] [translate:5%_-50%]"
    ></div>
    <div
      class="absolute top-0 left-0 h-320 w-60 -translate-y-87.5 -rotate-45 bg-[radial-gradient(50%_50%_at_50%_50%,hsla(0,0%,85%,.04)_0,hsla(0,0%,45%,.02)_80%,transparent_100%)]"
    ></div>
  </div>
  <GridBackground class="text-stone-200 dark:hidden" />
  <section>
    <div class="relative pt-24 md:pt-36">
      <AnimatedGroup
        class="mask-b-from-35% mask-b-to-90% absolute inset-0 top-56 -z-20 lg:top-32"
        variants={{
          container: { delayChildren: 1 },
          item: {
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0 },
            transition: { type: "spring", bounce: 0.3, duration: 2 },
          },
        }}
      >
        <img
          alt=""
          class="hidden size-full dark:block"
          fetchpriority="high"
          height="4095"
          src="/night-background.webp"
          width="3276"
        >
      </AnimatedGroup>

      <div
        aria-hidden="true"
        class="absolute inset-0 -z-10 size-full [background:radial-gradient(125%_125%_at_50%_100%,transparent_0%,var(--color-background)_75%)]"
      ></div>

      <div class="mx-auto max-w-7xl px-6">
        <div class="text-center sm:mx-auto lg:mt-0 lg:mr-auto">
          <AnimatedGroup variants={transitionVariants}>
            <a
              class="group mx-auto flex w-fit items-center gap-4 rounded-full border bg-muted p-1 pl-4 shadow-md shadow-zinc-950/5 transition-colors duration-300 hover:bg-background dark:border-t-white/5 dark:shadow-zinc-950 dark:hover:border-t-border"
              href={latestVersion ? siteConfig.links.releases : siteConfig.links.github}
              rel="noopener noreferrer"
              target="_blank"
            >
              <span class="text-foreground text-sm">
                {#if latestVersion}
                  {siteConfig.name}
                  v{latestVersion}
                  Released
                {:else}
                  {siteConfig.name}
                  is open source on GitHub
                {/if}
              </span>
              <span
                class="block h-4 w-0.5 border-l bg-white dark:border-background dark:bg-zinc-700"
              ></span>

              <div
                class="size-6 overflow-hidden rounded-full bg-background duration-500 group-hover:bg-muted"
              >
                <div
                  class="flex w-12 -translate-x-1/2 duration-500 ease-in-out group-hover:translate-x-0"
                >
                  <span class="flex size-6"
                    ><ArrowRight class="m-auto size-3" /></span
                  >
                  <span class="flex size-6"
                    ><ArrowRight class="m-auto size-3" /></span
                  >
                </div>
              </div>
            </a>
          </AnimatedGroup>

          <TextEffect
            as="h1"
            class="mx-auto mt-8 max-w-4xl text-balance text-5xl max-md:font-semibold md:text-7xl lg:mt-16 xl:text-[5.25rem]"
            preset="fade-in-blur"
            speedSegment={0.3}
            text={siteConfig.headline}
          />
          <TextEffect
            as="p"
            class="mx-auto mt-8 max-w-3xl text-balance text-lg"
            delay={0.5}
            per="line"
            preset="fade-in-blur"
            speedSegment={0.3}
            text={siteConfig.description}
          />

          <AnimatedGroup
            as="ul"
            class="mx-auto mt-6 flex max-w-3xl flex-wrap items-center justify-center gap-2 text-muted-foreground text-xs"
            variants={{ ...delayedTransitionVariants, container: { staggerChildren: 0.05, delayChildren: 0.6 } }}
          >
            {#each stack as item (item)}
              <li
                class="rounded-full border bg-background/60 px-3 py-1 backdrop-blur-sm"
              >
                {item}
              </li>
            {/each}
          </AnimatedGroup>

          <AnimatedGroup
            class="mt-12 flex flex-col items-center justify-center gap-2 md:flex-row"
            variants={delayedTransitionVariants}
          >
            <Button
              class="cursor-pointer text-base"
              href={nav.href("/home")}
              size="lg"
            >
              <Play />
              <span class="text-nowrap">View Web Demo</span>
            </Button>
            <Button
              class="cursor-pointer text-base"
              href={nav.href("/docs/quick-start")}
              size="lg"
              variant="outline"
            >
              <Rocket />
              <span class="text-nowrap">Start Building</span>
            </Button>
          </AnimatedGroup>
        </div>
      </div>

      <AnimatedGroup variants={delayedTransitionVariants}>
        <div
          class="mask-b-from-55% relative mt-8 -mr-56 overflow-hidden px-2 sm:mt-12 sm:mr-0 md:mt-20"
        >
          <div
            class="relative inset-shadow-2xs mx-auto max-w-6xl overflow-hidden rounded-2xl border bg-background p-4 shadow-lg shadow-zinc-950/15 ring-1 ring-background dark:inset-shadow-white/20"
          >
            <img
              alt="Sveltyzer app screen"
              class="relative hidden aspect-15/8 rounded-2xl bg-background mix-blend-luminosity grayscale dark:block"
              height="1080"
              src="/app-screen-dark.png"
              width="1920"
            >
            <img
              alt="Sveltyzer app screen"
              class="relative z-2 aspect-15/8 rounded-2xl border border-border/25 mix-blend-luminosity grayscale dark:hidden"
              height="1080"
              src="/app-screen-light.png"
              width="1920"
            >
            <BorderBeam
              class="from-transparent via-primary to-transparent"
              duration={6}
              size={200}
            />
          </div>
        </div>
      </AnimatedGroup>
    </div>
  </section>
  <LogoCloud />
</main>
