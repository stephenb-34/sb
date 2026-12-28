import { createThread } from "./thread";

const REACH = 0.3;
const WIDEST = 0.21;
const PULL_REACH = 0.55;
const PULL_ENOUGH = 0.16;
const GAP_LEAST = 0.02;
const GAP_MARGIN = 0.015;

type Parting = { stage: HTMLElement; allowed: () => boolean; release: () => void };

export function createParting({ stage, allowed, release }: Parting) {
  const thread = createThread();
  const pointer = { x: 0.5, y: 0, inside: false };
  const state = { line: thread.line, pull: 0 };
  let pullFrom: number | null = null;
  let pullTarget = 0;
  let grip = "";

  const setGrip = (next: string) => {
    if (next === grip) return;
    grip = next;
    stage.dataset.grip = next;
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    pointer.inside = true;
    pointer.x = event.clientX / window.innerWidth;
    pointer.y = event.clientY / window.innerHeight - 0.5;
    if (pullFrom !== null) {
      pullTarget = Math.min(Math.abs(event.clientY - pullFrom) / (window.innerHeight * PULL_REACH), 0.96);
    }
  };

  const onLeave = () => {
    pointer.inside = false;
  };

  const onDown = (event: PointerEvent) => {
    const onControl = event.target instanceof Element && event.target.closest("a, button");
    if (event.pointerType !== "mouse" || event.button !== 0 || onControl || !allowed()) return;
    event.preventDefault();
    pullFrom = event.clientY;
  };

  const onUp = () => {
    if (pullFrom === null) return;
    pullFrom = null;
    const enough = pullTarget > PULL_ENOUGH;
    pullTarget = 0;
    if (enough && allowed()) release();
  };

  stage.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
  document.documentElement.addEventListener("pointerleave", onLeave);

  const advance = (delta: number, turning: boolean) => {
    const open = allowed();
    if (!open) {
      pullFrom = null;
      pullTarget = 0;
    }
    const near = open && pointer.inside ? Math.max(1 - Math.abs(pointer.y) / REACH, 0) : 0;
    const eased = near * near * (3 - 2 * near);
    const settle = (from: number, to: number, time: number) => from + (to - from) * (1 - Math.exp(-delta / time));
    const loose = thread.advance(delta, pointer.x, eased * WIDEST);
    if (!turning) state.pull = settle(state.pull, pullTarget, pullFrom === null ? 130 : 60);
    if (state.pull < 0.001 && pullTarget === 0) state.pull = 0;
    setGrip(pullFrom !== null ? "held" : near > 0.3 ? "near" : "");
    return loose || state.pull > 0;
  };

  const holds = (clientX: number, clientY: number) => {
    const height = thread.heightAt(clientX / window.innerWidth);
    const away = Math.abs(clientY / window.innerHeight - 0.5) * 2;
    return height > GAP_LEAST && away < height + GAP_MARGIN;
  };

  const dispose = () => {
    stage.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    document.documentElement.removeEventListener("pointerleave", onLeave);
  };

  return { state, advance, holds, dispose, slacken: thread.rest };
}
