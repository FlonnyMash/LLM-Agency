import { ACTION, ads as c, contactFor } from "./content";
import { Bar, End, Heading, Info, Shell } from "./parts";
import { Stage } from "./Stage";

/** Ads. The play: the full stop of the headline is the ammunition for three targets. */
export function AdsPage() {
  return (
    <Stage play="aim">
      <Shell>
        <Bar points="Treffer" topic="anzeigen" />
        <main id="inhalt">
          <section className="sec aim g-pine" data-sec="pine" aria-labelledby="h-top">
            <div className="wrap aim__grid" data-p="in">
              <div>
                <Heading as="h1" id="h-top" className="big" text={c.h1} />
                <p className="lead">{c.lead}</p>
                <div className="row">
                  <a className="btn" href={contactFor("anzeigen")}>{ACTION}</a>
                  <button className="btn btn--line live-only sling" type="button" data-p="auto">Einmal vormachen</button>
                </div>
                <p className="hint live-only sling">Punkt nach hinten ziehen, zielen und loslassen.</p>
              </div>
              <div className="aim__field" data-p="field" aria-hidden="true" />
            </div>
          </section>

          <section className="sec rings g-sun" data-sec="sun" aria-labelledby="h-steps">
            <div className="sec__pin">
              <div className="wrap rings__grid" data-p="in">
                <div>
                  <Heading id="h-steps" text={c.stepsTitle} />
                  <ol className="ringsteps">
                    {c.steps.map((s) => (
                      <li key={s.name} data-p="step">
                        <h3>{s.name}</h3>
                        <p>{s.text}</p>
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="rings__disc" data-p="rings" aria-hidden="true" />
              </div>
            </div>
          </section>

          <Info ground="blue" intro={c.intro} gets={c.gets} faq={c.faq} />
          <End ground="rose" topic="anzeigen" />
        </main>
      </Shell>
    </Stage>
  );
}
