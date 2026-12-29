import { Container, Graphics, Sprite } from "pixi.js";
import { clamp, clamp01, disc, lerp, part, random, slab, smooth, type Vec } from "./core";
import { FIRE, PAPER, PIECES, PINE, SUN } from "./pieces";
import { onTap } from "./runner";
import type { BallPose, Play, Tools } from "./sub";

/**
 * All services: a claw machine full of marketing bits, driven by the dot on its roof. Pointing at a
 * service in the list fetches a piece of it, a tap into the machine fetches whatever is there.
 */

type Bit = { s: Sprite; svc: string; w: number; h: number; u: number; v: number; a: number; lift: number };

export function create(t: Tools): Play {
  const field = t.one("field");
  const links = t.all("svc");
  const g = new Graphics();
  const heap = new Container({ sortableChildren: true });
  const claw = new Graphics();
  t.under.addChild(g, heap, claw);

  const box = () => field.getBoundingClientRect();
  const size = () => clamp(box().width / 520, 0.6, 1.2);
  const rnd = random(23);
  // Two pieces of every service, mixed, in three loose layers.
  const order = ["browser", "herz", "steuerkreuz", "foto", "server", "ablauf", "anzeige", "offen", "reel", "domain", "stein", "ziel", "erledigt", "shop"];
  const ROWS = [5, 5, 4];
  let n = 0;
  const bits: Bit[] = ROWS.flatMap((count, row) => Array.from({ length: count }, (_, i) => {
    const d = PIECES.find((p) => p.id === order[n])!;
    const s = new Sprite(t.bake(d.w, d.h, d.draw));
    s.anchor.set(0.5);
    s.zIndex = n++;
    heap.addChild(s);
    return { s, svc: d.svc, w: d.w, h: d.h, u: (i + 0.5 + (rnd() - 0.5) * 0.3) / count, v: row, a: (rnd() - 0.5) * 0.7, lift: 0 };
  }));
  const lying = (b: Bit): Vec => {
    const f = box();
    const k = size();
    const side = (b.w / 2 + 16) * k; // nothing sticks out of the machine
    return { x: clamp(f.left + f.width * b.u, f.left + side, f.right - side), y: f.bottom - (76 + b.v * 64) * k };
  };

  let x = 0.5;
  let drop = 0; // 0 at the rail, 1 down at the piece
  let grip = 0;
  let step: "idle" | "move" | "down" | "grab" | "up" | "hold" = "idle";
  let clock = 0;
  let fromX = 0.5;
  let target: Bit | null = null;
  let next: Bit | null = null;
  let own = 2.4;
  let shows = 0;
  let known = false;
  let caught = 0;
  let falling: Bit[] = [];

  const rail = () => box().top + 30 * size();
  const reachX = (b: Bit) => clamp((lying(b).x - box().left) / box().width, 0.08, 0.92);
  const mark = (svc: string | null) => links.forEach((l) => l.setAttribute("data-on", String(l.dataset.svc === svc)));
  const letGo = () => {
    if (target && target.lift > 0) falling.push(target);
    target = null;
  };
  const fetch = (b: Bit) => {
    // The line under the name follows the pointer at once, the claw catches up.
    mark(b.svc);
    if (b === target) {
      next = null;
      return;
    }
    if (step !== "idle" && step !== "hold" && step !== "move") {
      next = b;
      return;
    }
    letGo();
    target = b;
    fromX = x;
    clock = 0;
    step = "move";
    t.wake();
  };
  const pick = (svc: string) => bits.filter((b) => b.svc === svc).sort((p, q) => q.v - p.v)[0];

  const go = (l: HTMLElement) => {
    known = true;
    const b = pick(l.dataset.svc ?? "");
    if (b) fetch(b);
  };
  links.forEach((l) => {
    l.addEventListener("pointerenter", (e) => e.pointerType !== "touch" && go(l), { signal: t.signal });
    l.addEventListener("focusin", () => go(l), { signal: t.signal });
  });
  // The pointer may have been on a link before the scene was ready.
  const early = links.find((l) => l.matches(":hover"));
  if (early && !t.touch) go(early);
  const inside = (cx: number, cy: number) => {
    const f = box();
    return cx > f.left && cx < f.right && cy > f.top && cy < f.bottom;
  };
  onTap(t, (cx, cy) => {
    if (!inside(cx, cy)) return;
    known = true;
    const near = bits.filter((b) => b !== target).sort((p, q) => Math.hypot(lying(p).x - cx, lying(p).y - cy) - Math.hypot(lying(q).x - cx, lying(q).y - cy) - (p.v - q.v) * 20)[0];
    fetch(near);
  }, inside);

  return {
    ball: (rest, info): BallPose => {
      const f = box();
      const k = size();
      const e = info.enter.length > 1 ? info.enter[1] : 0;
      if (step === "idle" && shows === 0 && !known) return rest;
      if (t.reduced || e > 0.02 || f.top > t.H || f.top < -40) return rest;
      const r = 25 * k;
      return { x: f.left + f.width * x, y: f.top - r + 2, r, look: { x: f.left + f.width * x, y: f.bottom } };
    },
    frame: (dt, info) => {
      const f = box();
      const k = size();
      const here = f.top < t.H - 120 && f.bottom > 80 && (info.enter[1] ?? 0) < 0.05;
      const fade = 1 - part(info.enter[1] ?? 0, [0, 0.28]);
      let busy = false;

      if (here && !known && !t.reduced && shows < 4 && (step === "idle" || step === "hold")) {
        own -= dt;
        busy = true;
        if (own <= 0) {
          const list = ["websites", "content", "advergaming", "social-media"];
          fetch(pick(list[shows]));
          shows++;
          own = 1.6;
        }
      }

      if (step !== "idle" && step !== "hold" && target) {
        busy = true;
        const d = { move: 0.5, down: 0.42, grab: 0.16, up: 0.5 }[step];
        clock = t.reduced ? 1 : clock + dt / d;
        const q = smooth(clamp01(clock));
        if (step === "move") x = lerp(fromX, reachX(target), q);
        if (step === "down") drop = q;
        if (step === "grab") grip = q;
        if (step === "up") {
          drop = 1 - q;
          target.lift = q;
        }
        if (clock >= 1) {
          clock = 0;
          if (step === "move") step = "down";
          else if (step === "down") step = "grab";
          else if (step === "grab") step = "up";
          else {
            step = "hold";
            caught++;
            t.score(caught);
            if (next) {
              const b = next;
              next = null;
              fetch(b);
            }
          }
        }
        if (step === "move" && grip > 0) grip = Math.max(0, grip - dt / 0.15);
      }

      const cx = f.left + f.width * x;
      const top = rail();
      const low = target ? lying(target).y - (target.h / 2) * k * 0.7 : f.bottom - 100 * k;
      const hang = top + 46 * k;
      const y = lerp(hang, Math.max(hang, low - 26 * k), drop);

      g.clear();
      claw.clear();
      if (fade > 0 && f.top < t.H && f.bottom > 0) {
        slab(g, f.left, f.top, f.width, f.height, 28).fill({ color: PINE, alpha: fade });
        slab(g, f.left + 20, top - 5, f.width - 40, 10, 5).fill({ color: PAPER, alpha: 0.9 * fade });
        // Cable, carriage and three fingers.
        slab(claw, cx - 26 * k, top - 12 * k, 52 * k, 24 * k, 8).fill({ color: SUN, alpha: fade });
        claw.moveTo(cx, top + 10 * k).lineTo(cx, y).stroke({ width: 5 * k, color: PAPER, alpha: fade });
        disc(claw, cx, y, 13 * k, 40).fill({ color: FIRE, alpha: fade });
        const open = lerp(34, 19, grip) * k;
        for (const side of [-1, 1]) claw.moveTo(cx + side * 8 * k, y + 6 * k).lineTo(cx + side * open, y + 24 * k).lineTo(cx + side * (open - 11 * k), y + 46 * k);
        claw.stroke({ width: 7 * k, color: FIRE, alpha: fade, cap: "round", join: "round" });
      }

      falling = falling.filter((b) => {
        b.lift = Math.max(0, b.lift - dt / 0.3);
        busy = true;
        return b.lift > 0;
      });
      for (const b of bits) {
        const l = lying(b);
        const held = b === target && b.lift > 0;
        const up = hang + 34 * k + (b.h / 2) * k * 0.8;
        b.s.position.set(held ? lerp(l.x, cx, clamp01(b.lift * 3)) : l.x, held || b.lift > 0 ? lerp(l.y, up, b.lift) : l.y);
        b.s.rotation = lerp(b.a, 0, b.lift);
        b.s.scale.set(k * 0.94);
        b.s.zIndex = held ? 99 : bits.indexOf(b);
        b.s.alpha = fade;
        b.s.visible = fade > 0;
      }
      return busy;
    },
  };
}
