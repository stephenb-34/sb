import type { Metadata, Viewport } from "next";
import { Motion } from "@/components/Motion";
import { Profile } from "@/components/Profile";
import { StructuredData } from "@/components/StructuredData";
import { aboutData, aboutPage, pageMetadata } from "@/lib/seo";
import { currentYear } from "@/lib/year";

export const metadata: Metadata = pageMetadata(aboutPage);

export const viewport: Viewport = { themeColor: "#ffffff", viewportFit: "cover" };

export default function About() {
  return (
    <>
      <StructuredData graph={aboutData} />
      <Motion free />
      <Profile year={currentYear()} />
    </>
  );
}
