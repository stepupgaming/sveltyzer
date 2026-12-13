<script lang="ts">
  import DocsPage from "../../../../../lib/docs/layout/docs-page.svelte";

  let { data } = $props();
</script>

<DocsPage
  page={data.page}
  toc={data.toc}
  previous={data.previous}
  next={data.next}
  editUrl={data.editUrl}
  content={data.content}
/>
