---
title: Web Deployment
description: Deploy the SvelteKit web app to Cloudflare, or switch adapters to host it elsewhere.
icon: Globe
---

<script lang="ts">
  import { Callout, Steps, Step } from "/src/lib/docs/components/index.ts";
</script>

The web app in `apps/web` is a SvelteKit app with server-side rendering and two server endpoints (`/api/greet` and the prerendered `/docs-search`). It builds with `@sveltejs/adapter-cloudflare` and is served from Cloudflare's free `<project>.pages.dev` address. This site is deployed this way at [sveltyzer.pages.dev](https://sveltyzer.pages.dev).

## Deploy to Cloudflare

<Steps>
  <Step>
    ### Sign in once

    ```bash
    pnpm --filter web exec wrangler login
    ```

    This opens Cloudflare in your browser. A free account is enough.
  </Step>
  <Step>
    ### Create the project

    ```bash
    pnpm --filter web exec wrangler pages project create <your-project> --production-branch master
    ```

    The name becomes your address: `<your-project>.pages.dev`. It must be free on Cloudflare.
  </Step>
  <Step>
    ### Set the name in the deploy script

    In `apps/web/package.json`, the `deploy` script ends with `--project-name sveltyzer`. Change it to your project name. Also set `siteUrl` in `packages/core/src/config/site.ts` to the new address, so links and social cards point to it.
  </Step>
  <Step>
    ### Deploy

    ```bash
    pnpm deploy:web
    ```

    This runs `vite build`, repackages the adapter output for Cloudflare Pages with `apps/web/scripts/pages-output.ts`, and uploads it. Run it again whenever you want to publish changes.
  </Step>
</Steps>

<Callout type="info">
The adapter writes its build to `apps/web/.cloudflare/output`. The script copies the static files and prerendered pages into `apps/web/.cloudflare/pages` and puts the server code in a `_worker.js` folder there, which Cloudflare Pages runs for every request that is not a static file.
</Callout>

## Deploy on every push

To deploy from GitHub instead of your machine, connect the repository in the Cloudflare dashboard (Workers & Pages, then your project, then Settings and Builds), or call `pnpm deploy:web` from a GitHub Actions workflow with a `CLOUDFLARE_API_TOKEN` secret.

## Other hosts

SvelteKit supports other hosts through adapters. To move off Cloudflare, install another adapter in `apps/web` and change the `adapter` import in `apps/web/vite.config.ts`:

| Host | Adapter |
|---|---|
| Any Node.js server or Docker | `@sveltejs/adapter-node` |
| Vercel | `@sveltejs/adapter-vercel` |
| Netlify | `@sveltejs/adapter-netlify` |

Then delete `apps/web/cloudflare.config.ts` and the `deploy` script. See the [SvelteKit adapter docs](https://svelte.dev/docs/kit/adapters) for each host's settings.

## Build commands

| Command | What it does |
|---|---|
| `pnpm web dev` | Starts the dev server on port 3001 |
| `pnpm web build` | Builds the web app only |
| `pnpm turbo build --filter=web` | Builds the web app and the packages it depends on |
| `pnpm web preview` | Serves the production build locally |
| `pnpm deploy:web` | Builds and uploads the site to Cloudflare Pages |
