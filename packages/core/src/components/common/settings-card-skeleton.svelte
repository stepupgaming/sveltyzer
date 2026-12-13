<script lang="ts">
  import * as Card from "@workspace/ui/components/card";
  import { Skeleton } from "@workspace/ui/components/skeleton";

  let {
    gridClasses,
    itemCount = 3,
  }: { gridClasses: string; itemCount?: number } = $props();
</script>

<Card.Root>
  <Card.Header
    class="flex flex-row items-center justify-between gap-4 space-y-0"
  >
    <div class="w-full space-y-2">
      <Skeleton class="h-6 w-24" />
      <Skeleton class="h-4 w-48 max-w-full" />
    </div>

    <div class="shrink-0 md:hidden">
      <Skeleton class="h-9 w-[130px] rounded-md" />
    </div>
  </Card.Header>

  <Card.Content class="hidden md:block">
    <div class={gridClasses}>
      {#each Array.from({ length: itemCount }, (_, n) => n) as i (i)}
        <div class="flex flex-col gap-3">
          <Skeleton class="aspect-video rounded-lg" />
          <div class="flex items-center gap-2">
            <Skeleton class="h-4 w-4 rounded-full" />
            <Skeleton class="h-4 w-16" />
          </div>
        </div>
      {/each}
    </div>
  </Card.Content>
</Card.Root>
