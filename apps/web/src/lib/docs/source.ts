/**
 * The docs source: pages from `content/docs/**\/*.md` (frontmatter via mdsvex's
 * `?metadata` import, which compiles nothing) and the sidebar order from the
 * fumadocs-style `meta.json` files.
 */

export const CONTENT_ROOT = "/content/docs/";

export const EDIT_BASE =
  "https://github.com/stepupgaming/sveltyzer/blob/svelte-port/apps/web/content/docs/";

interface Frontmatter {
  description?: string;
  icon?: string;
  title?: string;
}

interface FolderMeta {
  defaultOpen?: boolean;
  icon?: string;
  pages?: string[];
  title?: string;
}

export interface DocPage {
  description?: string;
  /** Path below `content/docs`, e.g. `architecture/overview.md`. */
  file: string;
  icon?: string;
  /** `""` for the index, `architecture/overview` otherwise. */
  slug: string;
  title: string;
}

/** A `##` / `###` heading of a page, for "On this page". */
export interface TocItem {
  depth: number;
  id: string;
  title: string;
}

export type TreeNode =
  | { type: "page"; page: DocPage }
  | { type: "separator"; title: string }
  | {
      type: "folder";
      title: string;
      icon?: string;
      defaultOpen: boolean;
      children: TreeNode[];
    };

const metadata = import.meta.glob<Frontmatter | undefined>(
  "/content/docs/**/*.md",
  {
    query: "?metadata",
    import: "default",
    eager: true,
  }
);

const metas = import.meta.glob<FolderMeta>("/content/docs/**/meta.json", {
  import: "default",
  eager: true,
});

function titleCase(name: string): string {
  return name.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

const MD_EXTENSION = /\.md$/;
const INDEX_SUFFIX = /\/index$/;
const SEPARATOR = /^---(.*)---$/;

function slugOf(file: string): string {
  const path = file.replace(MD_EXTENSION, "");
  return path === "index" ? "" : path.replace(INDEX_SUFFIX, "");
}

export const pages: DocPage[] = Object.entries(metadata).map(([key, fm]) => {
  const file = key.slice(CONTENT_ROOT.length);
  const slug = slugOf(file);
  return {
    slug,
    file,
    title: fm?.title ?? titleCase(slug.split("/").at(-1) || "Introduction"),
    description: fm?.description,
    icon: fm?.icon,
  };
});

const bySlug = new Map(pages.map((p) => [p.slug, p]));

export function getPage(slug: string): DocPage | undefined {
  return bySlug.get(slug.replace(/^\/+|\/+$/g, ""));
}

/** Builds the tree of one folder (`""` for the root) in meta.json order. */
function buildFolder(dir: string): TreeNode[] {
  const meta = metas[`${CONTENT_ROOT}${dir ? `${dir}/` : ""}meta.json`];
  const prefix = dir ? `${dir}/` : "";
  const nodes: TreeNode[] = [];
  const seen = new Set<string>();

  const add = (name: string) => {
    const separator = SEPARATOR.exec(name);
    if (separator) {
      nodes.push({ type: "separator", title: separator[1]?.trim() ?? "" });
      return;
    }
    const slug = `${prefix}${name}`;
    const page = name === "index" ? bySlug.get(dir) : bySlug.get(slug);
    if (page) {
      seen.add(page.slug);
      nodes.push({ type: "page", page });
      return;
    }
    const folderMeta = metas[`${CONTENT_ROOT}${slug}/meta.json`];
    const children = buildFolder(slug);
    if (children.length > 0) {
      nodes.push({
        type: "folder",
        title: folderMeta?.title ?? titleCase(name),
        icon: folderMeta?.icon,
        defaultOpen: folderMeta?.defaultOpen ?? false,
        children,
      });
    }
  };

  for (const name of meta?.pages ?? []) {
    add(name);
  }
  // Pages that meta.json does not list still show up, after the listed ones (as fumadocs does with "...").
  if (!meta?.pages) {
    for (const page of pages) {
      const rest = page.slug.startsWith(prefix)
        ? page.slug.slice(prefix.length)
        : null;
      if (rest && !rest.includes("/") && !seen.has(page.slug)) {
        nodes.push({ type: "page", page });
      }
    }
  }
  return nodes;
}

export const tree: TreeNode[] = buildFolder("");

function flatten(nodes: TreeNode[]): DocPage[] {
  return nodes.flatMap((node) => {
    if (node.type === "page") {
      return [node.page];
    }
    return node.type === "folder" ? flatten(node.children) : [];
  });
}

/** Pages in sidebar order. */
export const orderedPages: DocPage[] = flatten(tree);

export function getNeighbours(slug: string): {
  previous?: DocPage;
  next?: DocPage;
} {
  const index = orderedPages.findIndex((p) => p.slug === slug);
  if (index === -1) {
    return {};
  }
  return { previous: orderedPages[index - 1], next: orderedPages[index + 1] };
}

/** `/docs` or `/docs/<slug>`, without a locale. */
export function docHref(slug: string): string {
  return slug ? `/docs/${slug}` : "/docs";
}

export function editUrl(page: DocPage): string {
  return `${EDIT_BASE}${page.file}`;
}
