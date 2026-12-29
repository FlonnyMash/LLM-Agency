import { Graphics } from "pixi.js";
import { arc, clamp, clamp01, lerp, part, slab, smooth, type Vec } from "./core";
import { PAPER, ROSE, SUN, BLUE, PINE, FIRE } from "./pieces";
import { onTap, through } from "./runner";
import type { Play, Pose, Tools } from "./sub";

/**
 * Hosting and search: a loading bar is stuck at 99 percent. The dot runs along it and rams the end,
 * twice on its own, then with every tap, until the bar goes through.
 * Below, a gauge fills quarter by quarter and the dot is its needle.
 */

export function create(t: Tools): Play {
  const bar = t.one("bar");
  const text = t.one("pct");
  const gauge = t.one("gauge");
  const gaugeSec = gauge.closest<HTMLElement>("[data-sec]")!;
  const steps = t.all("step");

  const g = new Graphics();
  t.under.addChild(g);

  type State = "load" | "stuck" | "done";
  let state: State = t.reduced ? "stuck" : "load";
  let pct = t.reduced ? 99 : 0;
  let clock = 0;
  let loaded = 0;
  let queue = 0;
  let own = 0.7;
  let shows = 0;
  let known = false;

  // The dot: 0 in the headline, 1 on the bar.
  let join = 0;
  let ram = 1;
  let hitDone = true;
  let shake = 0;
  let said = "";

  /** 99 percent is drawn with a gap you can see. */
  const reach = (p: number) => (p <= 99 ? (p / 99) * 0.9 : 0.9 + (p - 99) * 0.1);
  const box = () => bar.getBoundingClientRect();
  const rad = () => clamp(box().height * 0.42, 17, 34);
  const front = () => {
    const b = box();
    return b.left + b.width * reach(pct);
  };
  /** Where the dot stands: on top of the bar, a run-up away from the end. */
  const stand = (): Vec => {
    const b = box();
    return { x: Math.max(b.left + rad() * 2, front() - clamp(b.width * 0.2, 90, 250)), y: b.top - rad() };
  };
  const over = (x: number, y: number) => {
    const b = box();
    return x > b.left - 20 && x < b.right + 20 && y > b.top - rad() * 2.6 && y < b.bottom + 24;
  };
  onTap(t, (x, y) => {
    if (!over(x, y)) return;
    known = true;
    if (state === "stuck") queue = Math.min(4, queue + 1);
  }, over);

  let shown = -1;
  let hop = 1;

  return {
    station: (i): Pose | null => {
      if (i !== 1) return null;
      const b = gauge.getBoundingClientRect();
      const R = b.width / 2;
      const r = clamp(R * 0.075, 13, 28);
      const a = Math.PI * (1 + clamp01(through(gaugeSec, t.H) * 1.12));
      const d = R + r + 2 + (t.reduced ? 0 : Math.sin(clamp01(hop) * Math.PI) * 18);
      return { x: b.left + R + Math.cos(a) * d, y: b.bottom + Math.sin(a) * d, r };
    },
    ball: (rest): Pose => {
      if (join <= 0) return rest;
      const s = stand();
      let p = s;
      if (ram < 1) {
        // Run up, jump at the end of the bar, bounce back.
        const end = { x: front() + rad() * 0.2, y: box().top - rad() * 0.7 };
        const k = ram < 0.45 ? Math.pow(ram / 0.45, 2) : 1 - smooth((ram - 0.45) / 0.55);
        p = ram < 0.45 ? { x: lerp(s.x, end.x, k), y: lerp(s.y, end.y, k) } : arc(end, s, 1 - k, 54);
      }
      return { ...arc(rest, p, smooth(join), 90), r: lerp(rest.r, rad(), join) };
    },
    frame: (dt, info) => {
      const b = box();
      const here = info.enter[1] < 0.05 && b.top < t.H + 40;
      const fade = 1 - part(info.enter[1], [0, 0.28]);
      let busy = false;

      if (state === "load") {
        clock += dt / 1.5;
        pct = Math.min(99, 99 * (1 - Math.pow(1 - clamp01(clock), 3)));
        busy = true;
        if (clock >= 1) {
          state = "stuck";
          pct = 99;
        }
      } else if (state === "done") {
        clock += dt;
        busy = true;
        if (clock > 2.2 && here) {
          state = "load";
          clock = 0;
          pct = 0;
        }
      }

      const goal = here && !t.reduced && state !== "load" && (known || shows < 3) ? 1 : join > 0 && here && state === "load" ? 1 : here && known ? 1 : 0;
      if (join !== goal) {
        join = goal ? Math.min(1, join + dt / 0.7) : Math.max(0, join - dt / 0.5);
        busy = true;
      }
      if (state === "stuck" && !known && !t.reduced && here && shows < 3) {
        own -= dt;
        busy = true;
        if (own <= 0) {
          if (shows < 2) queue++;
          shows++;
          own = 2.1;
        }
      }
      if (state === "stuck" && queue > 0 && ram >= 1 && (join >= 1 || t.reduced)) {
        queue--;
        ram = 0;
        hitDone = false;
      }
      if (ram < 1) {
        ram = Math.min(1, ram + dt / (t.reduced ? 0.05 : 0.72));
        busy = true;
        if (!hitDone && ram >= 0.45) {
          hitDone = true;
          pct = Math.min(100, pct + 0.2);
          shake = 1;
          if (pct >= 99.99) {
            pct = 100;
            state = "done";
            clock = 0;
            queue = 0;
            loaded++;
            t.score(loaded);
            t.confetti(b.right - 20, b.top, 24);
          }
        }
      }
      if (shake > 0.01) {
        shake *= Math.exp(-dt * 8);
        busy = true;
      } else shake = 0;

      const words = state === "done" ? "Geladen!" : state === "load" ? `${Math.round(pct)} %` : `${pct.toFixed(1).replace(".", ",")} %`;
      if (words !== said) text.textContent = said = words;

      g.clear();
      if (fade > 0 && b.top < t.H && b.bottom > 0) {
        const dx = Math.sin(shake * 26) * shake * 7;
        const R = b.height / 2;
        slab(g, b.left, b.top, b.width, b.height, R).fill({ color: PAPER, alpha: 0.16 * fade });
        const w = Math.max(b.height, b.width * reach(pct) + dx);
        slab(g, b.left, b.top, Math.min(w, b.width), b.height, R).fill({ color: state === "done" ? ROSE : SUN, alpha: fade });
      }

      // The gauge: four quarters, one per step.
      const q = Math.min(part(info.enter[1], [0.55, 0.8]), 1 - part(info.enter[2], [0, 0.28]));
      const tr = clamp01(through(gaugeSec, t.H) * 1.12);
      const n = clamp(Math.floor(tr * 4 - 0.001), 0, 3);
      if (n !== shown) {
        shown = n;
        hop = 0;
        steps.forEach((s, i) => {
          s.setAttribute("data-on", String(i <= n));
          s.setAttribute("data-now", String(i === n));
        });
      }
      if (hop < 1) {
        hop = Math.min(1, hop + dt / 0.4);
        busy = true;
      }
      if (q > 0) {
        const c = gauge.getBoundingClientRect();
        const R = c.width / 2;
        const w = R * 0.2;
        const gap = 0.022;
        [BLUE, PAPER, FIRE, PINE].forEach((color, i) => {
          const a0 = Math.PI * (1 + i / 4) + gap;
          const a1 = Math.PI * (1 + (i + 1) / 4) - gap;
          const ring = (from: number, to: number, alpha: number) => {
            if (to <= from) return;
            const x = c.left + R;
            const y = c.bottom;
            g.moveTo(x + Math.cos(from) * (R - w / 2), y + Math.sin(from) * (R - w / 2)).arc(x, y, R - w / 2, from, to).stroke({ width: w, color, alpha: alpha * q });
          };
          ring(a0, a1, 0.2);
          ring(a0, lerp(a0, a1, clamp01(tr * 4 - i)), 1);
        });
      }
      return busy;
    },
  };
}
