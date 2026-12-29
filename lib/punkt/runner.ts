import { arc, clamp01, smooth, type Vec } from "./core";
import type { Pose, Tools } from "./sub";

/** The dot running errands: it hops from stop to stop, does its thing, and goes home to the headline. */
type Stop = { at: () => Vec; hit: () => void; hold?: number; lift?: number };

export const makeRunner = (speed = 0.26) => {
  let queue: Stop[] = [];
  let state: "rest" | "go" | "hold" | "home" = "rest";
  let p: Vec = { x: 0, y: 0 };
  let from: Vec = p;
  let clock = 0;
  const start = () => {
    from = p;
    clock = 0;
    state = "go";
  };
  return {
    go: (stop: Stop) => {
      queue.push(stop);
    },
    waiting: () => queue.length,
    reset: () => {
      queue = [];
      state = "rest";
    },
    step: (dt: number, rest: Pose): boolean => {
      const cur = queue[0];
      if (state === "rest") {
        p = { x: rest.x, y: rest.y };
        if (!cur) return false;
        start();
      } else if (state === "home" && cur) start();
      if (state === "go") {
        clock += dt / speed;
        p = arc(from, cur.at(), smooth(clamp01(clock)), cur.lift ?? 50);
        if (clock >= 1) {
          cur.hit();
          clock = 0;
          state = "hold";
        }
      } else if (state === "hold") {
        clock += dt;
        p = cur.at();
        if (clock >= (cur.hold ?? 0)) {
          queue.shift();
          if (queue.length) start();
          else {
            from = p;
            clock = 0;
            state = "home";
          }
        }
      } else if (state === "home") {
        clock += dt / 0.6;
        p = arc(from, rest, smooth(clamp01(clock)), 90);
        if (clock >= 1) state = "rest";
      }
      return true;
    },
    pose: (rest: Pose): Pose => (state === "rest" ? rest : { ...p, r: rest.r }),
  };
};

/** A click or a tap on the canvas, never the start of a swipe. "over" says where the cursor turns into a hand. */
export const onTap = (t: Tools, tap: (x: number, y: number) => void, over?: (x: number, y: number) => boolean) => {
  let down: (Vec & { at: number }) | null = null;
  t.canvas.addEventListener("pointerdown", (e) => {
    down = { x: e.clientX, y: e.clientY, at: performance.now() };
  }, { signal: t.signal });
  t.canvas.addEventListener("pointerup", (e) => {
    if (!down || performance.now() - down.at > 450 || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) return;
    tap(e.clientX, e.clientY);
    t.wake();
  }, { signal: t.signal });
  if (over) {
    window.addEventListener("pointermove", (e) => {
      if (e.target === t.canvas && e.pointerType !== "touch") t.canvas.style.cursor = over(e.clientX, e.clientY) ? "pointer" : "default";
    }, { passive: true, signal: t.signal });
  }
};

/** How far a pinned section has been scrolled through, 0 to 1. */
export const through = (sec: Element, H: number) => {
  const r = sec.getBoundingClientRect();
  return clamp01(-r.top / Math.max(1, r.height - H));
};
