import type { Graphics } from "pixi.js";

/** A circle as a polygon: the built-in circle of PixiJS shows a hairline seam when it is scaled up. */
export const disc = (g: Graphics, x: number, y: number, rad: number, n = 120) => {
  const pts: number[] = [];
  for (let i = 0; i < n; i++) pts.push(x + Math.cos((i / n) * Math.PI * 2) * rad, y + Math.sin((i / n) * Math.PI * 2) * rad);
  return g.poly(pts);
};

/** A rounded rectangle as a polygon, for the same reason. */
export const slab = (g: Graphics, x: number, y: number, w: number, h: number, r: number) => {
  const q = Math.max(0, Math.min(r, w / 2, h / 2));
  const n = q > 40 ? 20 : 12;
  const pts: number[] = [];
  for (const [cx, cy, a] of [[x + w - q, y + q, -0.5], [x + w - q, y + h - q, 0], [x + q, y + h - q, 0.5], [x + q, y + q, 1]]) {
    for (let i = 0; i <= n; i++) {
      const t = (a + (i / n) * 0.5) * Math.PI;
      pts.push(cx + Math.cos(t) * q, cy + Math.sin(t) * q);
    }
  }
  return g.poly(pts);
};

/** The same card with its upper left corner bitten off: three scallops, like a biscuit. */
export const bitten = (g: Graphics, x: number, y: number, w: number, h: number, r: number, b: number) => {
  const pts: number[] = [];
  for (const [cx, cy, a] of [[x + w - r, y + r, -0.5], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.5]]) {
    for (let i = 0; i <= 12; i++) {
      const t = (a + (i / 12) * 0.5) * Math.PI;
      pts.push(cx + Math.cos(t) * r, cy + Math.sin(t) * r);
    }
  }
  for (let i = 0; i <= 48; i++) {
    const t = (1 - i / 48) * (Math.PI / 2);
    const d = b * (0.8 + 0.2 * Math.abs(Math.sin(t * 6)));
    pts.push(x + Math.cos(t) * d, y + Math.sin(t) * d);
  }
  return g.poly(pts);
};
