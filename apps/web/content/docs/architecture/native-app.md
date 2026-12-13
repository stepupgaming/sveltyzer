---
title: Native App
description: Tauri desktop and mobile application. SvelteKit static SPA with a Rust backend.
icon: Monitor
---

<script lang="ts">
  import { Callout, Tabs, Tab, Files, Folder, File } from "/src/lib/docs/components/index.ts";
</script>

A SvelteKit app built as a static single-page app and loaded into a Tauri 2 webview with a Rust backend. It produces desktop builds for Windows, macOS and Linux, and mobile builds for Android and iOS.

## Directory Structure

<Files>
  <Folder name="apps/native" defaultOpen>
    <Folder name="src" defaultOpen>
      <Folder name="routes" defaultOpen>
        <Folder name="[locale=locale]" defaultOpen>
          <Folder name="home" />
          <Folder name="dashboard">
            <Folder name="overview" />
            <Folder name="analytics" />
            <Folder name="reports" />
            <File name="+layout.svelte" />
            <File name="+page.ts (redirects to overview)" />
          </Folder>
          <Folder name="settings" />
          <Folder name="3d" />
          <File name="+layout.svelte" />
          <File name="+layout.ts" />
          <File name="+page.ts (redirects to home)" />
        </Folder>
        <File name="+layout.svelte" />
        <File name="+layout.ts (ssr = false)" />
        <File name="+page.ts (redirects to the default locale)" />
      </Folder>
      <File name="params.ts" />
      <File name="app.html" />
    </Folder>
    <Folder name="src-tauri" defaultOpen>
      <Folder name="src">
        <File name="lib.rs (Tauri commands)" />
        <File name="main.rs (entry point)" />
      </Folder>
      <Folder name="capabilities">
        <File name="default.json (permission grants)" />
      </Folder>
      <Folder name="gen">
        <File name="android, apple, schemas" />
      </Folder>
      <Folder name="icons" />
      <File name="tauri.conf.json" />
      <File name="tauri.macos.conf.json" />
      <File name="Cargo.toml" />
      <File name="build.rs" />
    </Folder>
    <Folder name="static" />
    <File name="vite.config.ts" />
    <File name="package.json" />
  </Folder>
</Files>

## Architecture

```mermaid
graph LR
  subgraph "Frontend · SvelteKit"
    pages["Pages & Components"]
    build["Static SPA · dist/"]
  end

  subgraph "Backend · Rust"
    commands["Tauri Commands"]
    plugins["Plugins"]
    webview["Webview"]
  end

  pages --> build
  build --> webview
  webview -->|"invoke()"| commands
  commands -->|"JSON"| webview
```

1. `vite build` writes the SvelteKit app to `dist/` as static files, with `index.html` as the fallback for every route.
2. Tauri loads those files into the OS webview.
3. The frontend calls Rust functions with `invoke()` from `@tauri-apps/api/core`.
4. Rust commands return values that Tauri serializes to JSON.

## SvelteKit Configuration

SvelteKit 3 keeps its config inside `vite.config.ts`. The native app uses `@sveltejs/adapter-static`:

```typescript title="vite.config.ts"
adapter: adapter({
  pages: "dist",
  assets: "dist",
  fallback: "index.html",
}),
```

The root layout turns off server rendering and prerendering:

```typescript title="src/routes/+layout.ts"
// Tauri has no server: render everything in the client.
export const ssr = false;
export const prerender = false;
```

Every route renders in the webview. `src/routes/+page.ts` redirects `/` to `/en/home` (the default locale), since there is no server hook to pick a locale.

The dev server runs on port 3000 with `strictPort`, because `tauri.conf.json` points `devUrl` at that port. When `TAURI_DEV_HOST` is set (mobile dev on a device), Vite listens on that host and serves hot reload on port 3001. Vite also ignores `src-tauri/**`, so Rust rebuilds do not trigger a page reload.

## Tauri Configuration

```json title="src-tauri/tauri.conf.json"
{
  "$schema": "https://schema.tauri.app/config/2",
  "productName": "Sveltyzer",
  "version": "2.1.6",
  "identifier": "com.sveltyzer.app",
  "build": {
    "beforeDevCommand": "pnpm dev",
    "devUrl": "http://localhost:3000",
    "beforeBuildCommand": "pnpm build",
    "frontendDist": "../dist"
  },
  "app": {
    "windows": [
      {
        "title": "Sveltyzer",
        "width": 1100,
        "height": 720,
        "label": "main",
        "minWidth": 720,
        "minHeight": 520,
        "decorations": false
      }
    ],
    "security": {
      "csp": null
    }
  },
  "bundle": {
    "active": true,
    "targets": "all",
    "icon": [
      "icons/32x32.png",
      "icons/128x128.png",
      "icons/128x128@2x.png",
      "icons/icon.icns",
      "icons/icon.ico"
    ]
  }
}
```

In dev mode, Tauri runs `pnpm dev` in `apps/native` and points the webview at `localhost:3000`. For a release build, it runs `pnpm build` and bundles the files in `dist/`. The `version` field is kept in sync with the root `package.json` by Release Please.

## Titlebar

The window has no native decorations. The app draws its own 38px titlebar (`packages/core/src/components/layout/titlebar.svelte`) with a hairline bottom border, in the app's background colour. The whole bar is the drag region, and double-clicking it maximizes the window. On Windows and Linux it also holds the minimize, maximize and close buttons. On macOS, `tauri.macos.conf.json` turns decorations back on with `"titleBarStyle": "Overlay"`, so the native traffic lights sit over the bar's left edge.

The bar only renders inside the Tauri desktop app. On the web and on mobile it renders nothing. While it is shown, it sets `--titlebar-height` on `<html>`, which the app shell and the sidebar use to start below it. The window permissions it needs are in `capabilities/default.json` (see [Capabilities](#capabilities)).

To go back to the system titlebar, set `"decorations": true` and remove `<Titlebar />` from `app-layout.svelte`.

## Rust Backend

<Tabs items={["lib.rs", "main.rs", "Cargo.toml"]}>
  <Tab value="lib.rs">

```rust title="src-tauri/src/lib.rs"
use serde::Serialize;

#[derive(Serialize)]
struct GreetResponse {
    message_key: String,
    name: String,
    source: String,
}

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> GreetResponse {
    GreetResponse {
        message_key: "successGreeting".to_string(),
        name: name.to_string(),
        source: "Tauri".to_string(),
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![greet])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

The `greet` command returns a `GreetResponse` with a `message_key`. The shared `greet.svelte` component in `packages/core` calls it with `invoke("greet", { name })` when `isTauri()` is true, and turns the key into a translated string with `scoped("greet")` from `@workspace/i18n`. On the web, the same component calls `POST /api/greet` instead. Register plugins with `.plugin()` and commands with `invoke_handler`. The `mobile_entry_point` attribute lets the same entry point run on desktop and mobile.

  </Tab>
  <Tab value="main.rs">

```rust title="src-tauri/src/main.rs"
// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
  sveltyzer_lib::run()
}
```

The crate name comes from the `[lib] name` field in `Cargo.toml` (`sveltyzer_lib`). The CLI renames it to `<your_project>_lib` when it scaffolds a project.

  </Tab>
  <Tab value="Cargo.toml">

| Crate | Role |
|---|---|
| `tauri` | Core runtime (with the `devtools` feature) |
| `tauri-plugin-opener` | Opens URLs and files with the OS default app |
| `serde` / `serde_json` | JSON serialization for IPC |
| `tauri-build` | Build-time code generation |

The `custom-protocol` feature is on by default and serves the bundled files in production builds. `tauri dev` turns it off to load the dev server. The `[profile.release]` section (`lto`, `opt-level = "s"`, `strip`, `panic = "abort"`, `codegen-units = 1`) keeps release binaries small.

  </Tab>
</Tabs>

## Capabilities

Tauri 2 gates every API behind explicit permissions for each window:

```json title="src-tauri/capabilities/default.json"
{
  "$schema": "../gen/schemas/desktop-schema.json",
  "identifier": "default",
  "description": "enables the default permissions",
  "windows": ["main"],
  "permissions": [
    "core:default",
    "opener:default",
    "core:window:allow-start-dragging",
    "core:window:allow-internal-toggle-maximize",
    "core:window:allow-minimize",
    "core:window:allow-toggle-maximize",
    "core:window:allow-close"
  ]
}
```

| Permission | What it grants |
|---|---|
| `core:default` | Default window, event, path and app operations |
| `opener:default` | Opening URLs and files with system apps |
| `core:window:allow-*` | Dragging, minimizing, maximizing and closing the window from the custom titlebar |

To add a Tauri plugin, register it in `lib.rs` and add its permission here.

## Native vs Web

| | Native App | Web App |
|---|---|---|
| Adapter | `@sveltejs/adapter-static` (output in `dist/`) | `@sveltejs/adapter-cloudflare` |
| Rendering | Client only (`ssr = false`) | Server-rendered |
| Server endpoints and hooks | Not available | `+server.ts` routes, `hooks.server.ts` |
| Locale choice | `/` redirects to the default locale | `hooks.server.ts` reads `Accept-Language` |
| Route groups | None, all pages under `[locale=locale]` | `(app)`, `(docs)`, `(landing)` |
| Server logic | Rust commands through `invoke()` | Server endpoints |
| Dev port | 3000 | 3001 |

<Callout type="warn">
The native build has no server: no `+server.ts` endpoints, no `+page.server.ts` loads and no `hooks.server.ts`. If the native app needs server-side logic, put it in Rust commands.
</Callout>
