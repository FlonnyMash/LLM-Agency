import type { ReactNode } from "react";
import { siteConfig } from "@/lib/site";
import { ACTION, HOME, contactFor, link, services, type Qa } from "./content";
import { Menu } from "./Menu";

/** Parts every page shares. */

export function Bar({ home = false, points, topic, plain = false }: { home?: boolean; points?: string; topic?: string; plain?: boolean }) {
  const nav = [
    { name: "Leistungen", href: home ? "#leistungen" : link.services },
    { name: "Über uns", href: home ? "#wir" : link.about },
    { name: "Ablauf", href: home ? "#ablauf" : `${HOME}#ablauf` },
  ];
  return (
    <header className={points ? "bar" : "bar bar--calm"}>
      <a className="mark" href={home ? "#top" : HOME} aria-label={home ? "Webfluence Agency, nach oben" : "Webfluence Agency, zur Startseite"}>Webfluence<i /></a>
      <nav aria-label="Hauptnavigation">
        {nav.map((n) => <a key={n.name} href={n.href}>{n.name}</a>)}
      </nav>
      {points && <p className="score" aria-hidden="true"><b data-p="score-num">0</b> <span>{points}</span></p>}
      {!plain && <a className="btn btn--bar" href={contactFor(topic)}>{ACTION}</a>}
      <Menu contact={contactFor(topic)} />
    </header>
  );
}

/** A heading that ends in the dot. The last word and the dot never separate. */
export function Heading({ as: Tag = "h2", id, className = "head", text }: { as?: "h1" | "h2"; id: string; className?: string; text: string }) {
  const cut = text.lastIndexOf(" ");
  return (
    <Tag id={id} className={className}>
      {cut > 0 ? `${text.slice(0, cut)} ` : ""}
      <span className="nowrap">
        {text.slice(cut + 1)}
        <i className="dot" data-p="slot" aria-hidden="true" />
      </span>
    </Tag>
  );
}

export function Foot() {
  return (
    <footer className="foot">
      <p>Webfluence Agency, Putzbrunn bei München</p>
      <p><a href={link.imprint}>Impressum</a> <a href={link.privacy}>Datenschutz</a></p>
    </footer>
  );
}

/** What you get, and the questions people ask. "live" ends the introduction only while the scene runs. */
export function Info({ ground, intro, live, gets, faq }: { ground: string; intro: string; live?: string; gets: string[]; faq: Qa[] }) {
  const service = (href?: string) => services.find((s) => s.href === href);
  return (
    <section className={`sec info g-${ground}`} data-sec={ground} aria-labelledby="h-info">
      <div className="wrap info__grid" data-p="in">
        <div>
          <Heading id="h-info" text="Das bekommen Sie" />
          <p style={{ maxWidth: "34rem", marginTop: "1.2rem" }}>{intro}{live && <span className="live-only"> {live}</span>}</p>
        </div>
        <ul className="gets">
          {gets.map((g) => <li key={g}>{g}</li>)}
        </ul>
        <dl className="faq">
          {faq.map((f) => (
            <div key={f.q}>
              <dt>{f.q}</dt>
              <dd>{f.a}{f.more && <> <a href={f.more}>Mehr zu {service(f.more)?.name}</a></>}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function End({ ground, topic, text = "Klingt gut? Schreiben Sie uns" }: { ground: string; topic?: string; text?: string }) {
  return (
    <section className={`sec end g-${ground}`} data-sec={ground} aria-labelledby="h-end">
      <div className="wrap" data-p="in">
        <div className="end__main">
          <Heading id="h-end" className="big" text={text} />
          <div className="row">
            <a className="btn btn--xl" href={contactFor(topic)} data-p="button">{ACTION}</a>
            <a className="mail" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
          </div>
        </div>
        <Foot />
      </div>
    </section>
  );
}

/** The own project we can show. The dot sits on the upper edge of the picture. */
export function Reference({ ground = "orange", title, text, picture, more }: { ground?: string; title: string; text: string; picture: "garage" | "game"; more?: boolean }) {
  return (
    <section className={`sec ref g-${ground}`} data-sec={ground} aria-labelledby="h-ref">
      <div className="ref__pin">
        <div className="wrap ref__grid" data-p="in">
          <div>
            <Heading id="h-ref" text={title} />
            <p className="lead">{text}</p>
            <div className="row">
              <a className="btn" href="https://mashedgames.dev/play/game-launcher-tycoon/" target="_blank" rel="noopener">Demo spielen</a>
              <a className="btn btn--line" href={more ? link.games : "https://mashedgames.dev/"} {...(more ? {} : { target: "_blank", rel: "noopener" })}>{more ? "Zu den Werbespielen" : "Website ansehen"}</a>
            </div>
          </div>
          <div className="shot">
            <i data-p="perch" aria-hidden="true" />
            <img
              src={`/img/mashed-${picture}.webp`} width={1600} height={1000} loading="lazy"
              alt={picture === "game" ? "Game Launcher Tycoon: Ein Team jubelt im Büro an alten Computern" : "Website von Mashed Games: Eine Spielfigur sitzt in einer Garage an einem alten Computer"}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#inhalt">Zum Inhalt</a>
      <div className="canvas" data-p="canvas" aria-hidden="true" />
      {children}
    </>
  );
}
