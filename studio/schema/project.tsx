import { ImagesIcon } from "@sanity/icons/Images";
import { PlayIcon } from "@sanity/icons/Play";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";
import { defineArrayMember, defineField, defineType } from "sanity";
import { BatchUploadInput } from "../components/BatchUploadInput";
import { FilmThumbnail } from "../components/FilmThumbnail";

const mediaFields = [
  defineField({
    name: "alt",
    title: "Description",
    description: "One short sentence for Google and for people using a screen reader.",
    type: "string",
  }),
  defineField({
    name: "credit",
    title: "Photographer",
    description: "Only if it is different from the project's photographer.",
    type: "string",
  }),
  defineField({
    name: "alone",
    title: "Show on its own",
    description: "Portrait photos are shown two at a time on wide screens. Turn this on to give this one the screen to itself.",
    type: "boolean",
    initialValue: false,
  }),
];

export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  icon: ImagesIcon,
  groups: [
    { name: "project", title: "Project", default: true },
    { name: "homepage", title: "Homepage" },
    { name: "search", title: "Google" },
  ],
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: "project" }),
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      group: "project",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Page address",
      description: "Press Generate. Changing it later breaks links people have already shared.",
      type: "slug",
      group: "project",
      options: { source: "title", maxLength: 80 },
      validation: (rule) =>
        rule.required().custom((slug) =>
          !slug?.current || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug.current)
            ? true
            : "Use only lowercase letters, numbers and hyphens.",
        ),
    }),
    defineField({
      name: "publication",
      title: "Magazine or client",
      type: "string",
      group: "project",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "credit",
      title: "Photographer",
      type: "string",
      group: "project",
    }),
    defineField({
      name: "story",
      title: "Link to the story",
      type: "url",
      group: "project",
      validation: (rule) => rule.uri({ scheme: ["https", "http"] }),
    }),
    defineField({
      name: "media",
      title: "Photos and videos",
      description: "Upload as many as you like at once, then drag them into order.",
      type: "array",
      group: "project",
      options: { layout: "grid" },
      components: { input: BatchUploadInput },
      validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          name: "photo",
          title: "Photo",
          type: "image",
          options: { hotspot: true },
          fields: mediaFields,
          validation: (rule) => rule.assetRequired(),
          preview: { select: { title: "alt", subtitle: "asset.originalFilename", media: "asset" } },
        }),
        defineArrayMember({
          name: "film",
          title: "Video",
          type: "file",
          icon: PlayIcon,
          options: { accept: "video/*" },
          fields: mediaFields,
          validation: (rule) => rule.assetRequired(),
          preview: {
            select: { title: "alt", subtitle: "asset.originalFilename", url: "asset.url" },
            prepare: ({ title, subtitle, url }) => ({
              title: title ?? "Video",
              subtitle,
              media: url ? <FilmThumbnail url={url} /> : PlayIcon,
            }),
          },
        }),
      ],
    }),
    defineField({
      name: "cover",
      title: "Cover on the Work page",
      description: "Leave empty to use the first photo above.",
      type: "image",
      group: "project",
      options: { hotspot: true },
    }),
    defineField({
      name: "wide",
      title: "Computer photo",
      description:
        "Fills a wide screen. Add one landscape photo, or two portrait photos to show them side by side. Leave empty and the site picks from the project. The focus point on each photo decides what stays in view.",
      type: "array",
      group: "homepage",
      options: { layout: "grid" },
      of: [defineArrayMember({ type: "image", options: { hotspot: true }, validation: (rule) => rule.assetRequired() })],
      validation: (rule) => rule.max(2),
    }),
    defineField({
      name: "tall",
      title: "Phone photo",
      description: "Fills a phone screen, so use a portrait photo. Leave empty and the site picks from the project.",
      type: "image",
      group: "homepage",
      options: { hotspot: true },
    }),
    defineField({
      name: "film",
      title: "Video",
      description: "Optional. Plays over the computer photo, without sound.",
      type: "file",
      group: "homepage",
      options: { accept: "video/*" },
    }),
    defineField({
      name: "ink",
      title: "Text colour",
      type: "string",
      group: "homepage",
      initialValue: "light",
      options: {
        layout: "radio",
        direction: "horizontal",
        list: [
          { title: "White", value: "light" },
          { title: "Black", value: "dark" },
        ],
      },
    }),
    defineField({
      name: "darken",
      title: "Darken the photo",
      description: "From 0 to 60. Raise it if white text is hard to read.",
      type: "number",
      group: "homepage",
      initialValue: 15,
      validation: (rule) => rule.min(0).max(60).integer(),
    }),
    defineField({
      name: "darkenTop",
      title: "Darken the top",
      description: "From 0 to 60. Helps the name and the menu stand out.",
      type: "number",
      group: "homepage",
      initialValue: 35,
      validation: (rule) => rule.min(0).max(60).integer(),
    }),
    defineField({
      name: "centred",
      title: "Put the focus point in the exact middle of the screen",
      description: "This may zoom in a little.",
      type: "boolean",
      group: "homepage",
      initialValue: false,
    }),
    defineField({
      name: "searchTitle",
      title: "Title in Google",
      description: "Optional. Leave empty and the site writes one from the title and magazine.",
      type: "string",
      group: "search",
      validation: (rule) => rule.max(65).warning("Google cuts titles off after about 60 characters."),
    }),
    defineField({
      name: "searchDescription",
      title: "Description in Google",
      description: "Optional. One or two sentences. Leave empty and the site writes one.",
      type: "text",
      rows: 3,
      group: "search",
      validation: (rule) => rule.max(170).warning("Google cuts descriptions off after about 160 characters."),
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "publication", cover: "cover", first: "media.0", second: "media.1" },
    prepare: ({ title, subtitle, cover, first, second }) => ({
      title,
      subtitle,
      media: cover?.asset ? cover : [first, second].find((item) => item?._type === "photo") ?? ImagesIcon,
    }),
  },
});
