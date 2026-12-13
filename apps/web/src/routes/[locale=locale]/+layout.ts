import type { Locale } from "@workspace/i18n/routing";

export function load({ params }) {
  return { locale: params.locale as Locale };
}
