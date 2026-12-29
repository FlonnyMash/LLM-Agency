"use client";

import { useRef } from "react";
import { tintMenu } from "@/lib/punkt/edge";
import { ACTION, HOME, link, services } from "./content";

/** The menu on phones: a native dialog, so focus, Escape and the page behind it are taken care of. */
export function Menu({ contact }: { contact: string }) {
  const box = useRef<HTMLDialogElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const close = () => box.current?.close();
  // A dialog focuses its first link on its own, and Safari then draws the focus ring around the logo.
  const open = () => {
    if (!box.current) return;
    box.current.showModal();
    top.current?.focus();
    tintMenu(getComputedStyle(box.current).backgroundColor);
  };
  return (
    <>
      <button className="btn btn--bar menu-open" type="button" aria-haspopup="dialog" onClick={open}>Menü</button>
      <dialog className="menu" ref={box} aria-label="Menü" onClose={() => tintMenu("")} onClick={(e) => (e.target as HTMLElement).closest("a") && close()}>
        <div className="menu__top" ref={top} tabIndex={-1}>
          <a className="mark" href={HOME}>Webfluence<i /></a>
          <button className="btn btn--bar" type="button" onClick={close}>Schließen</button>
        </div>
        <nav aria-label="Menü">
          <ul>
            <li><a href={link.services}>Leistungen</a></li>
            <li><a href={link.about}>Über uns</a></li>
            <li><a href={`${HOME}#ablauf`}>Ablauf</a></li>
          </ul>
          <ul className="menu__small">
            {services.map((s) => <li key={s.id}><a href={s.href}>{s.name}</a></li>)}
          </ul>
        </nav>
        <a className="btn btn--xl" href={contact}>{ACTION}</a>
        <p className="menu__legal"><a href={link.imprint}>Impressum</a> <a href={link.privacy}>Datenschutz</a></p>
      </dialog>
    </>
  );
}
