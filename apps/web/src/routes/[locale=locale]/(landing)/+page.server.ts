import { fetchLatestVersion } from "#lib/landing/github-releases.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch }) => ({
  latestVersion: await fetchLatestVersion(fetch),
});
