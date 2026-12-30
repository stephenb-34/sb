import { preload } from "react-dom";
import { Motion } from "@/components/Motion";
import { Opening } from "@/components/Opening";
import { looks } from "@/lib/work";
import { currentYear } from "@/lib/year";

const fetched = { as: "fetch", crossOrigin: "anonymous" } as const;

export default function Home() {
  const year = currentYear();
  const [{ landscape, portrait }] = looks;
  preload(`/images/${landscape.image}-2560.webp`, { ...fetched, media: "(orientation: landscape)" });
  preload(`/images/${portrait.image}-1080.webp`, { ...fetched, media: "(orientation: portrait) and (max-width: 600px)" });
  preload(`/images/${portrait.image}-2560.webp`, { ...fetched, media: "(orientation: portrait) and (min-width: 601px)" });

  return (
    <div id="top">
      <Motion />
      <main>
        <Opening year={year} />
      </main>
    </div>
  );
}
