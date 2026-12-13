const siteUrl = "https://sveltyzer.dev";
const repoUrl = "https://github.com/stepupgaming/sveltyzer";
const apiUrl = "https://api.github.com/repos/stepupgaming/sveltyzer";

export const siteConfig = {
  name: "Sveltyzer",
  owner: "stepupgaming",
  headline: "Build Cross-Platform Apps Faster Than Ever",
  description:
    "A production-grade starter template for building cross-platform apps. Write your code once and ship to Web, Desktop, and Mobile from a single codebase. Powered by SvelteKit and Tauri.",
  links: {
    website: siteUrl,
    github: repoUrl,
    issues: `${repoUrl}/issues`,
    discussions: `${repoUrl}/discussions`,
    releases: `${repoUrl}/releases/latest`,
    license: `${repoUrl}/blob/master/LICENSE`,
    changelog: `${repoUrl}/blob/master/CHANGELOG.md`,
    contributing: `${repoUrl}/blob/master/CONTRIBUTING.md`,
    githubApi: `${apiUrl}/releases?per_page=10`,
  },
};

export type SiteConfig = typeof siteConfig;
