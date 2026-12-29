import { siteConfig } from "@/lib/site";
import { ACTION, link, services } from "./content";
import { Bar, Foot } from "./parts";
import { Stage } from "./Stage";

/**
 * Redesign of the home page as one page. All text is HTML; the canvas underneath is decoration
 * and finds its anchors through data-p. The ids match the pieces in lib/punkt/pieces.ts.
 */
const steps = [
  { name: "Sie schreiben uns", text: "Ein paar Sätze reichen: was Sie machen und was Ihnen fehlt." },
  { name: "Wir sprechen darüber", text: "Wir fragen nach Ziel, Kundschaft und Rahmen." },
  { name: "Sie bekommen Plan und Preis", text: "Mit Zeitrahmen. Danach entscheiden Sie in Ruhe." },
  { name: "Wir bauen und betreuen", text: "Nach dem Start bleiben wir dran, wenn Sie das möchten." },
];

const people = [
  { name: "Lisa", text: "Marketing und Content: Social Media, Reels, Fotos, Gestaltung und Anzeigen." },
  { name: "Luca", text: "Web, Technik und KI: Websites, Hosting, Automatisierung, Apps und Werbespiele." },
];

export function NeuPage() {
  return (
    <Stage>
      <a className="skip" href="#inhalt">Zum Inhalt</a>
      <div className="canvas" data-p="canvas" aria-hidden="true" />

      <Bar home points="Punkte" />

      <main id="inhalt">
        <div className="stage" data-p="stage" id="top">
          <div className="pin">
            <section className="hero" data-p="hero" aria-labelledby="h-hero">
              <div className="wrap">
                <h1 id="h-hero" className="big">
                  <span data-p="line">Ihr Marketing</span>{" "}
                  <span className="nowrap">
                    <span data-p="line">auf den Punkt</span>
                    <i className="dot" data-p="hero-slot" aria-hidden="true" />
                  </span>
                </h1>
                <p className="lead">
                  Social Media, Websites, Anzeigen und Werbespiele für kleine und mittlere Unternehmen. Von Lisa und Luca aus Putzbrunn bei München.
                </p>
                <div className="row" data-p="hero-row">
                  <a className="btn" href={link.contact}>{ACTION}</a>
                  <a className="btn btn--line" href="#leistungen">Chaos sortieren</a>
                </div>
              </div>
            </section>

            <section className="sort" data-p="sort" id="leistungen" aria-labelledby="h-sort">
              <div className="wrap">
                <h2 id="h-sort" className="head" data-p="sort-head">Sieben Leistungen, sauber sortiert.</h2>
                <ul className="cols">
                  {services.map((s) => (
                    <li key={s.id} data-p="col" data-svc={s.id}>
                      <a href={s.href}>
                        <i data-p="shelf" aria-hidden="true" />
                        <span>{s.name}</span>
                      </a>
                      <p data-p="note">{s.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        </div>

        <section className="duo" data-p="duo" id="wir" aria-labelledby="h-duo">
          <div className="duo__pin">
            <div className="wrap" data-p="duo-in">
              <div className="duo__top">
                <h2 id="h-duo" className="head">Sie sprechen mit Lisa und Luca.</h2>
                <p className="lead">Lisa macht Marketing, Luca macht Technik. Mehr Namen müssen Sie sich nicht merken. <a href={link.about}>Mehr über uns</a></p>
              </div>
              <ul className="heads">
                {people.map((p) => (
                  <li key={p.name}>
                    <i data-p="head" aria-hidden="true" />
                    <div>
                      <h3>{p.name}</h3>
                      <p>{p.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="ref" data-p="ref" id="referenz" aria-labelledby="h-ref">
          <div className="ref__pin">
            <div className="wrap ref__grid" data-p="ref-in">
              <div>
                <h2 id="h-ref" className="head">Referenz: Mashed Games.</h2>
                <p className="lead">
                  Ein eigenes Projekt von Luca: ein Computerspiel und die Website dazu. Die Demo läuft gratis im Browser am Computer und dauert etwa eine halbe Stunde.
                </p>
                <div className="row">
                  <a className="btn" href="https://mashedgames.dev/play/game-launcher-tycoon/" target="_blank" rel="noopener">Demo spielen</a>
                  <a className="btn btn--line" href="https://mashedgames.dev/" target="_blank" rel="noopener">Website ansehen</a>
                </div>
              </div>
              <div className="shot">
                <i data-p="perch" aria-hidden="true" />
                <img src="/neu/mashed-garage.webp" width={1600} height={1000} loading="lazy" alt="Website von Mashed Games: Eine Spielfigur sitzt in einer Garage an einem alten Computer" />
              </div>
            </div>
          </div>
        </section>

        <section className="way" data-p="way" id="ablauf" aria-labelledby="h-way">
          <div className="way__pin">
            <div className="wrap way__grid" data-p="way-in">
              <h2 id="h-way" className="head">So läuft ein Projekt mit uns.</h2>
              <ol className="steps">
                {steps.map((s) => (
                  <li key={s.name}>
                    <i data-p="ramp" aria-hidden="true" />
                    <div>
                      <h3>{s.name}</h3>
                      <p>{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="end" data-p="end" id="kontakt" aria-labelledby="h-end">
          <div className="wrap" data-p="end-in">
            <div className="end__main">
              <h2 id="h-end" className="big">
                Schreiben Sie uns, was{" "}
                <span className="nowrap">
                  ansteht
                  <i className="dot" data-p="end-slot" aria-hidden="true" />
                </span>
              </h2>
              <div className="row">
                <a className="btn btn--xl" href={link.contact} data-p="button">{ACTION}</a>
                <a className="mail" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
              </div>
            </div>
            <Foot />
          </div>
        </section>
      </main>
    </Stage>
  );
}
