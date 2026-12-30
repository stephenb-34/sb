import type { Metadata } from "next";
import { about, contact, search, type Shoot, shoots } from "@/lib/work";

export const ORIGIN = "https://stephenbarrington.com";
export const NAME = "Stephen Barrington";

const PERSON = `${ORIGIN}/#person`;
const WEBSITE = `${ORIGIN}/#website`;
const LARGEST_IMAGE = 2560;

type Page = { title: string; description: string; path: string; image: string; type?: "website" | "profile" };

const absolute = (path: string) => (path === "/" ? ORIGIN : `${ORIGIN}${path}`);
const photoUrl = (image: string) => absolute(`/images/${image}-${LARGEST_IMAGE}.webp`);
const shootPath = ({ slug }: Shoot) => `/work/${slug}`;

export function pageMetadata({ title, description, path, image, type = "website" }: Page): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      type,
      url: path,
      siteName: NAME,
      locale: "en_US",
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image" },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
  };
}

export const workPage: Page = {
  title: `Work, ${NAME}, fashion stylist`,
  description: `Fashion editorials styled and art directed by ${NAME} for ${listed(publications())}.`,
  path: "/work",
  image: search.image,
};

export const aboutPage: Page = {
  title: `About ${NAME}, stylist and art director`,
  description: about.biography[0],
  path: "/about",
  image: about.shareImage,
  type: "profile",
};

export function shootPage(shoot: Shoot): Page {
  const photography = shoot.credit ? `, photographed by ${shoot.credit}` : "";
  return {
    title: shoot.searchTitle ?? `${shoot.title}, ${shoot.publication}, styled by ${NAME}`,
    description:
      shoot.searchDescription ??
      `${shoot.title}, a fashion editorial for ${shoot.publication} styled by ${NAME}${photography}.`,
    path: shootPath(shoot),
    image: shoot.shareImage,
  };
}

function publications() {
  const names = shoots.filter(({ story, credit }) => story || credit).map(({ publication }) => publication);
  return [...new Set(names)];
}

function listed(names: string[]) {
  return new Intl.ListFormat("en-GB", { type: "conjunction" }).format(names);
}

const person = {
  "@type": "Person",
  "@id": PERSON,
  name: NAME,
  jobTitle: ["Fashion stylist", "Art director"],
  description: about.biography[0],
  url: ORIGIN,
  image: photoUrl(about.image),
  sameAs: [contact.instagram],
};

const website = {
  "@type": "WebSite",
  "@id": WEBSITE,
  name: NAME,
  url: ORIGIN,
  description: search.description,
  inLanguage: "en",
  publisher: { "@id": PERSON },
};

const trail = (...pages: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [{ name: "Home", path: "/" }, ...pages].map(({ name, path }, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name,
    item: absolute(path),
  })),
});

export const homeData = [website, person];

export const aboutData = [
  { "@type": "ProfilePage", name: aboutPage.title, url: absolute("/about"), isPartOf: { "@id": WEBSITE }, mainEntity: person },
  trail({ name: "About", path: "/about" }),
];

export const workData = [
  {
    "@type": "CollectionPage",
    name: workPage.title,
    description: workPage.description,
    url: absolute("/work"),
    isPartOf: { "@id": WEBSITE },
    about: person,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: shoots.map((shoot, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: shoot.title,
        url: absolute(shootPath(shoot)),
      })),
    },
  },
  trail({ name: "Work", path: "/work" }),
];

export function shootData(shoot: Shoot) {
  const page = shootPage(shoot);
  const photographer = (name?: string) => (name ? { "@type": "Person", name } : undefined);
  return [
    {
      "@type": "ImageGallery",
      name: shoot.title,
      headline: page.title,
      description: page.description,
      url: absolute(page.path),
      isPartOf: { "@id": WEBSITE },
      dateModified: shoot.updated,
      contributor: person,
      creator: photographer(shoot.credit),
      sameAs: shoot.story,
      image: shoot.spreads.flat().map((frame) => ({
        "@type": "ImageObject",
        contentUrl: photoUrl(frame.image),
        description: frame.alt,
        creator: photographer(frame.credit ?? shoot.credit),
        creditText: frame.credit ?? shoot.credit,
      })),
    },
    trail({ name: "Work", path: "/work" }, { name: shoot.title, path: page.path }),
  ];
}

export const sitemapPages = () => {
  const latest = shoots.map(({ updated }) => updated).sort().at(-1);
  return [
    { url: absolute("/"), lastModified: latest, images: shoots.map(({ cover }) => photoUrl(cover.image)) },
    { url: absolute("/work"), lastModified: latest },
    { url: absolute("/about"), lastModified: about.updated, images: [photoUrl(about.image)] },
    ...shoots.map((shoot) => ({
      url: absolute(shootPath(shoot)),
      lastModified: shoot.updated,
      images: shoot.spreads.flat().map(({ image }) => photoUrl(image)),
    })),
  ];
};

export const guide = () =>
  [
    `# ${NAME}`,
    `> ${search.description}`,
    about.biography.join("\n\n"),
    "## Pages",
    [
      `- [Work](${absolute("/work")}): ${workPage.description}`,
      `- [About](${absolute("/about")}): Biography and portrait.`,
    ].join("\n"),
    "## Projects",
    shoots.map((shoot) => `- [${shoot.title}](${absolute(shootPath(shoot))}): ${shootPage(shoot).description}`).join("\n"),
    "## Contact",
    [`- Email: ${contact.email}`, `- [Instagram](${contact.instagram})`].join("\n"),
  ].join("\n\n") + "\n";
