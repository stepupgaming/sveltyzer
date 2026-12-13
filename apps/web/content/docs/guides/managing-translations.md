---
title: Managing Translations
description: How to work with translations, add new languages, and use the i18n utilities.
icon: MessageSquare
---

<script lang="ts">
  import { Callout, Files, Folder, File, Steps, Step } from "/src/lib/docs/components/index.ts";
</script>

Translations live in `packages/i18n`. Messages are plain JSON files, one per locale, compiled by [Paraglide JS](https://inlang.com/m/gerre34r/library-inlang-paraglideJs) into typed functions. Both apps use the same messages and the same locale list.

## Layout

<Files>
  <Folder name="packages/i18n" defaultOpen>
    <Folder name="project.inlang">
      <File name="settings.json" />
    </Folder>
    <Folder name="src" defaultOpen>
      <Folder name="messages">
        <File name="en.json, de.json, es.json, fr.json, it.json, ja.json, pt.json, ru.json, tr.json, zh.json" />
      </Folder>
      <Folder name="paraglide">
        <File name="(generated, git-ignored)" />
      </Folder>
      <File name="index.svelte.ts" />
      <File name="routing.ts" />
      <File name="server.ts" />
    </Folder>
  </Folder>
</Files>

| Import | What it gives you |
|---|---|
| `@workspace/i18n` | `m` (all messages), `msg`, `scoped`, `setI18n`, `useLocale`, `getLocale`, plus everything from `routing` |
| `@workspace/i18n/routing` | `localeConfig`, `locales`, `defaultLocale`, `isLocale`, `stripLocale`, `localizePath`, `negotiateLocale` |
| `@workspace/i18n/server` | `withLocale`, used by the web app's `hooks.server.ts` for per-request SSR locales |

`src/paraglide` is output. It is rebuilt by the package's `prepare` script on install, by `build`, and in watch mode by `dev`, so `pnpm dev` picks up JSON changes. To compile by hand, run `pnpm --filter @workspace/i18n compile`.

## Adding a message

Add the key to every file in `src/messages/`. Keys are flat and snake_case, prefixed by the component or area that uses them (`themes_list_title`, `navigation_home`). Use `{name}` for inputs.

```json title="packages/i18n/src/messages/en.json"
{
  "greet_success_greeting": "Hello {name}! {source} sends greetings!"
}
```

<Callout type="warn">
  Add the key to all 10 files. Each locale is compiled from its own file, so a key you skip has no text of its own in that language.
</Callout>

## Using a message in a component

Import `m` and call the message as a function. Inputs go in an object.

```svelte
<script lang="ts">
  import { m } from "@workspace/i18n";
</script>

<Card.Title>{m.themes_list_title()}</Card.Title>
```

Calls to `m.*()` in markup are reactive, so text updates in place when the locale changes.

When the key is only known at runtime, for example a `translationKey` in `config/navigation.ts`, use `scoped` or `msg`. `scoped(prefix)` turns a camelCase key into a full message id. Unknown keys come back unchanged.

```ts
import { msg, scoped } from "@workspace/i18n";

const t = scoped("navigation");
t("threeD"); // reads navigation_three_d

msg("navigation_home");
```

Prefer `m.some_key()` when the key is static: it is type-checked.

## How locales are routed

Every page sits under a `[locale=locale]` route segment, for example `/en/settings` or `/tr/settings`. The `locale` matcher in `src/params.ts` accepts only values that pass `isLocale`. The `[locale]` layout calls `setI18n(() => data.locale)` so messages follow the route.

- *Web*: `apps/web/src/hooks.server.ts` redirects paths without a locale (`/settings`) to a localized one, picked from the `Accept-Language` header by `negotiateLocale`. Paths under `/api`, `/_app`, `/docs-search` and files with an extension are left alone. It then runs the request inside `withLocale` and fills `%lang%` in `app.html`.
- *Native*: there is no server, so the root `+page.ts` redirects to `/${defaultLocale}/home`.

To build links, use `localizePath("/settings", locale)`. Shared components use the app navigation context instead (`nav.href(path)`, `nav.switchLocale(locale)`), and `useLanguageSwitcher()` in `packages/core/src/hooks` wraps the switch for the language picker.

## Adding a locale

<Steps>
  <Step>
    ### Register it in two places
    Add the code to `locales` in `packages/i18n/project.inlang/settings.json`, so Paraglide compiles it. Then add an entry to `localeConfig` in `packages/i18n/src/routing.ts`, which drives routing and the language picker:
    ```ts
    nl: { flag: "🇳🇱", label: "Dutch", nativeName: "Nederlands" },
    ```
  </Step>
  <Step>
    ### Add the messages
    Copy `src/messages/en.json` to `src/messages/nl.json` and translate the values. Keep the keys.
  </Step>
  <Step>
    ### Run it
    Run `pnpm dev`. The language card in settings and the command palette list the new locale, and `/nl/...` routes work. Prerendered docs pages are generated for every entry in `locales`, so they need no extra step.
  </Step>
</Steps>

<Callout type="info">
  The two lists must match. A locale only in `settings.json` is compiled but never routed; one only in `routing.ts` is routed but has no messages.
</Callout>

The base locale is `en` in both files (`baseLocale` in `settings.json`, `defaultLocale` in `routing.ts`).
