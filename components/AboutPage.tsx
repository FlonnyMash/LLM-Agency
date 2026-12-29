import { siteConfig } from "@/lib/site";
import { about as c } from "./content";
import { Bar, End, Heading, Reference, Shell } from "./parts";
import { Stage } from "./Stage";

/** About us. The play: Lisa and Luca throw the full stop of the headline to each other. */
export function AboutPage() {
  return (
    <Stage play="toss">
      <Shell>
        <Bar points="Pässe" />
        <main id="inhalt">
          <section className="sec us g-sun" data-sec="sun" aria-labelledby="h-top">
            <div className="wrap us__in" data-p="in">
              <div className="us__top">
                <Heading as="h1" id="h-top" className="big" text="Lisa und Luca" />
                <p className="lead">{c.lead}</p>
              </div>
              <ul className="heads">
                {c.people.map((p) => (
                  <li key={p.name}>
                    <i data-p="head" aria-hidden="true" />
                    <div>
                      <h2 className="heads__name">{p.name}</h2>
                      <p>{p.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
          <Reference
            title="Referenz: Mashed Games" picture="garage" more
            text="Ein eigenes Projekt von Luca: ein Computerspiel und die Website dazu. Die Demo läuft gratis im Browser am Computer."
          />
          <section className="sec info g-blue" data-sec="blue" aria-labelledby="h-facts">
            <div className="wrap two" data-p="in">
              <Heading id="h-facts" text="Kurz und knapp" />
              <dl className="facts">
                {c.facts.map(([k, v]) => (
                  <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                ))}
                <div><dt>E-Mail</dt><dd><a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a></dd></div>
              </dl>
            </div>
          </section>
          <End ground="rose" text="Lernen wir uns kennen" />
        </main>
      </Shell>
    </Stage>
  );
}
