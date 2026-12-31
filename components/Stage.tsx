"use client";

import gsap from "gsap";
import Image from "next/image";
import { type KeyboardEvent, type MouseEvent, useRef, useState } from "react";
import { useMountEffect } from "@/hooks/useMountEffect";
import { Closing } from "@/components/Closing";
import { Header } from "@/components/Header";
import { useDeparture } from "@/components/Curtain";
import { MenuLine } from "@/components/MenuLine";
import { PageLink } from "@/components/PageLink";
import { createAperture } from "@/lib/aperture";
import { listenForGestures } from "@/lib/gestures";
import { createParting } from "@/lib/parting";
import { scroll, scrollPosition } from "@/lib/scroll";
import { closing, looks, opening } from "@/lib/work";

const TURN_SECONDS = 0.9;
const SETTLE_TICKS = 12;
const LAYER_SECONDS = 1.1;
const LAST_LAYER_SECONDS = 1.6;
const LAYER_GAP = 210;
const CAPTION_COVER = 0.12;
const REVEAL_AT = 0.5;
const LOADING = -1;
const CLOSING = looks.length;
const LOADING_LEAST = 700;
const LOADING_PATIENCE = 1600;
const LOADING_MOST = 4500;
const INK_EVERY = 4;
const VEIL_SECONDS = 0.8;
const FILM_AFTER = 700;
const RETURNING_LEAST = 200;
const VISITED = "visited";
const CLICK_SLACK = 6;

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
const glide = (value: number) => (value < 0.5 ? 4 * value ** 3 : 1 - (2 - 2 * value) ** 3 / 2);
const unglide = (value: number) => (value < 0.5 ? Math.cbrt(value / 4) : 1 - Math.cbrt(2 * (1 - value)) / 2);

function visitedBefore() {
  try {
    const visited = sessionStorage.getItem(VISITED) !== null;
    sessionStorage.setItem(VISITED, "true");
    return visited;
  } catch {
    return false;
  }
}

type StageProps = { year: number; start: number; onRestart: (index: number) => void };

export function Stage({ year, start, onRestart }: StageProps) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const menuOpen = useRef(false);
  const pressedAt = useRef(0);
  const depart = useDeparture();
  const goTo = useRef<(index: number) => void>(() => {});
  const enterGap = useRef<(event: MouseEvent) => boolean>(() => false);
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState(LOADING);
  const startAt = useRef(start);
  const [flat, setFlat] = useState<"landscape" | "portrait" | null>(null);

  useMountEffect(() => {
    const stage = section.current;
    const surface = canvas.current;
    const count = counter.current;
    if (!stage || !surface || !count) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const slots = [...stage.querySelectorAll<HTMLElement>("[data-slot]")];
    const upright = window.matchMedia("(orientation: portrait)");
    const shape = upright.matches ? "portrait" : "landscape";
    const returning = visitedBefore();
    const introductions = still || returning ? [] : opening[shape];
    const views = [...looks.map((look) => look[shape]), closing.view, ...introductions];
    const images = views.map((view) => view.image);
    const shades = views.map((view) => view.shade);
    const dims = views.map((view) => view.dim);
    const films = [
      ...looks.map((look) => (still || upright.matches ? undefined : look.film)),
      still ? undefined : closing.film,
    ];
    const aperture = createAperture(surface, { images, films, shades, dims });
    setFlat(aperture ? null : shape);

    let height = window.innerHeight;
    let shown = -2;
    let caption = LOADING;
    let ready = false;
    let counted = 0;
    let ticks = 0;
    let previous = -1;
    let dirty = true;
    let inkDue = true;
    let menuSeen = false;
    let destination: number | null = null;
    let restless = 0;
    let veiled = 0;
    let settledAt = 0;
    let parted = false;
    let turn = { from: -1, to: -1, progress: 1, seconds: TURN_SECONDS, direction: 1 };
    let layers: { index: number; progress: number; seconds: number }[] = [];
    let layeredAt = 0;
    const waiting = new Set(
      introductions.length > 0
        ? introductions.map((_, index) => CLOSING + 1 + index)
        : looks.map((_, index) => index).reverse(),
    );
    const awaited = waiting.size;

    const nearest = () => Math.min(Math.max(Math.round(scrollPosition() / height), 0), CLOSING);
    const current = () => destination ?? nearest();
    const topOf = (index: number) =>
      Math.min(index * height, document.documentElement.scrollHeight - window.innerHeight);

    const land = (index: number) => {
      destination = null;
      if (scroll.lenis) scroll.lenis.scrollTo(topOf(index), { immediate: true, force: true });
      else window.scrollTo(0, topOf(index));
    };

    const travel = (index: number) => {
      const next = Math.min(Math.max(index, 0), CLOSING);
      if (!ready) return;
      if (!scroll.lenis) {
        land(next);
        return;
      }
      destination = next;
      scroll.lenis.scrollTo(topOf(next), {
        duration: TURN_SECONDS,
        easing: glide,
        onComplete: () => {
          destination = null;
        },
      });
    };

    const closeMenu = () => {
      menuOpen.current = false;
      stage.dataset.heading = "back";
      setMenu(false);
    };

    const step = (direction: 1 | -1) => {
      if (!ready || menuOpen.current) return;
      if (current() + direction >= 0 && current() + direction <= CLOSING) travel(current() + direction);
    };

    const settle = (moved: boolean) => {
      const resting = destination === null && !moved && Math.abs(scrollPosition() - topOf(nearest())) > 1;
      restless = resting ? restless + 1 : 0;
      if (restless < SETTLE_TICKS) return;
      restless = 0;
      travel(nearest());
    };

    const measure = () => {
      height = surface.parentElement?.clientHeight ?? window.innerHeight;
      aperture?.resize();
      dirty = true;
      inkDue = true;
    };

    const parting = createParting({
      stage,
      allowed: () =>
        ready &&
        !menuOpen.current &&
        layers.length === 0 &&
        turn.progress >= 1 &&
        shown >= 0 &&
        shown < CLOSING &&
        aperture !== null &&
        aperture.has(shown + 1),
      release: () => travel(shown + 1),
    });

    const travelledIn = (index: number, position: number) => {
      const start = index === 0 ? 0 : index - 0.4;
      return still ? 0 : clamp((position - start) / (index + 1.4 - start));
    };

    const cropOf = (index: number, position: number) => {
      const look = views[index];
      if (!look || !aperture) return [0, 0, 1, 1] as [number, number, number, number];
      return aperture.crop(index, look, travelledIn(index, position));
    };

    const chooseInk = (visible: HTMLElement[]) => {
      const inkFor = (boxes: DOMRect[], captioned: boolean) => {
        if (!captioned && menuSeen && veiled > 0.85) return "light";
        const lead = boxes[0];
        const forward = turn.direction > 0;
        const open = forward ? opened() : 1 - opened();
        const away = Math.abs((lead.top + lead.bottom) / height - 1);
        const beneath = layers.findLast((layer) => glide(layer.progress) > CAPTION_COVER)?.index ?? turn.from;
        const layered = captioned && layers.length > 0;
        const pulled = captioned && turn.progress >= 1 && parting.state.pull > CAPTION_COVER;
        const under = pulled ? shown + 1 : layered ? beneath : captioned || away < open === forward ? turn.to : turn.from;
        return (aperture && views[under]?.ink) || "light";
      };
      const groups = new Map<Element, HTMLElement[]>();
      for (const slot of visible) {
        const group = slot.closest(".midline, .menu-mark") ?? document.body;
        if (group.matches('.midline:not([data-place="now"])')) continue;
        groups.set(group, [...(groups.get(group) ?? []), slot]);
      }
      const inks = [...groups.values()].map((group) => ({
        group,
        ink: inkFor(group.map((slot) => slot.getBoundingClientRect()), group[0].closest(".midline") !== null),
      }));
      for (const { group, ink } of inks) {
        for (const slot of group) if (ink && slot.dataset.ink !== ink) slot.dataset.ink = ink;
      }
    };

    const opened = () => glide(turn.progress);

    const chooseTurn = (target: number) => {
      if (!aperture || layers.length > 0) return;
      if (turn.progress < 1 && target === turn.from) {
        turn = { ...turn, from: turn.to, to: turn.from, progress: 1 - turn.progress, direction: -turn.direction };
        shown = target;
        return;
      }
      if (turn.progress < 1 || target === shown) return;
      if (!aperture.has(target) && !aperture.upload(target)) return;
      const pulled = target === shown + 1 ? unglide(parting.state.pull) : 0;
      parting.state.pull = 0;
      if (target < shown) parting.slacken();
      turn = {
        from: shown,
        to: target,
        progress: still ? 1 : pulled,
        seconds: TURN_SECONDS,
        direction: target > shown ? 1 : -1,
      };
      shown = target;
    };

    const layOver = (index: number, seconds: number) => {
      layers.push({ index, progress: still ? 1 : 0, seconds });
      layeredAt = performance.now();
      waiting.delete(index);
      turn = { from: -1, to: index, progress: 1, seconds: TURN_SECONDS, direction: 1 };
      inkDue = true;
    };

    const drawLayers = (position: number, delta: number) => {
      for (const layer of layers) {
        layer.progress = clamp(layer.progress + Math.min(delta, 34) / 1000 / layer.seconds);
      }
      const covered = layers.findLastIndex((layer) => layer.progress >= 1);
      if (covered > 0) layers = layers.slice(covered);
      aperture?.drawLayers(
        layers.map(({ index, progress }) => ({ index, crop: cropOf(index, position), open: glide(progress) })),
      );
      if (ready && layers.length === 1 && layers[0].progress >= 1) {
        layers = [];
        dirty = true;
        aperture?.keepFirst(CLOSING + 1);
      }
    };

    const begun = performance.now();
    const reveal = () => {
      ready = true;
      document.documentElement.dataset.ready = "true";
      scroll.lenis?.start();
    };
    const prepare = (delta: number) => {
      if (shown >= 0) {
        count.textContent = "100";
        if (layers[layers.length - 1].progress >= REVEAL_AT) reveal();
        return;
      }
      const now = performance.now();
      const waited = now - begun;
      const target = current();
      if (ticks % 3 === 0) aperture?.uploadNext();

      const loaded = aperture?.prepared() ?? 1;
      const goal = 0.4 * loaded + 0.6 * (1 - waiting.size / awaited);
      counted += (goal - counted) * (1 - Math.exp(-delta / 140));
      count.textContent = String(Math.round(counted * 100));

      if (waited < (returning ? RETURNING_LEAST : LOADING_LEAST)) return;
      if (aperture) {
        if (returning && aperture.has(target)) {
          layOver(target, LAST_LAYER_SECONDS);
          shown = target;
          return;
        }
        if (loaded < 1 && waited < LOADING_PATIENCE) return;
        if (now - layeredAt < LAYER_GAP) return;
        const others = [...waiting].filter((index) => index !== target);
        const next = still || waited > LOADING_MOST ? undefined : others.find((index) => aperture.has(index));
        if (next !== undefined) {
          layOver(next, LAYER_SECONDS);
          return;
        }
        if (loaded < 1 && waited < LOADING_MOST) return;
        if (aperture.has(target)) {
          layOver(target, LAST_LAYER_SECONDS);
          shown = target;
          return;
        }
        if (loaded < 1) return;
      }
      reveal();
    };

    const tick = (_time: number, delta: number) => {
      ticks += 1;
      const position = scrollPosition() / height;
      if (!ready) prepare(delta);
      if (layers.length > 0) drawLayers(position, delta);
      if (!ready) {
        if (layers.length > 0 && ticks % INK_EVERY === 0) chooseInk(slots);
        return;
      }
      const moved = Math.abs(position - previous) > 0.00005;
      const turning = turn.progress < 1;
      const target = current();
      settle(moved);

      chooseTurn(target);
      if (turning) turn.progress = clamp(turn.progress + Math.min(delta, 34) / 1000 / turn.seconds);
      if (!turning && Math.abs(position - previous) < 0.004) aperture?.uploadNext();
      const resting = turn.progress >= 1 && layers.length === 0;
      settledAt = resting ? settledAt + delta : 0;
      if (aperture && resting) {
        aperture.films.cutAllExcept(shown);
        aperture.films.prepare(shown + 1);
        if (settledAt > FILM_AFTER) aperture.films.roll(shown);
      }
      const filmed = aperture?.films.advance() ?? false;
      const wasParted = parted;
      parted = parting.advance(Math.min(delta, 34), !resting);
      if (parting.state.pull > 0) inkDue = true;

      const nextCaption = aperture ? Math.max(shown, 0) : target;
      if (nextCaption !== caption) {
        stage.dataset.heading = nextCaption < caption ? "back" : "on";
        caption = nextCaption;
        setActive(nextCaption);
        inkDue = true;
      }

      if (menuOpen.current !== menuSeen) {
        menuSeen = menuOpen.current;
      }
      const veil = menuSeen ? 1 : 0;
      if (veiled !== veil) {
        const step = delta / 1000 / VEIL_SECONDS;
        veiled = clamp(veiled + (menuSeen ? step : -step));
        inkDue = true;
      }
      if (moved || turning || layers.length > 0) inkDue = true;
      if (inkDue && ticks % INK_EVERY === 0) {
        chooseInk(slots);
        inkDue = false;
      }
      if (aperture && layers.length === 0 && shown >= 0 && (moved || turning || dirty || filmed || parted || wasParted)) {
        const peeking = resting && parted;
        const from = peeking ? shown : turn.from;
        const to = peeking ? shown + 1 : turn.to;
        aperture.draw(
          from,
          cropOf(from, position),
          to,
          cropOf(to, position),
          peeking ? parting.state.pull : opened(),
          peeking ? 1 : turn.direction,
          parting.state.line,
        );
      }
      previous = position;
      dirty = false;
    };

    const remeasure = () => {
      const index = current();
      const before = height;
      measure();
      previous = -1;
      if (ready && before !== height) land(index);
    };
    remeasure();
    if (startAt.current > 0) land(startAt.current);
    startAt.current = 0;

    const restart = () => onRestart(current());
    const recover = () => {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", recover);
      restart();
    };
    const onLost = (event: Event) => {
      event.preventDefault();
      document.addEventListener("visibilitychange", recover);
      recover();
    };
    upright.addEventListener("change", restart);
    surface.addEventListener("webglcontextlost", onLost);

    enterGap.current = ({ clientX, clientY }) => {
      if (turn.progress < 1) return true;
      if (!parting.holds(clientX, clientY)) return false;
      travel(shown + 1);
      return true;
    };
    goTo.current = (index) => {
      if (menuOpen.current) closeMenu();
      travel(index);
    };
    const release = listenForGestures({
      step,
      jump: (edge) => {
        if (!menuOpen.current) travel(edge === "first" ? 0 : CLOSING);
      },
      atStart: () => current() === 0 && !menuOpen.current,
    });
    scroll.lenis?.stop();
    void aperture?.loadFrom(Math.min(current(), CLOSING - 1));
    window.addEventListener("resize", remeasure);
    void document.fonts.ready.then(remeasure);
    gsap.ticker.add(tick);
    return () => {
      release();
      upright.removeEventListener("change", restart);
      surface.removeEventListener("webglcontextlost", onLost);
      document.removeEventListener("visibilitychange", recover);
      parting.dispose();
      gsap.ticker.remove(tick);
      scroll.lenis?.start();
      delete document.documentElement.dataset.ready;
      window.removeEventListener("resize", remeasure);
      aperture?.dispose();
      menuOpen.current = false;
      setMenu(false);
      setActive(LOADING);
    };
  });

  const turnMenu = (next: boolean) => {
    if (active === LOADING) return;
    if (section.current) section.current.dataset.heading = next ? "on" : "back";
    menuOpen.current = next;
    setMenu(next);
  };
  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key === "Escape" && menu) turnMenu(false);
  };
  const enterShoot = (event: MouseEvent) => {
    const look = looks[active];
    if (!look || Math.abs(event.clientY - pressedAt.current) > CLICK_SLACK) return;
    if (enterGap.current(event)) return;
    depart({ href: `/work/${look.slug}`, tone: "paper" });
  };
  const place = (line: number) => {
    if (line === active) return menu ? "past" : "now";
    return line < active ? "past" : "next";
  };

  return (
    <section ref={section} aria-label="Selected looks" className="stage bg-ink" onKeyDown={closeOnEscape}>
      <Header open={menu} onToggle={() => turnMenu(!menu)} onHome={() => goTo.current(0)} />
      <div className="sticky top-0 h-svh overflow-hidden">
        {flat && active < CLOSING ? (
          <Image
            src={looks[Math.min(Math.max(active, 0), looks.length - 1)][flat].image}
            alt=""
            fill
            sizes="100vw"
            className="object-cover"
          />
        ) : null}
        <canvas ref={canvas} aria-hidden className={flat ? "hidden" : "block size-full"} />
        <div
          aria-hidden
          className={active >= 0 && active < CLOSING ? "absolute inset-0 cursor-pointer" : "hidden"}
          onPointerDown={(event) => {
            pressedAt.current = event.clientY;
          }}
          onClick={enterShoot}
        />
        <div aria-hidden className="veil" data-open={menu} onClick={() => turnMenu(false)} />
        <MenuLine open={menu} here="/" onStay={() => goTo.current(0)} />
        <div aria-hidden className="midline" data-place={place(LOADING)}>
          <p className="roll midline-title">
            <span data-slot data-ink="light">
              Stephen Barrington
            </span>
          </p>
          <p className="roll midline-link">
            <span ref={counter} data-slot data-ink="light" className="tabular-nums">
              0
            </span>
          </p>
        </div>
        {looks.map((look, index) => (
          <div key={look.slug} className="midline look-caption" data-place={place(index)}>
            <h2 className="roll midline-title">
              <span data-slot data-ink="light">
                <PageLink href={`/work/${look.slug}`} tone="paper" className="link">
                  {look.title}
                </PageLink>
              </span>
            </h2>
            <p className="roll midline-publication">
              <span data-slot data-ink="light">
                {look.publication}
              </span>
            </p>
          </div>
        ))}
        <Closing year={year} place={place(CLOSING)} onTop={() => goTo.current(0)} />
      </div>
    </section>
  );
}
