import { siteConfig } from "@workspace/core/config/site";

const VERSION_REGEX = /^v\d/;
const V_PREFIX_REGEX = /^v/;
const CACHE_MS = 60 * 60 * 1000;

export interface ReleaseData {
  /** Normalised asset key (see `assetNameToKey`) -> download URL. */
  assets: Record<string, string>;
  version: string;
}

interface GitHubRelease {
  assets: { name: string; browser_download_url: string; size: number }[];
  draft: boolean;
  prerelease: boolean;
  tag_name: string;
}

// Maps a release asset file name to a normalised key.
function assetNameToKey(name: string): string | null {
  const lower = name.toLowerCase();

  if (lower.includes("windows") && lower.endsWith(".exe")) {
    return "windows_x64_exe";
  }
  if (lower.includes("windows") && lower.endsWith(".msi")) {
    return "windows_x64_msi";
  }
  if (lower.includes("macos_aarch64") && lower.endsWith(".dmg")) {
    return "macos_aarch64_dmg";
  }
  if (lower.includes("macos_x64") && lower.endsWith(".dmg")) {
    return "macos_x64_dmg";
  }
  if (lower.includes("linux") && lower.endsWith(".appimage")) {
    return "linux_amd64_appimage";
  }
  if (lower.includes("linux") && lower.endsWith(".deb")) {
    return "linux_amd64_deb";
  }
  if (lower.includes("android_universal") && lower.endsWith(".apk")) {
    return "android_universal_apk";
  }
  if (lower.includes("android_arm64") && lower.endsWith(".apk")) {
    return "android_arm64_apk";
  }
  return null;
}

// The unauthenticated GitHub API allows 60 requests an hour per IP, so the
// server keeps the last answer for an hour (the Next.js site used ISR for this).
let cache: { at: number; releases: GitHubRelease[] | null } | undefined;

async function fetchReleases(
  fetcher: typeof fetch
): Promise<GitHubRelease[] | null> {
  if (cache && Date.now() - cache.at < CACHE_MS) {
    return cache.releases;
  }
  let releases: GitHubRelease[] | null = null;
  try {
    const res = await fetcher(siteConfig.links.githubApi, {
      headers: { accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      releases = (await res.json()) as GitHubRelease[];
    }
  } catch {
    releases = null;
  }
  cache = { at: Date.now(), releases };
  return releases;
}

const isStable = (r: GitHubRelease) =>
  !(r.prerelease || r.draft) && VERSION_REGEX.test(r.tag_name);

/** Latest stable version tag without the "v", or null if there is none (yet). */
export async function fetchLatestVersion(
  fetcher: typeof fetch = fetch
): Promise<string | null> {
  const releases = await fetchReleases(fetcher);
  const release = releases?.find(isStable);
  return release ? release.tag_name.replace(V_PREFIX_REGEX, "") : null;
}

/** Latest stable release that has download assets, or null. */
export async function fetchLatestReleaseWithAssets(
  fetcher: typeof fetch = fetch
): Promise<ReleaseData | null> {
  const releases = await fetchReleases(fetcher);
  const release = releases?.find((r) => isStable(r) && r.assets.length > 0);
  if (!release) {
    return null;
  }
  const assets: Record<string, string> = {};
  for (const asset of release.assets) {
    const key = assetNameToKey(asset.name);
    if (key) {
      assets[key] = asset.browser_download_url;
    }
  }
  return { version: release.tag_name.replace(V_PREFIX_REGEX, ""), assets };
}
