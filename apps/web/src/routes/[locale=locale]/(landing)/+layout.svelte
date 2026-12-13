<script lang="ts">
  import Footer from "#lib/landing/footer.svelte";
  import Header from "#lib/landing/header.svelte";

  let { children } = $props();
</script>

<Header />
{@render children()}
<Footer />
