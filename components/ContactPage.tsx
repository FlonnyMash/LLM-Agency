import { siteConfig } from "@/lib/site";
import { after } from "./content";
import { Bar, Foot, Heading, Shell } from "./parts";
import { Form } from "./Form";
import { Stage } from "./Stage";

/**
 * Contact. The play: the dot sits on the field being filled in and walks along with the text.
 * It also claims not to bite, which is almost true.
 */
export function ContactPage() {
  return (
    <Stage play="form">
      <Shell>
        <Bar plain />
        <main id="inhalt">
          <section className="sec talk g-sun" data-sec="sun" aria-labelledby="h-top">
            <div className="wrap talk__grid" data-p="in">
              <div>
                <Heading as="h1" id="h-top" className="big" text="Schreiben Sie uns" />
                <p className="tame" data-p="tame">Keine Sorge, wir beißen nicht.</p>
                <p className="lead">Ein paar Sätze reichen. Wir melden uns per E-Mail bei Ihnen. Das erste Gespräch ist kostenlos, bei Ihnen im Betrieb, per Video oder am Telefon.</p>
                <a className="mail" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
              </div>
              <Form />
            </div>
          </section>

          <section className="sec next g-pine" data-sec="pine" data-hold="0.45" aria-labelledby="h-next">
            <div className="wrap next__in" data-p="in">
              <Heading id="h-next" text="So geht es weiter" />
              <ol className="next__list">
                {after.map((s) => (
                  <li key={s.name}>
                    <h3>{s.name}</h3>
                    <p>{s.text}</p>
                  </li>
                ))}
              </ol>
              <Foot />
            </div>
          </section>
        </main>
      </Shell>
    </Stage>
  );
}
