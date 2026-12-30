"use client";

import Image from "next/image";
import Link from "next/link";
import { type CSSProperties, useRef, useState } from "react";
import { useMenu } from "@/hooks/useMenu";
import { useMountEffect } from "@/hooks/useMountEffect";
import { Film } from "@/components/Film";
import { Paper } from "@/components/Paper";
import { arrival, finishArrival } from "@/lib/arrival";
import { listenForGestures } from "@/lib/gestures";
import type { Frame, Shoot } from "@/lib/work";

const AHEAD = 4;
const WIDE = 1.25;
const LANDSCAPE = "(orientation: landscape)";
const ratioOf = ({ width, height }: Frame) => width / height;
const total = (ratios: number[]) => ratios.reduce((sum, ratio) => sum + ratio, 0);

type ViewerProps = { shoot: Shoot; next: Shoot };

export function Viewer({ shoot, next }: ViewerProps) {
  const slides = [...shoot.spreads, next.spreads[0]].flatMap((spread, turn) =>
    spread.map((frame, side) => ({ frame, turn, side, paired: spread.length > 1, ratios: spread.map(ratioOf) })),
  );
  const last = slides.length - next.spreads[0].length;
  const position = useRef(0);
  const { open, isOpen, turn: turnMenu } = useMenu();
  const [active, setActive] = useState(0);
  const [seamless] = useState(() => arrival.seamless);
  const ending = active === last;
  const partner = slides[active + 1]?.turn === slides[active].turn;
  const overview = useRef<HTMLUListElement>(null);
  const isGathered = useRef(false);
  const [gathered, setGathered] = useState(false);
  const credit = gathered ? shoot.credit : (slides[active].frame.credit ?? shoot.credit);
  const count = gathered ? (
    `${last} images`
  ) : (
    <>
      {Math.min(active + 1, last)}
      {partner && !ending ? <span className="beside"> and {active + 2}</span> : null} of {last}
    </>
  );

  const gather = (all: boolean) => {
    if (all) overview.current?.scrollTo(0, 0);
    isGathered.current = all;
    setGathered(all);
  };

  const show = (index: number) => {
    const target = Math.min(Math.max(index, 0), last);
    if (target === position.current) return;
    position.current = target;
    setActive(target);
  };

  const step = (direction: 1 | -1) => {
    const wide = window.matchMedia(LANDSCAPE).matches;
    if (!wide) {
      show(position.current + direction);
      return;
    }
    const turn = slides[position.current].turn + direction;
    show(turn < 0 ? 0 : slides.findIndex((slide) => slide.turn === turn));
  };

  const pick = (index: number) => {
    const wide = window.matchMedia(LANDSCAPE).matches;
    show(wide ? slides.findIndex((slide) => slide.turn === slides[index].turn) : index);
    gather(false);
  };

  useMountEffect(() => {
    finishArrival();
    return listenForGestures({
      step: (direction) => {
        if (isOpen.current) return;
        if (isGathered.current) {
          overview.current?.scrollBy({ top: direction * window.innerHeight * 0.6, behavior: "smooth" });
          return;
        }
        if (direction > 0 && position.current === last) return;
        step(direction);
      },
      jump: (edge) => {
        if (!isOpen.current && !isGathered.current) show(edge === "first" ? 0 : last);
      },
      sideways: true,
      scrolling: () => isGathered.current,
      escape: () => {
        if (isOpen.current) turnMenu(false);
        else gather(false);
      },
      atStart: () => position.current === 0 && !isOpen.current,
    });
  });

  const openness = (index: number) => {
    if (index <= active) return "true";
    return slides[index].turn === slides[active].turn ? "paired" : "false";
  };

  const picture = (index: number) => {
    const { frame, side, ratios } = slides[index];
    const placement = { "--ratio": ratios[side], "--row": total(ratios), "--after": total(ratios.slice(side + 1)) };
    const near = Math.abs(slides[index].turn - slides[active].turn) <= 1;
    return (
      <>
        <Image
          src={frame.image}
          alt={index < last ? frame.alt : `Next shoot, ${next.title}`}
          width={frame.width}
          height={frame.height}
          loading="eager"
          sizes={`(orientation: portrait) 100vw, calc(100vh * ${ratios[side].toFixed(3)})`}
          style={placement as CSSProperties}
        />
        {frame.film && near ? <Film source={frame.film} poster={frame.image} style={placement as CSSProperties} /> : null}
      </>
    );
  };

  return (
    <Paper
      here={`/work/${shoot.slug}`}
      open={open}
      onTurn={turnMenu}
      captions={
        <>
          <div className="midline caption viewer-caption" data-place={ending || open ? "past" : "now"}>
            <h1 className="roll">
              <span>{shoot.title}</span>
            </h1>
            <p className="roll viewer-end">
              <span>{shoot.publication}</span>
            </p>
            <p className="roll viewer-end">
              <span>{credit ? `Photography ${credit}` : null}</span>
            </p>
            <p className="roll tabular-nums" aria-live="polite">
              <span>{count}</span>
            </p>
            {shoot.story ? (
              <p className="roll viewer-end viewer-action">
                <span>
                  <a href={shoot.story} target="_blank" rel="noopener noreferrer" className="link">
                    Read the story
                  </a>
                </span>
              </p>
            ) : null}
            <p className="roll viewer-action viewer-all">
              <span>
                <button type="button" aria-expanded={gathered} aria-controls="overview" onClick={() => gather(!gathered)} className="link">
                  {gathered ? "Close" : "All images"}
                </button>
              </span>
            </p>
          </div>
          <div aria-hidden className="midline caption viewer-caption" data-place={ending && !open ? "now" : "next"}>
            <p className="roll">
              <span>{next.title}</span>
            </p>
            <p className="roll viewer-end">
              <span>{next.publication}</span>
            </p>
            <p className="roll viewer-end">
              <span>{next.credit ? `Photography ${next.credit}` : null}</span>
            </p>
            <p className="roll">
              <span>Next</span>
            </p>
          </div>
        </>
      }
    >
      <div className="viewer">
        {slides.map(({ frame, turn, side, paired }, index) => (
          <div
            key={`${index} ${frame.image}`}
            className={turn === 0 && !seamless ? "layer opens" : "layer"}
            data-slide={index}
            data-open={openness(index)}
            data-half={paired ? (side === 0 ? "left" : "right") : undefined}
            inert={gathered || turn !== slides[active].turn}
          >
            {index > active + AHEAD ? null : index >= last ? (
              <Link
                href={`/work/${next.slug}`}
                prefetch
                className="frame"
                tabIndex={side === 0 ? undefined : -1}
                onNavigate={() => {
                  arrival.seamless = true;
                }}
              >
                {picture(index)}
              </Link>
            ) : (
              <div className="frame" onClick={() => step(1)}>
                {picture(index)}
              </div>
            )}
          </div>
        ))}
        <div id="overview" className="layer" data-open={gathered} inert={!gathered}>
          <ul ref={overview} className="overview">
            {slides.slice(0, last).map(({ frame, side, ratios }, index) => (
              <li key={`${index} ${frame.image}`} data-wide={ratios[side] > WIDE}>
                <button type="button" onClick={() => pick(index)}>
                  <Image
                    src={frame.image}
                    alt={frame.alt}
                    width={frame.width}
                    height={frame.height}
                    sizes="(max-width: 600px) 50vw, (max-width: 900px) 33vw, 20vw"
                  />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Paper>
  );
}
