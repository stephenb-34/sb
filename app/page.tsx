import { preload } from "react-dom";
import { Motion } from "@/components/Motion";
import { Opening } from "@/components/Opening";
import { currentYear } from "@/lib/year";

const fetched = { as: "fetch", crossOrigin: "anonymous" } as const;

export default function Home() {
  const year = currentYear();
  preload("/images/arts-issue-2560.webp", { ...fetched, media: "(orientation: landscape)" });
  preload("/images/arts-issue-portrait-1080.webp", { ...fetched, media: "(orientation: portrait) and (max-width: 600px)" });
  preload("/images/arts-issue-portrait-2560.webp", { ...fetched, media: "(orientation: portrait) and (min-width: 601px)" });

  return (
    <div id="top">
      <Motion />
      <main>
        <Opening year={year} />
      </main>
    </div>
  );
}
