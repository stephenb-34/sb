import content from "@/content/site.json";

export type View = {
  image: string;
  focusX: number;
  focusY: number;
  centred: boolean;
  shade: number;
  dim: number;
  ink: "light" | "dark";
};

export type Look = {
  slug: string;
  title: string;
  publication: string;
  film?: string;
  landscape: View;
  portrait: View;
};

export type Frame = {
  image: string;
  film?: string;
  alt: string;
  width: number;
  height: number;
  credit?: string;
};

export type Shoot = {
  slug: string;
  title: string;
  publication: string;
  credit?: string;
  story?: string;
  cover: { image: string; position?: string };
  shareImage: string;
  searchTitle?: string;
  searchDescription?: string;
  updated: string;
  spreads: Frame[][];
};

type Site = {
  contact: { email: string; instagram: string };
  search: { title: string; description: string; image: string };
  about: { image: string; alt: string; position?: string; biography: string[]; shareImage: string; updated: string };
  closing: { text: string; photographyNotice: string; film: string; view: View };
  looks: Look[];
  opening: { landscape: View[]; portrait: View[] };
  shoots: Shoot[];
};

export const { contact, search, about, closing, looks, opening, shoots } = content as Site;
