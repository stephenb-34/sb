import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { StructuredData } from "@/components/StructuredData";
import { Viewer } from "@/components/Viewer";
import { pageMetadata, shootData, shootPage } from "@/lib/seo";
import { shoots } from "@/lib/work";

export const dynamicParams = false;

export const viewport: Viewport = { themeColor: "#ffffff", viewportFit: "cover" };

export function generateStaticParams() {
  return shoots.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const shoot = shoots.find((entry) => entry.slug === slug);
  return shoot ? pageMetadata(shootPage(shoot)) : {};
}

export default async function ShootPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const index = shoots.findIndex((entry) => entry.slug === slug);
  if (index < 0) notFound();
  return (
    <>
      <StructuredData graph={shootData(shoots[index])} />
      <Viewer shoot={shoots[index]} next={shoots[(index + 1) % shoots.length]} />
    </>
  );
}
