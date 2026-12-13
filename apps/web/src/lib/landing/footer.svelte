<script lang="ts">
  import Bug from "@lucide/svelte/icons/bug";
  import GitPullRequest from "@lucide/svelte/icons/git-pull-request";
  import MessageSquare from "@lucide/svelte/icons/message-square";
  import ModeSwitch from "@workspace/core/components/common/mode-switch.svelte";
  import { siteConfig } from "@workspace/core/config/site";
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import AnimatedContainer from "@workspace/ui/components/landing/animated-container.svelte";
  import BorderBeam from "@workspace/ui/components/landing/border-beam.svelte";
  import Logo from "@workspace/ui/components/landing/logo.svelte";
  import TextHoverEffect from "@workspace/ui/components/landing/text-hover-effect.svelte";
  import Github from "@workspace/ui/components/svgs/github.svelte";
  import { cn } from "@workspace/ui/lib/utils";
  import type { Component } from "svelte";

  const nav = getAppNavigation();

  interface FooterLink {
    href: string;
    icon?: Component<{ class?: string }>;
    isExternal: boolean;
    title: string;
  }

  interface FooterSection {
    label: string;
    links: FooterLink[];
  }

  const footerLinks: FooterSection[] = [
    {
      label: "Product",
      links: [
        { title: "Pricing", href: "/", isExternal: false },
        { title: "Features", href: "/", isExternal: false },
        { title: "Download", href: "/download", isExternal: false },
        { title: "Showcase", href: "/", isExternal: false },
      ],
    },
    {
      label: "Resources",
      links: [
        { title: "Documentation", href: "/docs", isExternal: false },
        { title: "Quick Start", href: "/docs/quick-start", isExternal: false },
        {
          title: "Architecture",
          href: "/docs/architecture/overview",
          isExternal: false,
        },
        {
          title: "Changelog",
          href: siteConfig.links.changelog,
          isExternal: true,
        },
      ],
    },
    {
      label: "Legal",
      links: [
        { title: "Privacy Policy", href: "/", isExternal: false },
        { title: "Terms of Service", href: "/", isExternal: false },
        { title: "Security", href: "/", isExternal: false },
        { title: "License", href: siteConfig.links.license, isExternal: true },
      ],
    },
    {
      label: "Community",
      links: [
        {
          title: "GitHub",
          href: siteConfig.links.github,
          isExternal: true,
          icon: Github,
        },
        {
          title: "Contribute",
          href: siteConfig.links.contributing,
          isExternal: true,
          icon: GitPullRequest,
        },
        {
          title: "Discussions",
          href: siteConfig.links.discussions,
          isExternal: true,
          icon: MessageSquare,
        },
        {
          title: "Report an Issue",
          href: siteConfig.links.issues,
          isExternal: true,
          icon: Bug,
        },
      ],
    },
  ];
</script>

<footer
  class={cn(
    "relative mx-auto flex w-full max-w-6xl flex-col items-center justify-center overflow-hidden rounded-t-4xl border-t px-6 md:rounded-t-6xl md:px-8",
    "dark:bg-[radial-gradient(35%_128px_at_50%_0%,--theme(--color-foreground/.1),transparent)]"
  )}
>
  <div
    class="absolute top-0 right-1/2 left-1/2 h-px w-1/3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground/20 blur"
  ></div>

  <div class="grid w-full gap-8 py-6 md:py-8 lg:grid-cols-3 lg:gap-8">
    <AnimatedContainer class="space-y-4">
      <a href={nav.href("/")}>
        <div class="flex flex-row items-center gap-2">
          <Logo class="size-8!" />
          <h2 class="font-bold text-xl">{siteConfig.name}</h2>
        </div>
      </a>
      <p class="mt-4 text-muted-foreground text-sm">{siteConfig.headline}</p>
      <ModeSwitch />
    </AnimatedContainer>

    <div
      class="mt-10 grid grid-cols-2 gap-8 md:grid-cols-4 lg:col-span-2 lg:mt-0"
    >
      {#each footerLinks as section, index (section.label)}
        <AnimatedContainer delay={0.1 + index * 0.1}>
          <div class="mb-10 md:mb-0">
            <h3 class="text-xs">{section.label}</h3>
            <ul class="mt-4 space-y-2 text-muted-foreground text-sm">
              {#each section.links as link (link.title)}
                <li>
                  <a
                    class="inline-flex items-center duration-250 hover:text-foreground [&_svg]:me-1 [&_svg]:size-4"
                    href={link.isExternal ? link.href : nav.href(link.href)}
                    rel={link.isExternal ? "noopener noreferrer" : undefined}
                    target={link.isExternal ? "_blank" : undefined}
                  >
                    {#if link.icon}
                      <link.icon class="h-4 w-4" />
                    {/if}
                    {link.title}
                  </a>
                </li>
              {/each}
            </ul>
          </div>
        </AnimatedContainer>
      {/each}
    </div>
  </div>
  <div class="flex w-full items-center justify-center overflow-hidden">
    <TextHoverEffect text={siteConfig.name.toUpperCase()} />
  </div>
  <BorderBeam
    class="from-transparent via-primary to-transparent"
    duration={6}
    size={200}
  />
</footer>
