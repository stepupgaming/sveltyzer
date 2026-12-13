import { isLocale } from "@workspace/i18n/routing";

export function match(param: string) {
  return isLocale(param);
}
