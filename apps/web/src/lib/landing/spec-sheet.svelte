<script lang="ts">
  import { measurements } from "./measurements";
  import SectionHead from "./section-head.svelte";

  const rows = [
    {
      name: "Native binary",
      value: measurements.binaryMb,
      unit: "MB",
      how: 'Windows x64 release build: LTO, opt-level "s", stripped, panic = "abort".',
    },
    {
      name: "First paint",
      value: measurements.firstPaintS,
      unit: "s",
      how: "Process start to first contentful paint on a warm start. The very first launch took 0.6 s.",
    },
    {
      name: "Idle memory",
      value: measurements.idleMemoryMb,
      unit: "MB",
      how: "Private memory of the app and its six WebView2 processes, 8 s after launch.",
    },
  ];
</script>

<section class="mx-auto max-w-300 px-6 py-20 lg:py-28">
  <SectionHead
    index="04"
    label="Measurements"
    lede="Measured on one Windows 11 desktop on 13 December 2026. Your numbers will move with hardware and with what your app loads."
    title="The shell stays small."
  />

  <div class="mt-12 overflow-x-auto">
    <table class="w-full min-w-150 border-collapse text-left text-sm">
      <thead>
        <tr class="border-y">
          <th class="svz-index py-3 pr-6 font-normal">Measurement</th>
          <th class="svz-index py-3 pr-6 text-right font-normal">Value</th>
          <th class="svz-index py-3 font-normal">How</th>
        </tr>
      </thead>
      <tbody>
        {#each rows as row (row.name)}
          <tr class="border-b">
            <td class="py-4 pr-6 font-medium">{row.name}</td>
            <td class="py-4 pr-6 text-right font-mono tabular-nums">
              <span class="font-semibold text-base text-link">{row.value}</span>
              <span class="text-muted-foreground">{row.unit}</span>
            </td>
            <td class="py-4 text-muted-foreground">{row.how}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</section>
