import de from "./messages/de.json" with { type: "json" };
import en from "./messages/en.json" with { type: "json" };
import es from "./messages/es.json" with { type: "json" };
import fr from "./messages/fr.json" with { type: "json" };
import it from "./messages/it.json" with { type: "json" };
import ja from "./messages/ja.json" with { type: "json" };
import pt from "./messages/pt.json" with { type: "json" };
import ru from "./messages/ru.json" with { type: "json" };
import tr from "./messages/tr.json" with { type: "json" };
import zh from "./messages/zh.json" with { type: "json" };
import type { Locale } from "./routing";

/** English is the source of truth for message keys. */
export type Messages = typeof en;
export type Namespace = keyof Messages;
export type MessageKey<N extends Namespace> = keyof Messages[N] & string;

export const messages: Record<Locale, Messages> = {
  en,
  tr,
  es,
  fr,
  de,
  pt,
  it,
  ru,
  ja,
  zh,
} as Record<Locale, Messages>;
