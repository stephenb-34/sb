"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useInView } from "@/hooks/useInView";
import { useMenu } from "@/hooks/useMenu";
import { Closing } from "@/components/Closing";
import { PageLink } from "@/components/PageLink";
import { Paper } from "@/components/Paper";
import { scrollToTop } from "@/lib/scroll";
import { shoots } from "@/lib/work";

const CLOSING = shoots.length;
const FIRST_ROW = 3;

export function Gallery({ year }: { year: number }) {
  const end = useRef<HTMLDivElement>(null);
  const { open, turn } = useMenu();
  const [pointed, setPointed] = useState(-1);
  const [pointing, setPointing] = useState(false);
  const ended = useInView(end, "0px 0px -50% 0px");
  const active = ended ? CLOSING : pointed;

  const point = (index: number) => {
    setPointed(index);
    setPointing(true);
  };
  const place = (stop: number) => {
    if (stop === active) return open || !(ended || pointing) ? "past" : "now";
    return stop < active ? "past" : "next";
  };

  return (
    <Paper
      here="/work"
      open={open}
      onTurn={turn}
      captions={shoots.map((shoot, index) => (
        <div key={shoot.slug} aria-hidden className="midline caption sheet-caption" data-place={place(index)}>
          <p className="roll">
            <span>{shoot.title}</span>
          </p>
          <p className="roll">
            <span>{shoot.publication}</span>
          </p>
          {shoot.credit ? (
            <p className="roll">
              <span>Photography {shoot.credit}</span>
            </p>
          ) : null}
        </div>
      ))}
    >
      <h1 className="sr-only">Work</h1>
      <ul className="sheet" onPointerLeave={() => setPointing(false)} onBlur={() => setPointing(false)}>
        {shoots.map((shoot, index) => {
          const [[cover]] = shoot.spreads;
          return (
            <li key={shoot.slug} onPointerEnter={() => point(index)} onFocus={() => point(index)}>
              <PageLink href={`/work/${shoot.slug}`} tone="paper" className="cover">
                <Image
                  src={cover.image}
                  alt=""
                  width={cover.width}
                  height={cover.height}
                  loading={index < FIRST_ROW ? "eager" : "lazy"}
                  sizes="(max-width: 600px) 50vw, (max-width: 900px) 33vw, 25vw"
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
      <div ref={end} className="relative h-svh overflow-hidden">
        <Closing year={year} place={place(CLOSING)} onTop={scrollToTop} />
      </div>
    </Paper>
  );
}
