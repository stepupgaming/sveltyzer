import { defineParams } from "@sveltejs/kit/params";
import { isLocale, type Locale } from "@workspace/i18n/routing";

export const params = defineParams({
  locale: (param): Locale | undefined => (isLocale(param) ? param : undefined),
});
