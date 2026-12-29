import { Container, Graphics, Rectangle, Sprite, type Texture } from "pixi.js";
import { arc, back, clamp, disc, lerp, part, slab, smooth, type Vec } from "./core";
import { BLUE, FIRE, PAPER, PINE, ROSE, SUN, WHITE } from "./pieces";
import { onTap, through } from "./runner";
import type { Play, Pose, Tools } from "./sub";

/**
 * Reels and photos: the dot poses on a small set, a tap takes a real picture of what is in the
 * viewfinder and the print drops into the row below. Further down the steps are dealt like prints.
 */

type Print = { box: Container; tex: Texture; from: Vec; slotNo: number; t: number; rot: number };
const PW = 120;
const PH = 90;

export function create(t: Tools): Play {
  const field = t.one("field");
  const deal = t.one("deal");
  const dealSec = deal.closest<HTMLElement>("[data-sec]")!;
  const cards = [...deal.children] as HTMLElement[];

  const set = new Graphics();
  const props = new Container();
  t.under.addChild(set, props);
  const finder = new Graphics();
  const prints = new Container();
  const flash = new Graphics();
  t.over.addChild(prints, finder, flash);

  // Three things to stand on.
  const cup = t.bake(110, 90, (b) => {
    b.path((g) => g.moveTo(34, -22).bezierCurveTo(62, -22, 62, 14, 32, 14).stroke({ width: 9, color: WHITE }));
    b.rect(-4, 0, 76, 76, 16, WHITE);
    b.rect(-4, -30, 76, 16, 8, FIRE);
    b.circle(-4, 8, 13, ROSE);
  });
  const plant = t.bake(110, 170, (b) => {
    for (const [x, y, w, h] of [[-20, -40, 26, 62], [20, -46, 26, 62], [0, -62, 28, 74]]) b.rect(x, y, w, h, 14, x ? PINE : ROSE);
    b.poly([-40, 6, 40, 6, 30, 84, -30, 84], FIRE);
    b.rect(0, 8, 92, 20, 8, FIRE);
  });
  const box = t.bake(130, 110, (b) => {
    b.rect(0, 0, 124, 106, 12, SUN);
    b.rect(0, -2, 88, 40, 8, PINE);
    b.text("NEU", 0, -2, 27, SUN, { display: true });
  });
  const THINGS = [{ tex: cup, u: 0.2, h: 84 }, { tex: plant, u: 0.52, h: 168 }, { tex: box, u: 0.83, h: 106 }];
  const things = THINGS.map((x) => {
    const s = new Sprite(x.tex);
    s.anchor.set(0.5);
    props.addChild(s);
    return s;
  });

  const panel = () => {
    const f = field.getBoundingClientRect();
    const low = t.phone ? 84 : 128;
    return { x: f.left, y: f.top, w: f.width, h: Math.max(120, f.height - low), low };
  };
  const size = () => clamp(Math.min(panel().w / 470, panel().h / 330), 0.5, 1.25);
  const seat = (i: number): Vec => {
    const b = panel();
    const k = size();
    return { x: b.x + b.w * THINGS[i].u, y: b.y + b.h - 26 * k - THINGS[i].h * k };
  };

  let on = 1;
  let was = 1;
  let hop = 1;
  let wait = 1.2;
  let moves = 9;
  let shine = 0;
  let list: Print[] = [];
  let taken = 0;
  let own = 3.4;
  let shows = 0;
  let known = false;
  let asked: Vec | null = null;
  let me: Vec = { x: 0, y: 0 };
  let join = 0;

  const inside = (x: number, y: number) => {
    const b = panel();
    return x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h;
  };
  const view = (): Rectangle => {
    const b = panel();
    const w = PW * 1.7 * size();
    const h = PH * 1.7 * size();
    const c = !t.touch && t.pointer && inside(t.pointer.x, t.pointer.y) ? t.pointer : me;
    return new Rectangle(clamp(c.x - w / 2, b.x + 8, b.x + b.w - w - 8), clamp(c.y - h / 2, b.y + 8, b.y + b.h - h - 8), w, h);
  };
  onTap(t, (x, y) => {
    if (!inside(x, y)) return;
    known = true;
    moves = 9;
    asked = { x, y };
  }, inside);

  const shoot = () => {
    const r = view();
    t.over.visible = false;
    const tex = t.app.renderer.generateTexture({ target: t.app.stage, frame: r, resolution: Math.min(2, (window.devicePixelRatio || 1) * 1.2), antialias: true });
    t.over.visible = true;
    const box2 = new Container();
    const frame = new Graphics();
    for (let k = 5; k > 0; k--) slab(frame, -PW / 2 - 8 - k, -PH / 2 - 8 - k + 4, PW + 16 + k * 2, PH + 32 + k * 2, 6 + k).fill({ color: PINE, alpha: 0.035 });
    slab(frame, -PW / 2 - 8, -PH / 2 - 8, PW + 16, PH + 32, 5).fill(WHITE);
    const pic = new Sprite(tex);
    pic.anchor.set(0.5);
    pic.width = PW;
    pic.height = PH;
    box2.addChild(frame, pic);
    prints.addChild(box2);
    const slots = 4;
    const slotNo = taken % slots;
    const old = list.find((p) => p.slotNo === slotNo);
    if (old) {
      old.box.destroy({ children: true });
      old.tex.destroy(true);
      list = list.filter((p) => p !== old);
    }
    list.push({ box: box2, tex, from: { x: r.x + r.width / 2, y: r.y + r.height / 2 }, slotNo, t: 0, rot: (Math.random() - 0.5) * 0.24 });
    taken++;
    t.score(taken);
    shine = 1;
  };

  const cardQ = (i: number) => part(through(dealSec, t.H), [i * 0.25 - 0.02, i * 0.25 + 0.16]);

  return {
    station: (i): Pose | null => {
      if (i !== 1 || t.phone) return null;
      let top: DOMRect = cards[0].getBoundingClientRect();
      cards.forEach((c, n) => {
        if (cardQ(n) > 0.6) top = c.getBoundingClientRect();
      });
      const r = clamp(t.H * 0.036, 20, 34);
      return { x: top.left + top.width * 0.72, y: Math.min(...cards.filter((_, n) => !n || cardQ(n) > 0.6).map((c) => c.getBoundingClientRect().top)) - r + 6, r };
    },
    ball: (rest, info): Pose => {
      if (info.enter[1] > 0.02 || t.reduced) return rest;
      const r = lerp(rest.r, 27 * size(), join);
      const p = arc(rest, { x: me.x, y: me.y }, smooth(join), 80);
      return { ...p, r };
    },
    frame: (dt, info) => {
      const b = panel();
      const k = size();
      const here = info.enter[1] < 0.02 && !t.reduced;
      const fade = 1 - part(info.enter[1], [0, 0.28]);
      let busy = false;

      // The dot leaves the headline and starts posing.
      const goal = here && moves > 0 && b.y < t.H - 120 ? 1 : join > 0.99 && here ? 1 : 0;
      if (join !== goal) {
        join = goal ? Math.min(1, join + dt / 0.8) : Math.max(0, join - dt / 0.4);
        busy = true;
      }
      if (here && join >= 1) {
        if (hop < 1) {
          hop = Math.min(1, hop + dt / 0.5);
          busy = true;
        } else if (moves > 0) {
          busy = true;
          wait -= dt;
          if (wait <= 0) {
            was = on;
            on = (on + 1 + Math.floor(Math.random() * 2)) % 3;
            hop = 0;
            wait = 0.75;
            moves--;
          }
        }
        if (!known && shows < 2) {
          own -= dt;
          busy = true;
          if (own <= 0) {
            shoot();
            shows++;
            own = 2.4;
          }
        }
      }
      const rad = 27 * k;
      const a = seat(was);
      const c = seat(on);
      const m = arc(a, c, smooth(hop), 90 * k);
      me = { x: m.x, y: m.y - rad };
      if (asked) {
        asked = null;
        if (fade > 0.5) shoot();
      }

      set.clear();
      if (fade > 0 && b.y < t.H) {
        slab(set, b.x, b.y, b.w, b.h, 28).fill({ color: BLUE, alpha: fade });
        disc(set, b.x + b.w * 0.5, b.y + b.h * 0.42, Math.min(b.w, b.h) * 0.3).fill({ color: SUN, alpha: fade });
        slab(set, b.x, b.y + b.h - 26 * k, b.w, 26 * k, 13).fill({ color: PAPER, alpha: fade });
      }
      things.forEach((s, i) => {
        const q = seat(i);
        s.position.set(q.x, q.y + (THINGS[i].h * k) / 2);
        s.scale.set(k);
        s.alpha = fade;
      });

      // Viewfinder: four corners, only where a picture can be taken.
      finder.clear();
      if (here && fade > 0.5) {
        const v = view();
        const l = 20;
        for (const [x, y, sx, sy] of [[v.x, v.y, 1, 1], [v.right, v.y, -1, 1], [v.x, v.bottom, 1, -1], [v.right, v.bottom, -1, -1]]) finder.moveTo(x + l * sx, y).lineTo(x, y).lineTo(x, y + l * sy);
        finder.stroke({ width: 4, color: WHITE, cap: "round", join: "round" });
        finder.circle(v.right - 16, v.y + 16, 5).fill(FIRE);
      }
      flash.clear();
      if (shine > 0) {
        shine = Math.max(0, shine - dt / 0.28);
        slab(flash, b.x, b.y, b.w, b.h, 28).fill({ color: WHITE, alpha: shine * 0.85 });
        busy = true;
      }
      for (const p of list) {
        if (p.t < 1) {
          p.t = Math.min(1, p.t + dt / 0.65);
          busy = true;
        }
        const s = (t.phone ? 0.56 : 0.84) * clamp(b.w / 470, 0.9, 1.15);
        const to = { x: b.x + b.w * ((p.slotNo + 0.5) / 4), y: b.y + b.h + b.low * 0.6 };
        const q = arc(p.from, to, smooth(p.t), 60);
        p.box.position.set(q.x, q.y);
        p.box.rotation = p.rot * p.t;
        p.box.scale.set(lerp(1.3 * k, s, p.t) * (p.t < 0.2 ? clamp(back(p.t * 5), 0.4, 1.1) : 1));
        p.box.alpha = fade;
        p.box.visible = fade > 0;
      }

      cards.forEach((el, i) => el.style.setProperty("--q", String(t.phone ? 1 : t.reduced ? Number(i === 0 || cardQ(i) > 0) : i === 0 ? 1 : smooth(cardQ(i)))));
      return busy;
    },
  };
}
