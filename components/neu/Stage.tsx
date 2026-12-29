"use client";

import { useEffect, useRef, type ReactNode } from "react";

export type PlayName = "aim" | "belt" | "form" | "talk" | "photo" | "build" | "load" | "game" | "toss" | "claw";

/**
 * Loads PixiJS and the scene after hydration. If WebGL is missing, the plain page stays as it is.
 * Without a play it is the home page, with one (or calm) it is a sub page (see lib/punkt/sub.ts).
 */
export function Stage({ play, calm = false, children }: { play?: PlayName; calm?: boolean; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const stop = new AbortController();
    let clean: (() => void) | undefined;
    const scene = play || calm
      ? import("@/lib/punkt/sub").then((m) => m.mountSub)
      : import("@/lib/punkt/scene").then((m) => m.mountPunkt);
    void scene
      .then((mount) => (stop.signal.aborted ? undefined : mount(el, stop.signal)))
      .then((fn) => {
        if (stop.signal.aborted) fn?.();
        else clean = fn;
      })
      .catch((e: unknown) => {
        delete el.dataset.live;
        console.warn("Punkt-Szene nicht gestartet", e);
      });
    return () => {
      stop.abort();
      clean?.();
    };
  }, [play, calm]);

  return (
    <div ref={root} className="page" data-play={play}>
      {children}
    </div>
  );
}
