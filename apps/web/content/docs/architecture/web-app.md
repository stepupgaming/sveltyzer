---
title: Web App
description: SvelteKit web application. Route groups, server endpoints, and the documentation site.
icon: Globe
---

<script lang="ts">
  import { Callout, Tabs, Tab, Files, Folder, File } from "/src/lib/docs/components/index.ts";
</script>

A server-rendered SvelteKit app. It hosts the landing page, the download page, the in-browser version of the app, and this documentation site. It uses `@sveltejs/adapter-cloudflare` and is hosted at [sveltyzer.pages.dev](https://sveltyzer.pages.dev). See [Web Deployment](/docs/deployment/web) for how it is deployed.

## Directory Structure

<Files>
  <Folder name="apps/web" defaultOpen>
    <Folder name="content">
      <Folder name="docs">
        <File name="Markdown pages and meta.json files" />
      </Folder>
    </Folder>
    <Folder name="src" defaultOpen>
      <Folder name="routes" defaultOpen>
        <Folder name="[locale=locale]" defaultOpen>
          <Folder name="(app)">
            <File name="Home, dashboard, settings, 3D (sidebar layout)" />
          </Folder>
          <Folder name="(docs)">
            <File name="Documentation site (docs layout)" />
          </Folder>
          <Folder name="(landing)">
            <File name="Landing page, download page" />
          </Folder>
          <File name="+layout.svelte" />
          <File name="+layout.ts" />
        </Folder>
        <Folder name="api">
          <Folder name="greet">
            <File name="+server.ts" />
          </Folder>
        </Folder>
        <Folder name="docs-search">
          <File name="+server.ts" />
        </Folder>
        <File name="+layout.svelte" />
      </Folder>
      <Folder name="lib">
        <Folder name="docs">
          <File name="Docs source, search, layout and Markdown components" />
        </Folder>
        <Folder name="landing">
          <File name="Landing and download page sections, release fetching" />
        </Folder>
      </Folder>
      <File name="hooks.server.ts" />
      <File name="params.ts" />
      <File name="app.html" />
      <File name="app.css" />
    </Folder>
    <Folder name="static">
      <File name="Favicon, icons, Open Graph images" />
    </Folder>
    <File name="vite.config.ts" />
    <File name="mdsvex.config.ts" />
    <File name="package.json" />
  </Folder>
</Files>

## Route Groups

Every page lives under `[locale=locale]`. The `locale` matcher in `src/params.ts` only accepts the locales from `@workspace/i18n/routing`. The pages are split into three route groups, each with its own layout:

| Group | Paths | Layout |
|---|---|---|
| `(landing)` | `/[locale]`, `/[locale]/download` | Marketing header and footer, no sidebar |
| `(app)` | `/[locale]/home`, `/[locale]/dashboard/*`, `/[locale]/settings`, `/[locale]/3d` | `AppLayout` from `@workspace/core` (sidebar app shell) |
| `(docs)` | `/[locale]/docs/...` | `DocsLayout` from `src/lib/docs/layout` |

`/[locale]/dashboard` redirects to `/[locale]/dashboard/overview`. The shared `[locale=locale]/+layout.svelte` sets the active locale with `setI18n` and registers the app navigation for all three groups.

<Callout type="info">
The `/api/*` and `/docs-search` endpoints live outside `[locale=locale]` and never get a locale prefix.
</Callout>

## Vite and SvelteKit Configuration

SvelteKit 3 keeps its config inside `vite.config.ts`. There is no `svelte.config.js`.

```typescript title="vite.config.ts"
import adapter from "@sveltejs/adapter-cloudflare";
import { sveltekit } from "@sveltejs/kit/vite";
import tailwindcss from "@tailwindcss/vite";
import { mdsvex } from "mdsvex";
import { defineConfig } from "vite";
import { mdsvexConfig } from "./mdsvex.config.ts";

const PATH_SEPARATOR = /[/\\]/;

export default defineConfig({
  plugins: [
    tailwindcss(),
    // mdsvex 1.x is a Vite plugin (not a preprocessor) and must run before sveltekit().
    mdsvex(mdsvexConfig),
    sveltekit({
      extensions: [".svelte", ".svx", ".md"],
      compilerOptions: {
        runes: ({ filename }) =>
          filename.split(PATH_SEPARATOR).includes("node_modules")
            ? undefined
            : true,
      },
      adapter: adapter(),
    }),
  ],
  // Dev only: keep a single copy of three.js when @workspace/3d is used
  // (otherwise Vite pre-bundles one copy inside Threlte and serves another from source).
  optimizeDeps: {
    include: [
      "@workspace/3d > three",
      "@workspace/3d > three/examples/jsm/environments/RoomEnvironment.js",
    ],
  },
  server: {
    port: 3001,
    // Serve shared assets (e.g. packages/ui/src/assets) in dev.
    fs: { allow: ["../../packages"] },
  },
});
```

| Plugin | What it does |
|---|---|
| `tailwindcss()` | Tailwind CSS v4 through `@tailwindcss/vite` |
| `mdsvex(mdsvexConfig)` | Compiles the `.md` files in `content/docs` to Svelte components |
| `sveltekit({...})` | SvelteKit itself. Turns on runes for every file outside `node_modules` and sets the Cloudflare adapter |

`optimizeDeps.include` keeps one copy of three.js in dev when a page uses `@workspace/3d`. The dev server runs on port 3001 (`pnpm web dev`), so it does not clash with the native app on port 3000.

## Server Hook

`src/hooks.server.ts` sends visitors to a locale-prefixed URL and sets the locale for each request:

```typescript title="src/hooks.server.ts"
// Paths that never get a locale prefix.
const UNLOCALIZED = /^\/(api|_app|docs-search)(\/|$)|\.[a-z0-9]+$/i;

export const handle: Handle = ({ event, resolve }) => {
  // Only read `url.search` inside the redirect: prerendering forbids it.
  const { pathname } = event.url;
  const first = pathname.split("/")[1];

  // Like next-intl's middleware: `/settings` → `/en/settings`, picked from Accept-Language.
  if (!(isLocale(first) || UNLOCALIZED.test(pathname))) {
    const locale = negotiateLocale(
      event.request.headers.get("accept-language")
    );
    redirect(307, localizePath(pathname, locale) + event.url.search);
  }

  const lang = isLocale(first) ? first : defaultLocale;
  // Paraglide's `m.*()` calls read the request's locale from AsyncLocalStorage.
  return withLocale(lang, event.url.origin, () =>
    resolve(event, {
      transformPageChunk: ({ html }) => html.replace("%lang%", lang),
    })
  );
};
```

1. A path without a locale, such as `/settings`, gets a 307 redirect to `/en/settings`. The locale comes from the `Accept-Language` header.
2. `/api`, `/_app`, `/docs-search` and any path with a file extension pass through unchanged.
3. `withLocale` from `@workspace/i18n/server` runs the request with the right locale, so server-rendered messages come out in that language.
4. `transformPageChunk` fills the `%lang%` placeholder in `app.html`.

## Server Endpoints

**`POST /api/greet`** is a demo endpoint in `src/routes/api/greet/+server.ts`. It reads a JSON body with a `name` field. A missing or non-string name, or a body that is not JSON, gets a 400. Otherwise it trims the name, cuts it to 100 characters, and returns `{ message_key, name, source }` with `source` set to `"SvelteKit"`. It is the web side of the native app's Tauri `greet` command. The shared `greet.svelte` component in `packages/core` calls `invoke("greet")` inside Tauri and this endpoint everywhere else.

**`GET /docs-search`** returns the docs search index as JSON. It is prerendered, so the build writes it out as a static file:

```typescript title="src/routes/docs-search/+server.ts"
// The docs search index, built once at build time (prerendered to a static JSON file).
export const prerender = true;

export const GET: RequestHandler = async () => {
  const documents: SearchDocument[] = await Promise.all(
    orderedPages.map(async (page) => {
      const { sections } = await getText(page);
      return {
        href: docHref(page.slug),
        title: page.title,
        description: page.description ?? "",
        sections: sections
          .filter((s) => s.heading || s.text)
          .map((s) => ({
            id: s.id ?? "",
            heading: s.heading,
            text: s.text.replace(/\s+/g, " ").trim(),
          })),
      };
    })
  );
  return json(documents);
};
```

The search dialog (`docs-search.svelte`, opened with ⌘K or Ctrl+K) fetches this file once and ranks matches in the browser with `searchDocs` from `src/lib/docs/search.ts`. There is no search service and no stemming. It matches every search term as plain text against page titles, descriptions, headings and body text.

## Documentation System

The docs are Markdown files in `content/docs/`, compiled by mdsvex. A page can import Svelte components in a script block at the top and use them inline.

<Tabs items={["mdsvex Config", "Source", "Docs Route"]}>
  <Tab value="mdsvex Config">

`mdsvex.config.ts` sets up the Markdown compiler:

- `heading_ids: true` gives headings GitHub-style ids for the table of contents and anchor links.
- `highlight` runs code fences through Shiki at build time, with one dark theme (`vesper`). Each block gets a header with its `title="..."` or its language, and a copy button.
- Code fences with the `mermaid` language become a placeholder that `src/lib/docs/mermaid.ts` renders in the browser, in the current light or dark mode.
- `components` replaces `a` and `table` in every page with `doc-link.svelte` (locale-aware links) and `doc-table.svelte` (scrollable tables).

In mdsvex 1.x, `*text*` is bold and `_text_` is italic.

  </Tab>
  <Tab value="Source">

`src/lib/docs/source.ts` builds the page list and the sidebar:

```typescript title="src/lib/docs/source.ts"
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
```

The `?metadata` import reads each page's frontmatter (`title`, `description`, `icon`) without compiling the page. The `meta.json` files set the sidebar order, folder titles and icons, and `---Title---` entries add separators. `src/lib/docs/icons.ts` maps `icon` names to Lucide components. Only the icons listed there can be used.

`src/lib/docs/text.server.ts` uses the `?text` import to get each page's plain text by heading. That text feeds the "On this page" list and the search index.

  </Tab>
  <Tab value="Docs Route">

`src/routes/[locale=locale]/(docs)/docs/[...slug]/` renders one page:

- `+page.server.ts` sets `prerender = true` and lists every page for every locale in `entries`. The content is English in every locale. Its `load` returns the page, its table of contents, the previous and next pages, and the "edit on GitHub" URL.
- `+page.ts` imports the compiled Markdown component for the page and passes it on.
- `+page.svelte` renders it with `DocsPage`.

  </Tab>
</Tabs>

To add a page, create a `.md` file under `content/docs/` with `title`, `description` and `icon` frontmatter, and add its name to the `pages` list in the folder's `meta.json`.

## Lib

| Path | What it provides |
|---|---|
| `src/lib/docs/` | Docs source, search, Shiki and Mermaid helpers, layout and Markdown components |
| `src/lib/landing/detect-platform.ts` | User-agent based OS detection for the download page |
| `src/lib/landing/github-releases.ts` | Fetches releases from the GitHub API. `fetchLatestVersion` feeds the landing page and `fetchLatestReleaseWithAssets` feeds the download page |
| `src/lib/landing/*.svelte` | Landing page sections (header, hero, install, showcase, footer and others) |

Files in `src/lib` are imported as `#lib/...`, through the `imports` field in `package.json`.

## App Layout

The `(app)` group wraps every app page in `AppLayout` from `@workspace/core`, with the navigation registered in the shared locale layout. The sidebar, header and command palette all come from `packages/core` and `packages/ui`. The layout also mounts one `SceneHost` from `@workspace/3d`, which loads three.js only when a page shows a 3D scene. See [Core Package](/docs/architecture/core-package) and [UI Package](/docs/architecture/ui-package) for the components.

<Callout type="warn">
The web app has no service worker yet, so it does not work offline and is not an installable PWA.
</Callout>
