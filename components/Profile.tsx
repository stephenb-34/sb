"use client";

import Image from "next/image";
import { useRef } from "react";
import { useInView } from "@/hooks/useInView";
import { useMenu } from "@/hooks/useMenu";
import { Closing } from "@/components/Closing";
import { Paper } from "@/components/Paper";
import { scrollToTop } from "@/lib/scroll";

export function Profile({ year }: { year: number }) {
  const portrait = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const { open, turn } = useMenu();
  const overPortrait = useInView(portrait, "-52px 0px 0px 0px", true);
  const ended = useInView(end, "0px 0px -50% 0px");

  return (
    <Paper here="/about" open={open} onTurn={turn} bare={overPortrait}>
      <h1 className="sr-only">About</h1>
      <div ref={portrait} className="portrait">
        <Image
          src="shoots/gallery-3"
          alt="Model in black tulle against a blue grey backdrop, styled by Stephen Barrington"
          fill
          preload
          sizes="max(100vw, 67vh)"
          className="opens"
        />
        <div className="biography">
          <p>
            Stephen Barrington is a Jamaican American stylist and art director, born and raised in Los Angeles and
            currently based in Paris.
          </p>
          <p>
            His work spans fashion, editorial and visual storytelling, exploring the intersections of identity, culture
            and contemporary aesthetics.
          </p>
          <p>His editorials have appeared in publications including Vogue Portugal and Numéro Netherlands.</p>
        </div>
      </div>
      <div ref={end} className="relative h-svh overflow-hidden">
        <Closing year={year} place={ended ? (open ? "past" : "now") : "next"} onTop={scrollToTop} />
      </div>
    </Paper>
  );
}
