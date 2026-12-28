type Move = (direction: 1 | -1) => void;

type Gestures = {
  step: Move;
  jump: (edge: "first" | "last") => void;
  atStart: () => boolean;
  sideways?: boolean;
  scrolling?: () => boolean;
  escape?: () => void;
};

const WHEEL_START = 6;
const WHEEL_PAUSE = 140;
const WHEEL_REST = 450;
const WHEEL_HELD = 1100;
const WHEEL_REVERSE = 4;
const SWIPE_START = 24;
const LINE_HEIGHT = 16;

function createWheel(step: Move) {
  let last = -Infinity;
  let steppedAt = -Infinity;
  let direction = 0;
  let gathered = 0;
  let peak = 0;
  let trough = Infinity;
  let spent = false;

  const begin = (heading: number) => {
    direction = heading;
    gathered = 0;
    peak = 0;
    trough = Infinity;
    spent = false;
  };

  return (delta: number, now: number) => {
    const size = Math.abs(delta);
    const heading = Math.sign(delta);
    const paused = now - last > WHEEL_PAUSE;
    last = now;
    if (size === 0) return;

    const reversed = heading !== direction && size >= WHEEL_REVERSE;
    if (paused || reversed) begin(heading);
    if (heading !== direction) return;

    if (spent) {
      peak = Math.max(peak, size);
      if (size < peak * 0.5) trough = Math.min(trough, size);
      const since = now - steppedAt;
      const flickedAgain = since > WHEEL_REST && size > trough * 2 + WHEEL_START;
      const stillTurning = since > WHEEL_HELD && size > 40 && size >= peak * 0.9;
      if (!flickedAgain && !stillTurning) return;
      begin(heading);
    }

    gathered += size;
    if (gathered < WHEEL_START) return;
    spent = true;
    peak = size;
    steppedAt = now;
    step(heading > 0 ? 1 : -1);
  };
}

export function listenForGestures({ step, jump, atStart, sideways = false, scrolling = () => false, escape }: Gestures) {
  const turnWheel = createWheel(step);
  let touch: { x: number; y: number; spent: boolean } | null = null;

  const zoomed = () => (window.visualViewport?.scale ?? 1) > 1.01;

  const onWheel = (event: WheelEvent) => {
    if (scrolling() || event.ctrlKey || zoomed() || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    event.preventDefault();
    const unit = event.deltaMode === 0 ? 1 : event.deltaMode === 1 ? LINE_HEIGHT : window.innerHeight;
    turnWheel(event.deltaY * unit, event.timeStamp);
  };

  const onTouchStart = (event: TouchEvent) => {
    const [finger] = event.touches;
    touch = event.touches.length === 1 && !zoomed() && !scrolling() ? { x: finger.clientX, y: finger.clientY, spent: false } : null;
  };

  const onTouchMove = (event: TouchEvent) => {
    if (!touch || event.touches.length > 1) return;
    const [finger] = event.touches;
    const across = touch.x - finger.clientX;
    const along = touch.y - finger.clientY;
    const swipe = sideways && Math.abs(across) > Math.abs(along) ? across : along;
    const pullsToRefresh = !touch.spent && swipe === along && along < 0 && atStart();
    if (pullsToRefresh) return;
    if (event.cancelable) event.preventDefault();
    if (touch.spent || Math.abs(swipe) < SWIPE_START || Math.abs(swipe) < Math.abs(across)) return;
    touch.spent = true;
    step(swipe > 0 ? 1 : -1);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    const onButton = event.target instanceof Element && event.target.closest("button, input, textarea, select");
    const moves: Record<string, () => void> = {
      ArrowDown: () => step(1),
      PageDown: () => step(1),
      ArrowUp: () => step(-1),
      PageUp: () => step(-1),
      Home: () => jump("first"),
      End: () => jump("last"),
    };
    if (escape) moves.Escape = escape;
    if (sideways) {
      moves.ArrowRight = () => step(1);
      moves.ArrowLeft = () => step(-1);
    }
    if (!onButton) moves[" "] = () => step(event.shiftKey ? -1 : 1);
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    if (!event.repeat) move();
  };

  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("touchstart", onTouchStart, { passive: true });
  window.addEventListener("touchmove", onTouchMove, { passive: false });
  window.addEventListener("keydown", onKeyDown);

  return () => {
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("touchstart", onTouchStart);
    window.removeEventListener("touchmove", onTouchMove);
    window.removeEventListener("keydown", onKeyDown);
  };
}
