// The docs search index (served by /docs-search) and a small ranked full-text match over it.

export interface SearchSection {
  heading: string;
  /** Heading id, `""` for the text before the first heading. */
  id: string;
  text: string;
}

export interface SearchDocument {
  description: string;
  /** `/docs/...`, without a locale. */
  href: string;
  sections: SearchSection[];
  title: string;
}

export interface SearchResult {
  heading?: string;
  href: string;
  key: string;
  kind: "page" | "heading" | "text";
  page: string;
  snippet?: string;
}

function snippetAround(text: string, term: string, size = 110): string {
  const at = text.toLowerCase().indexOf(term);
  if (at === -1) {
    return text.slice(0, size) + (text.length > size ? "…" : "");
  }
  const start = Math.max(0, at - Math.floor(size / 3));
  const end = Math.min(text.length, start + size);
  return (
    (start > 0 ? "…" : "") +
    text.slice(start, end) +
    (end < text.length ? "…" : "")
  );
}

const WHITESPACE = /\s+/;

// biome-ignore lint/complexity/noExcessiveCognitiveComplexity: a single scoring pass over title, headings and body.
export function searchDocs(
  documents: SearchDocument[],
  query: string,
  limit = 24
): SearchResult[] {
  const terms = query.toLowerCase().split(WHITESPACE).filter(Boolean);
  if (terms.length === 0) {
    return [];
  }
  const scored: { result: SearchResult; score: number }[] = [];

  for (const doc of documents) {
    const title = doc.title.toLowerCase();
    const pageText = `${title} ${doc.description.toLowerCase()}`;
    if (terms.every((t) => pageText.includes(t))) {
      const score = terms.every((t) => title.includes(t)) ? 100 : 60;
      scored.push({
        score,
        result: {
          key: doc.href,
          href: doc.href,
          page: doc.title,
          snippet: doc.description,
          kind: "page",
        },
      });
    }
    for (const section of doc.sections) {
      const heading = section.heading.toLowerCase();
      const text = section.text.toLowerCase();
      if (
        !terms.every(
          (t) => heading.includes(t) || text.includes(t) || title.includes(t)
        )
      ) {
        continue;
      }
      // Each term must hit this section itself, not only the page title.
      if (!terms.some((t) => heading.includes(t) || text.includes(t))) {
        continue;
      }
      const inHeading = terms.filter((t) => heading.includes(t)).length;
      const inText = terms.filter((t) => text.includes(t)).length;
      const score = inHeading * 10 + inText;
      const href = section.id ? `${doc.href}#${section.id}` : doc.href;
      const firstTextTerm = terms.find((t) => text.includes(t));
      scored.push({
        score,
        result: {
          key: `${doc.href}#${section.id}`,
          href,
          page: doc.title,
          heading: section.heading || undefined,
          snippet: firstTextTerm
            ? snippetAround(section.text, firstTextTerm)
            : undefined,
          kind: inHeading > 0 ? "heading" : "text",
        },
      });
    }
  }

  const seen = new Set<string>();
  return scored
    .sort((a, b) => b.score - a.score)
    .map((s) => s.result)
    .filter((r) => {
      if (seen.has(r.key)) {
        return false;
      }
      seen.add(r.key);
      return true;
    })
    .slice(0, limit);
}
