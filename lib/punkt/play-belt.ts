import { Graphics, Sprite } from "pixi.js";
import { arc, clamp, clamp01, lerp, makeDot, part, slab, smooth, type Vec } from "./core";
import { FIRE, PAPER, PINE, ROSE, SUN, WHITE, type Brush } from "./pieces";
import type { Play, Pose, Tools } from "./sub";

/**
 * AI and apps: slips of paper come along on a belt. By hand you tap each one into its tray and
 * soon fall behind. Flip the switch and three small dots do it, while the big one dozes off.
 * Below, the four steps ride past on a second belt.
 */

type Kind = 0 | 1 | 2;
type Slip = { s: Sprite; kind: Kind; x: number; state: "belt" | "tray" | "lost"; t: number; from: Vec; vy: number; rot: number };

const COLORS = [WHITE, SUN, FIRE];
const LABELS = ["Anfrage", "Rechnung", "Termin"];
const SW = 124;
const SH = 78;

export function create(t: Tools): Play {
  const belt = t.one("belt");
  const trays = t.all("tray");
  const auto = t.one("auto");
  const stop = t.one("stop");
  const count = t.one("count");
  const track = t.one("track");
  const trackSec = track.closest<HTMLElement>("[data-sec]")!;
  const cards = [...track.children] as HTMLElement[];

  const draw = (kind: Kind) => (b: Brush) => {
    b.shadowRect(SW, SH, 10);
    b.rect(0, 0, SW, SH, 10, COLORS[kind]);
    b.text(LABELS[kind], 0, -18, 18, PINE, { weight: "600" });
    if (kind === 0) [8, 21].forEach((y, i) => b.rect(i ? -14 : 0, y, i ? 62 : 90, 6, 3, PINE, 0.3));
    if (kind === 1) [[-26, 46, 0.3], [32, 26, 0.9]].forEach(([x, w, a]) => b.rect(x, 14, w, 8, 4, PINE, a));
    if (kind === 2) for (let i = 0; i < 5; i++) b.rect(-36 + i * 18, 14, 12, 12, 3, i === 3 ? WHITE : PINE, i === 3 ? 1 : 0.35);
  };
  const tex = ([0, 1, 2] as Kind[]).map((k) => t.bake(SW, SH, draw(k)));

  const lane = new Graphics();
  t.under.addChild(lane);
  const workers = trays.map(() => {
    const d = makeDot();
    d.body.tint = ROSE;
    d.dot.visible = false;
    t.over.addChild(d.dot);
    return { ...d, hop: 1, show: 0 };
  });

  let slips: Slip[] = [];
  let on = false;
  let halted = t.reduced;
  let roll = 0;
  let next = 40;
  let turn = 0;
  let sorted = 0;
  let lost = 0;
  let said = "";
  const ORDER: Kind[] = [0, 2, 1, 0, 1, 2, 0, 0, 2, 1];

  const scale = () => (t.phone ? 0.74 : clamp(t.H / 860, 0.82, 1.1));
  const tray = (k: number) => {
    const r = trays[k].getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + 6 };
  };
  const say = () => {
    const text = `${sorted} sortiert, ${lost} liegen geblieben`;
    if (text !== said) count.textContent = said = text;
    t.score(sorted);
  };
  const toTray = (s: Slip) => {
    s.state = "tray";
    s.t = 0;
    s.from = { x: s.s.x, y: s.s.y };
  };
  const hit = (x: number, y: number) => {
    const k = scale();
    // The nearest slip under the finger, with a little grace.
    return slips.filter((s) => s.state === "belt" && Math.abs(s.s.x - x) < (SW / 2) * k + 10 && Math.abs(s.s.y - y) < (SH / 2) * k + 14).sort((a, b) => Math.abs(a.s.x - x) - Math.abs(b.s.x - x))[0];
  };

  const o = { signal: t.signal };
  let down: Vec | null = null;
  t.canvas.addEventListener("pointerdown", (e) => {
    down = { x: e.clientX, y: e.clientY };
    if (e.pointerType === "touch") return;
    const s = hit(e.clientX, e.clientY);
    if (s) toTray(s);
  }, o);
  t.canvas.addEventListener("pointerup", (e) => {
    if (e.pointerType !== "touch" || !down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) return;
    const s = hit(e.clientX, e.clientY);
    if (s) toTray(s);
  }, o);
  window.addEventListener("pointermove", (e) => {
    if (e.target === t.canvas && e.pointerType !== "touch") t.canvas.style.cursor = hit(e.clientX, e.clientY) ? "pointer" : "default";
  }, { passive: true, signal: t.signal });
  const setHalt = (v: boolean) => {
    halted = v;
    stop.textContent = v ? "Band starten" : "Band anhalten";
    t.wake();
  };
  setHalt(halted);
  stop.addEventListener("click", () => setHalt(!halted), o);
  auto.addEventListener("click", () => {
    on = !on;
    auto.setAttribute("aria-checked", String(on));
    if (on && halted) setHalt(false);
    t.wake();
  }, o);

  const trackT = () => {
    const r = trackSec.getBoundingClientRect();
    return clamp01(-r.top / Math.max(1, r.height - t.H));
  };
  let shift = 0;

  return {
    station: (i): Pose | null => {
      if (i !== 1 || t.phone) return null;
      // It rides on the cards and hops over to the next one as they pass.
      const rad = clamp(t.H * 0.04, 24, 38);
      const f = trackT() * (cards.length - 1);
      const n = Math.min(cards.length - 2, Math.floor(f));
      const on = (c: HTMLElement) => {
        const r = c.getBoundingClientRect();
        return { x: r.left + r.width * 0.78, y: r.top - rad };
      };
      const k = t.reduced ? Math.round(f - n) : part(f - n, [0.25, 0.75]);
      return { ...arc(on(cards[n]), on(cards[n + 1]), smooth(k), 90), r: rad };
    },
    ball: (rest, info) => {
      if (info.enter[1] > 0.02) return rest;
      const first = slips.find((s) => s.state === "belt" && s.s.x > 0);
      if (on) return { ...rest, lid: 1, look: { x: rest.x, y: rest.y + 60 } };
      return first ? { ...rest, look: { x: first.s.x, y: first.s.y } } : rest;
    },
    frame: (dt, info) => {
      const b = belt.getBoundingClientRect();
      const k = scale();
      const visible = b.top < t.H + 60 && b.bottom > -80 && info.enter[1] < 0.75;
      const run = visible && !halted;
      const v = run ? (on ? 250 : t.phone ? 74 : 118) * (t.phone && on ? 0.7 : 1) : 0;
      const a = 1 - part(info.enter[1], [0, 0.28]);
      lane.clear();

      if (run) {
        roll += v * dt;
        next -= v * dt;
        if (next <= 0) {
          const kind = ORDER[turn++ % ORDER.length];
          const s = new Sprite(tex[kind]);
          s.anchor.set(0.5);
          t.under.addChild(s);
          slips.push({ s, kind, x: -SW, state: "belt", t: 0, from: { x: 0, y: 0 }, vy: 0, rot: (Math.random() - 0.5) * 0.12 });
          next = (on ? 200 : 176) * k;
        }
      }

      if (visible) {
        const y = b.top;
        slab(lane, -40, y, t.W + 80, b.height, b.height / 2).fill({ color: PINE, alpha: a });
        const gap = 46;
        for (let x = (roll % gap) - gap; x < t.W + gap; x += gap) lane.circle(x, y + b.height / 2, 5).fill({ color: PAPER, alpha: 0.5 * a });
      }

      const wx = trays.map((_, i) => tray(i).x);
      slips = slips.filter((s) => {
        if (s.state === "belt") {
          s.x += v * dt;
          s.s.position.set(s.x, b.top - (SH / 2) * k + 5);
          s.s.rotation = s.rot;
          s.s.scale.set(k);
          if (on && s.x >= wx[s.kind] && s.x < wx[s.kind] + 60) {
            workers[s.kind].hop = 0;
            toTray(s);
          } else if (s.x > t.W + SW * 0.35) {
            s.state = "lost";
            lost++;
            say();
          }
        } else if (s.state === "tray") {
          s.t = Math.min(1, s.t + dt / (on ? 0.36 : 0.5));
          const goal = tray(s.kind);
          const p = arc(s.from, goal, smooth(s.t), 70);
          s.s.position.set(p.x, p.y);
          s.s.rotation = lerp(s.rot, 0, s.t);
          s.s.scale.set(k * lerp(1, 0.5, s.t));
          if (s.t >= 1) {
            sorted++;
            say();
            if (!on || sorted % 5 === 0) t.plusOne(goal.x, goal.y - 26, true);
            s.s.destroy();
            return false;
          }
        } else {
          s.s.destroy();
          return false;
        }
        s.s.alpha = a;
        s.s.visible = visible;
        return true;
      });

      // The helpers wait above the belt, each over its tray, and duck when their slip arrives.
      let hopping = false;
      workers.forEach((w, i) => {
        w.show = clamp01(w.show + (on ? dt : -dt) / 0.35);
        if (w.hop < 1) w.hop = Math.min(1, w.hop + dt / 0.34);
        if ((w.show > 0 && w.show < 1) || w.hop < 1) hopping = true;
        w.dot.visible = visible && w.show > 0 && a > 0;
        const r = (t.phone ? 15 : 24) * w.show;
        const y = b.top - SH * k - r - 16 + Math.sin(w.hop * Math.PI) * 26;
        w.dot.position.set(wx[i], y);
        w.dot.scale.set(r / 100);
        w.dot.alpha = a;
        w.eye.position.set(-26, 24);
        w.pupil.position.set(-14, 14);
      });

      // Second belt: the steps.
      const tr = trackT();
      if (!t.phone) {
        const room = Math.max(0, track.offsetWidth - t.W);
        const goal = -room * (t.reduced ? Math.round(tr * 3) / 3 : tr);
        if (Math.abs(goal - shift) > 0.3) {
          shift = goal;
          track.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;
        }
        const r = trackSec.querySelector<HTMLElement>('[data-p="rail"]')!.getBoundingClientRect();
        const q = Math.min(part(info.enter[1], [0.55, 0.8]), 1 - part(info.enter[2], [0, 0.28]));
        if (q > 0 && r.top < t.H) {
          slab(lane, -40, r.top, t.W + 80, r.height, r.height / 2).fill({ color: PINE, alpha: q });
          const gap = 46;
          for (let x = (((shift % gap) + gap) % gap) - gap; x < t.W + gap; x += gap) lane.circle(x, r.top + r.height / 2, 5).fill({ color: PAPER, alpha: 0.5 * q });
        }
      } else if (shift) {
        shift = 0;
        track.style.transform = "";
      }
      cards.forEach((c, i) => c.setAttribute("data-on", String(t.phone || tr >= i / cards.length - 0.05)));
      return (run && visible) || hopping || slips.some((s) => s.state === "tray");
    },
  };
}
