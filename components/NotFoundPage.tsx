import { HOME, link } from "./content";
import { Bar, Foot, Heading, Shell } from "./parts";
import { Stage } from "./Stage";

export function NotFoundPage() {
  return (
    <Stage calm>
      <Shell>
        <Bar />
        <main id="inhalt">
          <section className="sec end g-rose" data-sec="rose" aria-labelledby="h-top">
            <div className="wrap" data-p="in">
              <div className="end__main">
                <Heading as="h1" id="h-top" className="big" text="Hier ist leider nichts" />
                <p className="lead lost">Die Adresse stimmt nicht, oder die Seite ist umgezogen.</p>
                <div className="row">
                  <a className="btn btn--xl" href={HOME}>Zur Startseite</a>
                  <a className="mail" href={link.services}>Leistungen ansehen</a>
                </div>
              </div>
              <Foot />
            </div>
          </section>
        </main>
      </Shell>
    </Stage>
  );
}
