const siteUrl = "https://sveltyzer.dev";
const repoUrl = "https://github.com/stepupgaming/sveltyzer";
const apiUrl = "https://api.github.com/repos/stepupgaming/sveltyzer";

export const siteConfig = {
  name: "Sveltyzer",
  owner: "stepupgaming",
  headline: "One Svelte codebase. Native on every platform.",
  description:
    "A SvelteKit and Tauri 2 starter. The same pages and components ship as a server-rendered web app, a desktop app for Windows, macOS and Linux, and a mobile app for Android and iOS.",
  /** Until create-sveltyzer is published, new projects start from the branch. */
  installCommand: "npx degit stepupgaming/sveltyzer#svelte-port my-app",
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
