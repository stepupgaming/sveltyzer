<!--
  Lives inside <Canvas>. Stops Threlte's animation loop while the canvas is off
  screen, the tab is hidden or `paused` is set, and starts it again when it comes back, so an
  idle 3D page costs no CPU or GPU. The scheduler clamps the first delta after
  a pause, so animations don't jump.
-->
<script lang="ts">
  import { useScheduler, useThrelte } from "@threlte/core";

  interface Props {
    paused?: boolean;
    renderMode: "always" | "on-demand" | "manual";
  }

  let { renderMode, paused = false }: Props = $props();

  const {
    renderer,
    scheduler,
    dom,
    invalidate,
    renderMode: mode,
  } = useThrelte();
  const { frameInvalidated } = useScheduler();

  let inView = $state(true);
  let pageVisible = $state(
    typeof document === "undefined"
      ? true
      : document.visibilityState === "visible"
  );
  const active = $derived(!paused && inView && pageVisible);

  $effect(() => {
    mode.set(renderMode);
    invalidate();
  });

  $effect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (entry) {
          inView = entry.isIntersecting;
        }
      },
      { threshold: 0 }
    );
    observer.observe(dom);

    const onVisibility = () => {
      pageVisible = document.visibilityState === "visible";
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  });

  $effect(() => {
    if (active) {
      // Same loop Threlte installs itself.
      renderer.setAnimationLoop((time) => {
        scheduler.run(time);
        frameInvalidated.current = false;
      });
      invalidate();
    } else {
      renderer.setAnimationLoop(null);
      // Wipe the last frame so the next scene doesn't flash the old one.
      if (paused) {
        renderer.clear();
      }
    }
  });
</script>
