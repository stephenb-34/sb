"use client";

import { type RefObject, useRef } from "react";
import { useMountEffect } from "@/hooks/useMountEffect";
import { Closing } from "@/components/Closing";
import { footage } from "@/lib/footage";
import { scrollToTop } from "@/lib/scroll";
import { closing } from "@/lib/work";

type EndingProps = { section: RefObject<HTMLDivElement | null>; year: number; place: "past" | "now" | "next" };

export function Ending({ section, year, place }: EndingProps) {
  const film = useRef<HTMLVideoElement>(null);

  useMountEffect(() => {
    const video = film.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false;
    const roll = async () => {
      try {
        const source = await footage(closing.film);
        if (!video.src) video.src = source;
        if (visible) await video.play();
      } catch {
        video.pause();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) void roll();
      else video.pause();
    });
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
    };
  });

  return (
    <div ref={section} className="ending">
      <video ref={film} muted loop playsInline aria-hidden poster={`/images/${closing.view.image}-1600.webp`} />
      <Closing year={year} place={place} onTop={scrollToTop} />
    </div>
  );
}
