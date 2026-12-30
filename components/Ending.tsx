"use client";

import type { RefObject } from "react";
import { Closing } from "@/components/Closing";
import { Film } from "@/components/Film";
import { scrollToTop } from "@/lib/scroll";
import { closing } from "@/lib/work";

type EndingProps = { section: RefObject<HTMLDivElement | null>; year: number; place: "past" | "now" | "next" };

export function Ending({ section, year, place }: EndingProps) {
  return (
    <div ref={section} className="ending">
      <Film source={closing.film} poster={closing.view.image} />
      <Closing year={year} place={place} onTop={scrollToTop} />
    </div>
  );
}
