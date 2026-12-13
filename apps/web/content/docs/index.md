---
title: Introduction
description: Production-grade cross-platform starter template to build Web, Desktop, and Mobile apps from a single codebase. Powered by SvelteKit, Svelte 5, Tauri, and Turborepo.
icon: BookOpen
---

<script lang="ts">
  import { Layers, Component, Palette, Languages, Command, Keyboard, GitBranch, Box } from "@lucide/svelte";
  import { Callout, Cards, Card, Steps, Step } from "/src/lib/docs/components/index.ts";
</script>

Sveltyzer is a starting point for building cross-platform apps. One codebase targets Web (SSR), Desktop (Windows, macOS, Linux), and Mobile (Android, iOS). The web app is a standard SvelteKit application with Server-Side Rendering (SSR), hosted on Cloudflare. For native targets, we use Tauri v2. The native build uses SvelteKit's static adapter to produce a single-page app and embeds it within a Rust-powered webview. Pages and components are written in Svelte 5 with runes, and the UI is built on shadcn-svelte and bits-ui.

Both apps pull pages and state from a shared core package, and design system primitives from a shared UI package. You change a button once, it updates everywhere.

## Features

<Cards>
  <Card icon={Layers} title="Cross-Platform" description="Web, Desktop, and Mobile from one codebase. SSR for web, static SPA for native." />
  <Card icon={Component} title="Shared Architecture" description="Business logic and pages in packages/core. Design system primitives and themes in packages/ui. Both apps consume them directly." />
  <Card icon={Palette} title="40+ Themes" description="OKLCh color palettes with light/dark variants. Custom themes via CSS custom properties." />
  <Card icon={Languages} title="10 Languages" description="Built-in runes-based i18n. Supports 10 locales out of the box with locale-prefixed routes." />
  <Card icon={Command} title="Command Palette" description="Global ⌘K menu for quick navigation, settings, theme switching, and language selection." />
  <Card icon={Keyboard} title="Keyboard Shortcuts" description="Application-wide hotkeys for navigation, mode toggling, and sidebar control." />
  <Card icon={Box} title="Optional 3D" description="Threlte 8 scenes in packages/3d. Apps that never import it ship no three.js." />
  <Card icon={GitBranch} title="CI/CD" description="GitHub Actions for validation, Release Please for versioning, automated desktop and Android builds." />
</Cards>

## Platform

| Target | Development Server | Production Build |
|---|---|---|
| Web | `pnpm web dev` | `pnpm web build` |
| Windows / macOS / Linux | `pnpm tauri dev` | `pnpm tauri build` |
| Android | `pnpm tauri android dev` | `pnpm tauri android build` |
| iOS | `pnpm tauri ios dev` | `pnpm tauri ios build` |

## Get Started

<Steps>
  <Step>
    ### Initialization
    ```bash
    npm create sveltyzer@latest
    ```
    The CLI downloads the template and renames it to your project.
  </Step>
  <Step>
    ### Local Development
    ```bash
    cd <your-project-name>
    pnpm install
    pnpm dev
    ```
    The web dev server (Vite) prints its local URL, and the native desktop app starts in parallel.
  </Step>
</Steps>

Full setup with prerequisites and platform-specific configuration: [Quick Start](/docs/quick-start).

## Dive In

<Cards>
  <Card title="Tech Stack" href="/docs/tech-stack" description="Technologies, versions, and why they're here." />
  <Card title="Quick Start" href="/docs/quick-start" description="Prerequisites, CLI options, and first run." />
  <Card title="Architecture" href="/docs/architecture/overview" description="Monorepo layout and package dependency graph." />
  <Card title="Theming" href="/docs/guides/theming" description="Theme system, custom palettes, and sidebar variants." />
  <Card title="Deployment" href="/docs/deployment/ci-cd" description="CI/CD, desktop builds, Android signing, web hosting." />
  <Card title="Commands" href="/docs/reference/available-commands" description="Every CLI command and workspace script." />
</Cards>