import { CogIcon } from "@sanity/icons/Cog";
import { HomeIcon } from "@sanity/icons/Home";
import { ImagesIcon } from "@sanity/icons/Images";
import { UserIcon } from "@sanity/icons/User";
import { orderableDocumentListDeskItem } from "@sanity/orderable-document-list";
import type { StructureResolver } from "sanity/structure";

export const singletons = [
  { type: "homepage", title: "Homepage", icon: HomeIcon },
  { type: "about", title: "About page", icon: UserIcon },
  { type: "settings", title: "Contact and settings", icon: CogIcon },
];

export const structure: StructureResolver = (S, context) => {
  const [homepage, ...others] = singletons.map(({ type, title, icon }) =>
    S.listItem()
      .id(type)
      .title(title)
      .icon(icon)
      .child(S.document().schemaType(type).documentId(type).title(title)),
  );

  return S.list()
    .title("Website")
    .items([
      homepage,
      orderableDocumentListDeskItem({ type: "project", title: "Projects", icon: ImagesIcon, S, context }),
      ...others,
    ]);
};
