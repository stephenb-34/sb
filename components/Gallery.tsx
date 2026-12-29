"use client";

import Image from "next/image";
import { useRef } from "react";
import { useInView } from "@/hooks/useInView";
import { useMenu } from "@/hooks/useMenu";
import { Ending } from "@/components/Ending";
import { PageLink } from "@/components/PageLink";
import { Paper } from "@/components/Paper";
import { shoots } from "@/lib/work";

const FIRST_ROW = 4;

export function Gallery({ year }: { year: number }) {
  const end = useRef<HTMLDivElement>(null);
  const { open, turn } = useMenu();
  const ended = useInView(end, "0px 0px -50% 0px");
  const underHeader = useInView(end, "0px 0px -96% 0px");

  return (
    <Paper here="/work" open={open} onTurn={turn} bare={underHeader}>
      <h1 className="sr-only">Work</h1>
      <ul className="sheet">
        {shoots.map((shoot, index) => {
          const [[first]] = shoot.spreads;
          return (
            <li key={shoot.slug}>
              <PageLink href={`/work/${shoot.slug}`} tone="paper" className="cover">
                <Image
                  src={shoot.cover ?? first.image}
                  alt=""
                  width={3}
                  height={4}
                  loading={index < FIRST_ROW ? "eager" : "lazy"}
                  sizes="(max-width: 900px) 50vw, 25vw"
                  className="opens"
                />
                <span className="cover-title">
                  {shoot.title}
                  <span>{shoot.publication}</span>
                </span>
              </PageLink>
            </li>
          );
        })}
      </ul>
      <Ending section={end} year={year} place={ended ? (open ? "past" : "now") : "next"} />
    </Paper>
  );
}
