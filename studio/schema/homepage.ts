import { HomeIcon } from "@sanity/icons/Home";
import { defineArrayMember, defineField, defineType } from "sanity";
import { BatchUploadInput } from "../components/BatchUploadInput";

export const homepage = defineType({
  name: "homepage",
  title: "Homepage",
  type: "document",
  icon: HomeIcon,
  fields: [
    defineField({
      name: "projects",
      title: "Projects on the homepage",
      description:
        "Drag to change the order. The first one is what people see when the site opens. To change a project's homepage photos, open the project and go to its Homepage tab.",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "project" }], options: { disableNew: true } })],
      validation: (rule) => rule.required().min(1).unique(),
    }),
    defineField({
      name: "preloader",
      title: "Preloader photos",
      description:
        "Shown one after another while the site opens, before the first project appears. Drag to change the order. Between 4 and 8 works best. On computers, portrait photos are shown two at a time. Leave empty to use the homepage photos.",
      type: "array",
      options: { layout: "grid" },
      components: { input: BatchUploadInput },
      of: [
        defineArrayMember({
          name: "photo",
          title: "Photo",
          type: "image",
          options: { hotspot: true },
          validation: (rule) => rule.assetRequired(),
        }),
      ],
      validation: (rule) => rule.max(10),
    }),
  ],
  preview: { prepare: () => ({ title: "Homepage" }) },
});
