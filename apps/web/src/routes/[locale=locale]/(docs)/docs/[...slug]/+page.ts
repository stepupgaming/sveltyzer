import type { Component } from "svelte";
import { CONTENT_ROOT } from "../../../../../lib/docs/source";
import type { PageLoad } from "./$types";

const documents = import.meta.glob<Component>("/content/docs/**/*.md", {
  import: "default",
});

export const load: PageLoad = async ({ data }) => {
  const importDoc = documents[`${CONTENT_ROOT}${data.page.file}`];
  if (!importDoc) {
    throw new Error(`Missing document ${data.page.file}`);
  }
  return { ...data, content: await importDoc() };
};
