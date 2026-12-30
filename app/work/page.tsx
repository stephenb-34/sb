import type { Metadata, Viewport } from "next";
import { Gallery } from "@/components/Gallery";
import { Motion } from "@/components/Motion";
import { search } from "@/lib/work";
import { currentYear } from "@/lib/year";

const title = "Work, Stephen Barrington";
const description = "Editorials and shoots styled and art directed by Stephen Barrington.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", url: "/work", images: [search.image] },
};

export const viewport: Viewport = { themeColor: "#ffffff", viewportFit: "cover" };

export default function Work() {
  return (
    <>
      <Motion free />
      <Gallery year={currentYear()} />
    </>
  );
}
