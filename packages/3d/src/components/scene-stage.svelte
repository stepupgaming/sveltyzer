<!--
  The canvas chunk that <SceneHost> loads on first use. It holds the app's one
  <SceneCanvas>, draws the active scene from the registry in it, and keeps the
  canvas positioned (position: fixed) over the scene's placeholder element,
  clipped to the placeholder's scroll containers and rounded corners.
  With no active scene the canvas is hidden and its render loop stopped, but
  the WebGL context stays alive for the next scene.
-->
<script lang="ts">
  import {
    type AnyComponent,
    type SceneEntry,
    type SceneLoader,
    sceneRegistry,
  } from "../lib/scene-registry.svelte";
  import SceneCanvas from "./scene-canvas.svelte";

  interface Resolved {
    component: AnyComponent;
    entry: SceneEntry;
  }

  const loaded = new WeakMap<SceneLoader, AnyComponent>();
  let resolved = $state.raw<Resolved | null>(null);

  // Resolve the active entry to a component (loading it if needed).
  $effect(() => {
    const entry = sceneRegistry.active;
    if (!entry) {
      resolved = null;
      return;
    }
    if (entry.scene) {
      resolved = { entry, component: entry.scene };
      return;
    }
    const load = entry.load as SceneLoader;
    const cached = loaded.get(load);
    if (cached) {
      resolved = { entry, component: cached };
      return;
    }
    resolved = null;
    let cancelled = false;
    load()
      .then((mod) => {
        loaded.set(load, mod.default);
        if (!cancelled) {
          resolved = { entry, component: mod.default };
        }
      })
      .catch((error: unknown) => {
        entry.error = error;
        console.error("[3d] could not load the scene", error);
      });
    return () => {
      cancelled = true;
    };
  });

  // Runs after the scene component has mounted inside the canvas.
  $effect(() => {
    if (resolved) {
      resolved.entry.ready = true;
    }
  });

  const visible = $derived(resolved !== null);

  // Placement ------------------------------------------------------------------
  interface Box {
    clip: string;
    height: number;
    left: number;
    top: number;
    width: number;
  }
  let box = $state<Box>({ left: 0, top: 0, width: 0, height: 0, clip: "none" });

  /** Ancestors whose overflow clips the element (scroll areas, the app shell). */
  const clippingAncestors = (el: HTMLElement) => {
    const list: HTMLElement[] = [];
    for (
      let node = el.parentElement;
      node && node !== document.body;
      node = node.parentElement
    ) {
      const { overflowX, overflowY } = getComputedStyle(node);
      if (overflowX !== "visible" || overflowY !== "visible") {
        list.push(node);
      }
    }
    return list;
  };

  $effect(() => {
    const el = resolved?.entry.element;
    if (!el) {
      return;
    }

    const ancestors = clippingAncestors(el);
    const radius = getComputedStyle(el).borderRadius;

    const measure = () => {
      const r = el.getBoundingClientRect();
      let left = Math.max(r.left, 0);
      let top = Math.max(r.top, 0);
      let right = Math.min(r.right, window.innerWidth);
      let bottom = Math.min(r.bottom, window.innerHeight);
      for (const a of ancestors) {
        const ar = a.getBoundingClientRect();
        left = Math.max(left, ar.left);
        top = Math.max(top, ar.top);
        right = Math.min(right, ar.right);
        bottom = Math.min(bottom, ar.bottom);
      }
      const round = radius && radius !== "0px" ? ` round ${radius}` : "";
      const clip =
        right <= left || bottom <= top
          ? "inset(50%)"
          : `inset(${top - r.top}px ${r.right - right}px ${r.bottom - bottom}px ${left - r.left}px${round})`;
      const next = {
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
        clip,
      };
      if (
        next.left !== box.left ||
        next.top !== box.top ||
        next.width !== box.width ||
        next.height !== box.height ||
        next.clip !== box.clip
      ) {
        box = next;
      }
    };

    // Coalesce scroll/resize events into one measurement per frame.
    let frame = 0;
    const schedule = () => {
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          measure();
        });
      }
    };

    // CSS transitions (e.g. the sidebar collapsing) can move the placeholder
    // without resizing it, so follow it every frame while one runs.
    let pollFrame = 0;
    let pollUntil = 0;
    const poll = () => {
      measure();
      pollFrame =
        performance.now() < pollUntil ? requestAnimationFrame(poll) : 0;
    };
    const onTransition = () => {
      pollUntil = performance.now() + 700;
      if (!pollFrame) {
        pollFrame = requestAnimationFrame(poll);
      }
    };

    measure();
    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(el);
    for (const a of ancestors) {
      resizeObserver.observe(a);
    }
    const opts = { capture: true, passive: true } as const;
    window.addEventListener("resize", schedule, opts);
    window.addEventListener("scroll", schedule, opts);
    document.addEventListener("transitionrun", onTransition, opts);
    document.addEventListener("transitionend", onTransition, opts);

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(pollFrame);
      resizeObserver.disconnect();
      window.removeEventListener("resize", schedule, opts);
      window.removeEventListener("scroll", schedule, opts);
      document.removeEventListener("transitionrun", onTransition, opts);
      document.removeEventListener("transitionend", onTransition, opts);
    };
  });
</script>

<div
  data-scene-stage
  aria-hidden={!visible}
  style:position="fixed"
  style:left="{box.left}px"
  style:top="{box.top}px"
  style:width="{box.width}px"
  style:height="{box.height}px"
  style:clip-path={box.clip}
  style:z-index="1"
  style:visibility={visible ? "visible" : "hidden"}
  style:pointer-events={visible ? "auto" : "none"}
>
  <SceneCanvas paused={!visible}>
    {#if resolved}
      {@const Scene = resolved.component}
      {#key resolved.entry.id}
        <Scene {...resolved.entry.props} />
      {/key}
    {/if}
  </SceneCanvas>
</div>
