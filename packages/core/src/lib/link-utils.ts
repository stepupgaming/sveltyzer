import type { AppNavigation } from "@workspace/core/lib/app-navigation";

/** Whether `url` is an in-app path (`/settings`) rather than an external URL or a `#hash`. */
export function isAppPath(url: string): boolean {
  return url.startsWith("/") && !url.startsWith("//");
}

/** `nav.href()` for in-app paths; external URLs and `#hash` links are returned as is. */
export function resolveHref(nav: AppNavigation, url: string): string {
  return isAppPath(url) ? nav.href(url) : url;
}
