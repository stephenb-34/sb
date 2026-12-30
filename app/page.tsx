import type { Metadata } from "next";
import { preload } from "react-dom";
import { Motion } from "@/components/Motion";
import { Opening } from "@/components/Opening";
import { StructuredData } from "@/components/StructuredData";
import { homeData, pageMetadata } from "@/lib/seo";
import { looks, search } from "@/lib/work";
import { currentYear } from "@/lib/year";

export const metadata: Metadata = pageMetadata({ ...search, path: "/" });

const fetched = { as: "fetch", crossOrigin: "anonymous" } as const;

export default function Home() {
  const year = currentYear();
  const [{ landscape, portrait }] = looks;
  preload(`/images/${landscape.image}-2560.webp`, { ...fetched, media: "(orientation: landscape)" });
  preload(`/images/${portrait.image}-1080.webp`, { ...fetched, media: "(orientation: portrait) and (max-width: 600px)" });
  preload(`/images/${portrait.image}-2560.webp`, { ...fetched, media: "(orientation: portrait) and (min-width: 601px)" });

  return (
    <div id="top">
      <StructuredData graph={homeData} />
      <Motion />
      <main>
        <Opening year={year} />
      </main>
    </div>
  );
}
