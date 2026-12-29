import { arc, clamp, clamp01, lerp, makeDot, part, slot, smooth, type Vec } from "./core";
import { BLUE, PINE } from "./pieces";
import { onTap } from "./runner";
import type { Play, Pose, Tools } from "./sub";

/** About us: Lisa and Luca throw the full stop back and forth. A tap on one of them starts another round. */

export function create(t: Tools): Play {
  const seats = t.all("head");
  const perch = t.one("perch");
  const heads = [PINE, BLUE].map((c) => {
    const d = makeDot();
    d.body.tint = c;
    t.under.addChild(d.dot);
    return { ...d, look: { x: 0, y: 0 }, bump: 0 };
  });

  // -1: the dot is in the headline, 0 and 1: with Lisa, with Luca.
  let holder = -1;
  let from = -1;
  let to = -1;
  let clock = 1;
  let rounds = t.reduced ? 0 : 7;
  let wait = 1.9;
  let passes = 0;
  let blink = 2;
  let ball: Vec = { x: 0, y: 0 };

  const head = (i: number) => slot(seats[i]);
  const rad = () => clamp(head(0).r * 0.2, 15, 34);
  /** On top of a head. */
  const on = (i: number, rest: Pose): Vec => {
    if (i < 0) return rest;
    const h = head(i);
    return { x: h.x, y: h.y - h.r - rad() };
  };
  const throwTo = (i: number) => {
    from = holder;
    to = i;
    clock = 0;
    if (from >= 0) heads[from].bump = 1;
  };
  const hit = (x: number, y: number) => seats.findIndex((_, i) => Math.hypot(x - head(i).x, y - head(i).y) < head(i).r);
  onTap(t, (x, y) => {
    const i = hit(x, y);
    if (i < 0) return;
    rounds = Math.max(rounds, 6);
    wait = 0;
    heads[i].bump = 1;
  }, (x, y) => hit(x, y) >= 0);

  return {
    station: (i): Pose | null => (i === 1 ? slot(perch) : null),
    ball: (rest, info): Pose => {
      if (info.enter[1] > 0.02 || (holder < 0 && clock >= 1)) return rest;
      const r = rad();
      const a = on(from, rest);
      const b = on(to, rest);
      if (clock < 1) {
        const far = Math.abs(a.x - b.x) + Math.abs(a.y - b.y) * 0.4;
        return { ...arc(a, b, clock, clamp(far * 0.42, 90, 260)), r: lerp(from < 0 ? rest.r : r, to < 0 ? rest.r : r, clock) };
      }
      return { ...on(holder, rest), r };
    },
    frame: (dt, info) => {
      const here = info.enter[1] <= 0.02;
      const fade = 1 - part(info.enter[1], [0, 0.28]);
      let busy = false;
      if (!here) {
        holder = to = from = -1;
        clock = 1;
      } else if (clock < 1) {
        busy = true;
        clock = Math.min(1, clock + dt / 0.72);
        if (clock >= 1) {
          holder = to;
          wait = 0.16;
          if (to >= 0) {
            heads[to].bump = 1;
            if (from >= 0) t.score(++passes);
          }
        }
      } else if (rounds > 0) {
        busy = true;
        wait -= dt;
        if (wait <= 0) {
          rounds--;
          throwTo(holder < 0 ? 0 : 1 - holder);
        }
      } else if (holder >= 0) {
        // Enough: the dot goes back to where it belongs.
        busy = true;
        wait -= dt;
        if (wait <= 0) throwTo(-1);
      }

      const rest = info.rest;
      const goal = clock < 1 ? arc(on(from, rest), on(to, rest), smooth(clock), 150) : holder >= 0 ? on(holder, rest) : t.pointer ?? rest;
      ball = goal;
      blink -= dt;
      if (blink < 0) blink = 3 + Math.random() * 3;
      if (blink < 0.16) busy = true;
      heads.forEach((h, i) => {
        const s = head(i);
        const dx = ball.x - s.x;
        const dy = ball.y - s.y;
        const d = Math.max(60, Math.hypot(dx, dy));
        const lx = h.look.x + (dx / d - h.look.x) * Math.min(1, dt * 12);
        const ly = h.look.y + (dy / d - h.look.y) * Math.min(1, dt * 12);
        if (Math.hypot(lx - h.look.x, ly - h.look.y) > 0.002) busy = true;
        h.look = { x: lx, y: ly };
        h.bump *= Math.exp(-dt * 8);
        if (h.bump > 0.01) busy = true;
        const q = clamp01(h.bump);
        h.dot.position.set(s.x, s.y + s.r * q * 0.09);
        h.dot.scale.set((s.r / 100) * (1 + q * 0.07), (s.r / 100) * (1 - q * 0.1));
        h.dot.alpha = fade;
        h.dot.visible = fade > 0;
        h.eye.position.set(lx * 34, ly * 34);
        h.pupil.position.set(lx * 21, ly * 21);
        h.eye.scale.y = blink < 0.16 && i === (passes % 2) && !t.reduced ? 0.12 : 1;
      });
      return busy;
    },
  };
}
