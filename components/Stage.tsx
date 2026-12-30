"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { backTo, reading, type Place } from "@/lib/punkt/place";

export type PlayName = "aim" | "belt" | "form" | "talk" | "photo" | "build" | "load" | "game" | "toss" | "claw";

/** A phone on its side, or a window as low as that. Sections that stay put while their content moves do not fit in there. */
const LOW = "(min-width: 560px) and (max-height: 540px)";
/** What a scene writes onto the elements of the page. */
const WRITTEN = ["style", "data-on", "data-off", "data-now", "data-active", "data-step", "aria-checked"];

/** Notes how the page looks without a scene and returns what puts it back that way. */
const remember = (root: HTMLElement) => {
  const marks = [...root.querySelectorAll("*")].flatMap((e) => WRITTEN.map((name) => [e, name, e.getAttribute(name)] as const));
  const words = [...root.querySelectorAll("[data-p]")].filter((e) => !e.firstElementChild && e.textContent).map((e) => [e, e.textContent] as const);
  return () => {
    for (const [e, name, value] of marks) {
      if (value === null) e.removeAttribute(name);
      else if (e.getAttribute(name) !== value) e.setAttribute(name, value);
    }
    for (const [e, text] of words) if (e.textContent !== text) e.textContent = text;
  };
};

/**
 * Loads PixiJS and the scene after hydration. Without WebGL and on a phone on its side the plain page stays.
 * Without a play it is the home page, with one (or calm) it is a sub page (see lib/punkt/sub.ts).
 */
export function Stage({ play, calm = false, children }: { play?: PlayName; calm?: boolean; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const restore = remember(el);
    const low = window.matchMedia(LOW);
    const life = new AbortController();
    let run = new AbortController();
    let clean: (() => void) | undefined;
    // After a reload the browser goes back to a place on the page with the scene, so that is not for us to keep.
    let held = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "navigate";
    let place: Place | undefined;

    const stop = () => {
      run.abort();
      if (!clean) return;
      clean();
      clean = undefined;
      restore();
    };
    const start = () => {
      stop();
      const keep = held;
      held = true;
      run = new AbortController();
      const { signal } = run;
      if (low.matches) {
        // When the phone is turned upright again, the browser keeps the distance from the top, but all heights are
        // different. So the place is noted along the way, while the page still lies on its side.
        const blocks = [...el.querySelectorAll<HTMLElement>("main section")];
        const note = () => requestAnimationFrame(() => { if (low.matches) place = reading(blocks); });
        note();
        addEventListener("scroll", note, { passive: true, signal });
        return;
      }
      if (place) backTo(place);
      place = undefined;
      const scene = play || calm
        ? import("@/lib/punkt/sub").then((m) => m.mountSub)
        : import("@/lib/punkt/scene").then((m) => m.mountPunkt);
      void scene
        .then((mount) => (signal.aborted ? undefined : mount(el, signal, keep)))
        .then((fn) => {
          if (signal.aborted) return fn?.();
          clean = fn;
          const since = performance.now();
          // Phones take the graphics from a page in the background, and the drawings with them. Then all is made anew,
          // unless it happens right after the start: that would go round in circles.
          el.querySelector(".canvas canvas")?.addEventListener("webglcontextlost", () => {
            stop();
            if (performance.now() - since < 2000) return;
            if (document.hidden) document.addEventListener("visibilitychange", start, { once: true, signal: life.signal });
            else start();
          }, { signal });
        })
        .catch((e: unknown) => {
          delete el.dataset.live;
          console.warn("Punkt-Szene nicht gestartet", e);
        });
    };
    start();
    low.addEventListener("change", start, { signal: life.signal });
    return () => {
      life.abort();
      stop();
    };
  }, [play, calm]);

  return (
    <div ref={root} className="page" data-play={play}>
      {children}
    </div>
  );
}
