"use client";

import Image from "next/image";
import { useRef } from "react";
import { useInView } from "@/hooks/useInView";
import { useMenu } from "@/hooks/useMenu";
import { Ending } from "@/components/Ending";
import { Paper } from "@/components/Paper";

export function Profile({ year }: { year: number }) {
  const end = useRef<HTMLDivElement>(null);
  const { open, turn } = useMenu();
  const ended = useInView(end, "0px 0px -50% 0px");

  return (
    <Paper here="/about" open={open} onTurn={turn} bare>
      <h1 className="sr-only">About</h1>
      <div className="portrait">
        <Image
          src="about"
          alt="Stephen Barrington in a long black coat, lit against a grey backdrop"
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
      <Ending section={end} year={year} place={ended ? (open ? "past" : "now") : "next"} />
    </Paper>
  );
}
