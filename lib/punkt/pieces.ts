import { Container, Graphics, Text } from "pixi.js";
import { disc, slab } from "./disc";

/**
 * The marketing clutter that falls into the hero: every piece belongs to one service and is
 * drawn in code, so there is nothing to download. Sizes are design pixels, centred on 0,0.
 */

export const PINE = 0x123a2c;
export const SUN = 0xffd53d;
export const BLUE = 0x2250ff;
export const ROSE = 0xffb0cf;
export const FIRE = 0xff8433;
export const PAPER = 0xfffbf2;
export const WHITE = 0xffffff;

export type Fonts = { display: string; text: string };

export type PieceDef = {
  id: string;
  /** Service id, same as in the dictionary. */
  svc: string;
  w: number;
  h: number;
  round?: boolean;
  /** Corner radius of the body and the shape. */
  r?: number;
  /** Also used on phones, where the pile is smaller. */
  phone?: boolean;
  draw: (b: Brush) => void;
};

/** A few drawing helpers so each piece stays a handful of lines. */
export class Brush {
  readonly root = new Container();
  constructor(
    private fonts: Fonts,
    private res: number,
    readonly touch: boolean,
  ) {}

  private g() {
    const g = new Graphics();
    this.root.addChild(g);
    return g;
  }

  shadowRect(w: number, h: number, r: number) {
    const g = this.g();
    for (let k = 6; k > 0; k--) {
      const o = k * 1.5;
      slab(g, -w / 2 - o, -h / 2 - o + 5, w + o * 2, h + o * 2, r + o).fill({ color: PINE, alpha: 0.026 });
    }
  }

  shadowCircle(r: number) {
    const g = this.g();
    for (let k = 6; k > 0; k--) disc(g, 0, 5, r + k * 1.5).fill({ color: PINE, alpha: 0.026 });
  }

  card(w: number, h: number, r: number, color: number) {
    this.shadowRect(w, h, r);
    this.rect(0, 0, w, h, r, color);
    if (color === BLUE) this.g().roundRect(-w / 2 + 0.75, -h / 2 + 0.75, w - 1.5, h - 1.5, r).stroke({ width: 1.5, color: WHITE, alpha: 0.12 });
  }

  /** Centre-based rounded rectangle. */
  rect(x: number, y: number, w: number, h: number, r: number, color: number, alpha = 1) {
    slab(this.g(), x - w / 2, y - h / 2, w, h, r).fill({ color, alpha });
  }

  circle(x: number, y: number, r: number, color: number, alpha = 1) {
    disc(this.g(), x, y, r).fill({ color, alpha });
  }

  poly(points: number[], color: number) {
    this.g().poly(points).fill({ color });
  }

  line(points: number[], width: number, color: number, alpha = 1) {
    const g = this.g();
    g.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
    g.stroke({ width, color, alpha, cap: "round", join: "round" });
  }

  path(fn: (g: Graphics) => void) {
    fn(this.g());
  }

  text(label: string, x: number, y: number, size: number, color: number, o: { display?: boolean; weight?: "500" | "600" | "900"; rot?: number } = {}) {
    const t = new Text({
      text: label,
      resolution: this.res,
      style: {
        fontFamily: o.display ? this.fonts.display : this.fonts.text,
        fontSize: size,
        fontWeight: o.weight ?? (o.display ? "900" : "500"),
        fill: color,
        letterSpacing: o.display ? -size * 0.02 : 0,
      },
    });
    t.anchor.set(0.5);
    t.position.set(x, y);
    t.rotation = o.rot ?? 0;
    this.root.addChild(t);
  }
}

const heart = (g: Graphics, s: number, color: number) => {
  g.moveTo(0, s * 0.9)
    .bezierCurveTo(-s * 1.5, -s * 0.1, -s * 0.95, -s * 1.15, 0, -s * 0.42)
    .bezierCurveTo(s * 0.95, -s * 1.15, s * 1.5, -s * 0.1, 0, s * 0.9)
    .fill({ color });
};

const burst = (r: number, inner: number, n: number) => {
  const pts: number[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2;
    const k = i % 2 ? inner : r;
    pts.push(Math.cos(a) * k, Math.sin(a) * k);
  }
  return pts;
};

const bubble = (b: Brush, w: number, h: number, color: number, label: string, ink: number, tail: -1 | 1) => {
  b.shadowRect(w, h, h / 2);
  b.poly([tail * (w / 2 - 26), h / 2 - 4, tail * (w / 2 - 8), h / 2 + 9, tail * (w / 2 - 8), 0], color);
  b.rect(0, 0, w, h, h / 2, color);
  b.text(label, 0, 0, 16, ink, { weight: "600" });
};

/** Listed bottom to top: the first piece of a service is the base of its stack. */
export const PIECES: PieceDef[] = [
  // Social media: the questions nobody has answered yet
  { id: "offen", svc: "social-media", w: 146, h: 46, r: 23, phone: true, draw: (b) => bubble(b, 146, 46, WHITE, "Habt ihr offen?", PINE, -1) },
  {
    id: "folgen", svc: "social-media", w: 108, h: 44, r: 22,
    draw: (b) => { b.card(108, 44, 22, BLUE); b.text("Folgen", 0, 0, 16, WHITE, { weight: "600" }); },
  },
  {
    id: "herz", svc: "social-media", w: 66, h: 66, round: true, phone: true,
    draw: (b) => { b.shadowCircle(33); b.circle(0, 0, 33, WHITE); b.path((g) => heart(g, 17, FIRE)); },
  },
  { id: "preis", svc: "social-media", w: 88, h: 44, r: 22, draw: (b) => bubble(b, 88, 44, SUN, "Preis?", PINE, 1) },

  // Content
  {
    id: "foto", svc: "content", w: 128, h: 98, r: 8, phone: true,
    draw: (b) => {
      b.card(128, 98, 8, WHITE);
      b.rect(0, -5, 112, 74, 4, SUN);
      b.circle(26, -18, 11, FIRE);
      b.poly([-56, 32, -56, 8, -26, -14, 6, 14, 22, 2, 56, 26, 56, 32], BLUE);
    },
  },
  {
    id: "reel", svc: "content", w: 76, h: 124, r: 14, phone: true,
    draw: (b) => {
      b.card(76, 124, 14, BLUE);
      b.circle(0, -6, 21, WHITE);
      b.poly([-6, -16, -6, 4, 11, -6], BLUE);
      b.rect(-10, 46, 40, 5, 2.5, WHITE);
      b.rect(-18, 36, 24, 5, 2.5, WHITE);
    },
  },
  {
    id: "ton", svc: "content", w: 132, h: 42, r: 21,
    draw: (b) => {
      b.card(132, 42, 21, SUN);
      [8, 16, 24, 12, 20, 9, 18, 26, 13, 7, 15, 9].forEach((h, i) => b.rect(-49 + i * 9, 0, 4, h, 2, i < 6 ? BLUE : PINE));
    },
  },

  // Advertising
  {
    id: "anzeige", svc: "werbung", w: 142, h: 114, r: 12, phone: true,
    draw: (b) => {
      b.card(142, 114, 12, WHITE);
      b.rect(0, -23, 126, 52, 6, FIRE);
      b.circle(-32, -23, 14, WHITE);
      b.rect(22, -29, 48, 7, 3.5, WHITE);
      b.rect(14, -16, 32, 7, 3.5, WHITE);
      b.text("Anzeige", -36, 31, 14, PINE, { weight: "600" });
      b.rect(34, 31, 52, 26, 8, BLUE);
      b.poly([30, 25, 30, 37, 41, 31], WHITE);
    },
  },
  {
    id: "banner", svc: "werbung", w: 150, h: 36, r: 6,
    draw: (b) => { b.card(150, 36, 6, BLUE); b.text("NUR HEUTE", 0, 0, 19, SUN, { display: true }); },
  },
  {
    id: "ziel", svc: "werbung", w: 72, h: 72, round: true, phone: true,
    draw: (b) => { b.shadowCircle(36); b.circle(0, 0, 36, FIRE); b.circle(0, 0, 25, WHITE); b.circle(0, 0, 14, FIRE); b.circle(0, 0, 5, WHITE); },
  },
  {
    id: "rabatt", svc: "werbung", w: 84, h: 84, round: true,
    draw: (b) => { b.shadowCircle(36); b.poly(burst(43, 35, 14), SUN); b.text("%", 0, 0, 38, PINE, { display: true, rot: -0.2 }); },
  },

  // Websites
  {
    id: "browser", svc: "websites", w: 152, h: 108, r: 10, phone: true,
    draw: (b) => {
      b.card(152, 108, 10, WHITE);
      b.path((g) => g.moveTo(-76, -32).lineTo(76, -32).stroke({ width: 2, color: PINE, alpha: 0.12 }));
      [FIRE, SUN, BLUE].forEach((c, i) => b.circle(-62 + i * 13, -43, 4, c));
      b.rect(-32, -12, 64, 11, 3, PINE);
      b.rect(-42, 6, 44, 11, 3, PINE);
      b.rect(-46, 33, 36, 16, 5, BLUE);
      b.rect(38, 10, 48, 62, 6, ROSE);
    },
  },
  {
    id: "fehler", svc: "websites", w: 116, h: 78, r: 10,
    draw: (b) => { b.card(116, 78, 10, BLUE); b.text("404", 0, 1, 42, WHITE, { display: true }); },
  },
  {
    id: "shop", svc: "websites", w: 122, h: 46, r: 12,
    draw: (b) => { b.card(122, 46, 12, SUN); b.text("Zum Shop", 0, 0, 17, PINE, { weight: "600" }); },
  },
  {
    id: "zeiger", svc: "websites", w: 42, h: 58, r: 4, phone: true,
    draw: (b) => {
      const p = [-17, -26, -17, 17, -7, 8, 0, 25, 8, 21, 1, 5, 15, 4];
      b.path((g) => g.poly(p).fill({ color: BLUE }).stroke({ width: 4, color: WHITE, join: "round" }));
      b.poly(p, BLUE);
    },
  },

  // Hosting and technology
  {
    id: "server", svc: "technik", w: 136, h: 76, r: 12, phone: true,
    draw: (b) => {
      b.card(136, 76, 12, BLUE);
      [-17, 17].forEach((y, i) => {
        b.rect(0, y, 116, 25, 7, WHITE, 0.16);
        b.circle(-44, y, 4.5, SUN);
        b.circle(-31, y, 4.5, i ? SUN : WHITE);
        b.rect(28, y, 40, 4, 2, WHITE, 0.7);
      });
    },
  },
  {
    id: "laden", svc: "technik", w: 150, h: 46, r: 12,
    draw: (b) => {
      b.card(150, 46, 12, WHITE);
      b.rect(-20, 0, 88, 10, 5, ROSE);
      b.rect(-23, 0, 82, 10, 5, FIRE);
      b.text("99 %", 51, 0, 14, PINE, { weight: "600" });
    },
  },
  {
    id: "domain", svc: "technik", w: 90, h: 52, r: 26, phone: true,
    draw: (b) => { b.card(90, 52, 26, WHITE); b.text(".de", 0, -1, 28, PINE, { display: true }); },
  },
  {
    id: "schloss", svc: "technik", w: 56, h: 74, r: 12,
    draw: (b) => {
      b.path((g) => g.moveTo(-15, -4).lineTo(-15, -18).arc(0, -18, 15, Math.PI, 0).lineTo(15, -4).stroke({ width: 8, color: WHITE, cap: "round" }));
      b.path((g) => slab(g, -28, -7, 56, 44, 10).fill({ color: FIRE }));
      b.circle(0, 11, 6, PINE);
      b.rect(0, 20, 5, 13, 2.5, PINE);
    },
  },

  // AI and automation
  {
    id: "ablauf", svc: "ki", w: 122, h: 88, r: 14, phone: true,
    draw: (b) => {
      b.card(122, 88, 14, SUN);
      b.line([-36, 0, 0, 0, 30, -22], 3, PINE, 1);
      b.line([0, 0, 30, 22], 3, PINE, 1);
      b.circle(-38, 0, 11, BLUE);
      b.circle(0, 0, 7, PINE);
      b.rect(36, -22, 26, 20, 6, WHITE);
      b.rect(36, 22, 26, 20, 6, BLUE);
    },
  },
  {
    id: "prompt", svc: "ki", w: 154, h: 48, r: 24,
    draw: (b) => {
      b.card(154, 48, 24, WHITE);
      b.text("Mach mal Text", -15, 0, 15, PINE);
      b.circle(56, 0, 15, BLUE);
      b.line([56, 6, 56, -6], 3, WHITE);
      b.line([51, -1, 56, -6, 61, -1], 3, WHITE);
    },
  },
  {
    id: "erledigt", svc: "ki", w: 124, h: 44, r: 22,
    draw: (b) => {
      b.card(124, 44, 22, WHITE);
      b.circle(-41, 0, 13, SUN);
      b.line([-47, 0, -42, 5, -35, -5], 3, PINE);
      b.text("Erledigt", 16, 0, 16, PINE, { weight: "600" });
    },
  },
  {
    id: "schalter", svc: "ki", w: 90, h: 48, r: 24, phone: true,
    draw: (b) => { b.card(90, 48, 24, FIRE); b.circle(21, 0, 18, WHITE); },
  },

  // Advergaming: the parts of the Brand Run demo
  {
    id: "steuerkreuz", svc: "advergaming", w: 96, h: 96, r: 16, phone: true,
    draw: (b) => {
      b.path((g) => {
        for (let k = 5; k > 0; k--) slab(g, -48 - k, -16 - k + 5, 96 + k * 2, 32 + k * 2, 10 + k).fill({ color: PINE, alpha: 0.03 });
      });
      b.rect(0, 0, 96, 34, 9, BLUE);
      b.rect(0, 0, 34, 96, 9, BLUE);
      b.circle(0, 0, 8, SUN);
      b.poly([-42, 0, -34, -6, -34, 6], WHITE);
      b.poly([42, 0, 34, -6, 34, 6], WHITE);
      b.poly([0, -42, -6, -34, 6, -34], WHITE);
      b.poly([0, 42, -6, 34, 6, 34], WHITE);
    },
  },
  {
    id: "wirf", svc: "advergaming", w: 116, h: 46, r: 12, phone: true,
    draw: (b) => { b.card(116, 46, 12, FIRE); b.text(b.touch ? "Tipp mich" : "Wirf mich", 0, 0, 17, PINE, { weight: "600" }); },
  },
  {
    id: "hindernis", svc: "advergaming", w: 58, h: 58, r: 14,
    draw: (b) => { b.card(58, 58, 14, BLUE); b.line([-11, -11, 11, 11], 6, SUN); b.line([11, -11, -11, 11], 6, SUN); },
  },
  {
    id: "stein", svc: "advergaming", w: 58, h: 58, r: 14,
    draw: (b) => { b.card(58, 58, 14, SUN); b.rect(0, 0, 9, 26, 3, PINE); },
  },
];

/** The small token that is collected on the track and flies out at the end. */
export function drawToken(b: Brush, color: number, mark: number) {
  b.rect(0, 0, 24, 24, 6, color);
  b.rect(0, 0, 4, 11, 1.5, mark);
}
