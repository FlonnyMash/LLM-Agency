import { Container, Graphics, Sprite, type Application, type Texture } from "pixi.js";
import { arc, backTo, baker, boot, bounce, clamp, clamp01, disc, lerp, makeDot, makeEdge, makeSheet, part, reading, slot, smooth, type Vec } from "./core";
import { BLUE, FIRE, PAPER, PINE, ROSE, SUN, WHITE, drawToken, type Brush } from "./pieces";

/**
 * The frame of every sub page: the dot is the full stop of each heading, travels from section to
 * section and spills the next colour. What happens in between is the page's own play.
 *
 * Markup: sections carry data-sec="<colour>", their content data-p="in", the full stop of the
 * heading data-p="slot". The play is named on the root: data-play="aim" and so on, see PLAYS.
 * A page without a play is calm: only the dot behind its heading.
 */

const GROUND = { rose: ROSE, pine: PINE, sun: SUN, blue: BLUE, orange: FIRE, paper: PAPER };
type Ground = keyof typeof GROUND;
const isDark = (g: Ground) => g === "pine" || g === "blue";

export type Pose = Vec & { r: number };
/** open: 0 shut, 1 wide. dir: where the mouth points, in radians. */
export type Bite = { open: number; dir: number };
export type BallPose = Pose & { look?: Vec; lid?: number; bite?: Bite };
export type Tools = {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  app: Application;
  signal: AbortSignal;
  reduced: boolean;
  touch: boolean;
  /** Under the ball and over the ball. Both are drawn in window coordinates. */
  under: Container;
  over: Container;
  W: number;
  H: number;
  phone: boolean;
  pointer: Vec | null;
  bake: (w: number, h: number, draw: (b: Brush) => void) => Texture;
  one: (name: string) => HTMLElement;
  all: (name: string) => HTMLElement[];
  score: (n: number) => void;
  plusOne: (x: number, y: number, dark?: boolean) => void;
  confetti: (x: number, y: number, n?: number) => void;
  wake: () => void;
};
export type FrameInfo = {
  /** Entry of each section, 0 when it touches the lower edge of the window, 1 when it fills it. */
  enter: number[];
  rest: Pose;
  scrolled: number;
};
export type Play = {
  /** Draws the play. Returns true as long as something moves. */
  frame: (dt: number, info: FrameInfo) => boolean;
  /** Lets the play move the ball away from where it would rest. */
  ball?: (rest: Pose, info: FrameInfo) => BallPose;
  /** Another resting place for a section than the full stop of its heading. */
  station?: (i: number) => Pose | null;
  layout?: () => void;
};
type Fx = { s: Sprite; vx: number; vy: number; vr: number; g: number; life: number };

/**
 * On a phone nothing is pinned: a heading is read while it is still on its way up. So the dot lands
 * before the text appears, else it would fly behind the letters, and the new colour is there sooner.
 * "end" is the last section, where it hits the button first. All in parts of a section's entry.
 */
const PHONE = { land: 0.42, end: 0.62, wipe: [0.1, 0.5], text: [0.38, 0.58] } as const;
const WIDE = { land: 1, end: 1, wipe: [0.15, 0.7], text: [0.5, 0.82] } as const;

const PLAYS: Record<string, () => Promise<{ create: (t: Tools) => Play }>> = {
  aim: () => import("./play-aim"),
  belt: () => import("./play-belt"),
  form: () => import("./play-form"),
  talk: () => import("./play-talk"),
  photo: () => import("./play-photo"),
  build: () => import("./play-build"),
  load: () => import("./play-load"),
  game: () => import("./play-game"),
  toss: () => import("./play-toss"),
  claw: () => import("./play-claw"),
};

/** held: the page stands where the visitor left it without a scene (see Stage). */
export async function mountSub(root: HTMLElement, signal: AbortSignal, held: boolean): Promise<() => void> {
  const all = (name: string) => [...root.querySelectorAll<HTMLElement>(`[data-p="${name}"]`)];
  const one = (name: string) => {
    const e = all(name)[0];
    if (!e) throw new Error(`punkt: missing [data-p="${name}"]`);
    return e;
  };
  const host = one("canvas");
  const secs = [...root.querySelectorAll<HTMLElement>("[data-sec]")].map((el) => {
    const inner = el.querySelector<HTMLElement>('[data-p="in"]');
    const dot = el.querySelector<HTMLElement>('[data-p="slot"]');
    if (!inner || !dot) throw new Error("punkt: a section needs its content and a full stop");
    return { el, inner, dot, hold: Number(el.dataset.hold ?? 0), ground: el.dataset.sec as Ground, button: el.querySelector<HTMLElement>('[data-p="button"]') };
  });
  const last = secs.length - 1;
  const num = all("score-num")[0];

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const [{ app, fonts }, playModule] = await Promise.all([boot(dpr, GROUND[secs[0].ground]), PLAYS[root.dataset.play ?? ""]?.()]);
  if (signal.aborted) {
    app.destroy(true, { children: true, texture: true });
    return () => undefined;
  }
  const canvas = app.canvas;
  host.appendChild(canvas);
  app.renderer.events.autoPreventDefault = false;
  canvas.style.touchAction = "auto";
  const blocks = secs.map((x) => x.el);
  let place = reading(blocks);
  root.dataset.live = "true";
  const edge = makeEdge();
  const sheet = makeSheet(app, root, host, touch);

  const bake = baker(app, fonts, dpr, touch);
  const plus = [PINE, WHITE].map((c) => bake(44, 30, (b) => b.text("+1", 0, 0, 28, c, { display: true })));
  const bits = [SUN, BLUE, PINE, WHITE, FIRE].map((c) => bake(24, 24, (b) => drawToken(b, c, c === SUN || c === WHITE || c === FIRE ? PINE : WHITE)));

  const ground = new Graphics();
  const under = new Container();
  const over = new Container();
  const main = makeDot();
  // A mouth, for the one page where the dot is not quite as harmless as it says.
  const jaw = new Graphics();
  const teeth = new Graphics();
  main.dot.addChildAt(jaw, 1);
  main.dot.addChildAt(teeth, 2);
  const drawMouth = ({ open, dir }: Bite) => {
    const half = open * 0.74;
    const pts = [Math.cos(dir) * -14, Math.sin(dir) * -14];
    for (let i = 0; i <= 90; i++) {
      const a = dir + half + (i / 90) * (Math.PI * 2 - half * 2);
      pts.push(Math.cos(a) * 100, Math.sin(a) * 100);
    }
    jaw.clear().poly(pts).fill(WHITE);
    teeth.clear();
    if (open < 0.06) {
      teeth.moveTo(Math.cos(dir) * 24, Math.sin(dir) * 24).lineTo(Math.cos(dir) * 98, Math.sin(dir) * 98).stroke({ width: 7, color: WHITE, alpha: 0.55, cap: "round" });
      return;
    }
    for (const side of [-1, 1]) {
      const a = dir + half * side;
      // Teeth stand on the edge of the jaw and point into the gap.
      const n = { x: Math.sin(a) * side, y: -Math.cos(a) * side };
      const size = 24 * Math.min(1, open * 2.2);
      for (const d of [34, 57, 80]) {
        const at = (k: number) => [Math.cos(a) * k, Math.sin(a) * k];
        teeth.poly([...at(d - 11), Math.cos(a) * d + n.x * size, Math.sin(a) * d + n.y * size, ...at(d + 11)]).fill(WHITE);
      }
    }
  };
  app.stage.addChild(ground, under, main.dot, over);

  let fx: Fx[] = [];
  let force = 4;
  const addFx = (tex: Texture, x: number, y: number, o: Partial<Fx> & { scale?: number }) => {
    const s = new Sprite(tex);
    s.anchor.set(0.5);
    s.position.set(x, y);
    s.scale.set(o.scale ?? 1);
    over.addChild(s);
    fx.push({ s, vx: o.vx ?? 0, vy: o.vy ?? -90, vr: o.vr ?? 0, g: o.g ?? 90, life: o.life ?? 0.8 });
    force = 3;
  };

  const tools: Tools = {
    root, canvas, app, signal, reduced, touch, under, over, bake, one, all,
    W: innerWidth, H: innerHeight, phone: innerWidth <= 860, pointer: null,
    score: (n) => {
      if (num && num.textContent !== String(n)) num.textContent = String(n);
    },
    plusOne: (x, y, dark = false) => {
      if (!reduced && fx.length < 60) addFx(plus[dark ? 1 : 0], x, y, {});
    },
    confetti: (x, y, n = 18) => {
      if (reduced) return;
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 2.5;
        const v = 380 + Math.random() * 380;
        addFx(bits[i % bits.length], x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, vr: (Math.random() - 0.5) * 9, g: 1250, life: 2.2, scale: 0.55 + Math.random() * 0.6 });
      }
    },
    wake: () => {
      force = 4;
    },
  };
  // The height of the window with all browser bars shown. Unlike innerHeight it never jumps while scrolling.
  const probe = document.createElement("i");
  probe.style.cssText = "position:fixed;top:0;width:0;height:100vh;height:100svh;visibility:hidden";
  host.appendChild(probe);
  let low = innerHeight;
  const measure = () => {
    low = probe.offsetHeight || innerHeight;
    tools.W = document.documentElement.clientWidth;
    tools.H = innerHeight;
    tools.phone = tools.W <= 860;
    sheet.size(tools.W, tools.H, tools.phone);
  };
  measure();
  const play = playModule?.create(tools);
  play?.layout?.();
  if (held) backTo(place);
  const relayout = () => {
    measure();
    play?.layout?.();
    force = 4;
  };
  const ro = new ResizeObserver(relayout);
  ro.observe(root);
  window.addEventListener("resize", relayout, { signal });
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "touch") tools.pointer = { x: e.clientX, y: e.clientY };
  }, { passive: true, signal });

  // A control reached by keyboard must be readable: bring its section in completely.
  root.addEventListener("focusin", (e) => {
    const t = e.target as HTMLElement;
    const i = secs.findIndex((x) => x.el.contains(t));
    if (i < 1 || !t.matches(":focus-visible") || enter[i] > 0.9) return;
    window.scrollTo(0, secs[i].el.getBoundingClientRect().top + scrollY);
  }, { signal });

  const enter = secs.map(() => 0);
  let snapped = false;
  let introT = scrollY < tools.H * 0.3 && !reduced ? -0.35 : 1;
  let landed = introT >= 1;
  let pos: Vec = { x: tools.W / 2, y: -100 };
  let angle = 0;
  let speed = 0;
  let squash = 0;
  let blink = 3;
  let look: Vec = { x: 0.6, y: 0.5 };
  let done = false;
  let lastScroll = scrollY;
  /** Phone: how far the eased scroll position is behind the real one, in px. */
  let lag = 0;
  let lagging = 0;
  let prev = performance.now();
  let raf = 0;

  const fade = (e: HTMLElement, o: number) => {
    const v = o.toFixed(3);
    if (e.style.opacity === v) return;
    e.style.opacity = v;
    e.dataset.off = String(o < 0.5);
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    const { W, H, phone } = tools;
    const when = phone ? PHONE : WIDE;
    const high = phone ? low : H;
    const moved = scrollY - lastScroll;
    lastScroll = scrollY;
    place = reading(blocks); // noted in every frame: once the phone is turned, all heights are different
    sheet.look();

    // A finger scrolls in uneven steps. The whole flight uses one eased offset, else the dot jitters.
    // Eased twice: at the start of a swipe Safari reports a new position only every 100 ms.
    if (phone && snapped && !reduced) {
      const keep = Math.exp(-dt * 18);
      lagging = clamp(lagging + moved, -H, H) * keep;
      lag = clamp(lag + moved, -H, H) * keep + lagging * (1 - keep);
      if (Math.abs(lag) + Math.abs(lagging) < 0.3) lag = lagging = 0;
    } else lag = lagging = 0;
    let settling = lag !== 0;
    secs.forEach((x, i) => {
      if (!i) return;
      if (phone) {
        enter[i] = clamp01((1 - (x.el.getBoundingClientRect().top + lag) / low - x.hold) / (1 - x.hold));
        return;
      }
      // data-hold: the section before stays as it is for the first part of the way.
      const goal = clamp01((1 - x.el.getBoundingClientRect().top / H - x.hold) / (1 - x.hold));
      const d = goal - enter[i];
      if (reduced || !snapped || Math.abs(d) < 0.0004) enter[i] = goal;
      else {
        enter[i] += d * (1 - Math.exp(-dt * 11));
        settling = true;
      }
    });
    const step = (t: number) => (reduced ? (t > 0.5 ? 1 : 0) : t);
    const wipes = enter.map((e, i) => (i ? step(part(e, when.wipe)) : 1));

    // Where the ball rests, following the headings from section to section.
    const seat = (i: number): Pose => play?.station?.(i) ?? slot(secs[i].dot);
    let rest = seat(0);
    for (let i = 1; i <= last; i++) {
      if (enter[i] <= 0) break;
      const btn = secs[i].button;
      const t = reduced ? wipes[i] : clamp01(enter[i] / (btn && i === last ? when.end : when.land));
      // In the air it follows the eased scroll position, on a heading the real one. A canvas that glides with the page is smooth already.
      const air = sheet.glides ? 0 : lag * smooth(part(t, [0, 0.25])) * (1 - smooth(part(t, [0.6, 1])));
      // It enters from above the window. On a gliding canvas that point has to be eased with the page, too.
      const from = { ...rest, y: sheet.glides ? Math.max(rest.y, Math.min(40, -60 - lag)) : Math.max(rest.y + air, -60) };
      const seated = seat(i);
      const to = { ...seated, y: seated.y + air };
      if (btn && i === last) {
        const b = btn.getBoundingClientRect();
        const r = clamp(high * 0.026, 15, 24);
        const hit = { x: b.left + b.width / 2, y: b.top - r + air };
        const HIT = 0.74;
        const f = t < HIT ? t / HIT : (t - HIT) / (1 - HIT);
        rest = t < HIT
          ? { x: lerp(from.x, hit.x, f), y: lerp(from.y, hit.y, f * f), r: lerp(from.r, r, f) }
          : { ...arc(hit, to, f, high * (phone ? 0.04 : 0.16)), r: lerp(r, to.r, f) };
        const press = reduced ? 0 : Math.max(0, 1 - Math.abs(t - HIT) / 0.05);
        btn.style.transform = press ? `translateY(${(press * 7).toFixed(1)}px) scale(${(1 + press * 0.03).toFixed(3)}, ${(1 - press * 0.12).toFixed(3)})` : "";
      } else rest = { ...arc(from, to, smooth(t), high * 0.07), r: lerp(from.r, to.r, smooth(t)) };
    }

    const info: FrameInfo = { enter, rest, scrolled: moved };
    const playing = play?.frame(dt, info) ?? false;
    const b: BallPose = play?.ball?.(rest, info) ?? rest;

    blink -= dt;
    const blinking = blink < 0.16;
    if (blink < 0) blink = 2.5 + Math.random() * 3.5;
    const target = b.look ?? tools.pointer ?? { x: W * 0.8, y: H * 0.9 };
    const lx = target.x - pos.x;
    const ly = target.y - pos.y;
    const ld = Math.max(1, Math.hypot(lx, ly));
    const near = Math.min(1, ld / 90);
    const nl = { x: look.x + ((lx / ld) * near - look.x) * Math.min(1, dt * 9), y: look.y + ((ly / ld) * near - look.y) * Math.min(1, dt * 9) };
    const looking = Math.hypot(nl.x - look.x, nl.y - look.y) > 0.002;
    look = nl;
    if (playing || settling || moved !== 0 || introT < 1 || fx.length || blinking || looking || speed > 1 || squash > 0.01) force = 2;
    if (force <= 0) return;
    force--;

    const p = { x: b.x, y: b.y };
    if (introT < 1) {
      introT = Math.min(1, introT + dt / 0.95);
      const t = clamp01(introT);
      p.y -= (1 - bounce(t)) * (b.y + 80);
      if (!landed && t > 1 / 2.75) {
        landed = true;
        squash = 1;
      }
    }
    const dx = p.x - pos.x;
    const dy = p.y - pos.y;
    if (snapped && Math.abs(moved) < H) {
      angle += dx / Math.max(8, b.r);
      speed = lerp(speed, Math.hypot(dx, dy + moved) / Math.max(dt, 0.008), 0.35);
    }
    pos = p;
    squash *= Math.exp(-dt * 7);
    const stretch = reduced ? 0 : clamp(Math.abs(sheet.glides ? dy + moved : dy) / Math.max(dt, 0.008) / 5200, 0, 0.16);
    main.dot.position.set(p.x, p.y + b.r * squash * 0.35);
    main.dot.scale.set((b.r / 100) * (1 + squash * 0.35 - stretch), (b.r / 100) * (1 - squash * 0.35 + stretch));
    const rolling = clamp01((speed - 60) / 300);
    main.eye.position.set(lerp(look.x * 34, Math.cos(angle) * 36, rolling), lerp(look.y * 34, Math.sin(angle) * 36, rolling));
    main.pupil.position.set(lerp(look.x, Math.cos(angle), rolling) * 21, lerp(look.y, Math.sin(angle), rolling) * 21);
    main.eye.scale.set(1, blinking && !reduced ? 0.12 : 1 - (b.lid ?? 0) * 0.72);
    main.body.visible = !b.bite;
    jaw.visible = teeth.visible = Boolean(b.bite);
    if (b.bite) {
      drawMouth(b.bite);
      // The eye moves up and out of the way of the mouth.
      const { dir } = b.bite;
      const up = Math.cos(dir) >= 0 ? dir - Math.PI / 2 : dir + Math.PI / 2;
      main.eye.scale.set(0.58);
      main.eye.position.set(Math.cos(up) * 52 - Math.cos(dir) * 6, Math.sin(up) * 52 - Math.sin(dir) * 6);
      main.pupil.position.set(Math.cos(dir) * 24, Math.sin(dir) * 24);
    }

    // The ground: the newest colour spreads from the ball.
    let top = 0;
    wipes.forEach((w, i) => {
      if (w > 0) top = i;
    });
    const CH = app.screen.height;
    const w = wipes[top];
    ground.clear().rect(0, -sheet.spare, W, CH).fill(GROUND[secs[w >= 1 ? top : top - 1].ground]);
    edge.set(GROUND[secs[Math.max(0, top - 1)].ground], GROUND[secs[top].ground], w);
    if (w < 1) {
      const far = Math.hypot(Math.max(p.x, W - p.x), Math.max(p.y + sheet.spare, CH - sheet.spare - p.y));
      disc(ground, p.x, p.y, Math.pow(w, 1.7) * far * 1.02, 200).fill(GROUND[secs[top].ground]);
    }
    main.body.tint = top < last ? GROUND[secs[top + 1].ground] : isDark(secs[last].ground) ? SUN : PINE;
    jaw.tint = main.body.tint;

    if (enter[last] > (phone ? when.end : 0.985) && last > 0) {
      if (!done && snapped && secs[last].button) {
        const s = slot(secs[last].dot);
        squash = 0.8;
        tools.confetti(s.x, s.y);
      }
      done = true;
    } else if (enter[last] < (phone ? 0.5 : 0.8)) done = false;
    fx = fx.filter((f) => {
      f.life -= dt;
      if (f.life <= 0) {
        f.s.destroy();
        return false;
      }
      f.vy += f.g * dt;
      f.s.x += f.vx * dt;
      f.s.y += f.vy * dt - moved;
      f.s.rotation += f.vr * dt;
      f.s.alpha = Math.min(1, f.life / 0.3);
      return true;
    });

    secs.forEach((x, i) => {
      const inn = i ? (reduced ? wipes[i] : part(enter[i], when.text)) : 1;
      const out = i < last ? (reduced ? wipes[i + 1] : part(enter[i + 1], [0, 0.28])) : 0;
      fade(x.inner, Math.min(inn, 1 - out));
    });
    sheet.place();
    app.render();
    snapped = true;
  };
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    delete root.dataset.live;
    backTo(place);
    edge.clear();
    sheet.clear();
    probe.remove();
    app.destroy({ removeView: true, releaseGlobalResources: true }, { children: true, texture: true });
  };
}
