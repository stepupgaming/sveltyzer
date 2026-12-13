---
title: Quick Start
description: Getting started with your new project.
icon: Rocket
---

<script lang="ts">
  import { Step, Steps } from "/src/lib/docs/components/index.ts";
</script>

## Getting Started

<Steps>
  <Step>
    ### Install dependencies
    ```bash
    pnpm install
    ```
  </Step>
  <Step>
    ### Start development
    ```bash
    pnpm dev
    ```
    The web dev server (Vite) prints its local URL, and the native desktop app starts in parallel.
  </Step>
</Steps>

## Platform Commands

| Target | Development | Production build |
|---|---|---|
| Web | `pnpm web dev` | `pnpm web build` |
| Windows / macOS / Linux | `pnpm tauri dev` | `pnpm tauri build` |
| Android | `pnpm tauri android dev` | `pnpm tauri android build` |
| iOS | `pnpm tauri ios dev` | `pnpm tauri ios build` |
