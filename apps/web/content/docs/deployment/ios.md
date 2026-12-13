---
title: iOS Builds
description: iOS support status, requirements, and local builds.
icon: Smartphone
---

<script lang="ts">
  import { Callout } from "/src/lib/docs/components/index.ts";
</script>

The scaffolded project includes an iOS project in `apps/native/src-tauri/gen/apple/`. It holds the Xcode project (generated from `project.yml`), the launch screen and the app icons. Its build phase runs `pnpm tauri ios xcode-script`, which compiles the Rust library. The library embeds the SvelteKit build from `apps/native/dist`.

<Callout type="warn">
*Hardware Limitation Notice*
Because iOS compilation strictly requires a macOS environment and Apple Developer certificates, the iOS portion of this template is provided "as-is" and relies entirely on your local setup. Automated CI/CD workflows for iOS are not bundled by default.
</Callout>

## Prerequisites

To build and run the iOS app, you must follow Apple's standard development requirements:
- A macOS machine
- Xcode installed via the App Store
- An active Apple Developer account (for physical device testing and App Store distribution)

For complete environment setup instructions, refer to the official [Tauri iOS Guide](https://tauri.app/start/prerequisites/#ios).

## Local Build

If your macOS environment is fully set up with Xcode and your developer account is linked, you can build locally:

| Command | What it does |
|---|---|
| `pnpm tauri ios dev` | Starts the SvelteKit dev server and opens the app in the iOS simulator with hot reload. |
| `pnpm tauri ios build` | Compiles a production build (requires provisioning profile). |

Run both from the repo root. The root `tauri` script forwards to the Tauri CLI in `apps/native`.

<Callout type="info">
If the Xcode project in `gen/apple/` does not match your app name or identifier, regenerate it with `pnpm tauri ios init`.
</Callout>
