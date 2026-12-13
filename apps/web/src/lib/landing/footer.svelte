<script lang="ts">
  import ModeSwitch from "@workspace/core/components/common/mode-switch.svelte";
  import { siteConfig } from "@workspace/core/config/site";
  import { getAppNavigation } from "@workspace/core/lib/app-navigation";
  import Logo from "@workspace/ui/components/landing/logo.svelte";
  import { docHref, getPage } from "../docs/source";

  const nav = getAppNavigation();

  interface FooterLink {
    external?: boolean;
    href: string;
    title: string;
  }

  const sections: { label: string; links: FooterLink[] }[] = [
    {
      label: "Docs",
      // Only link pages that exist: projects made with create-sveltyzer start with fewer docs.
      links: [
        { title: "Introduction", slug: "" },
        { title: "Quick start", slug: "quick-start" },
        { title: "Architecture", slug: "architecture/overview" },
        { title: "Tech stack", slug: "tech-stack" },
      ]
        .filter(({ slug }) => getPage(slug))
        .map(({ title, slug }) => ({ title, href: docHref(slug) })),
    },
    {
      label: "Project",
      links: [
        { title: "GitHub", href: siteConfig.links.github, external: true },
        { title: "Releases", href: siteConfig.links.releases, external: true },
        {
          title: "Changelog",
          href: siteConfig.links.changelog,
          external: true,
        },
        { title: "Download", href: "/download" },
      ],
    },
    {
      label: "Community",
      links: [
        {
          title: "Discussions",
          href: siteConfig.links.discussions,
          external: true,
        },
        {
          title: "Report an issue",
          href: siteConfig.links.issues,
          external: true,
        },
        {
          title: "Contributing",
          href: siteConfig.links.contributing,
          external: true,
        },
        { title: "License", href: siteConfig.links.license, external: true },
      ],
    },
  ];

  const year = new Date().getFullYear();
</script>

<footer class="border-t">
  <div class="mx-auto grid max-w-300 gap-10 px-6 py-14 lg:grid-cols-12">
    <div class="lg:col-span-5">
      <a class="flex items-center gap-2" href={nav.href("/")}>
        <Logo class="size-7" />
        <span class="font-heading font-semibold text-lg tracking-[-0.02em]"
          >{siteConfig.name}</span
        >
      </a>
      <p class="mt-3 max-w-xs text-muted-foreground text-sm">
        {siteConfig.headline}
      </p>
      <div class="mt-6"><ModeSwitch /></div>
    </div>

    {#each sections as section (section.label)}
      <div class="lg:col-span-2">
        <h3 class="svz-index">{section.label}</h3>
        <ul class="mt-4 space-y-2.5 text-sm">
          {#each section.links as link (link.title)}
            <li>
              <a
                class="text-muted-foreground transition-colors hover:text-foreground"
                href={link.external ? link.href : nav.href(link.href)}
                rel={link.external ? "noopener noreferrer" : undefined}
                target={link.external ? "_blank" : undefined}
                >{link.title}</a
              >
            </li>
          {/each}
        </ul>
      </div>
    {/each}
  </div>

  <div class="border-t">
    <div
      class="mx-auto flex max-w-300 flex-wrap items-center justify-between gap-2 px-6 py-4"
    >
      <span class="svz-index">© {year} {siteConfig.owner} / MIT</span>
      <span class="svz-index">SvelteKit + Tauri 2</span>
    </div>
  </div>
</footer>
