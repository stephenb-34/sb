import { UserIcon } from "@sanity/icons/User";
import { defineField, defineType } from "sanity";

export const about = defineType({
  name: "about",
  title: "About page",
  type: "document",
  icon: UserIcon,
  fields: [
    defineField({
      name: "photo",
      title: "Background photo",
      description: "Fills the whole screen, so the edges get cropped. Use the crop tool on the photo to set the point that stays in view.",
      type: "image",
      options: { hotspot: true },
      validation: (rule) => rule.required().assetRequired(),
      fields: [
        defineField({
          name: "alt",
          title: "Photo description",
          description: "One short sentence for Google and for people using a screen reader.",
          type: "string",
        }),
      ],
    }),
    defineField({
      name: "biography",
      title: "Biography",
      description: "Leave an empty line between paragraphs. The first paragraph is also what Google shows.",
      type: "text",
      rows: 12,
      validation: (rule) => rule.required(),
    }),
  ],
  preview: { prepare: () => ({ title: "About page" }) },
});
