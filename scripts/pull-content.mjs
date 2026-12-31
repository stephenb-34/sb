import { createHash } from "node:crypto";
import { copyFile, mkdir, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { transcode } from "./film.mjs";

const API = "https://iltw8jiv.api.sanity.io/v2025-02-19/data/query/production";
const CACHE = ".next/cache/media";
const PUBLIC = "public/images";
const WIDTHS = [640, 1080, 1600, 2560];
const FULL_BLEED_QUALITY = 88;
const QUALITY = 82;
const PAIR = { width: 2560, height: 1500 };
const SHARE = { width: 1200, height: 630 };
const AT_ONCE = 10;
const TRIES = 4;
const WIDE_RATIO = 1.2;
const RECIPE = "2";

const QUERY = `
{
  "projects": *[_type == "project" && defined(slug.current)] | order(orderRank) {
    _id, title, searchTitle, searchDescription, "updated": _updatedAt, "slug": slug.current, publication, credit, story, ink, centred, darken, darkenTop,
    "media": media[]{ _type, alt, credit, alone, crop, hotspot, "asset": asset->{ _id, url, size, "dimensions": metadata.dimensions } },
    "cover": cover{ crop, hotspot, "asset": asset->{ _id, url, "dimensions": metadata.dimensions } },
    "wide": wide[]{ crop, hotspot, "asset": asset->{ _id, url, "dimensions": metadata.dimensions } },
    "tall": tall{ crop, hotspot, "asset": asset->{ _id, url, "dimensions": metadata.dimensions } },
    "film": film.asset->{ _id, url, size }
  },
  "homepage": *[_id == "homepage"][0].projects[]._ref,
  "preloader": *[_id == "homepage"][0].preloader[]{ crop, hotspot, "asset": asset->{ _id, url, "dimensions": metadata.dimensions } },
  "about": *[_id == "about"][0]{
    biography, "updated": _updatedAt,
    "photo": photo{ alt, crop, hotspot, "asset": asset->{ _id, url, "dimensions": metadata.dimensions } }
  },
  "settings": *[_id == "settings"][0]{
    email, instagram, closingText, photographyNotice, searchTitle, searchDescription,
    "closingFilm": closingFilm.asset->{ _id, url, size },
    "shareImage": shareImage{ crop, hotspot, "asset": asset->{ _id, url, "dimensions": metadata.dimensions } }
  }
}`;

const wanted = new Set();
const making = new Map();
const waiting = [];
let running = 0;

async function limited(task) {
  if (running >= AT_ONCE) await new Promise((resolve) => waiting.push(resolve));
  running += 1;
  try {
    return await task();
  } finally {
    running -= 1;
    waiting.shift()?.();
  }
}

async function request(url) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(120_000) });
      if (!response.ok) throw new Error(`${response.status} from ${url.split("?")[0]}`);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      if (attempt === TRIES) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt ** 2));
    }
  }
}

const exists = (file) =>
  stat(file).then(
    () => true,
    () => false,
  );

function cached(name, make) {
  wanted.add(name);
  const known = making.get(name);
  if (known) return known;
  const file = path.join(CACHE, name);
  const made = (async () => {
    if (await exists(file)) return file;
    const partial = path.join(CACHE, `partial-${name}`);
    await make(partial);
    await rename(partial, file);
    return file;
  })();
  making.set(name, made);
  return made;
}

const nameFor = (label, ...parts) =>
  `${label}-${digest(parts)}`;

const digest = (parts) =>
  createHash("sha256")
    .update(JSON.stringify([RECIPE, ...parts]))
    .digest("hex")
    .slice(0, 16);

const BRIGHT = 150;
const DIMMED = 0.16;

const clamp = (value, low, high) => Math.min(Math.max(value, low), high);
const round = (value) => Math.round(value * 1000) / 1000;

function framed({ asset, crop, hotspot }) {
  const { width, height } = asset.dimensions;
  const { left = 0, right = 0, top = 0, bottom = 0 } = crop ?? {};
  const rect = {
    left: Math.round(left * width),
    top: Math.round(top * height),
    width: Math.round((1 - left - right) * width),
    height: Math.round((1 - top - bottom) * height),
  };
  const focus = hotspot && {
    x: round(clamp((hotspot.x * width - rect.left) / rect.width, 0, 1)),
    y: round(clamp((hotspot.y * height - rect.top) / rect.height, 0, 1)),
  };
  return { asset, rect, focus, width: rect.width, height: rect.height, ratio: rect.width / rect.height };
}

function sized({ asset, rect }, width, quality) {
  const { left, top, width: across, height: down } = rect;
  const query = new URLSearchParams({ rect: `${left},${top},${across},${down}`, w: width, fit: "max", fm: "webp", q: quality });
  return `${asset.url}?${query}`;
}

async function photo(label, source, quality = QUALITY) {
  const frame = framed(source);
  const name = nameFor(label, frame.asset._id, frame.rect, quality);
  await Promise.all(
    WIDTHS.map((width) =>
      cached(`${name}-${width}.webp`, (file) =>
        limited(async () => writeFile(file, await request(sized(frame, width, quality)))),
      ),
    ),
  );
  return { ...frame, image: name };
}

function cover({ rect, focus }, shape) {
  const across = Math.min(rect.width, (rect.height * shape.width) / shape.height);
  const down = (across * shape.height) / shape.width;
  const { x, y } = focus ?? { x: 0.5, y: 0.4 };
  return {
    left: Math.round(rect.left + clamp(x * rect.width - across / 2, 0, rect.width - across)),
    top: Math.round(rect.top + clamp(y * rect.height - down / 2, 0, rect.height - down)),
    width: Math.floor(across),
    height: Math.floor(down),
  };
}

async function fetchFilling(source, shape) {
  const frame = framed(source);
  const picture = await request(sized({ asset: frame.asset, rect: cover(frame, shape) }, shape.width, 95));
  return sharp(picture).resize(shape.width, shape.height, { fit: "fill" });
}

async function pair(label, left, right) {
  const name = nameFor(label, "pair", ...[left, right].map((source) => [source.asset._id, framed(source).rect, framed(source).focus]));
  const half = { width: PAIR.width / 2, height: PAIR.height };
  let sheet;
  const compose = () => {
    sheet ??= limited(async () => {
      const [first, second] = await Promise.all(
        [left, right].map(async (source) => (await fetchFilling(source, half)).png().toBuffer()),
      );
      return sharp({ create: { ...PAIR, channels: 3, background: "#0b0b0c" } })
        .composite([
          { input: first, left: 0, top: 0 },
          { input: second, left: half.width, top: 0 },
        ])
        .png()
        .toBuffer();
    });
    return sheet;
  };
  await Promise.all(
    WIDTHS.map((width) =>
      cached(`${name}-${width}.webp`, async (file) => {
        await sharp(await compose()).resize(width).webp({ quality: FULL_BLEED_QUALITY }).toFile(file);
      }),
    ),
  );
  return { image: name, focus: { x: 0.5, y: 0 } };
}

let filming = Promise.resolve();

async function film(label, asset) {
  const name = nameFor(label, "film", asset._id);
  const movie = `${name}.mp4`;
  const poster = `${name}-poster.png`;
  const source = path.join(CACHE, `source-${name}`);
  const make = () => {
    filming = filming.then(async () => {
      if ((await exists(path.join(CACHE, movie))) && (await exists(path.join(CACHE, poster)))) return;
      await writeFile(source, await request(asset.url));
      try {
        await transcode(source, path.join(CACHE, movie), path.join(CACHE, poster));
      } finally {
        await rm(source, { force: true });
      }
    });
    return filming;
  };
  await make();
  wanted.add(movie);
  const still = path.join(CACHE, poster);
  const { width, height } = await sharp(still).metadata();
  await Promise.all(
    WIDTHS.map((size) =>
      cached(`${name}-${size}.webp`, (file) =>
        sharp(still).resize({ width: size, withoutEnlargement: true }).webp({ quality: QUALITY }).toFile(file),
      ),
    ),
  );
  return { image: name, film: `/images/${movie}`, width, height, ratio: width / height };
}

async function share(label, source) {
  const frame = framed(source);
  const name = `${nameFor(label, "share", frame.asset._id, frame.rect, frame.focus)}.jpg`;
  await cached(name, async (file) => {
    await (await fetchFilling(source, SHARE)).jpeg({ quality: 86 }).toFile(file);
  });
  return `/images/${name}`;
}

function inSpreads(frames) {
  const spreads = [];
  let open = null;
  for (const { alone, ...frame } of frames) {
    if (alone || frame.width > frame.height) {
      spreads.push([frame]);
      open = null;
    } else if (open) {
      open.push(frame);
      open = null;
    } else {
      open = [frame];
      spreads.push(open);
    }
  }
  return spreads;
}

const usable = (source) => Boolean(source?.asset);
const paragraphs = (text) =>
  text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\s+/g, " ").trim())
    .filter(Boolean);
const position = (focus) => (focus ? `${round(focus.x * 100)}% ${round(focus.y * 100)}%` : undefined);

const labelFor = ({ slug }) => `${slug}-stephen-barrington`;

async function shareProject(project) {
  const sources = wideSources(project);
  if (sources.length === 0) return share("stephen-barrington", settings.shareImage);
  if (sources.length === 1) return share(labelFor(project), sources[0]);
  const { image } = await pair(labelFor(project), ...sources);
  const name = `${image}-share.jpg`;
  await cached(name, async (file) => {
    await sharp(path.join(CACHE, `${image}-${PAIR.width}.webp`))
      .resize(SHARE.width, SHARE.height, { fit: "cover", position: "top" })
      .jpeg({ quality: 86 })
      .toFile(file);
  });
  return `/images/${name}`;
}

async function toShoot(project) {
  const label = labelFor(project);
  const media = project.media.filter(usable);
  const frames = await Promise.all(
    media.map(async (item, index) => {
      const made = item._type === "film" ? await film(label, item.asset) : await photo(label, item);
      return {
        image: made.image,
        film: made.film,
        alt: item.alt?.trim() || `${project.title}, ${item._type === "film" ? "video" : "photo"} ${index + 1}`,
        width: made.width,
        height: made.height,
        credit: item.credit?.trim() || undefined,
        alone: item.alone === true,
      };
    }),
  );
  const first = media[0]._type === "photo" ? { image: frames[0].image, focus: framed(media[0]).focus } : frames[0];
  const chosen = usable(project.cover) ? await photo(label, project.cover) : first;
  return {
    slug: project.slug,
    title: project.title,
    publication: project.publication,
    credit: project.credit?.trim() || undefined,
    story: project.story || undefined,
    cover: { image: chosen.image, position: position(chosen.focus) },
    spreads: inSpreads(frames),
    shareImage: await shareProject(project),
    searchTitle: project.searchTitle?.trim() || undefined,
    searchDescription: project.searchDescription?.trim() || undefined,
    updated: project.updated,
  };
}

function wideSources({ wide, media }) {
  const chosen = (wide ?? []).filter(usable).slice(0, 2);
  if (chosen.length > 0) return chosen;
  const photos = media.filter((item) => item._type === "photo" && usable(item));
  const landscape = photos.find((item) => framed(item).ratio > WIDE_RATIO);
  return landscape ? [landscape] : photos.slice(0, 2);
}

function tallSource({ tall, media }, fallback) {
  if (usable(tall)) return tall;
  const photos = media.filter((item) => item._type === "photo" && usable(item));
  return photos.find((item) => framed(item).ratio < 1) ?? fallback;
}

async function toLook(project) {
  const label = labelFor(project);
  const wide = wideSources(project);
  if (wide.length === 0) throw new Error(`${project.title} is on the homepage but has no photo to show there`);
  const [landscape, portrait, moving] = await Promise.all([
    wide.length === 2 ? pair(label, ...wide) : photo(label, wide[0], FULL_BLEED_QUALITY),
    photo(label, tallSource(project, wide[0]), FULL_BLEED_QUALITY),
    project.film ? film(label, project.film) : undefined,
  ]);
  const view = ({ image, focus }, centred) => ({
    image,
    focusX: focus?.x ?? 0.5,
    focusY: focus?.y ?? 0.4,
    centred,
    dim: (project.darken ?? 0) / 100,
    shade: (project.darkenTop ?? 0) / 100,
    ink: project.ink === "dark" ? "dark" : "light",
  });
  const centred = project.centred === true;
  return {
    slug: project.slug,
    title: project.title,
    publication: project.publication,
    film: moving?.film,
    landscape: view(landscape, centred && wide.length === 1),
    portrait: view(portrait, centred),
  };
}

async function openingView({ image, focus }) {
  const picture = sharp(path.join(CACHE, `${image}-${WIDTHS[0]}.webp`));
  const { width, height } = await picture.metadata();
  const behindText = {
    left: 0,
    top: Math.round(height * 0.45),
    width: Math.round(width * 0.4),
    height: Math.round(height * 0.1),
  };
  const { data } = await picture.extract(behindText).greyscale().raw().toBuffer({ resolveWithObject: true });
  const brightness = data.reduce((sum, value) => sum + value, 0) / data.length;
  const bright = brightness > BRIGHT;
  return {
    image,
    focusX: focus?.x ?? 0.5,
    focusY: focus?.y ?? 0.4,
    centred: false,
    dim: bright ? 0 : DIMMED,
    shade: 0,
    ink: bright ? "dark" : "light",
  };
}

async function toOpening(sources) {
  const label = "stephen-barrington";
  const single = (source) => photo(label, source, FULL_BLEED_QUALITY).then(openingView);
  const spreads = inSpreads(sources.map((source) => ({ source, width: framed(source).width, height: framed(source).height })));
  const [portrait, landscape] = await Promise.all([
    Promise.all(sources.map(single)),
    Promise.all(
      spreads.map((spread) =>
        spread.length === 2 ? pair(label, ...spread.map(({ source }) => source)).then(openingView) : single(spread[0].source),
      ),
    ),
  ]);
  return { landscape, portrait };
}

async function place() {
  await mkdir(PUBLIC, { recursive: true });
  await Promise.all(
    [...wanted].map(async (name) => {
      if (!(await exists(path.join(PUBLIC, name)))) await copyFile(path.join(CACHE, name), path.join(PUBLIC, name));
    }),
  );
  for (const name of await readdir(PUBLIC)) {
    if (!wanted.has(name)) await rm(path.join(PUBLIC, name), { recursive: true });
  }
  for (const name of await readdir(CACHE)) {
    if (!wanted.has(name) && !wanted.has(name.replace("-poster.png", ".mp4"))) await rm(path.join(CACHE, name));
  }
}

const started = Date.now();
await mkdir(CACHE, { recursive: true });
const { result, error } = JSON.parse((await request(`${API}?${new URLSearchParams({ query: QUERY })}`)).toString());
if (error) throw new Error(error.description);
const { projects, homepage, preloader, about, settings } = result;
const published = projects.filter(({ media }) => media?.some(usable));
const featured = (homepage ?? []).flatMap((id) => published.find(({ _id }) => _id === id) ?? []);
if (featured.length === 0) throw new Error("No published project is on the homepage");
if (!about?.photo?.asset || !settings?.closingFilm || !settings.shareImage?.asset) {
  throw new Error("The About page or the Contact and settings page is not published");
}

const [shoots, looks, opening, portrait, closing, shareImage, aboutShareImage] = await Promise.all([
  Promise.all(published.map(toShoot)),
  Promise.all(featured.map(toLook)),
  toOpening((preloader ?? []).filter(usable)),
  photo("stephen-barrington", about.photo, FULL_BLEED_QUALITY),
  film("stephen-barrington-film", settings.closingFilm),
  share("stephen-barrington", settings.shareImage),
  share("about-stephen-barrington", about.photo),
]);

const site = {
  contact: { email: settings.email, instagram: settings.instagram },
  search: { title: settings.searchTitle, description: settings.searchDescription, image: shareImage },
  about: {
    image: portrait.image,
    alt: about.photo.alt?.trim() || "Stephen Barrington",
    position: position(portrait.focus),
    biography: paragraphs(about.biography),
    shareImage: aboutShareImage,
    updated: about.updated,
  },
  closing: {
    text: settings.closingText,
    photographyNotice: settings.photographyNotice,
    film: closing.film,
    view: { image: closing.image, focusX: 0.5, focusY: 0.5, centred: true, dim: 0.5, shade: 0, ink: "light" },
  },
  looks,
  opening,
  shoots,
};

await place();
await mkdir("content", { recursive: true });
await writeFile("content/site.json", `${JSON.stringify(site, null, 2)}\n`);
console.log(
  `Sanity: ${shoots.length} projects, ${looks.length} on the homepage, ${wanted.size} files, ${Math.round((Date.now() - started) / 1000)}s`,
);
