"use client";

import { type CSSProperties, useRef } from "react";
import { useMountEffect } from "@/hooks/useMountEffect";
import { footage } from "@/lib/footage";

type FilmProps = { source: string; poster: string; style?: CSSProperties };

export function Film({ source, poster, style }: FilmProps) {
  const film = useRef<HTMLVideoElement>(null);

  useMountEffect(() => {
    const video = film.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false;
    const roll = async () => {
      try {
        const url = await footage(source);
        if (!video.src) video.src = url;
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
      visible = false;
      observer.disconnect();
      video.pause();
    };
  });

  return <video ref={film} muted loop playsInline aria-hidden poster={`/images/${poster}-1600.webp`} style={style} />;
}
