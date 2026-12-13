<script lang="ts">
  import { inView } from "./in-view";
  import SectionHead from "./section-head.svelte";

  interface Node {
    id: string;
    sub: string;
    title: string;
    w: number;
    x: number;
    y: number;
  }

  const NODE_H = 56;
  const nodes: Node[] = [
    {
      id: "core",
      title: "packages/core",
      sub: "pages · stores · ui",
      x: 0,
      y: 102,
      w: 210,
    },
    {
      id: "web",
      title: "apps/web",
      sub: "adapter-cloudflare · SSR",
      x: 320,
      y: 32,
      w: 200,
    },
    {
      id: "browser",
      title: "Web",
      sub: "server-rendered, hydrated",
      x: 900,
      y: 32,
      w: 252,
    },
    {
      id: "native",
      title: "apps/native",
      sub: "adapter-static · SPA",
      x: 320,
      y: 172,
      w: 200,
    },
    {
      id: "tauri",
      title: "Tauri 2",
      sub: "Rust · system WebView",
      x: 610,
      y: 172,
      w: 200,
    },
    {
      id: "desktop",
      title: "Desktop",
      sub: "Windows · macOS · Linux",
      x: 900,
      y: 132,
      w: 252,
    },
    {
      id: "mobile",
      title: "Mobile",
      sub: "Android · iOS",
      x: 900,
      y: 212,
      w: 252,
    },
  ];

  // Straight runs joined by r=20 mandrel bends; every bend is a quarter circle.
  const webPaths = [
    "M210 130 H245 A20 20 0 0 0 265 110 V80 A20 20 0 0 1 285 60 H320",
    "M520 60 H900",
  ];
  const nativePaths = [
    "M210 130 H245 A20 20 0 0 1 265 150 V180 A20 20 0 0 0 285 200 H320",
    "M520 200 H610",
    "M810 200 H835 A20 20 0 0 0 855 180 A20 20 0 0 1 875 160 H900",
    "M810 200 H835 A20 20 0 0 1 855 220 A20 20 0 0 0 875 240 H900",
  ];
</script>

<section class="mx-auto max-w-300 px-6 py-20 lg:py-28">
  <SectionHead
    index="01"
    label="Pipeline"
    lede="Pages, stores and components live once in packages/core. The web app server-renders them; the native app exports them as a static SPA that Tauri loads into the system WebView."
    title="One source tree, two builds, six platforms."
  />

  <div class="mt-12 overflow-x-auto pb-2">
    <svg
      aria-labelledby="pipeline-title"
      class="pipeline min-w-190"
      role="img"
      viewBox="0 0 1152 284"
      {@attach inView}
    >
      <title id="pipeline-title">
        packages/core feeds apps/web, which serves the web, and apps/native,
        which Tauri 2 builds for desktop and mobile.
      </title>

      {#each webPaths as d (d)}
        <path class="conduit" {d} />
      {/each}
      {#each nativePaths as d, i (d)}
        <path class="conduit conduit-active" {d} pathLength="1" style:--i={i} />
      {/each}

      <text class="edge-label" text-anchor="middle" x="710" y="50">
        server-rendered on request
      </text>
      <text class="edge-label" text-anchor="middle" x="565" y="190">build</text>

      {#each nodes as node (node.id)}
        <g transform="translate({node.x} {node.y})">
          <rect class="node" height={NODE_H} rx="6" width={node.w} />
          <text class="node-title" x="16" y="24">{node.title}</text>
          <text class="node-sub" x="16" y="42">{node.sub}</text>
        </g>
      {/each}

      <!-- The one point of transformation: Rust compiles the shell. -->
      <circle class="spark" cx="810" cy="200" r="4" />
    </svg>
  </div>
</section>

<style>
  .conduit {
    fill: none;
    stroke: var(--svz-border-strong);
    stroke-width: 2;
  }

  .conduit-active {
    stroke: var(--svz-accent);
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    transition: stroke-dashoffset 420ms var(--svz-ease);
    transition-delay: calc(var(--i) * 90ms);
  }

  .pipeline:global([data-in-view]) .conduit-active {
    stroke-dashoffset: 0;
  }

  .node {
    fill: var(--card);
    stroke: var(--border);
    stroke-width: 1;
  }

  .node-title {
    font-family: var(--font-heading);
    font-size: 15px;
    font-weight: 600;
    letter-spacing: -0.01em;
    fill: var(--foreground);
  }

  .node-sub,
  .edge-label {
    font-family: var(--font-mono);
    font-size: 11px;
    fill: var(--muted-foreground);
  }

  .spark {
    fill: var(--background);
    stroke: var(--svz-accent);
    stroke-width: 2;
  }

  @media (prefers-reduced-motion: reduce) {
    .conduit-active {
      stroke-dashoffset: 0;
    }
  }
</style>
