"use client";

import Image from "next/image";
import { useRef } from "react";
import { useInView } from "@/hooks/useInView";
import { useMenu } from "@/hooks/useMenu";
import { Ending } from "@/components/Ending";
import { Paper } from "@/components/Paper";
import { about } from "@/lib/work";

export function Profile({ year }: { year: number }) {
  const end = useRef<HTMLDivElement>(null);
  const { open, turn } = useMenu();
  const ended = useInView(end, "0px 0px -50% 0px");

  return (
    <Paper here="/about" open={open} onTurn={turn} bare>
      <h1 className="sr-only">About Stephen Barrington</h1>
      <div className="portrait">
        <Image
          src={about.image}
          alt={about.alt}
          fill
          preload
          sizes="max(100vw, 67vh)"
          className="opens"
          style={{ objectPosition: about.position }}
        />
        <div className="biography">
          {about.biography.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
      <Ending section={end} year={year} place={ended ? (open ? "past" : "now") : "next"} />
    </Paper>
  );
}
