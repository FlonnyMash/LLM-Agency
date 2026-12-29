import { Graphics } from "pixi.js";
import { arc, clamp, clamp01, lerp, part, slab, slot, smooth, type Vec } from "./core";
import { bitten } from "./disc";
import { PAPER } from "./pieces";
import { onTap } from "./runner";
import type { BallPose, Play, Pose, Tools } from "./sub";

/**
 * Contact: the dot leaves the headline, sits on the field that is being filled in and walks along
 * with the text. It shakes its head at a mistake and celebrates when the message has really left.
 * The form tells it what happened through "punkt" events on the root.
 *
 * And it says it does not bite. Come too close to the resting dot (or tap it) and it snaps, stopping
 * just short. The second time it gets the corner of the card. Then it is sorry and leaves it at that.
 * It never snaps while somebody writes, and never near the fields or the button.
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

  const tame = t.one("tame");
  const LINES = ["Keine Sorge, wir beißen nicht.", "Fast nie.", "Entschuldigung."];
  const crumbs = new Graphics();
  t.over.addChild(crumbs);
  let bits: { x: number; y: number; vx: number; vy: number; r: number }[] = [];
  let home: Pose = { x: 0, y: 0, r: 20 };
  let count = 0;
  let snap: { n: number; t: number; aim: Vec; live: boolean; shut: boolean } | null = null;
  let armed = true;
  let marked = false;
  let shy = 0;
  let age = 0;

  const corner = () => {
    const f = form.getBoundingClientRect();
    return { x: f.left, y: f.top };
  };
  const biteSize = () => (t.phone ? 27 : 50);
  const provoke = (x: number, y: number, live: boolean) => {
    if (snap || count >= 2 || field || spin || hop < 1 || age < 1.7) return;
    count++;
    if (t.reduced) {
      // Without motion only the sentence gives it away.
      tame.textContent = LINES[count];
      return;
    }
    snap = { n: count, t: 0, aim: { x, y }, live, shut: false };
    t.wake();
  };
  onTap(t, (x, y) => {
    const s = tame.getBoundingClientRect();
    const onLine = x > s.left - 8 && x < s.right + 8 && y > s.top - 8 && y < s.bottom + 8;
    if (Math.hypot(x - home.x, y - home.y) < 48 || onLine) provoke(x, y, false);
  });

  /** The dot in the middle of a snap: it swells, draws back, shoots forward, shuts, and trots home. */
  const biting = (rest: Pose): BallPose => {
    const { n, t: T } = snap!;
    const big = clamp(rest.r * 2.4, 46, 74);
    const wide = n === 1 ? 0.3 : 0.5;
    const back = n === 1 ? ([0.95, 1.4] as const) : ([1.3, 1.8] as const);
    let aim = snap!.aim;
    if (n === 2) aim = corner();
    let dx = aim.x - rest.x;
    let dy = aim.y - rest.y;
    if (Math.hypot(dx, dy) < 12) {
      dx = 62;
      dy = 26;
    }
    const d = Math.hypot(dx, dy);
    const u = { x: dx / d, y: dy / d };
    const far = n === 1 ? Math.min(d, 190) : d;
    // First time: the teeth close a finger's breadth before the pointer. Second time: around the corner.
    const gap = n === 1 ? big + 12 : big * 0.5;
    const goal = { x: rest.x + u.x * (far - gap), y: rest.y + u.y * (far - gap) };
    const pull = { x: rest.x - u.x * 34, y: rest.y - u.y * 34 };
    const swell = smooth(part(T, [0, 0.16]));
    const go = Math.pow(part(T, [0.16, wide]), 1.6);
    const ret = smooth(part(T, back));
    const a = { x: lerp(rest.x, pull.x, swell), y: lerp(rest.y, pull.y, swell) };
    const p = n === 1 ? { x: lerp(a.x, goal.x, go), y: lerp(a.y, goal.y, go) } : arc(a, goal, go, 40);
    const q = ret > 0 ? arc(goal, rest, ret, 46) : p;
    const r2 = lerp(lerp(rest.r, big, swell), rest.r, ret);
    const shut = part(T, [wide, wide + 0.05]);
    const chew = T > wide + 0.12 && T < back[0] ? Math.abs(Math.sin((T - wide) * (n === 1 ? 17 : 13))) * (n === 1 ? 0.3 : 0.22) : 0;
    const open = T < wide ? lerp(swell * 0.6, 1, go) : Math.max((1 - shut) * 1, chew);
    const jolt = shut > 0 && T < wide + 0.18 ? Math.sin(T * 90) * 3 : 0;
    return ret > 0.75
      ? { ...q, r: r2 }
      : { x: q.x + jolt, y: q.y, r: r2, bite: { open, dir: Math.atan2(u.y, u.x) } };
  };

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
    ball: (rest, info): BallPose => {
      home = rest;
      if (snap && !field && info.enter[1] < 0.05) {
        const b = biting(rest);
        at = { x: b.x, y: b.y };
        return b;
      }
      let p: BallPose = { ...rest };
      // Afterwards it looks the other way, as if nothing had happened.
      if (shy > 0) p = { ...p, look: { x: rest.x - 160, y: rest.y - 190 }, lid: 0.25 };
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
    frame: (dt, info) => {
      const f = form.getBoundingClientRect();
      card.clear();
      if (f.bottom > -20 && f.top < t.H + 20) {
        const alpha = Number(inner.style.opacity || 1);
        if (marked) bitten(card, f.left, f.top, f.width, f.height, 28, biteSize()).fill({ color: PAPER, alpha });
        else slab(card, f.left, f.top, f.width, f.height, 28).fill({ color: PAPER, alpha });
      }

      age += dt;
      const here = info.enter[1] < 0.02;
      const m = t.pointer;
      if (m && here && !t.touch) {
        const far = Math.hypot(m.x - home.x, m.y - home.y);
        const onCard = m.x > f.left - 6 && m.x < f.right + 6 && m.y > f.top - 6 && m.y < f.bottom + 6;
        if (far > 170) armed = true;
        else if (armed && !onCard && far < Math.max(88, home.r + 60) && age > 1.7) {
          armed = false;
          provoke(m.x, m.y, true);
        }
      }
      if (snap) {
        const shutAt = snap.n === 1 ? 0.3 : 0.5;
        // It follows the pointer until the teeth close.
        if (snap.live && m && snap.t < shutAt) snap.aim = { x: m.x, y: m.y };
        snap.t += dt;
        if (!snap.shut && snap.t >= shutAt) {
          snap.shut = true;
          if (snap.n === 2) {
            marked = true;
            const c = corner();
            const k = biteSize();
            bits = Array.from({ length: 11 }, () => ({ x: c.x + Math.random() * k * 0.8, y: c.y + Math.random() * k * 0.8, vx: (Math.random() - 0.6) * 260, vy: -120 - Math.random() * 220, r: 2.5 + Math.random() * (t.phone ? 3 : 5) }));
          }
        }
        if (snap.t > (snap.n === 1 ? 0.85 : 1.2)) tame.textContent = LINES[snap.n];
        if (snap.t > (snap.n === 1 ? 1.4 : 1.8) || field || !here) {
          // Cut short by typing or scrolling: the mark and the sentence stay consistent.
          if (snap.n === 2) marked = true;
          tame.textContent = LINES[snap.n];
          snap = null;
          shy = field ? 0 : 1.8;
        }
      }
      if (shy > 0) shy -= dt;
      crumbs.clear();
      bits = bits.filter((c) => {
        c.vy += 1200 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt - info.scrolled;
        crumbs.circle(c.x, c.y, c.r).fill(PAPER);
        return c.y < t.H + 20;
      });
      if (hop < 1) hop = Math.min(1, hop + dt / 0.42);
      if (shake < 1) shake = Math.min(1, shake + dt / 0.55);
      if (jump < 1) jump = Math.min(1, jump + dt / 1.5);
      let walking = false;
      if (field) {
        const goal = reach(field);
        walking = Math.abs(goal - along) > 0.002;
        along = lerp(along, goal, clamp01(dt * 12));
      }
      return hop < 1 || shake < 1 || jump < 1 || walking || spin || snap !== null || shy > 0 || bits.length > 0;
    },
  };
}
