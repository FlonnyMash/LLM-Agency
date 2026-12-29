import { Container, Graphics, Sprite, type Texture } from "pixi.js";
import Matter from "matter-js";
import { BLUE, PIECES, PINE, ROSE, SUN, WHITE, drawToken, type PieceDef } from "./pieces";
import { ROLLS, STEP, TAU, arc, back, backTo, baker, boot, bounce, clamp, clamp01, disc, lerp, lineOf, makeDot, makeEdge, makeSheet, mix, onWay, part, random, reading, rollRadius, slot, smooth, type Ramp, type Vec } from "./core";

/**
 * "Auf den Punkt": the full stop of the headline is a character. It sorts the marketing clutter
 * into the services, splits into the two founders, rolls through the process and lands as the
 * full stop of the last headline. It always wears the colour of the next section and spills it.
 *
 * The page stays plain HTML. This file draws one fixed canvas underneath it and takes every
 * position from the elements themselves ([data-p="..."]), so the layout lives in CSS only.
 * Pile: Matter.js. Everything after it is a pure function of the scroll position and rewinds.
 */

const { Engine, World, Bodies, Body, Sleeping, Query, Constraint } = Matter;

type Piece = {
  def: PieceDef;
  sprite: Sprite;
  body: Matter.Body;
  col: number;
  row: number;
  guided: boolean;
  from: { x: number; y: number; a: number };
  float: Vec;
  /** Phone only: the lane it waits in, how it leans there, and a nudge after a tap (0..1). */
  lane: number;
  lean: Vec;
  nudge: number;
};
type Pose = { x: number; y: number; a: number; s: number };
type Fx = { sprite: Sprite; vx: number; vy: number; vr: number; g: number; life: number; fade: number };


/* The first stage, as fractions of its scroll length. */
const HOP = [0.1, 0.17] as const;
const WIPE = [0.17, 0.31] as const;
const DROP = [0.3, 0.36] as const;
const ROLL = [0.36, 0.84] as const;
const FLOAT_AT = 0.19;
/** On a phone the text is read on its way up, so the dot is there before a section fills the window. In parts of its entry; the sub pages use the same end. */
const PHONE = { duo: 0.7, way: 0.8, end: 0.62 } as const;
const LANES = 3;

/** held: the page stands where the visitor left it without a scene (see Stage). */
export async function mountPunkt(root: HTMLElement, signal: AbortSignal, held: boolean): Promise<() => void> {
  const all = (name: string) => [...root.querySelectorAll<HTMLElement>(`[data-p="${name}"]`)];
  const one = (name: string) => {
    const el = all(name)[0];
    if (!el) throw new Error(`punkt: missing [data-p="${name}"]`);
    return el;
  };
  const host = one("canvas");
  const el = {
    stage: one("stage"), hero: one("hero"), heroSlot: one("hero-slot"), heroRow: one("hero-row"), sort: one("sort"), sortHead: one("sort-head"),
    duo: one("duo"), duoIn: one("duo-in"), way: one("way"), wayIn: one("way-in"), end: one("end"), endIn: one("end-in"), endSlot: one("end-slot"),
    button: one("button"), num: one("score-num"),
  };
  const lines = all("line");
  const cols = all("col");
  const shelves = all("shelf");
  const ramps = all("ramp");
  const notes = all("note");
  const heads = all("head");

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const { app, fonts } = await boot(dpr, ROSE);
  if (signal.aborted) {
    app.destroy(true, { children: true, texture: true });
    return () => undefined;
  }
  const canvas = app.canvas;
  host.appendChild(canvas);
  // PixiJS blocks touch scrolling on its canvas by default. This canvas covers the page, so hand it back.
  app.renderer.events.autoPreventDefault = false;
  canvas.style.touchAction = "auto";
  let place = reading([el.hero, el.sort, el.duo, el.way, el.end]);
  root.dataset.live = "true";
  const edge = makeEdge();
  const sheet = makeSheet(app, root, host, touch);

  const bake = baker(app, fonts, dpr, touch);
  const tokenTex = bake(24, 24, (b) => drawToken(b, SUN, PINE));
  const confetti = [SUN, BLUE, PINE, WHITE].map((c) => bake(24, 24, (b) => drawToken(b, c, c === SUN || c === WHITE ? PINE : WHITE)));
  const plusTex = bake(44, 30, (b) => b.text("+1", 0, 0, 28, WHITE, { display: true }));

  /* --------------------------------------------------------- display list -- */
  const ground = new Graphics();
  const tracks = new Graphics();
  const pieceLayer = new Container({ sortableChildren: true });
  const tokenLayer = new Container();
  const fxLayer = new Container();
  const main = makeDot();
  const mate = makeDot();
  mate.body.tint = PINE;
  mate.dot.visible = false;
  const ball = main.dot;
  app.stage.addChild(ground, tracks, pieceLayer, tokenLayer, mate.dot, ball, fxLayer);
  const tokens = ramps.map(() => {
    const s = new Sprite(tokenTex);
    s.anchor.set(0.5);
    tokenLayer.addChild(s);
    return s;
  });

  /* --------------------------------------------------------------- layout -- */
  const rnd = random(11);
  let W = innerWidth;
  let H = innerHeight;
  /** The height the journey is measured in: the window with all browser bars shown. innerHeight jumps when Safari folds its bar away. */
  let view = innerHeight;
  let phone = W <= 860;
  let pileScale = 1;
  let shelfScale = 1;

  /** Lower edge of the longest service note: pieces and stacks stay below it. */
  const noteBottom = () => Math.max(...notes.map((e) => e.getBoundingClientRect().bottom));
  const measure = () => {
    W = document.documentElement.clientWidth;
    H = innerHeight;
    view = el.sort.clientHeight || H; // fills the pinned stage, which is 100svh high
    phone = W <= 860;
    if (phone) {
      // As big as fits under the buttons: loose pieces need about 1.7 times their own area.
      const free = view - (el.heroRow.offsetTop + el.heroRow.offsetHeight) - 20;
      const area = PIECES.reduce((sum, d) => (d.phone ? sum + d.w * d.h : sum), 0);
      pileScale = clamp(Math.sqrt((W * Math.max(120, free)) / (area * 1.7)), 0.5, 1.05);
    } else pileScale = clamp(W / 1180, 0.82, 1.3);
    sheet.size(W, H, phone);
    if (!phone && shelves.length) {
      const base = shelves[0].getBoundingClientRect().top;
      const room = base - noteBottom() - 24;
      shelfScale = Math.min((cols[0].clientWidth - 14) / 156, room / 360, 1.25);
    }
  };
  measure();

  /* -------------------------------------------------------------- physics -- */
  const engine = Engine.create({ enableSleeping: true });
  engine.gravity.y = 1.15;
  let walls: Matter.Body[] = [];
  let letters: Matter.Body[] = [];

  const buildWalls = () => {
    World.remove(engine.world, walls);
    const o = { isStatic: true, friction: 0.8 };
    walls = [
      Bodies.rectangle(W / 2, H + 100, W + 1200, 200, o),
      Bodies.rectangle(-100, H / 2 - 1500, 200, H + 4000, o),
      Bodies.rectangle(W + 100, H / 2 - 1500, 200, H + 4000, o),
    ];
    World.add(engine.world, walls);
  };
  /** On a wide screen the headline is solid: things land on the words instead of covering them. */
  const buildLetters = () => {
    World.remove(engine.world, letters);
    letters = [];
    if (phone) return;
    const o = { isStatic: true, friction: 0.9 };
    for (const l of lines) {
      const r = l.getBoundingClientRect();
      const fs = parseFloat(getComputedStyle(l).fontSize);
      const top = r.top + fs * 0.12;
      const h = Math.max(20, r.bottom - top);
      letters.push(Bodies.rectangle(r.left + r.width / 2, top + h / 2, r.width, h, { ...o, chamfer: { radius: 8 } }));
    }
    const d = el.heroSlot.getBoundingClientRect();
    letters.push(Bodies.circle(d.left + d.width / 2, d.top + d.height / 2, d.width * 0.62, o));
    World.add(engine.world, letters);
  };
  /** Coming back to the top, pieces may still hang where the words are. Wait until they have dropped. */
  const wordsClear = () => {
    const boxes = lines.map((l) => l.getBoundingClientRect());
    return !pieces.some((p) => !p.guided && boxes.some((b) => p.body.bounds.max.x > b.left && p.body.bounds.min.x < b.right && p.body.bounds.max.y > b.top && p.body.bounds.min.y < b.bottom));
  };
  buildWalls();

  const makeBody = (d: PieceDef, x: number, y: number, a: number) => {
    const o = { restitution: 0.28, friction: 0.45, frictionAir: 0.012, density: 0.0011, angle: a, sleepThreshold: 45 };
    const s = pileScale;
    return d.round
      ? Bodies.circle(x, y, (d.w / 2) * s, o)
      : Bodies.rectangle(x, y, d.w * s, d.h * s, { ...o, chamfer: { radius: Math.min(d.r ?? 6, d.h / 2 - 1) * s * 0.92 } });
  };

  const order = cols.map((c) => c.dataset.svc ?? "");
  let builtScale = pileScale;
  let builtPhone = phone;
  let pieces: Piece[] = [];
  const buildPieces = () => {
    for (const p of pieces) {
      World.remove(engine.world, p.body);
      p.sprite.destroy({ texture: true });
    }
    const defs = PIECES.filter((d) => !phone || d.phone);
    const rows = new Map<string, number>();
    // Shuffled drop order, always the same one.
    const drop = defs.map((_, i) => i);
    for (let i = drop.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [drop[i], drop[j]] = [drop[j], drop[i]];
    }
    const onWords = new Set(["zeiger", "herz", "preis"]);
    pieces = defs.map((def, i) => {
      const row = rows.get(def.svc) ?? 0;
      rows.set(def.svc, row + 1);
      const n = drop.indexOf(i);
      const x = phone ? lerp(50, W - 50, rnd()) : onWords.has(def.id) ? lerp(W * 0.12, W * 0.5, rnd()) : lerp(W * 0.68, W * 0.95, rnd());
      const body = makeBody(def, x, -90 - n * 78, (rnd() - 0.5) * 1.4);
      const sprite = new Sprite(bake(def.w, def.h, def.draw));
      sprite.anchor.set(0.5);
      pieceLayer.addChild(sprite);
      return { def, sprite, body, col: order.indexOf(def.svc), row, guided: false, from: { x, y: 0, a: 0 }, float: { x, y: 0 }, lane: 0, lean: { x: 0, y: 0 }, nudge: 1 };
    });
    World.add(engine.world, pieces.map((p) => p.body));
    builtScale = pileScale;
    builtPhone = phone;
  };
  buildPieces();

  /**
   * Phone: the loose pieces wait in lanes, in the rows that are still empty. They are dealt in the
   * order they will be sorted, so the lanes empty evenly, and shuffled within their lane.
   */
  let lanes: Piece[][] = [];
  const dealLanes = () => {
    const r = random(5);
    lanes = Array.from({ length: LANES }, () => []);
    [...pieces].sort((p, q) => p.col - q.col).forEach((p, i) => {
      p.lane = i % LANES;
      p.lean = { x: r() - 0.5, y: r() - 0.5 };
      const lane = lanes[p.lane];
      lane.splice(Math.floor(r() * (lane.length + 1)), 0, p);
    });
  };
  /** Where each piece hovers between the pile and its shelf: an even scatter, never over a text. */
  const scatter = () => {
    if (phone) return dealLanes();
    const top = noteBottom() - el.sort.getBoundingClientRect().top + 60;
    const shelf = H - (el.sort.clientHeight - shelfOffset()) - 60;
    const x0 = W * 0.08;
    const x1 = W * 0.92;
    const nx = 8;
    const ny = Math.ceil(pieces.length / nx);
    const cells = pieces.map((_, i) => i);
    const r = random(5);
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    pieces.forEach((p, i) => {
      const c = cells[i];
      p.float = {
        x: lerp(x0, x1, ((c % nx) + 0.5 + (r() - 0.5) * 0.5) / nx),
        y: lerp(top, shelf, (Math.floor(c / nx) + 0.5 + (r() - 0.5) * 0.5) / ny),
      };
    });
  };
  const shelfOffset = () => shelves[0].getBoundingClientRect().top - el.sort.getBoundingClientRect().top;
  scatter();

  /* ---------------------------------------------------------------- state -- */
  const s = { a: 0, toDuo: 0, toWay: 0, way: 0, toEnd: 0 };
  let snapped = false;
  let floating = false;
  let introT = scrollY < H * 0.3 && !reduced ? -0.95 : 1;
  let landed = introT >= 1;
  let pos: Vec = { x: W / 2, y: -100 };
  let radius = 20;
  let angle = 0;
  let speed = 0;
  let squash = 0;
  let hopT = 1;
  let blink = 3;
  let look: Vec = { x: 0.6, y: 0.5 };
  let pointer: Vec | null = null;
  let score = -1;
  let burstDone = false;
  const sorted: boolean[] = cols.map(() => false);
  const colHop = cols.map(() => 1);
  let fx: Fx[] = [];
  let lastScroll = -1;
  let force = 4;
  let chosen = -1;
  let shown = -2;

  const addFx = (tex: Texture, x: number, y: number, o: Partial<Fx> & { scale?: number }) => {
    const sprite = new Sprite(tex);
    sprite.anchor.set(0.5);
    sprite.position.set(x, y);
    sprite.scale.set(o.scale ?? 1);
    fxLayer.addChild(sprite);
    fx.push({ sprite, vx: o.vx ?? 0, vy: o.vy ?? -90, vr: o.vr ?? 0, g: o.g ?? 90, life: o.life ?? 0.8, fade: o.fade ?? 0.35 });
  };
  const plusOne = (x: number, y: number) => {
    if (!reduced && snapped && fx.length < 40) addFx(plusTex, x, y, {});
  };

  /* --------------------------------------------------------- the ball path -- */
  const rampLine = (i: number): Ramp => lineOf(ramps[i], i, phone);
  const wayR = () => rollRadius(H, phone);

  /* ---------------------------------------------------------------- input -- */
  let drag: Matter.Constraint | null = null;
  let pressed: { x: number; y: number; t: number } | null = null;
  const at = (x: number, y: number) => {
    const hits = Query.point(pieces.filter((p) => !p.guided).map((p) => p.body), { x, y });
    return hits[hits.length - 1] ?? null;
  };
  /** A finger is not a needle: a tap that lands just beside a piece counts. */
  const closest = (x: number, y: number, reach: number) => {
    let best: Matter.Body | null = null;
    let min = reach;
    for (const p of pieces) {
      if (p.guided) continue;
      const b = p.body.bounds;
      const d = Math.hypot(x - clamp(x, b.min.x, b.max.x), y - clamp(y, b.min.y, b.max.y));
      if (d < min) {
        min = d;
        best = p.body;
      }
    }
    return best;
  };
  const onBall = (x: number, y: number) => Math.hypot(x - pos.x, y - pos.y) < Math.max(radius * 1.5, 24);
  const kick = (b: Matter.Body, power: number) => {
    Sleeping.set(b, false);
    Body.setVelocity(b, { x: (Math.random() - 0.5) * power * 0.8, y: -power });
    Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.35);
  };
  /** Between pile and row a piece is not in the physics world, so a tap makes it wobble in place. */
  const nudge = (x: number, y: number) => {
    const far = (p: Piece) => Math.hypot(x - p.sprite.x, y - p.sprite.y);
    const p = pieces.reduce((a, b) => (far(b) < far(a) ? b : a));
    if (!reduced && far(p) < 60) p.nudge = 0;
  };
  const down = (e: PointerEvent) => {
    pressed = { x: e.clientX, y: e.clientY, t: performance.now() };
    if (e.pointerType === "touch") return; // a finger scrolls the page, a tap is handled on release
    if (e.button !== 0) return;
    const b = at(e.clientX, e.clientY);
    if (!b) return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    Sleeping.set(b, false);
    const dx = e.clientX - b.position.x;
    const dy = e.clientY - b.position.y;
    drag = Constraint.create({ pointA: { x: e.clientX, y: e.clientY }, bodyB: b, pointB: { x: dx, y: dy }, length: 0, stiffness: 0.14, damping: 0.12 });
    World.add(engine.world, drag);
    canvas.style.cursor = "grabbing";
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "touch") pointer = { x: e.clientX, y: e.clientY };
    if (drag) {
      drag.pointA = { x: e.clientX, y: clamp(e.clientY, 0, H - 4) };
      if (drag.bodyB) Sleeping.set(drag.bodyB, false);
    } else if (e.target === canvas && e.pointerType !== "touch") {
      canvas.style.cursor = onBall(e.clientX, e.clientY) ? "pointer" : at(e.clientX, e.clientY) ? "grab" : "default";
    }
  };
  const release = () => {
    if (!drag) return;
    const b = drag.bodyB;
    World.remove(engine.world, drag);
    drag = null;
    canvas.style.cursor = "default";
    if (b) {
      const v = Math.hypot(b.velocity.x, b.velocity.y);
      if (v > 38) Body.setVelocity(b, { x: (b.velocity.x / v) * 38, y: (b.velocity.y / v) * 38 });
    }
  };
  const up = (e: PointerEvent) => {
    const tap = pressed && performance.now() - pressed.t < 350 && Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) < 9;
    pressed = null;
    const dragged = drag;
    release();
    if (!tap || e.target !== canvas) return;
    if (onBall(e.clientX, e.clientY)) {
      hopT = 0;
      blink = 0;
      return;
    }
    if (phone && s.a > FLOAT_AT) return nudge(e.clientX, e.clientY);
    const b = dragged?.bodyB ?? at(e.clientX, e.clientY) ?? (e.pointerType === "touch" ? closest(e.clientX, e.clientY, 40) : null);
    if (!b) return;
    kick(b, 15);
    for (const p of pieces) {
      const d = Math.hypot(p.body.position.x - b.position.x, p.body.position.y - b.position.y);
      if (p.body !== b && !p.guided && d < 150) kick(p.body, 6 * (1 - d / 190));
    }
  };
  const cancel = () => {
    pressed = null;
    release();
  };
  const opts = { signal };
  canvas.addEventListener("pointerdown", down, opts);
  window.addEventListener("pointermove", move, { passive: true, signal });
  window.addEventListener("pointerup", up, opts);
  window.addEventListener("pointercancel", cancel, opts);
  cols.forEach((c, i) => {
    const jump = () => {
      if (!sorted[i]) return;
      if (!reduced) colHop[i] = 0;
      chosen = i;
      force = 4;
    };
    c.addEventListener("pointerenter", jump, opts);
    c.addEventListener("focusin", jump, opts);
    c.addEventListener("click", jump, opts);
  });
  // A link that is focused by keyboard must be on screen: bring the page to the moment that shows it.
  const stageTop = () => el.stage.getBoundingClientRect().top + scrollY;
  const stageLen = () => el.stage.offsetHeight - view;
  el.sort.addEventListener("focusin", (e) => {
    if ((e.target as HTMLElement).matches(":focus-visible") && s.a < 0.95) window.scrollTo(0, stageTop() + stageLen() * 0.98);
  }, opts);
  el.hero.addEventListener("focusin", (e) => {
    if ((e.target as HTMLElement).matches(":focus-visible") && s.a > 0.08) window.scrollTo(0, stageTop());
  }, opts);

  // "Chaos sortieren" and the link in the bar play the first stage; any input of the visitor stops it.
  let tour = 0;
  const stopTour = () => cancelAnimationFrame(tour);
  for (const ev of ["wheel", "touchstart", "keydown", "pointerdown"]) window.addEventListener(ev, stopTour, { passive: true, signal });
  root.querySelectorAll<HTMLAnchorElement>('a[href="#leistungen"]').forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    stopTour();
    const from = scrollY;
    const to = stageTop() + stageLen() * 0.97;
    const ms = reduced ? 0 : clamp(Math.abs(to - from) * 1.35, 500, 5200);
    const t0 = performance.now();
    const go = (now: number) => {
      const t = ms ? clamp01((now - t0) / ms) : 1;
      window.scrollTo(0, lerp(from, to, lerp(t, smooth(t), 0.6)));
      if (t < 1) tour = requestAnimationFrame(go);
    };
    tour = requestAnimationFrame(go);
  }, opts));

  // Whoever is at the services by now, through a link or by scrolling, finds them sorted already.
  if (held && place.at === el.sort) window.scrollTo(0, stageTop() + stageLen() * 0.97);
  else if (held && place.at !== el.hero) backTo(place);

  const relayout = () => {
    const w0 = W;
    const h0 = H;
    measure();
    if (W !== w0 || H !== h0) buildWalls();
    if (phone !== builtPhone) buildPieces();
    else if (Math.abs(pileScale - builtScale) > 0.001) {
      const k = pileScale / builtScale;
      for (const p of pieces) Body.scale(p.body, k, k);
      builtScale = pileScale;
    }
    for (const p of pieces) {
      if (p.guided) continue;
      const m = 30;
      Body.setPosition(p.body, { x: clamp(p.body.position.x, m, W - m), y: Math.min(p.body.position.y, H - m) });
      Sleeping.set(p.body, false);
    }
    if (letters.length || s.a < HOP[0]) buildLetters();
    scatter();
    force = 4;
  };
  const ro = new ResizeObserver(relayout);
  ro.observe(root);
  window.addEventListener("resize", relayout, opts);
  buildLetters();

  /* --------------------------------------------------------------- pieces -- */
  const setFloating = (on: boolean) => {
    if (on === floating) return;
    floating = on;
    engine.enableSleeping = !on;
    engine.gravity.y = on ? 0 : 1.15;
    for (const p of pieces) {
      if (p.guided) continue;
      Sleeping.set(p.body, false);
      p.body.frictionAir = on ? 0.09 : 0.012;
      if (on) Body.setAngularVelocity(p.body, (Math.random() - 0.5) * 0.06);
    }
  };

  /** The place of a piece on its shelf (wide) or in its row (phone). */
  const shelfPose = (p: Piece): { x: number; y: number; s: number } => {
    if (phone) {
      const r = cols[p.col].getBoundingClientRect();
      const cell = Math.min(68, W * 0.16);
      const fit = Math.min((r.height - 16) / p.def.h, cell / p.def.w, 0.9);
      return { x: r.right - 42 - cell / 2 - p.row * (cell + 6), y: r.top + r.height / 2, s: fit };
    }
    const r = shelves[p.col].getBoundingClientRect();
    let y = r.top;
    for (const o of pieces) {
      if (o.col !== p.col || o.row > p.row) continue;
      y -= o.row === p.row ? (o.def.h * shelfScale) / 2 : (o.def.h + 7) * shelfScale;
    }
    return { x: r.left + r.width / 2, y: y - 3, s: shelfScale };
  };

  /** A column is sorted when the ball has just rolled past it. */
  const passOf = (i: number) => lerp(ROLL[0], ROLL[1], (i + 0.95) / cols.length);

  /** Phone: the place of a loose piece while the rows before `first` are taken. */
  const lanePose = (p: Piece, first: number, rows: DOMRect[]): Pose => {
    const top = rows[first].top;
    const wide = (rows[0].width - 42) / LANES; // the ball rolls down the right edge
    const mates = lanes[p.lane].filter((o) => o.col >= first);
    const high = (rows[rows.length - 1].bottom - top) / mates.length;
    const size = Math.min(pileScale, (wide - 16) / p.def.w, (high - 14) / p.def.h);
    return {
      x: rows[0].left + wide * (p.lane + 0.5) + p.lean.x * 0.6 * (wide - p.def.w * size),
      y: top + high * (mates.indexOf(p) + 0.5) + p.lean.y * 0.6 * (high - p.def.h * size),
      a: (p.lean.x + p.lean.y) * 0.3,
      s: size,
    };
  };
  const blend = (a: Pose, b: Pose, t: number): Pose => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), a: lerp(a.a, b.a, t), s: lerp(a.s, b.s, t) });
  /** Phone: out of the pile into the lanes, then down by one row each time before a row is filled. */
  const loosePose = (p: Piece, sa: number, rows: DOMRect[]): Pose => {
    let first = 0;
    while (first < p.col && sa > passOf(first) - 0.01) first++;
    let pose = lanePose(p, first, rows);
    if (first < p.col) pose = blend(pose, lanePose(p, first + 1, rows), smooth(clamp01((sa - passOf(first) + 0.042) / 0.032)));
    const wait = FLOAT_AT + 0.03 * (lanes[p.lane].indexOf(p) / lanes[p.lane].length);
    return blend({ ...p.from, s: pileScale }, pose, smooth(part(sa, [wait, wait + 0.08])));
  };

  const updatePieces = (sa: number, dt: number) => {
    const n = cols.length;
    const loose = phone && !reduced && sa > FLOAT_AT;
    const rows = loose ? cols.map((c) => c.getBoundingClientRect()) : [];
    let done = 0;
    for (let i = 0; i < n; i++) {
      const pass = passOf(i);
      const colQ = clamp01((sa - pass + 0.05) / 0.08);
      const on = reduced ? sa > FLOAT_AT : phone ? sa > pass - 0.006 : colQ > 0.9;
      if (on !== sorted[i]) {
        sorted[i] = on;
        cols[i].dataset.on = String(on);
        chosen = -1;
        if (on) {
          const top = shelves[i].getBoundingClientRect();
          const high = pieces.reduce((sum, p) => (p.col === i ? sum + (p.def.h + 7) * shelfScale : sum), 0);
          plusOne(phone ? W - 46 : top.left + top.width / 2, top.top - (phone ? 0 : high + 16));
        }
      }
      if (on) done++;
      if (colHop[i] < 1) colHop[i] = Math.min(1, colHop[i] + dt / 0.6);
      for (const p of pieces) {
        if (p.col !== i) continue;
        // Quicker on a phone: everything lies still for a moment before the next row starts.
        const q = reduced ? (on ? 1 : 0) : phone ? clamp01((sa - pass + 0.044 - p.row * 0.006) / 0.036) : clamp01((sa - pass + 0.05 - p.row * 0.008) / 0.056);
        const held = q > 0 || loose;
        p.sprite.zIndex = q > 0 ? 1 : 0;
        if (p.nudge < 1) p.nudge = Math.min(1, p.nudge + dt / 0.7);
        if (held && !p.guided) {
          p.guided = true;
          if (drag?.bodyB === p.body) release();
          p.from = { x: p.body.position.x, y: p.body.position.y, a: Math.atan2(Math.sin(p.body.angle), Math.cos(p.body.angle)) };
          // Scrolled on before it has dropped: it comes from below, not down across the headline.
          if (loose && p.from.y < -60) p.from.y = H + 90;
          World.remove(engine.world, p.body);
        } else if (!held && p.guided) {
          p.guided = false;
          // The body has stayed where it was taken from; the window may have changed since.
          Body.setPosition(p.body, { x: clamp(p.body.position.x, 30, W - 30), y: Math.min(p.body.position.y, H - 30) });
          Body.setVelocity(p.body, { x: 0, y: 0 });
          p.body.frictionAir = floating ? 0.09 : 0.012;
          Sleeping.set(p.body, false);
          World.add(engine.world, p.body);
        }
        if (p.guided) {
          const t = shelfPose(p);
          const from = loose ? loosePose(p, sa, rows) : { ...p.from, s: pileScale };
          const k = smooth(q);
          // The rows on a phone are close together: no swing past the target there.
          const rise = phone ? 1 - Math.pow(1 - q, 3) : q < 1 ? back(q) : 1;
          const wobble = p.nudge < 1 ? Math.sin(p.nudge * TAU * 2) * (1 - p.nudge) * 0.35 : 0;
          const hop = colHop[i] < 1 ? Math.sin(clamp01(colHop[i] * 1.5 - p.row * 0.13) * Math.PI) * (phone ? 7 : 8 + p.row * 9) : 0;
          p.sprite.position.set(lerp(from.x, t.x, k), lerp(from.y, t.y, rise) - hop);
          p.sprite.rotation = lerp(from.a, 0, k) + wobble;
          p.sprite.scale.set(lerp(from.s, t.s, k));
        } else {
          p.sprite.position.copyFrom(p.body.position);
          p.sprite.rotation = p.body.angle;
          p.sprite.scale.set(pileScale);
        }
        const y = p.sprite.y;
        p.sprite.visible = y > -140 && y < H + 160;
      }
    }
    // The note shows the service that was sorted last, or the one the visitor points at.
    const note = chosen >= 0 && sorted[chosen] ? chosen : done - 1;
    if (note !== shown) {
      shown = note;
      cols.forEach((c, i) => (c.dataset.active = String(i === note)));
    }
    return done;
  };

  const stepPhysics = () => {
    if (floating) {
      for (const p of pieces) {
        if (p.guided || drag?.bodyB === p.body) continue;
        const b = p.body;
        const k = 2.3e-5 * b.mass;
        b.force.x += clamp(p.float.x - b.position.x, -320, 320) * k;
        b.force.y += clamp(p.float.y - b.position.y, -320, 320) * k;
        Body.setAngularVelocity(b, b.angularVelocity * 0.985 - Math.sin(b.angle) * 0.0009);
      }
    }
    Engine.update(engine, STEP);
  };
  const restless = () => drag !== null || pieces.some((p) => !p.guided && !p.body.isSleeping && (p.body.speed > 0.06 || p.body.angularSpeed > 0.002 || !floating));

  /* ---------------------------------------------------------------- frame -- */
  const setStyle = (e: HTMLElement, opacity: number, shift = 0) => {
    const o = opacity.toFixed(3);
    if (e.style.opacity !== o) {
      e.style.opacity = o;
      e.dataset.off = String(opacity < 0.5);
    }
    const t = shift ? `translate3d(0, ${shift.toFixed(1)}px, 0)` : "";
    if (e.style.transform !== t) e.style.transform = t;
  };

  let acc = 0;
  let prev = performance.now();
  let raf = 0;

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    const y = scrollY;
    const moved = lastScroll >= 0 ? y - lastScroll : 0;
    lastScroll = y;
    sheet.look();

    // 1 · where the page is
    const aRect = el.stage.getBoundingClientRect();
    const dRect = el.duo.getBoundingClientRect();
    const wRect = el.way.getBoundingClientRect();
    const eRect = el.end.getBoundingClientRect();
    const rl = ramps.map((_, i) => rampLine(i));
    // With the browser bars folded away the last section is lower than the window and never reaches its top.
    const end = phone ? PHONE.end : 1 - Math.max(0, H - eRect.height) / view;
    const goal = {
      a: clamp01(-aRect.top / Math.max(1, aRect.height - view)),
      toDuo: clamp01((1 - dRect.top / view) / (phone ? PHONE.duo : 1)),
      toWay: clamp01((1 - wRect.top / view) / (phone ? PHONE.way : 1)),
      way: phone
        ? clamp01((view * 0.52 - rl[0].a.y) / Math.max(1, rl[rl.length - 1].b.y - rl[0].a.y))
        : clamp01(-wRect.top / Math.max(1, wRect.height - view)),
      toEnd: clamp01((1 - eRect.top / view) / end),
    };
    let settling = false;
    for (const k of Object.keys(goal) as (keyof typeof goal)[]) {
      const d = goal[k] - s[k];
      if (reduced || !snapped || Math.abs(d) < 0.0004) s[k] = goal[k];
      else {
        s[k] += d * (1 - Math.exp(-dt * 11));
        settling = true;
      }
    }
    // Noted in every frame: once the phone is turned, all heights are different.
    place = s.toDuo > 0.5 ? reading([el.duo, el.way, el.end]) : { at: s.a < 0.3 ? el.hero : el.sort, share: 0 };
    const first = !snapped;

    // 2 · physics, only while the pile exists
    if (letters.length && s.a > HOP[0]) {
      World.remove(engine.world, letters);
      letters = [];
      for (const p of pieces) Sleeping.set(p.body, false);
    } else if (!letters.length && !phone && s.a < HOP[0] * 0.6 && wordsClear()) buildLetters();
    setFloating(s.a > FLOAT_AT && !reduced && !phone);
    if (!floating && s.a < FLOAT_AT && Math.abs(moved) > 3 && !reduced) {
      for (const p of pieces) {
        if (p.guided) continue;
        Sleeping.set(p.body, false);
        Body.setVelocity(p.body, { x: p.body.velocity.x + (Math.random() - 0.5) * 0.8, y: p.body.velocity.y - Math.min(2.4, Math.abs(moved) * 0.03) * Math.random() });
      }
    }
    if (first && reduced) for (let i = 0; i < 420; i++) stepPhysics();
    const live = s.a < 0.95 && restless();
    if (live) {
      acc = Math.min(acc + dt * 1000, STEP * 3);
      while (acc >= STEP) {
        stepPhysics();
        acc -= STEP;
      }
    }

    // 3 · anything to draw?
    blink -= dt;
    const blinking = blink < 0.16;
    const mateBlink = mate.dot.visible && blink < 0.52;
    if (blink < 0) blink = 2.5 + Math.random() * 3.5;
    const target = pointer ?? { x: W * 0.8, y: H * 0.9 };
    const lx = target.x - pos.x;
    const ly = target.y - pos.y;
    const ld = Math.max(1, Math.hypot(lx, ly));
    const near = Math.min(1, ld / 90);
    const nl = { x: look.x + ((lx / ld) * near - look.x) * Math.min(1, dt * 9), y: look.y + ((ly / ld) * near - look.y) * Math.min(1, dt * 9) };
    const looking = Math.hypot(nl.x - look.x, nl.y - look.y) > 0.002;
    look = nl;
    const busy = live || settling || moved !== 0 || introT < 1 || hopT < 1 || fx.length > 0 || blinking || mateBlink || looking || speed > 1 || squash > 0.01 || colHop.some((h) => h < 1) || pieces.some((q) => q.nudge < 1);
    if (busy) force = 2;
    if (force <= 0) return;
    force--;

    // 4 · the ball
    const hs = slot(el.heroSlot);
    const es = slot(el.endSlot);
    const sr = shelves.map((e) => e.getBoundingClientRect());
    const sortR = phone ? 13 : clamp(W * 0.016, 15, 24);
    const c1 = { x: W * 0.5, y: view * (phone ? 0.34 : 0.4) };
    let laneA: Vec;
    let laneB: Vec;
    if (phone) {
      const r0 = cols[0].getBoundingClientRect();
      const rn = cols[cols.length - 1].getBoundingClientRect();
      laneA = { x: r0.right - sortR - 2, y: r0.top + sortR };
      laneB = { x: rn.right - sortR - 2, y: rn.bottom - sortR - 10 };
    } else {
      laneA = { x: sr[0].left - sortR * 1.4, y: sr[0].top - sortR - 2 };
      laneB = { x: sr[sr.length - 1].right + sortR * 1.4, y: sr[0].top - sortR - 2 };
    }
    const step = (t: number) => (reduced ? (t > 0.5 ? 1 : 0) : t);
    // How far each new colour has spread.
    const w1 = step(part(s.a, WIPE));
    const w2 = step(clamp01((s.toDuo - 0.12) / 0.55));
    const w3 = step(clamp01((s.toWay - 0.18) / 0.55));
    const w4 = step(clamp01((s.toEnd - 0.3) / 0.45));
    const rolled = part(s.a, ROLL);
    let p: Vec;
    let r: number;
    const hop = step(part(s.a, HOP));
    const fall = step(part(s.a, DROP));
    if (hop < 1) {
      p = arc(hs, c1, smooth(hop), view * 0.12 * hop);
      r = lerp(hs.r, sortR * 1.25, hop);
    } else if (fall < 1) {
      p = { x: lerp(c1.x, laneA.x, fall), y: lerp(c1.y, laneA.y, fall * fall) };
      r = lerp(sortR * 1.25, sortR, fall);
    } else {
      p = mix(laneA, laneB, reduced ? 1 : rolled);
      r = sortR;
    }
    const seats = heads.map(slot);
    const split = reduced ? w2 : part(s.toDuo, [0.6, 0.98]);
    const merge = reduced ? w3 : part(s.toWay, [0.02, 0.32]);
    if (s.toDuo > 0) {
      const t = reduced ? w2 : s.toDuo;
      p = arc(p, seats[1], smooth(t), view * 0.05);
      r = lerp(r, seats[1].r, smooth(part(t, [0.25, 1])));
    }
    if (s.toWay > 0) {
      const t = reduced ? w3 : s.toWay;
      p = arc(p, onWay(s.way, rl, wayR()), smooth(t), view * 0.08);
      r = lerp(r, wayR(), smooth(part(t, [0, 0.75])));
    }
    if (s.toEnd > 0) {
      const from = onWay(1, rl, wayR());
      const b = el.button.getBoundingClientRect();
      const hit = { x: b.left + b.width * 0.5, y: b.top - wayR() };
      const t = step(s.toEnd);
      const HIT = 0.74;
      if (t < HIT) {
        const f = t / HIT;
        p = { x: lerp(from.x, hit.x, f), y: lerp(from.y, hit.y, f * f) };
        r = wayR();
      } else {
        const f = (t - HIT) / (1 - HIT);
        p = arc(hit, es, f, view * (phone ? 0.04 : 0.16));
        r = lerp(wayR(), es.r, f);
      }
      const press = Math.max(0, 1 - Math.abs(s.toEnd - HIT) / 0.05);
      el.button.style.transform = press && !reduced ? `translateY(${(press * 7).toFixed(1)}px) scale(${(1 + press * 0.03).toFixed(3)}, ${(1 - press * 0.12).toFixed(3)})` : "";
    }
    if (introT < 1) {
      introT = Math.min(1, introT + dt / 1.05);
      const t = clamp01(introT);
      // From above the window to wherever it belongs by now: the visitor may have scrolled already.
      p.y -= (1 - bounce(t)) * Math.max(0, p.y + 80);
      if (!landed && t > 1 / 2.75) {
        landed = true;
        squash = 1;
        for (const q of pieces) if (q.body.position.y < hs.y && q.body.position.x < W * 0.62) kick(q.body, 5);
      }
    }
    if (hopT < 1) {
      hopT = Math.min(1, hopT + dt / 0.75);
      p.y -= Math.abs(Math.sin(hopT * TAU)) * r * (hopT < 0.5 ? 3.4 : 1.3);
    }
    const dx = p.x - pos.x;
    const dy = p.y - pos.y;
    if (!first && Math.abs(moved) < H) {
      angle += (dx + (phone && s.a < 1 && s.a > ROLL[0] ? dy : 0)) / Math.max(8, r);
      speed = lerp(speed, Math.hypot(dx, dy - (s.a >= 1 ? -moved : 0)) / Math.max(dt, 0.008), 0.35);
    }
    pos = p;
    radius = r;
    squash *= Math.exp(-dt * 7);
    ball.position.set(p.x, p.y + r * squash * 0.35);
    const stretch = reduced ? 0 : clamp(Math.abs(sheet.glides ? dy + moved : dy) / Math.max(dt, 0.008) / 5200, 0, 0.16);
    ball.scale.set((r / 100) * (1 + squash * 0.35 - stretch), (r / 100) * (1 - squash * 0.35 + stretch));
    const rolling = clamp01(speed / 260);
    const ex = lerp(look.x * 34, Math.cos(angle) * 36, rolling);
    const ey = lerp(look.y * 34, Math.sin(angle) * 36, rolling);
    main.eye.position.set(ex, ey);
    main.pupil.position.set(lerp(look.x, Math.cos(angle), rolling) * 21, lerp(look.y, Math.sin(angle), rolling) * 21);
    main.eye.scale.y = blinking && !reduced ? 0.12 : 1;
    // The second founder steps out of the first dot and goes back into it.
    mate.dot.visible = split > 0 && merge < 1;
    if (mate.dot.visible) {
      const out = arc(p, seats[0], smooth(split), H * 0.1);
      const m = mix(out, p, smooth(merge));
      const mr = lerp(lerp(r * 0.7, seats[0].r, smooth(split)), r * 0.6, smooth(merge));
      const ax = (pointer?.x ?? p.x) - m.x;
      const ay = (pointer?.y ?? p.y) - m.y;
      const al = Math.max(90, Math.hypot(ax, ay));
      mate.dot.position.set(m.x, m.y);
      mate.dot.scale.set(mr / 100);
      mate.eye.position.set((ax / al) * 34, (ay / al) * 34);
      mate.pupil.position.set((ax / al) * 21, (ay / al) * 21);
      mate.eye.scale.y = blink > 0.3 && blink < 0.46 && !reduced ? 0.12 : 1;
    }

    // 5 · the ground: every new colour comes out of the ball
    const CH = app.screen.height;
    const wipe = (base: number, next: number, t: number) => {
      edge.set(base, next, t);
      ground.clear().rect(0, -sheet.spare, W, CH).fill(t >= 1 ? next : base);
      if (t > 0 && t < 1) {
        const far = Math.hypot(Math.max(p.x, W - p.x), Math.max(p.y + sheet.spare, CH - sheet.spare - p.y));
        disc(ground, p.x, p.y, Math.pow(t, 1.7) * far * 1.02, 200).fill(next);
      }
    };
    if (w4 > 0) wipe(BLUE, ROSE, w4);
    else if (w3 > 0) wipe(SUN, BLUE, w3);
    else if (w2 > 0) wipe(PINE, SUN, w2);
    else wipe(ROSE, PINE, w1);
    main.body.tint = w4 > 0 ? PINE : w3 > 0 ? ROSE : w2 > 0 ? BLUE : w1 > 0 ? SUN : PINE;

    // 6 · shelf line and track
    tracks.clear();
    if (!phone && s.a > ROLL[0] - 0.01 && sr[0].top > -40) {
      const x0 = sr[0].left;
      const x1 = Math.min(sr[sr.length - 1].right, s.toDuo > 0 ? sr[sr.length - 1].right : Math.max(x0, p.x));
      tracks.moveTo(x0, sr[0].top - 1).lineTo(x1, sr[0].top - 1).stroke({ width: 3, color: WHITE, cap: "round" });
    }
    let caught = 0;
    const n = rl.length;
    const u = s.toWay >= 0.98 || s.way > 0 ? s.way * n : 0;
    rl.forEach((q, i) => {
      const seen = q.a.y > -60 && q.a.y < H + 60 && w3 > 0 && w4 < 1;
      const fade = Math.min(clamp01(1 - s.toEnd / 0.3), part(w3, [0.8, 1]));
      const roll = clamp01((u - i) / (i === n - 1 ? 1 : ROLLS));
      const token = tokens[i];
      const at = 0.7;
      const got = s.toWay > 0.9 && (reduced ? s.way > (i + 0.5) / n : roll >= at);
      if (got) caught++;
      token.visible = seen && !got && fade > 0;
      if (seen && fade > 0) {
        tracks.moveTo(q.a.x, q.a.y).lineTo(q.b.x, q.b.y).stroke({ width: 3, color: WHITE, alpha: 0.35 * fade, cap: "round" });
        if (roll > 0) tracks.moveTo(q.a.x, q.a.y).lineTo(lerp(q.a.x, q.b.x, roll), lerp(q.a.y, q.b.y, roll)).stroke({ width: 5, color: WHITE, alpha: fade, cap: "round" });
        token.alpha = fade;
        token.position.set(lerp(q.a.x, q.b.x, at), lerp(q.a.y, q.b.y, at) - (phone ? 16 : 22));
        token.rotation = i % 2 ? 0.16 : -0.12;
      }
      if (token.label !== String(got)) {
        if (got && token.label === "false") plusOne(token.x, token.y - 10);
        token.label = String(got);
      }
    });

    // 7 · pieces, score, effects
    const done = updatePieces(s.a, dt);
    const home = s.toEnd > 0.985;
    if (home && !burstDone) {
      burstDone = true;
      if (!first && !reduced) {
        squash = 0.8;
        for (let i = 0; i < 18; i++) {
          const a = -Math.PI / 2 + (i / 17 - 0.5) * 2.5;
          const v = 380 + Math.random() * 380;
          addFx(confetti[i % confetti.length], es.x, es.y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, vr: (Math.random() - 0.5) * 9, g: 1250, life: 2.4, fade: 0.3, scale: 0.55 + Math.random() * 0.6 });
        }
      }
    } else if (s.toEnd < 0.8) burstDone = false;
    fx = fx.filter((f) => {
      f.life -= dt;
      if (f.life <= 0) {
        f.sprite.destroy();
        return false;
      }
      f.vy += f.g * dt;
      f.sprite.x += f.vx * dt;
      f.sprite.y += f.vy * dt - (f.g > 500 || sheet.glides ? moved : 0);
      f.sprite.rotation += f.vr * dt;
      f.sprite.alpha = Math.min(1, f.life / f.fade);
      return true;
    });
    const total = done + caught + (home ? 1 : 0);
    if (total !== score) {
      score = total;
      el.num.textContent = String(total);
    }

    // 8 · text layers
    const out = part(s.a, [0.1, 0.19]);
    setStyle(el.hero, 1 - out, reduced ? 0 : -60 * out);
    if (reduced) {
      // No fades: a text is there exactly while its ground is.
      setStyle(el.sortHead, w1);
      setStyle(el.sort, 1 - w2);
      setStyle(el.duoIn, w2 * (1 - w3));
      setStyle(el.wayIn, w3 * (1 - w4));
      setStyle(el.endIn, w4);
    } else {
      setStyle(el.sortHead, part(s.a, [0.29, 0.35]));
      setStyle(el.sort, clamp01(1 - s.toDuo / 0.25));
      setStyle(el.duoIn, Math.min(part(s.toDuo, phone ? [0.72, 0.98] : [0.55, 0.85]), 1 - part(s.toWay, [0, 0.25])));
      setStyle(el.wayIn, Math.min(part(s.toWay, [0.6, 0.9]), clamp01(1 - s.toEnd / 0.3)));
      setStyle(el.endIn, part(s.toEnd, [0.55, 0.85]));
    }
    el.sort.dataset.off = String(s.a < (reduced ? 0.24 : 0.3) || s.toDuo > 0.12);

    sheet.place();
    app.render();
    snapped = true;
  };
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    stopTour();
    ro.disconnect();
    Engine.clear(engine);
    delete root.dataset.live;
    backTo(place);
    edge.clear();
    sheet.clear();
    app.destroy({ removeView: true, releaseGlobalResources: true }, { children: true, texture: true });
  };
}
