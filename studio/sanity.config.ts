import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { media } from "sanity-plugin-media";
import { singletons, structure } from "./structure";
import { schemaTypes } from "./schema";

const isSingleton = (type: string) => singletons.some((singleton) => singleton.type === type);
const singletonActions = new Set(["publish", "discardChanges", "restore"]);

export default defineConfig({
  name: "default",
  title: "Stephen Barrington",
  projectId: "iltw8jiv",
  dataset: "production",
  plugins: [structureTool({ title: "Website", structure }), media()],
  schema: { types: schemaTypes },
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  tasks: { enabled: false },
  document: {
    newDocumentOptions: (options) => options.filter(({ templateId }) => templateId === "project"),
    actions: (actions, { schemaType }) =>
      isSingleton(schemaType) ? actions.filter(({ action }) => action && singletonActions.has(action)) : actions,
  },
});
