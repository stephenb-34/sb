import { HomeIcon } from "@sanity/icons/Home";
import { defineArrayMember, defineField, defineType } from "sanity";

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
  ],
  preview: { prepare: () => ({ title: "Homepage" }) },
});
