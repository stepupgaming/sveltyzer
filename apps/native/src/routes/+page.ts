import { redirect } from "@sveltejs/kit";
import { defaultLocale } from "@workspace/i18n/routing";

export function load() {
  redirect(307, `/${defaultLocale}/home`);
}
