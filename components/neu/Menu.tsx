"use client";

import { useRef } from "react";
import { ACTION, HOME, link, services } from "./content";

/** The menu on phones: a native dialog, so focus, Escape and the page behind it are taken care of. */
export function Menu({ contact }: { contact: string }) {
  const box = useRef<HTMLDialogElement>(null);
  const close = () => box.current?.close();
  return (
    <>
      <button className="btn btn--bar menu-open" type="button" aria-haspopup="dialog" onClick={() => box.current?.showModal()}>Menü</button>
      <dialog className="menu" ref={box} aria-label="Menü" onClick={(e) => (e.target as HTMLElement).closest("a") && close()}>
        <div className="menu__top">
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
      </dialog>
    </>
  );
}
