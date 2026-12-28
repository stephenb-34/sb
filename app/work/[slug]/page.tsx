import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Viewer } from "@/components/Viewer";
import { shoots } from "@/lib/work";

export const dynamicParams = false;

export const viewport: Viewport = { themeColor: "#ffffff", viewportFit: "cover" };

export function generateStaticParams() {
  return shoots.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const shoot = shoots.find((entry) => entry.slug === slug);
  if (!shoot) return {};
  const title = `${shoot.title}, Stephen Barrington`;
  const photography = shoot.credit ? `, photography by ${shoot.credit}` : "";
  const description = `${shoot.title}, ${shoot.publication}. Styling by Stephen Barrington${photography}.`;
  const [[cover]] = shoot.spreads;
  const images = [`/images/${cover.image}-1080.webp`];
  return { title, description, openGraph: { title, description, type: "website", url: `/work/${slug}`, images } };
}

export default async function ShootPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const index = shoots.findIndex((entry) => entry.slug === slug);
  if (index < 0) notFound();
  return <Viewer shoot={shoots[index]} next={shoots[(index + 1) % shoots.length]} />;
}
