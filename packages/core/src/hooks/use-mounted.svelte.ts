import { onMount } from "svelte";

/** `current` turns true after the component mounts in the browser (false during SSR). */
export function useMounted() {
  let mounted = $state(false);

  onMount(() => {
    mounted = true;
  });

  return {
    get current() {
      return mounted;
    },
  };
}
