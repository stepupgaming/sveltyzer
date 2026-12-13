import { fetchLatestReleaseWithAssets } from "#lib/landing/github-releases.ts";
import type { PageServerLoad } from "./$types";

// Null when the repo has no stable release with assets yet: the page then
// shows "Coming soon" cards and links to the GitHub releases page.
export const load: PageServerLoad = async ({ fetch }) => ({
  release: await fetchLatestReleaseWithAssets(fetch),
});
