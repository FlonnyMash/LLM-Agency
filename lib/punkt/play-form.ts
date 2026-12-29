import { Graphics } from "pixi.js";
import { arc, clamp, clamp01, lerp, slab, slot, smooth, type Vec } from "./core";
import { PAPER } from "./pieces";
import type { BallPose, Play, Tools } from "./sub";

/**
 * Contact: the dot leaves the headline, sits on the field that is being filled in and walks along
 * with the text. It shakes its head at a mistake and celebrates when the message has really left.
 * The form tells it what happened through "punkt" events on the root.
 */

export type Mood = "no" | "send" | "yes" | "fail";

export function create(t: Tools): Play {
  // The card is drawn here as well, so the dot can walk on it instead of vanishing behind it.
  const form = t.root.querySelector("form")!;
  const inner = form.closest<HTMLElement>('[data-p="in"]')!;
  const card = new Graphics();
  t.under.addChild(card);

  let field: HTMLInputElement | HTMLTextAreaElement | null = null;
  let from: Vec = { x: 0, y: 0 };
  let at: Vec | null = null;
  let hop = 1;
  let along = 0;
  let shake = 1;
  let spin = false;
  let jump = 1;

  const isText = (e: EventTarget | null): e is HTMLInputElement | HTMLTextAreaElement =>
    e instanceof HTMLTextAreaElement || (e instanceof HTMLInputElement && !["checkbox", "radio", "submit"].includes(e.type));

  const pen = document.createElement("canvas").getContext("2d");
  /** How far the last line reaches, 0 to 1 of the field. */
  const reach = (e: HTMLInputElement | HTMLTextAreaElement) => {
    if (!pen) return 0;
    const css = getComputedStyle(e);
    pen.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    const line = e.value.split("\n").pop() ?? "";
    const w = pen.measureText(line).width;
    const room = Math.max(40, e.clientWidth - 40);
    return e instanceof HTMLTextAreaElement ? (w % room) / room : Math.min(1, w / room);
  };
  const start = () => {
    hop = 0;
    if (at) from = { ...at };
  };

  const o = { signal: t.signal };
  t.root.addEventListener("focusin", (e) => {
    if (!isText(e.target)) return;
    start();
    field = e.target;
    along = reach(field);
  }, o);
  t.root.addEventListener("focusout", (e) => {
    if (e.target !== field) return;
    start();
    field = null;
  }, o);
  t.root.addEventListener("input", () => t.wake(), o);
  t.root.addEventListener("punkt", (e) => {
    const mood = (e as CustomEvent<Mood>).detail;
    spin = mood === "send";
    if (mood === "no" || mood === "fail") shake = 0;
    if (mood === "yes") {
      jump = 0;
      const s = slot(t.root.querySelector('[data-p="slot"]')!);
      t.confetti(s.x, s.y, 26);
    }
    t.wake();
  }, o);

  return {
    ball: (rest): BallPose => {
      let p: BallPose = { ...rest };
      if (field?.isConnected) {
        const r = field.getBoundingClientRect();
        const rad = clamp(rest.r, 15, 18);
        // It starts right of the label, so it never covers the word.
        const x0 = (field.labels?.[0]?.getBoundingClientRect().right ?? r.left) + rad + 8;
        const x = lerp(x0, Math.max(x0, r.right - rad - 6), along);
        p = { x, y: r.top - rad + 1, r: rad, look: { x: x - 30, y: r.top + 60 } };
      }
      if (hop < 1 && !t.reduced) p = { ...p, ...arc(from, p, smooth(hop), 46), r: p.r };
      at = { x: p.x, y: p.y };
      if (shake < 1 && !t.reduced) p.x += Math.sin(shake * Math.PI * 6) * 12 * (1 - shake);
      if (jump < 1 && !t.reduced) p.y -= Math.abs(Math.sin(jump * Math.PI * 3)) * 60 * (1 - jump);
      if (spin) p.lid = 0.35;
      return p;
    },
    frame: (dt) => {
      const f = form.getBoundingClientRect();
      card.clear();
      if (f.bottom > -20 && f.top < t.H + 20) slab(card, f.left, f.top, f.width, f.height, 28).fill({ color: PAPER, alpha: Number(inner.style.opacity || 1) });
      if (hop < 1) hop = Math.min(1, hop + dt / 0.42);
      if (shake < 1) shake = Math.min(1, shake + dt / 0.55);
      if (jump < 1) jump = Math.min(1, jump + dt / 1.5);
      let walking = false;
      if (field) {
        const goal = reach(field);
        walking = Math.abs(goal - along) > 0.002;
        along = lerp(along, goal, clamp01(dt * 12));
      }
      return hop < 1 || shake < 1 || jump < 1 || walking || spin;
    },
  };
}
