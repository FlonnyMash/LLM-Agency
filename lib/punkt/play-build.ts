import { Graphics, Sprite, type Texture } from "pixi.js";
import { arc, back, clamp, clamp01, lerp, part, slab, slot, smooth, type Vec } from "./core";
import { BLUE, FIRE, PAPER, PINE, ROSE, SUN, WHITE, type Brush } from "./pieces";
import { makeRunner, onTap, through } from "./runner";
import type { Play, Pose, Tools } from "./sub";

/**
 * Websites: a page lies around in parts. Tap a part and it jumps into its place; the first two show
 * how it goes. When all are in, the page is online for a moment and falls apart again.
 * Below, a page in a browser grows from sketch to finished along with the four steps.
 */

const FW = 460;
const FH = 340;
const BAR = 38;
type Part = { w: number; h: number; x: number; y: number; out: Vec & { a: number }; far: Vec & { a: number }; draw: (b: Brush) => void };
/** x, y: place in the page, from its middle. out: where it lies on a wide field, far: on a phone (0..1 of the field). */
const PARTS: Part[] = [
  { w: 420, h: 34, x: 0, y: -102, out: { x: 0.5, y: 0.94, a: -0.06 }, far: { x: 0.5, y: 0.96, a: 0.03 }, draw: (b) => { b.card(420, 34, 9, WHITE); b.circle(-190, 0, 8, FIRE); [90, 130, 170].forEach((x) => b.rect(x, 0, 28, 6, 3, PINE)); } },
  { w: 206, h: 74, x: -107, y: -36, out: { x: 0.2, y: 0.72, a: 0.16 }, far: { x: 0.24, y: 0.7, a: -0.1 }, draw: (b) => { b.card(206, 74, 10, WHITE); b.rect(-10, -15, 158, 18, 5, PINE); b.rect(-34, 14, 110, 18, 5, PINE); } },
  { w: 206, h: 52, x: -107, y: 38, out: { x: 0.8, y: 0.68, a: -0.2 }, far: { x: 0.76, y: 0.66, a: 0.12 }, draw: (b) => { b.card(206, 52, 10, WHITE); [-13, 0, 13].forEach((y, i) => b.rect(i === 2 ? -30 : 0, y, i === 2 ? 110 : 170, 6, 3, PINE, 0.45)); } },
  { w: 138, h: 46, x: -141, y: 100, out: { x: 0.24, y: 0.86, a: -0.22 }, far: { x: 0.2, y: 0.86, a: 0.1 }, draw: (b) => { b.card(138, 46, 23, BLUE); b.text("Anfragen", 0, 0, 18, WHITE, { weight: "600" }); } },
  { w: 200, h: 184, x: 109, y: 25, out: { x: 0.74, y: 0.83, a: 0.14 }, far: { x: 0.7, y: 0.82, a: -0.08 }, draw: (b) => { b.card(200, 184, 12, ROSE); b.circle(46, -38, 24, FIRE); b.poly([-100, 80, -100, 30, -46, -22, 6, 30, 32, 8, 100, 60, 100, 80], BLUE); b.rect(0, 80, 200, 24, 12, BLUE); } },
];

type Block = { d: Part; s: Sprite; q: number; to: 0 | 1; asked: boolean; from: number; wig: number };

export function create(t: Tools): Play {
  const field = t.one("field");
  const mock = t.one("mock");
  const mockSec = mock.closest<HTMLElement>("[data-sec]")!;
  const steps = t.all("step");
  const perch = t.one("perch");
  const run = makeRunner(0.24);

  const frame = new Graphics();
  t.under.addChild(frame);
  const label: Texture = t.bake(180, 26, (b) => b.text("ihre-firma.de", 0, 0, 16, PINE, { weight: "600" }));
  const url = new Sprite(label);
  url.anchor.set(0.5);
  t.under.addChild(url);
  const blocks: Block[] = PARTS.map((d) => {
    const s = new Sprite(t.bake(d.w, d.h, d.draw));
    s.anchor.set(0.5);
    t.under.addChild(s);
    return { d, s, q: 0, to: 0, asked: false, from: 0, wig: 0 };
  });

  const box = () => {
    const f = field.getBoundingClientRect();
    const k = Math.min(f.width / FW, (f.height * (t.phone ? 0.56 : 0.6)) / FH, 1.3);
    return { f, k, x: f.left + f.width / 2, y: f.top + (FH * k) / 2 };
  };
  const pose = (b: Block) => {
    const { f, k, x, y } = box();
    const o = t.phone ? b.d.far : b.d.out;
    const small = k * (t.phone ? 0.62 : 0.8);
    const lying = { x: f.left + o.x * f.width, y: f.top + o.y * f.height };
    const placed = { x: x + b.d.x * k, y: y + (b.d.y + BAR / 2) * k };
    const e = smooth(b.q);
    const p = arc(lying, placed, e, 60);
    return { ...p, s: lerp(small, k, e), a: lerp(o.a, 0, e) };
  };

  let placed = 0;
  let count = 0;
  let online = 0;
  let own = 2.8;
  let shows = 0;
  let known = false;
  let pop = 0;

  const put = (b: Block) => {
    b.asked = true;
    run.go({
      at: () => {
        const p = pose(b);
        return { x: p.x, y: p.y - (b.d.h * p.s) / 2 - 16 };
      },
      hit: () => {
        b.to = 1;
      },
      hold: t.reduced ? 0 : 0.34,
    });
  };
  const find = (x: number, y: number) => [...blocks].reverse().find((b) => {
    const p = pose(b);
    return !b.asked && online <= 0 && Math.abs(x - p.x) < (b.d.w * p.s) / 2 + 8 && Math.abs(y - p.y) < (b.d.h * p.s) / 2 + 8;
  });
  onTap(t, (x, y) => {
    const b = find(x, y);
    if (!b) return;
    known = true;
    put(b);
  }, (x, y) => Boolean(find(x, y)));

  const phase = () => (t.phone ? 3 : clamp(Math.floor(through(mockSec, t.H) * 4.2), 0, 3));
  let shown = -1;

  return {
    station: (i): Pose | null => {
      if (i !== 1) return null;
      const s = slot(perch);
      const m = mock.getBoundingClientRect();
      return { x: lerp(m.left + m.width * 0.12, m.right - m.width * 0.1, t.phone ? 0.8 : through(mockSec, t.H)), y: m.top - s.r, r: s.r };
    },
    ball: (rest) => run.pose(rest),
    frame: (dt, info) => {
      const here = info.enter[1] < 0.1;
      const fade = 1 - part(info.enter[1], [0, 0.28]);
      let busy = run.step(dt, info.rest);
      if (!here && run.waiting()) {
        run.reset();
        blocks.forEach((b) => (b.asked = b.to === 1));
      }

      if (here && !known && !t.reduced && shows < 2) {
        own -= dt;
        busy = true;
        if (own <= 0) {
          const b = blocks.find((x) => !x.asked);
          if (b) put(b);
          shows++;
          own = 1.9;
        }
      }
      for (const b of blocks) {
        const goal = b.to;
        if (b.q !== goal) {
          const before = b.q;
          b.q = t.reduced ? goal : clamp01(b.q + (goal ? dt / 0.34 : -dt / 0.5));
          busy = true;
          if (goal && b.q >= 1 && before < 1) {
            placed++;
            count++;
            t.score(count);
            const p = pose(b);
            t.plusOne(p.x, p.y - 20, false);
            if (placed === blocks.length) {
              online = 3.4;
              pop = 1;
              const { x, y } = box();
              t.confetti(x, y, 26);
            }
          }
        }
      }
      if (online > 0) {
        online -= dt;
        busy = true;
        if (online <= 0) {
          placed = 0;
          blocks.forEach((b) => {
            b.to = 0;
            b.asked = false;
          });
        }
      }
      pop *= Math.exp(-dt * 7);
      if (pop > 0.01) busy = true;

      const { k, x, y } = box();
      const kk = k * (1 + pop * 0.06);
      frame.clear();
      if (fade > 0) {
        const L = x - (FW * kk) / 2;
        const T = y - (FH * kk) / 2;
        slab(frame, L, T, FW * kk, FH * kk, 18 * kk).fill({ color: PAPER, alpha: fade });
        frame.moveTo(L, T + BAR * kk).lineTo(L + FW * kk, T + BAR * kk).stroke({ width: 2, color: PINE, alpha: 0.18 * fade });
        [FIRE, SUN, online > 0 ? BLUE : ROSE].forEach((c, i) => frame.circle(L + (22 + i * 18) * kk, T + (BAR / 2) * kk, 5.5 * kk).fill({ color: c, alpha: fade }));
        for (const b of blocks) if (b.q < 1) frame.roundRect(x + (b.d.x - b.d.w / 2) * kk, y + (b.d.y + BAR / 2 - b.d.h / 2) * kk, b.d.w * kk, b.d.h * kk, 10 * kk).stroke({ width: 2.5, color: PINE, alpha: 0.2 * fade });
        url.position.set(x, T + (BAR / 2) * kk);
        url.scale.set(kk);
      }
      url.visible = fade > 0 && online > 0;
      for (const b of blocks) {
        const p = pose(b);
        b.s.position.set(p.x, p.y);
        b.s.rotation = p.a;
        b.s.scale.set(p.s * (b.q >= 1 ? 1 + pop * 0.06 : b.q > 0 ? clamp(back(b.q), 0.9, 1.08) : 1));
        b.s.alpha = fade;
        b.s.visible = fade > 0;
      }

      const n = phase();
      if (n !== shown) {
        shown = n;
        mock.dataset.step = String(n);
        steps.forEach((s, i) => s.setAttribute("data-on", String(i <= n)));
      }
      return busy;
    },
  };
}
