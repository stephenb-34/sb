export const THREAD_NODES = 48;
export const CLEAR_FROM = 0.38;
export const CLEAR_TO = 0.54;

const STEP = 1 / 240;
const EASE = 4.2;
const SPREAD = 55;
const WIDTH = 0.12;
const ASLEEP = 0.0012;

export function createThread() {
  const line = new Float32Array(THREAD_NODES);
  const next = new Float32Array(THREAD_NODES);
  let left = 0;

  const step = (x: number, height: number) => {
    for (let node = 0; node < THREAD_NODES; node += 1) {
      const offset = (node / (THREAD_NODES - 1) - x) / WIDTH;
      const aim = height * Math.exp(-offset * offset);
      const before = line[Math.max(node - 1, 0)];
      const after = line[Math.min(node + 1, THREAD_NODES - 1)];
      next[node] = line[node] + (EASE * (aim - line[node]) + SPREAD * (before - 2 * line[node] + after)) * STEP;
    }
    line.set(next);
  };

  const rest = () => {
    line.fill(0);
    left = 0;
  };

  const advance = (delta: number, x: number, height: number) => {
    const open = () => height > ASLEEP || line.some((value) => value > ASLEEP);
    if (!open()) return false;
    left += delta / 1000;
    while (left >= STEP) {
      step(x, height);
      left -= STEP;
    }
    if (open()) return true;
    rest();
    return false;
  };

  const heightAt = (x: number) => {
    const along = Math.min(Math.max(x, 0), 1) * (THREAD_NODES - 1);
    const node = Math.min(Math.floor(along), THREAD_NODES - 2);
    const height = line[node] + (line[node + 1] - line[node]) * (along - node);
    const clear = Math.min(Math.max((x - CLEAR_FROM) / (CLEAR_TO - CLEAR_FROM), 0), 1);
    return height * clear * clear * (3 - 2 * clear);
  };

  return { line, advance, rest, heightAt };
}
