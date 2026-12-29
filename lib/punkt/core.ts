import { Application, Container, Graphics, Rectangle, type Texture } from "pixi.js";
import { disc, slab } from "./disc";
import { tintSection } from "./edge";
import { Brush, PINE, WHITE, type Fonts } from "./pieces";

export { disc, slab };

/** What the home scene and the sub pages share: maths, the dot, and the marble run. */

export type Vec = { x: number; y: number };
export const STEP = 1000 / 60;
export const PAD = 16;
export const TAU = Math.PI * 2;

export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const clamp01 = (v: number) => clamp(v, 0, 1);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const part = (v: number, [a, b]: readonly [number, number]) => clamp01((v - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const back = (t: number) => 1 + 2.1 * Math.pow(t - 1, 3) + 1.1 * Math.pow(t - 1, 2);
export const mix = (a: Vec, b: Vec, t: number): Vec => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
export const arc = (a: Vec, b: Vec, t: number, lift: number): Vec => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) - Math.sin(t * Math.PI) * lift });
export const bounce = (t: number) => {
  const n = 7.5625;
  if (t < 1 / 2.75) return n * t * t;
  if (t < 2 / 2.75) return n * (t -= 1.5 / 2.75) * t + 0.75;
  if (t < 2.5 / 2.75) return n * (t -= 2.25 / 2.75) * t + 0.9375;
  return n * (t -= 2.625 / 2.75) * t + 0.984375;
};
export const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const firstFamily = (v: string, fallback: string) => v.split(",")[0].replace(/["']/g, "").trim() || fallback;


/**
 * Starts PixiJS and waits for the two fonts that are drawn into textures. WebGL on a graphics chip or
 * nothing: PixiJS would fall back to drawing on the processor, which is slow, and the Googlebot, which has
 * no WebGL and never scrolls, would see most of the text faded out. If this fails, the plain page stays.
 */
export async function boot(dpr: number, background: number) {
  const css = getComputedStyle(document.documentElement);
  const fonts: Fonts = {
    display: firstFamily(css.getPropertyValue("--font-gabarito"), "Gabarito"),
    text: firstFamily(css.getPropertyValue("--font-onest"), "Onest"),
  };
  const app = new Application();
  await Promise.all([
    app.init({ background, antialias: true, resolution: dpr, autoDensity: true, autoStart: false, sharedTicker: false, preference: ["webgl"], failIfMajorPerformanceCaveat: true, width: innerWidth, height: innerHeight }),
    document.fonts.load(`900 20px "${fonts.display}"`).catch(() => undefined),
    document.fonts.load(`600 20px "${fonts.text}"`).catch(() => undefined),
    document.fonts.load(`500 20px "${fonts.text}"`).catch(() => undefined),
  ]);
  return { app, fonts };
}

/** The browser bars follow the ground on the canvas, so the page runs to the edge of the phone. */
export const makeEdge = () => ({
  /** The next colour takes over once it covers most of the screen. */
  set: (base: number, next: number, t: number) => tintSection(`#${(t > 0.6 ? next : base).toString(16).padStart(6, "0")}`),
  clear: () => tintSection(""),
});

/**
 * The sections are taller while a scene runs. So before it starts or ends, "reading" notes which block is
 * in the window and how far into it the visitor is, and "backTo" returns there: after a link to /#ablauf,
 * for somebody who has scrolled on while the scene was loading, and when a phone is turned.
 */
export const reading = (blocks: HTMLElement[]) => {
  const at = blocks.filter((e) => e.getBoundingClientRect().top < innerHeight / 2).at(-1) ?? blocks[0];
  const r = at.getBoundingClientRect();
  return { at, share: -r.top / r.height };
};
export const backTo = ({ at, share }: ReturnType<typeof reading>) => {
  const r = at.getBoundingClientRect();
  window.scrollBy(0, r.top + share * r.height);
};

/**
 * Where the canvas lies. On a wide screen it is fixed to the window. A phone scrolls the page on a
 * thread of its own, and while Safari moves its bars it tells the page only about ten times a second
 * how far: the text glides on, a fixed canvas stands still and jumps after it. So on a phone the
 * canvas lies on the page and glides along with the text; every drawn frame puts it back into the
 * window, and the spare strips above and below cover the way until then. While a section is pinned
 * the canvas is fixed like the section. Everything on it is drawn in window coordinates either way.
 */
export const makeSheet = (app: Application, root: HTMLElement, host: HTMLElement, touch: boolean) => {
  const { style } = app.canvas;
  let pins: HTMLElement[] = [];
  let phone = false;
  const sheet = {
    /** Height of the strip above and below the window. */
    spare: 0,
    /** True while the canvas glides with the page. */
    glides: false,
    size(W: number, H: number, narrow: boolean) {
      phone = touch && narrow;
      delete host.dataset.glide;
      const high = Math.max(H, host.clientHeight);
      if (phone) host.dataset.glide = "true";
      sheet.spare = phone ? Math.round(high * 0.2) : 0;
      pins = phone ? [...root.querySelectorAll<HTMLElement>('.pin, [class*="__pin"]')].filter((e) => getComputedStyle(e).position === "sticky") : [];
      app.renderer.resize(W, high + sheet.spare * 2);
      app.stage.y = sheet.spare;
      if (!phone) style.position = style.transform = "";
      sheet.look();
    },
    /** At the start of a frame: is a pinned section in the window? */
    look() {
      sheet.glides = phone && !pins.some((e) => {
        const r = (e.parentElement ?? e).getBoundingClientRect();
        return r.top <= 0 && r.bottom >= e.offsetHeight;
      });
    },
    /** Right before drawing. */
    place() {
      if (!phone) return;
      const y = (sheet.glides ? -root.getBoundingClientRect().top : 0) - sheet.spare;
      style.position = sheet.glides ? "absolute" : "fixed";
      style.transform = `translate3d(0, ${y}px, 0)`;
    },
    clear() {
      delete host.dataset.glide;
    },
  };
  return sheet;
};

/** Draws something once and keeps it as a texture. */
export const baker = (app: Application, fonts: Fonts, dpr: number, touch: boolean, sharp = 1.4) => (w: number, h: number, draw: (b: Brush) => void): Texture => {
  const res = dpr * sharp;
  const b = new Brush(fonts, res, touch);
  draw(b);
  const tex = app.renderer.generateTexture({
    target: b.root, resolution: res, antialias: true,
    frame: new Rectangle(-w / 2 - PAD, -h / 2 - PAD, w + PAD * 2, h + PAD * 2),
  });
  b.root.destroy({ children: true });
  return tex;
};

/** One character: a dot with an eye. Drawn at radius 100. */
export const makeDot = () => {
  const dot = new Container();
  const body = disc(new Graphics(), 0, 0, 100).fill(WHITE);
  const eye = new Container();
  const pupil = disc(new Graphics(), 0, 0, 25, 64).fill(PINE);
  eye.addChild(disc(new Graphics(), 0, 0, 52, 90).fill(WHITE), pupil);
  dot.addChild(body, eye);
  return { dot, body, eye, pupil };
};

/** The round place in the page that a dot sits on. */
export const slot = (e: Element) => {
  const r = e.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 };
};

/* The marble run: ramps lean right and left in turn, read from [data-p="ramp"] elements. */
export type Ramp = { a: Vec; b: Vec };
export const ROLLS = 0.82;
export const rollRadius = (H: number, phone: boolean) => (phone ? 14 : clamp(H * 0.026, 17, 24));
export const lineOf = (e: Element, i: number, phone: boolean): Ramp => {
  const r = e.getBoundingClientRect();
  const gap = phone ? 34 : 64;
  return i % 2 === 0
    ? { a: { x: r.left, y: r.top }, b: { x: r.right - gap, y: r.bottom } }
    : { a: { x: r.right, y: r.top }, b: { x: r.left + gap, y: r.bottom } };
};
/** Where the ball is at t (0..1): it rolls down a ramp, then drops onto the next one. */
export const onWay = (t: number, ramps: Ramp[], r: number): Vec => {
  const n = ramps.length;
  const u = clamp01(t) * n;
  const i = Math.min(n - 1, Math.floor(u));
  const k = u - i;
  const last = i === n - 1;
  const on = (rp: Ramp, q: number): Vec => ({ x: lerp(rp.a.x, rp.b.x, q), y: lerp(rp.a.y, rp.b.y, q) - r });
  if (last || k <= ROLLS) return on(ramps[i], lerp(0.05, 1, last ? k : clamp01(k / ROLLS)));
  const f = (k - ROLLS) / (1 - ROLLS);
  const from = on(ramps[i], 1);
  const to = on(ramps[i + 1], 0.05);
  return { x: lerp(from.x, to.x, f), y: lerp(from.y, to.y, f * f) };
};
