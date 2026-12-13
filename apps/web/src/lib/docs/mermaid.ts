// Renders ```mermaid placeholders (see mdsvex.config.ts) on the client, in the current light/dark mode.

type Mermaid = typeof import("mermaid").default;

let mermaid: Promise<Mermaid> | undefined;
let counter = 0;
let generation = 0;

export async function renderMermaid(
  root: HTMLElement,
  dark: boolean
): Promise<void> {
  const nodes = [
    ...root.querySelectorAll<HTMLElement>(".docs-mermaid[data-chart]"),
  ];
  if (nodes.length === 0) {
    return;
  }
  const run = ++generation;
  mermaid ??= import("mermaid").then((m) => m.default);
  const instance = await mermaid;
  instance.initialize({
    startOnLoad: false,
    securityLevel: "loose",
    fontFamily: "inherit",
    theme: dark ? "dark" : "default",
  });
  for (const node of nodes) {
    const chart = node.dataset.chart ?? "";
    try {
      const { svg, bindFunctions } = await instance.render(
        `docs-mermaid-${++counter}`,
        chart
      );
      // A newer render (mode switch, navigation) took over.
      if (run !== generation) {
        return;
      }
      node.innerHTML = svg;
      bindFunctions?.(node);
    } catch (error) {
      node.textContent = `Mermaid error: ${error instanceof Error ? error.message : String(error)}`;
    }
  }
}
