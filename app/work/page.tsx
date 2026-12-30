import type { Metadata, Viewport } from "next";
import { Gallery } from "@/components/Gallery";
import { Motion } from "@/components/Motion";
import { StructuredData } from "@/components/StructuredData";
import { workData, workPage, pageMetadata } from "@/lib/seo";
import { currentYear } from "@/lib/year";

export const metadata: Metadata = pageMetadata(workPage);

export const viewport: Viewport = { themeColor: "#ffffff", viewportFit: "cover" };

export default function Work() {
  return (
    <>
      <StructuredData graph={workData} />
      <Motion free />
      <Gallery year={currentYear()} />
    </>
  );
}
