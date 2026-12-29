import { Sprite, type Texture } from "pixi.js";
import { back, clamp, clamp01, part, slot, type Vec } from "./core";
import { BLUE, PINE, WHITE } from "./pieces";
import { makeRunner, onTap, through } from "./runner";
import type { Play, Pose, Tools } from "./sub";

/**
 * Social media: questions pop up, a tap sends the dot to answer them. If nobody does, it starts by itself.
 * Below, the four steps are posts in a feed, and every post gets its heart.
 */

const TALK: [string, string][] = [
  ["Habt ihr offen?", "Ja, bis 18 Uhr!"],
  ["Wo seid ihr genau?", "Direkt am Marktplatz."],
  ["Gibt es das in Blau?", "Klar, und in Rot."],
  ["Kann ich reservieren?", "Ist notiert!"],
  ["Auch am Samstag?", "Samstag auch."],
  ["Liefert ihr?", "Ja, im ganzen Ort."],
  ["Seid ihr neu hier?", "Ja, komm vorbei!"],
];
const H0 = 48;
const SPOTS: Vec[] = [{ x: 0.02, y: 0.03 }, { x: 0.44, y: 0.17 }, { x: 0.06, y: 0.31 }, { x: 0.4, y: 0.45 }, { x: 0, y: 0.59 }, { x: 0.46, y: 0.73 }, { x: 0.08, y: 0.87 }];

type Note = { spot: number; k: number; q: Sprite; a: Sprite; w: number; wa: number; age: number; state: "ask" | "next" | "said"; t: number };

export function create(t: Tools): Play {
  const field = t.one("field");
  const feed = t.one("feed");
  const feedSec = feed.closest<HTMLElement>("[data-sec]")!;
  const posts = [...feed.children] as HTMLElement[];
  const perch = t.one("perch");
  const run = makeRunner();

  const wide = (s: string) => s.length * 9.1 + 44;
  const bubble = (label: string, color: number, ink: number, side: -1 | 1): Texture => {
    const w = wide(label);
    return t.bake(w, H0 + 16, (b) => {
      b.shadowRect(w, H0, H0 / 2);
      b.poly([side * (w / 2 - 30), H0 / 2 - 5, side * (w / 2 - 10), H0 / 2 + 11, side * (w / 2 - 9), 0], color);
      b.rect(0, 0, w, H0, H0 / 2, color);
      b.text(label, 0, 0, 17, ink, { weight: "600" });
    });
  };
  const tex = TALK.map(([q, a]) => ({ q: bubble(q, WHITE, PINE, -1), a: bubble(a, BLUE, WHITE, 1), w: wide(q), wa: wide(a) }));

  let notes: Note[] = [];
  let nextK = 0;
  let spawn = 0.9;
  let said = 0;
  let mine = 3.6;
  let shows = 0;
  let known = false;

  const scale = () => clamp(field.clientWidth / 440, 0.72, 1.12) * (t.phone ? 0.94 : 1);
  const at = (n: Note, w: number): Vec => {
    const f = field.getBoundingClientRect();
    const s = SPOTS[n.spot];
    const k = scale();
    return { x: Math.min(f.left + s.x * f.width + (w * k) / 2, f.right - (w * k) / 2), y: f.top + s.y * f.height + (H0 * k) / 2 };
  };
  const answer = (n: Note) => {
    n.state = "next";
    run.go({
      at: () => {
        const p = at(n, n.w);
        return { x: p.x + (n.w / 2) * scale() - 14, y: p.y - (H0 / 2) * scale() - 14 };
      },
      hit: () => {
        n.state = "said";
        n.t = 0;
        said++;
        t.score(said);
        const p = at(n, n.wa);
        t.plusOne(p.x, p.y - 40);
      },
      hold: 0.22,
    });
  };
  const find = (x: number, y: number) => notes.find((n) => {
    const p = at(n, n.w);
    return n.state === "ask" && Math.abs(x - p.x) < (n.w / 2) * scale() + 8 && Math.abs(y - p.y) < (H0 / 2) * scale() + 8;
  });
  onTap(t, (x, y) => {
    const n = find(x, y);
    if (!n) return;
    known = true;
    answer(n);
  }, (x, y) => Boolean(find(x, y)));

  let hop = 1;
  let current = -1;

  return {
    station: (i): Pose | null => {
      if (i !== 1 || t.phone) return null;
      const s = slot(perch);
      return { ...s, y: s.y - (t.reduced ? 0 : Math.sin(clamp01(hop) * Math.PI) * 46) };
    },
    ball: (rest) => run.pose(rest),
    frame: (dt, info) => {
      const here = info.enter[1] < 0.1;
      let busy = run.step(dt, info.rest);
      if (!here && run.waiting()) run.reset();

      const cap = t.phone ? 5 : 6;
      if (here && notes.length < cap) {
        spawn -= dt;
        busy = true;
        if (spawn <= 0) {
          const free = SPOTS.map((_, i) => i).filter((i) => !notes.some((n) => n.spot === i) && (!t.phone || i < 6));
          const spot = free[Math.floor(Math.random() * free.length)];
          const k = nextK++ % TALK.length;
          const q = new Sprite(tex[k].q);
          const a = new Sprite(tex[k].a);
          for (const s of [q, a]) {
            s.anchor.set(0.5);
            t.under.addChild(s);
          }
          notes.push({ spot, k, q, a, w: tex[k].w, wa: tex[k].wa, age: 0, state: "ask", t: 0 });
          spawn = notes.length < cap - 1 && said === 0 ? 0.35 : 1.3;
        }
      }
      // Nobody has tapped yet: the dot shows what this is about.
      if (here && !known && !t.reduced && shows < 3) {
        mine -= dt;
        busy = true;
        if (mine <= 0) {
          const n = notes.find((x) => x.state === "ask");
          if (n) answer(n);
          shows++;
          mine = 2.6;
        }
      }

      const fade = 1 - part(info.enter[1], [0, 0.28]);
      const k = scale();
      notes = notes.filter((n) => {
        n.age += dt;
        if (n.age < 0.4 || n.state !== "ask") busy = true;
        const grow = t.reduced ? 1 : back(clamp01(n.age / 0.35));
        const p = at(n, n.w);
        n.q.visible = n.state !== "said" && fade > 0;
        n.q.position.set(p.x, p.y);
        n.q.scale.set(k * grow);
        n.q.alpha = fade;
        n.a.visible = n.state === "said" && fade > 0;
        if (n.state === "said") {
          n.t += dt;
          const pa = at(n, n.wa);
          const out = clamp01((n.t - 1.15) / 0.3);
          n.a.position.set(pa.x, pa.y - out * 26);
          n.a.scale.set(k * (t.reduced ? 1 : back(clamp01(n.t / 0.26))));
          n.a.alpha = fade * (1 - out);
          if (out >= 1) {
            n.q.destroy();
            n.a.destroy();
            return false;
          }
        }
        return true;
      });

      // The feed.
      const tr = through(feedSec, t.H);
      const f = tr * (posts.length - 1);
      const now = t.phone ? posts.length : Math.round(f);
      if (now !== current) {
        current = now;
        hop = 0;
        posts.forEach((p, i) => p.setAttribute("data-on", String(i <= now)));
      }
      if (hop < 1) {
        hop = Math.min(1, hop + dt / 0.45);
        busy = true;
      }
      if (t.phone) feed.style.transform = "";
      else {
        const y = -(posts[Math.min(posts.length - 1, Math.floor(f))].offsetTop + (f % 1) * (posts[0].offsetHeight + 16)) + posts[0].offsetTop;
        feed.style.transform = `translate3d(0, ${(t.reduced ? -posts[now].offsetTop + posts[0].offsetTop : y).toFixed(1)}px, 0)`;
      }
      return busy;
    },
  };
}
