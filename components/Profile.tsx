"use client";

import Image from "next/image";
import { useRef } from "react";
import { useInView } from "@/hooks/useInView";
import { useMenu } from "@/hooks/useMenu";
import { Closing } from "@/components/Closing";
import { Paper } from "@/components/Paper";
import { scrollToTop } from "@/lib/scroll";

const looks = [
  {
    image: "shoots/gallery-9",
    alt: "Black and white photo of a model in a heart top and black tights, styled by Stephen Barrington",
    width: 4928,
    height: 7404,
  },
  {
    image: "shoots/gallery-3",
    alt: "Model in black tulle against a blue grey backdrop, styled by Stephen Barrington",
    width: 4928,
    height: 7404,
  },
];

export function Profile({ year }: { year: number }) {
  const end = useRef<HTMLDivElement>(null);
  const { open, turn } = useMenu();
  const ended = useInView(end, "0px 0px -50% 0px");

  return (
    <Paper here="/about" open={open} onTurn={turn}>
      <h1 className="sr-only">About</h1>
      <div className="profile">
        {looks.map((look) => (
          <Image
            key={look.image}
            src={look.image}
            alt={look.alt}
            width={look.width}
            height={look.height}
            preload
            sizes="(orientation: portrait) 100vw, 67vh"
            className="opens"
          />
        ))}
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
