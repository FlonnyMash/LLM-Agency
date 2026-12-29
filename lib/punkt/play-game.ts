import { Graphics, Sprite } from "pixi.js";
import { arc, back, clamp, clamp01, lerp, part, slab, slot, smooth, type Vec } from "./core";
import { FIRE, PINE, SUN, WHITE } from "./pieces";
import { onTap, through } from "./runner";
import type { Play, Pose, Tools } from "./sub";

/**
 * Promotional games: a real one. The dot runs along the floor and catches what falls, twenty seconds
 * long. Mouse, finger, tap or arrow keys. Before the start it plays a little by itself.
 * Below, the four steps are a flight of stairs that the dot jumps up.
 */

type Drop = { s: Sprite; good: boolean; x: number; y: number; v: number; rot: number; vr: number };
const SECONDS = 20;

export function create(t: Tools): Play {
  const field = t.one("field");
  const button = t.one("start");
  const state = t.one("state");
  const stairs = t.one("stairs");
  const stairSec = stairs.closest<HTMLElement>("[data-sec]")!;
  const treads = [...stairs.children] as HTMLElement[];
  const refPerch = t.one("perch");

  const panel = new Graphics();
  t.under.addChild(panel);
  const good = t.bake(58, 58, (b) => { b.rect(0, 0, 54, 54, 14, SUN); b.rect(0, 0, 9, 25, 3, PINE); });
  const bad = t.bake(58, 58, (b) => { b.rect(0, 0, 54, 54, 14, FIRE); b.line([-10, -10, 10, 10], 6, WHITE); b.line([10, -10, -10, 10], 6, WHITE); });

  let mode: "demo" | "off" | "play" = t.reduced ? "off" : "demo";
  let left = 0;
  let demo = 11;
  let points = 0;
  let best = 0;
  let drops: Drop[] = [];
  let spawn = 0.5;
  let x = 0.5; // 0..1 across the floor
  let want = 0.5;
  let join = 0;
  let ouch = 0;
  let jump = 1;
  const keys = { l: false, r: false };

  const box = () => field.getBoundingClientRect();
  const size = () => clamp(box().width / 480, 0.66, 1.15);
  const rad = () => 27 * size();
  const floor = () => box().bottom - 16 * size() - rad();
  const px = (u: number) => {
    const b = box();
    return lerp(b.left + rad() + 8, b.right - rad() - 8, u);
  };
  const toU = (cx: number) => {
    const b = box();
    return clamp01((cx - b.left - rad() - 8) / Math.max(1, b.width - rad() * 2 - 16));
  };
  const inside = (cx: number, cy: number) => {
    const b = box();
    return cx > b.left && cx < b.right && cy > b.top && cy < b.bottom;
  };

  const say = () => {
    const words = mode === "play" ? `${points} ${points === 1 ? "Punkt" : "Punkte"}, noch ${Math.ceil(left)} Sekunden` : best > 0 ? `${points} ${points === 1 ? "Punkt" : "Punkte"}. Ihr Bestwert: ${best}` : "20 Sekunden. Gelb fangen, Orange ausweichen.";
    if (state.textContent !== words) state.textContent = words;
  };
  say();
  const clear = () => {
    drops.forEach((d) => d.s.destroy());
    drops = [];
  };
  const start = () => {
    clear();
    mode = "play";
    left = SECONDS;
    points = 0;
    spawn = 0.3;
    t.score(0);
    button.textContent = "Spiel läuft";
    t.wake();
    // On a phone the button can sit above the field: bring the field into view.
    const b = box();
    if (b.bottom > t.H || b.top < 0) window.scrollBy({ top: b.bottom - t.H + 16, behavior: t.reduced ? "auto" : "smooth" });
  };
  const finish = () => {
    mode = "off";
    clear();
    best = Math.max(best, points);
    button.textContent = "Nochmal";
    const b = box();
    t.confetti(b.left + b.width / 2, b.top + b.height * 0.5, 30);
    say();
  };

  const o = { signal: t.signal };
  button.addEventListener("click", () => {
    if (mode !== "play") start();
  }, o);
  // Sideways a finger steers, up and down it still scrolls the page.
  t.canvas.style.touchAction = "pan-y";
  onTap(t, (cx, cy) => {
    if (inside(cx, cy) && mode === "play") want = toU(cx);
  });
  window.addEventListener("pointermove", (e) => {
    if (mode === "play" && inside(e.clientX, e.clientY)) want = toU(e.clientX);
  }, { passive: true, signal: t.signal });
  window.addEventListener("keydown", (e) => {
    if (mode !== "play") return;
    if (e.key === "ArrowLeft") keys.l = true;
    else if (e.key === "ArrowRight") keys.r = true;
    else return;
    e.preventDefault();
  }, o);
  window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft") keys.l = false;
    if (e.key === "ArrowRight") keys.r = false;
  }, o);

  const on = (i: number): Vec => {
    const r = treads[i].getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top };
  };
  let shown = -1;

  return {
    station: (i): Pose | null => {
      if (i === 1) return slot(refPerch);
      if (i !== 2 || t.phone) return null;
      const r = clamp(t.H * 0.04, 22, 36);
      const f = through(stairSec, t.H) * (treads.length - 1);
      const n = Math.min(treads.length - 2, Math.floor(f));
      const k = t.reduced ? Math.round(f - n) : part(f - n, [0.2, 0.75]);
      const p = arc(on(n), on(n + 1), smooth(k), 110);
      return { x: p.x, y: p.y - r, r };
    },
    ball: (rest): Pose => {
      if (join <= 0) return rest;
      const p = { x: px(x) + Math.sin(ouch * 30) * ouch * 8, y: floor() - Math.sin(clamp01(jump) * Math.PI) * 26 * size() };
      return { ...arc(rest, p, smooth(join), 60), r: lerp(rest.r, rad(), join) };
    },
    frame: (dt, info) => {
      const b = box();
      const here = info.enter[1] < 0.12 && b.top < t.H - 90;
      const fade = 1 - part(info.enter[1], [0, 0.28]);
      const k = size();
      let busy = false;

      if (mode === "demo" && here) {
        demo -= dt;
        if (demo <= 0) {
          mode = "off";
          clear();
        }
      }
      if (mode === "play") {
        if (here) left -= dt;
        if (left <= 0) finish();
        else say();
      }
      const active = here && mode !== "off";
      const goal = active || (mode === "off" && best > 0 && here) ? 1 : 0;
      if (join !== goal) {
        join = goal ? Math.min(1, join + dt / 0.6) : Math.max(0, join - dt / 0.5);
        busy = true;
      }

      if (active && join > 0.9) {
        busy = true;
        const pace = mode === "play" ? 1 + (1 - left / SECONDS) * 0.75 : 0.8;
        spawn -= dt * pace;
        if (spawn <= 0) {
          const ok = Math.random() > 0.27;
          const s = new Sprite(ok ? good : bad);
          s.anchor.set(0.5);
          t.under.addChild(s);
          drops.push({ s, good: ok, x: Math.random(), y: 0, v: (230 + Math.random() * 90) * pace * k, rot: (Math.random() - 0.5) * 0.7, vr: (Math.random() - 0.5) * 2.4 });
          spawn = mode === "play" ? 0.46 : 0.75;
        }
        if (mode === "demo") {
          // It watches the next good one and keeps away from the others.
          const near = drops.filter((d) => d.good).sort((p, q) => q.y - p.y)[0];
          if (near) want = near.x;
        }
        const run = (keys.r ? 1 : 0) - (keys.l ? 1 : 0);
        if (run) want = clamp01(x + run * 0.16);
        x += (want - x) * (1 - Math.exp(-dt * (mode === "demo" ? 6 : 14)));
      }
      const by = floor();
      const bx = px(x);
      drops = drops.filter((d) => {
        if (!here) {
          d.s.visible = false;
          return true;
        }
        if (mode !== "off" || d.y > 0) d.y += d.v * dt;
        d.rot += d.vr * dt;
        const X = px(d.x);
        const Y = b.top + 36 * k + d.y;
        if (Math.hypot(X - bx, Y - by) < rad() + 25 * k) {
          if (d.good) {
            points++;
            jump = 0;
            t.plusOne(X, Y - 34, true);
          } else {
            points = Math.max(0, points - 1);
            ouch = 1;
          }
          t.score(points);
          d.s.destroy();
          return false;
        }
        if (Y > b.bottom - 24 * k) {
          d.s.destroy();
          return false;
        }
        d.s.visible = fade > 0;
        d.s.position.set(X, Y);
        d.s.rotation = d.rot;
        d.s.scale.set(k * clamp(back(clamp01(d.y / (60 * k))), 0, 1.15));
        d.s.alpha = fade * clamp01((b.bottom - 24 * k - Y) / 30);
        return true;
      });
      if (jump < 1) {
        jump = Math.min(1, jump + dt / 0.28);
        busy = true;
      }
      if (ouch > 0.01) {
        ouch *= Math.exp(-dt * 6);
        busy = true;
      } else ouch = 0;

      panel.clear();
      if (fade > 0 && b.top < t.H) {
        slab(panel, b.left, b.top, b.width, b.height, 28).fill({ color: PINE, alpha: fade });
        slab(panel, b.left + 18, b.bottom - 16 * k, b.width - 36, 5, 2.5).fill({ color: WHITE, alpha: 0.4 * fade });
        if (mode === "play") slab(panel, b.left + 18, b.top + 14, (b.width - 36) * clamp01(left / SECONDS), 7, 3.5).fill({ color: SUN, alpha: fade });
      }

      const n = t.phone ? 3 : Math.round(through(stairSec, t.H) * (treads.length - 1));
      if (n !== shown) {
        shown = n;
        treads.forEach((e, i) => e.setAttribute("data-on", String(i <= n)));
      }
      return busy;
    },
  };
}
