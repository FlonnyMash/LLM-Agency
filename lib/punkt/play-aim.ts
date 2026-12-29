import { Graphics, Sprite } from "pixi.js";
import { arc, back, clamp, clamp01, disc, lerp, part, slot, smooth, type Vec } from "./core";
import { FIRE, PAPER, PINE, SUN, WHITE } from "./pieces";
import type { Play, Pose, Tools } from "./sub";

/**
 * Ads: the full stop is the ammunition. Pull it back, let go, hit a target.
 * Until somebody does, it shows how: it asks to be pulled, draws back, and snaps forward again.
 * Phones and tablets have no sling: there you tap targets and the dot smashes them one by one.
 * Further down the campaign is built as one big target, ring by ring, until the dot sits in the middle.
 * The first section scrolls away, so everything in it is kept in its own coordinates.
 */

type Target = { s: Sprite; x: number; y: number; r: number; pop: number };
const G = 1150;
const POWER = 6.4;
const TEX = 80;

export function create(t: Tools): Play {
  const hero = t.root.querySelector<HTMLElement>("[data-sec]")!;
  const dot = hero.querySelector('[data-p="slot"]')!;
  const field = t.one("field");
  const rings = t.one("rings");
  const ringSec = rings.closest<HTMLElement>("[data-sec]")!;
  const steps = t.all("step");

  const big = new Graphics();
  const band = new Graphics();
  t.under.addChild(big, band);
  const tex = t.bake(TEX * 2, TEX * 2, (b) => {
    b.shadowCircle(TEX);
    [FIRE, WHITE, FIRE, WHITE].forEach((c, i) => b.circle(0, 0, TEX * (1 - i * 0.27), c));
  });

  // One slice of a target. Nine of them fly apart when it breaks.
  const SLICES = 9;
  const half = Math.PI / SLICES;
  const slice = t.bake(TEX * 2, TEX * 2, (b) => {
    [FIRE, WHITE, FIRE, WHITE].forEach((c, i) => {
      const R = TEX * (1 - i * 0.27);
      const pts = [0, 0];
      for (let k = 0; k <= 10; k++) pts.push(Math.cos(-half + (k / 10) * half * 2) * R, Math.sin(-half + (k / 10) * half * 2) * R);
      b.poly(pts, c);
    });
  });
  type Shard = { s: Sprite; x: number; y: number; vx: number; vy: number; vr: number; life: number };
  let shards: Shard[] = [];

  const top = () => hero.getBoundingClientRect().top;
  let targets: Target[] = [];
  const box = () => {
    const f = field.getBoundingClientRect();
    return { x: f.left, y: f.top - top(), w: f.width, h: f.height };
  };
  const place = (o: Target) => {
    const b = box();
    for (let n = 0; n < 30; n++) {
      o.x = b.x + o.r + Math.random() * Math.max(1, b.w - o.r * 2);
      o.y = b.y + o.r + Math.random() * Math.max(1, b.h - o.r * 2);
      if (targets.every((q) => q === o || Math.hypot(q.x - o.x, q.y - o.y) > q.r + o.r + 14)) return;
    }
  };
  const layout = () => {
    const b = box();
    const m = Math.min(b.w, b.h);
    const spots = t.phone ? [[0.2, 0.32, 0.19], [0.8, 0.26, 0.15], [0.55, 0.76, 0.2]] : [[0.3, 0.24, 0.13], [0.82, 0.46, 0.1], [0.42, 0.8, 0.17]];
    targets.forEach((o) => o.s.destroy());
    targets = spots.map(([x, y, r]) => {
      const s = new Sprite(tex);
      s.anchor.set(0.5);
      t.under.addChild(s);
      return { s, x: b.x + b.w * x, y: b.y + b.h * y, r: clamp(m * r, 26, 96), pop: 1 };
    });
  };

  const BW = 124;
  const bubble = new Sprite(t.bake(BW + 20, 46, (b) => {
    b.poly([-BW / 2 + 2, -9, -BW / 2 - 12, 0, -BW / 2 + 2, 9], FIRE);
    b.rect(0, 0, BW, 42, 21, FIRE);
    b.text("Zieh mich", 0, 0, 18, PINE, { weight: "600" });
  }));
  bubble.anchor.set(0.5);
  t.over.addChild(bubble);

  type State = "rest" | "tease" | "aim" | "auto" | "fly" | "dash" | "home";
  let state: State = "rest";
  let p: Vec = { x: 0, y: 0 };
  let v: Vec = { x: 0, y: 0 };
  let pull: Vec = { x: 0, y: 0 };
  let from: Vec = { x: 0, y: 0 };
  let clock = 0;
  let shotAt = 0;
  let hits = 0;
  let autoV: Vec = { x: 0, y: 0 };
  /** Somebody has understood the game: no more showing off. */
  let known = false;
  let teases = 0;
  let wait = 2;
  let said = 0;

  const rest = () => {
    const s = slot(dot);
    return { x: s.x, y: s.y - top(), r: s.r };
  };
  const maxPull = () => (t.phone ? 120 : 200);
  const tapOnly = () => t.phone || t.touch;
  const grab = (x: number, y: number) => {
    if (tapOnly()) return false;
    if (state !== "rest" && state !== "tease") return false;
    const r = rest();
    const reach = Math.max(34, r.r * 1.6);
    const ly = y - top();
    // The dot itself, where it is right now, or its bubble.
    return Math.hypot(x - r.x, ly - r.y) < reach || Math.hypot(x - r.x - pull.x, ly - r.y - pull.y) < reach
      || (!known && x > r.x && x < r.x + r.r + BW + 40 && Math.abs(ly - r.y) < 30);
  };
  /** The throw that ends in the target after T seconds, starting from the pulled-back point. */
  const solve = (goal: Target, T = 0.8) => {
    const r = rest();
    let vel = { x: 0, y: 0 };
    let back = { x: 0, y: 0 };
    for (let i = 0; i < 4; i++) {
      vel = { x: (goal.x - r.x - back.x) / T, y: (goal.y - r.y - back.y - 0.5 * G * T * T) / T };
      const d = Math.max(1, Math.hypot(vel.x, vel.y));
      const l = Math.min(maxPull() * 0.8, d / POWER);
      back = { x: (-vel.x / d) * l, y: (-vel.y / d) * l };
    }
    return { vel, back };
  };
  const aimAt = (x: number, y: number) => {
    const r = rest();
    const dx = x - r.x;
    const dy = y - top() - r.y;
    const d = Math.max(1, Math.hypot(dx, dy));
    const k = Math.min(1, maxPull() / d);
    pull = { x: dx * k, y: dy * k };
  };
  const shoot = (vel: Vec) => {
    const r = rest();
    p = { x: r.x + pull.x, y: r.y + pull.y };
    v = vel;
    state = "fly";
    clock = 0;
    shotAt = hits;
  };

  /** Breaks a target. A new one turns up somewhere else a moment later. */
  const smash = (q: Target, push: Vec) => {
    q.pop = 0;
    hits++;
    t.score(hits);
    t.plusOne(q.x, q.y + top() - q.r, true);
    if (t.reduced) return;
    const mid = 0.62;
    for (let i = 0; i < SLICES; i++) {
      const a = (i / SLICES) * Math.PI * 2;
      const s = new Sprite(slice);
      // Each slice turns around its own middle, not around the target.
      s.anchor.set(0.5 + (mid * TEX) / slice.width, 0.5);
      s.scale.set(q.r / TEX);
      s.rotation = a;
      t.under.addChild(s);
      const v = 170 + Math.random() * 260;
      shards.push({ s, x: q.x + Math.cos(a) * q.r * mid, y: q.y + Math.sin(a) * q.r * mid, vx: Math.cos(a) * v + push.x * 0.3, vy: Math.sin(a) * v + push.y * 0.3 - 160, vr: (Math.random() - 0.5) * 12, life: 1.1 });
    }
  };
  /** Tapped targets, in order. */
  let queue: Target[] = [];

  const o = { signal: t.signal };
  t.canvas.addEventListener("pointerdown", (e) => {
    if (!grab(e.clientX, e.clientY)) return;
    e.preventDefault();
    state = "aim";
    known = true;
    aimAt(e.clientX, e.clientY);
    t.canvas.setPointerCapture(e.pointerId);
    t.canvas.style.cursor = "grabbing";
  }, o);
  // Only a finger that starts on the dot is kept from scrolling. Without a sling nothing listens: the browser would wait for it before every scroll.
  if (!t.touch) t.canvas.addEventListener("touchstart", (e) => {
    const f = e.touches[0];
    if (state === "aim" || grab(f.clientX, f.clientY)) e.preventDefault();
  }, { passive: false, signal: t.signal });
  window.addEventListener("pointermove", (e) => {
    if (state === "aim") aimAt(e.clientX, e.clientY);
    else if (e.target === t.canvas) t.canvas.style.cursor = grab(e.clientX, e.clientY) ? "grab" : "default";
  }, { passive: true, signal: t.signal });
  const up = () => {
    if (state !== "aim") return;
    t.canvas.style.cursor = "default";
    if (Math.hypot(pull.x, pull.y) < 14) {
      state = "rest";
      return;
    }
    shoot({ x: -pull.x * POWER, y: -pull.y * POWER });
  };
  window.addEventListener("pointerup", up, o);
  window.addEventListener("pointercancel", () => {
    if (state === "aim") state = "rest";
  }, o);
  const fire = (goal?: Target) => {
    if (!goal || (state !== "rest" && state !== "tease") || top() < -t.H * 0.6) return;
    known = true;
    const { vel, back } = solve(goal);
    autoV = vel;
    from = back;
    pull = { x: 0, y: 0 };
    clock = 0;
    state = "auto";
    t.wake();
  };
  const open = () => targets.filter((q) => q.pop >= 1);
  t.one("auto").addEventListener("click", () => fire(open()[Math.floor(Math.random() * open().length)]), o);
  let tap: (Vec & { at: number }) | null = null;
  t.canvas.addEventListener("pointerdown", (e) => {
    tap = { x: e.clientX, y: e.clientY, at: performance.now() };
  }, o);
  t.canvas.addEventListener("pointerup", (e) => {
    if (!tapOnly() || !tap || performance.now() - tap.at > 400 || Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 10) return;
    const q = open().find((x) => !queue.includes(x) && Math.hypot(x.x - e.clientX, x.y - (e.clientY - top())) < x.r + 12);
    if (!q) return;
    queue.push(q);
    if (state === "dash") return;
    if (state === "rest") p = rest();
    from = { ...p };
    clock = 0;
    state = "dash";
    t.wake();
  }, o);

  const ringT = () => {
    const r = ringSec.getBoundingClientRect();
    return t.phone ? clamp01((t.H * 0.8 - rings.getBoundingClientRect().top) / (t.H * 0.4)) : clamp01(-r.top / Math.max(1, r.height - t.H));
  };
  const RINGS = [1, 0.75, 0.5, 0.25];
  const ringIn = (k: number) => {
    const q = part(ringT(), [k * 0.21, k * 0.21 + 0.15]);
    return t.reduced ? (q > 0 ? 1 : 0) : q;
  };

  // The bubble waits until the dot has dropped into its place.
  let age = 0;
  const landedFor = (dt: number) => (age += dt) > 1.6;

  return {
    layout,
    station: (i) => {
      if (i !== 1) return null;
      // It waits on the edge of the newest ring and drops into the middle at the end.
      const b = rings.getBoundingClientRect();
      const R = b.width / 2;
      const r = clamp(R * 0.11, 14, 26);
      const c = { x: b.left + R, y: b.top + R };
      let edge = R;
      RINGS.forEach((k, n) => {
        if (n) edge = lerp(edge, R * k, smooth(ringIn(n)));
      });
      const end = part(ringT(), [0.84, 0.95]);
      return { ...arc({ x: c.x, y: c.y - edge - r }, c, end, R * 0.3), r };
    },
    ball: (home): Pose => {
      const y0 = top();
      const r = rest();
      if (state === "aim" || state === "auto" || state === "tease") return { x: r.x + pull.x, y: r.y + pull.y + y0, r: r.r };
      if (state === "fly" || state === "dash") return { x: p.x, y: p.y + y0, r: r.r };
      if (state === "home") return { ...arc({ x: from.x, y: from.y + y0 }, home, smooth(clock), t.H * 0.12), r: r.r };
      return home;
    },
    frame: (dt, info) => {
      const y0 = top();
      const r = rest();
      let busy = state !== "rest";
      if (info.enter[1] > 0.04 && state !== "rest") {
        state = "rest";
        queue = [];
      }

      // Showing how it works: draw back, tremble, change its mind. A few times only.
      const here = info.enter[1] < 0.02 && y0 > -t.H * 0.25;
      if (state === "rest" && !known && !tapOnly() && !t.reduced && here && teases < 5) {
        wait -= dt;
        busy = true;
        if (wait <= 0) {
          // A faster throw needs a longer pull, which is easier to see on a small screen.
          const s = solve(targets[teases % targets.length], t.phone ? 0.42 : 0.8);
          autoV = s.vel;
          from = s.back;
          clock = 0;
          teases++;
          state = "tease";
        }
      }
      if (state === "tease") {
        clock += dt;
        const k = clock < 0.75 ? smooth(clock / 0.75) : clock < 1.7 ? 1 : 0;
        const shiver = clock > 0.75 && clock < 1.7 ? Math.sin(clock * 60) * 1.6 : 0;
        // Let go: it swings past its place once or twice and settles.
        const swing = clock >= 1.7 ? Math.exp(-(clock - 1.7) * 7) * Math.cos((clock - 1.7) * 22) : 0;
        pull = { x: from.x * (k + swing) + shiver, y: from.y * (k + swing) };
        if (clock > 2.5) {
          pull = { x: 0, y: 0 };
          wait = 2.6;
          state = "rest";
        }
      }
      const talk = !known && !tapOnly() && here && landedFor(dt) ? 1 : 0;
      if (Math.abs(talk - said) > 0.01) {
        said = lerp(said, talk, clamp01(dt * 12));
        busy = true;
      } else said = talk;
      bubble.visible = said > 0.02;
      bubble.scale.set(said * (t.phone ? 0.86 : 1));
      bubble.position.set(r.x + r.r + (BW / 2 + 24) * (t.phone ? 0.86 : 1), r.y + y0);

      if (state === "auto") {
        clock += dt / 0.5;
        const k = smooth(clamp01(clock));
        pull = { x: from.x * k, y: from.y * k };
        if (clock >= 1.15) shoot(autoV);
      } else if (state === "fly") {
        clock += dt;
        const n = 3;
        for (let i = 0; i < n; i++) {
          const h = dt / n;
          v.y += G * h;
          p.x += v.x * h;
          p.y += v.y * h;
          if ((p.x < r.r && v.x < 0) || (p.x > t.W - r.r && v.x > 0)) v.x *= -0.72;
          const floor = hero.offsetHeight - r.r;
          if (p.y > floor && v.y > 0) {
            p.y = floor;
            v.y *= -0.55;
            v.x *= 0.82;
          }
          for (const q of targets) {
            if (q.pop < 1 || Math.hypot(q.x - p.x, q.y - p.y) > q.r + r.r * 0.8) continue;
            smash(q, v);
            v = { x: v.x * 0.75, y: v.y * 0.75 };
          }
        }
        if (clock > (hits > shotAt ? 1.5 : 2.4)) {
          from = { ...p };
          clock = 0;
          state = "home";
        }
      } else if (state === "dash") {
        const q = queue[0];
        clock += dt / 0.24;
        p = arc(from, q, clamp01(clock), 46);
        if (clock >= 1) {
          smash(q, { x: (q.x - from.x) / 0.24, y: (q.y - from.y) / 0.24 });
          queue.shift();
          from = { ...p };
          clock = 0;
          if (!queue.length) state = "home";
        }
      } else if (state === "home") {
        clock += dt / 0.7;
        p = arc(from, r, smooth(clamp01(clock)), t.H * 0.12);
        if (clock >= 1) state = "rest";
      }

      // Rubber band and preview of the flight.
      band.clear();
      const aiming = state === "aim" || (state === "tease" && clock > 0.3 && clock < 1.7);
      if (state === "aim" || state === "auto" || (state === "tease" && clock < 1.72)) {
        const bx = r.x + pull.x;
        const by = r.y + pull.y + y0;
        for (const side of [-1, 1]) band.moveTo(r.x + side * r.r * 1.3, r.y + y0).lineTo(bx, by).stroke({ width: 5, color: PAPER, cap: "round" });
        if (aiming) {
          const vx = state === "tease" ? autoV.x : -pull.x * POWER;
          const vy = state === "tease" ? autoV.y : -pull.y * POWER;
          for (let i = 1; i <= 10; i++) {
            const s = i * 0.075;
            if (state === "tease" && i > (clock - 0.3) * 16) break;
            band.circle(bx + vx * s, by + vy * s + 0.5 * G * s * s, 5.5 - i * 0.35).fill({ color: SUN, alpha: 1 - i * 0.08 });
          }
        }
      }

      for (const q of targets) {
        if (q.pop < 1) {
          busy = true;
          const before = q.pop;
          q.pop = Math.min(1, q.pop + dt / 1.3);
          if (before < 0.5 && q.pop >= 0.5) place(q);
        }
        const k = q.pop >= 1 ? 1 : q.pop < 0.5 ? 0 : clamp(back((q.pop - 0.5) * 2), 0, 1.2);
        q.s.visible = k > 0 && info.enter[1] < 0.9;
        q.s.position.set(q.x, q.y + y0);
        q.s.scale.set((q.r / TEX) * k);
      }

      shards = shards.filter((f) => {
        f.life -= dt;
        if (f.life <= 0) {
          f.s.destroy();
          return false;
        }
        f.vy += 1300 * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.s.position.set(f.x, f.y + y0);
        f.s.rotation += f.vr * dt;
        f.s.alpha = Math.min(1, f.life / 0.35);
        busy = true;
        return true;
      });

      // The big target.
      big.clear();
      const b = rings.getBoundingClientRect();
      const shown = info.enter[1] > 0.55 && info.enter[2] < 0.6 && b.top < t.H && b.bottom > -40;
      const a = Math.min(part(info.enter[1], [0.55, 0.8]), 1 - part(info.enter[2], [0, 0.28]));
      const R = b.width / 2;
      RINGS.forEach((k, n) => {
        const q = ringIn(n);
        steps[n]?.setAttribute("data-on", String(q > 0.35));
        if (shown && q > 0) disc(big, b.left + R, b.top + R, R * k * clamp(back(q), 0, 1.06)).fill({ color: n % 2 ? WHITE : FIRE, alpha: a });
      });
      return busy;
    },
  };
}
