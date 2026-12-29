import { ACTION, ai as c, contactFor } from "./content";
import { Bar, End, Heading, Info, Shell } from "./parts";
import { Stage } from "./Stage";

/** AI and apps. The play: sort slips on a belt by hand, then flip the switch. */
export function AiPage() {
  return (
    <Stage play="belt">
      <Shell>
        <Bar points="sortiert" topic="ki" />
        <main id="inhalt">
          <section className="sec work g-blue" data-sec="blue" aria-labelledby="h-top">
            <div className="work__in" data-p="in">
              <div className="wrap work__top">
                <div>
                  <Heading as="h1" id="h-top" className="big" text={c.h1} />
                  <p className="lead">{c.lead}</p>
                  <div className="row"><a className="btn" href={contactFor("ki")}>{ACTION}</a></div>
                </div>
                <div className="panel live-only">
                  <p>Tippen Sie die Zettel an, dann landen sie im richtigen Fach. Oder schalten Sie die Automatik ein.</p>
                  <button className="switch" type="button" role="switch" aria-checked="false" data-p="auto"><i aria-hidden="true" />Automatik</button>
                  <button className="quiet" type="button" data-p="stop">Band anhalten</button>
                  <p className="count" data-p="count">0 sortiert, 0 liegen geblieben</p>
                </div>
              </div>
              <div className="work__belt" data-p="belt" aria-hidden="true" />
              <ul className="wrap trays" aria-hidden="true">
                <li data-p="tray">Anfragen</li>
                <li data-p="tray">Rechnungen</li>
                <li data-p="tray">Termine</li>
              </ul>
            </div>
          </section>

          <section className="sec ride g-rose" data-sec="rose" aria-labelledby="h-steps">
            <div className="sec__pin">
              <div className="ride__in" data-p="in">
                <div className="wrap"><Heading id="h-steps" text={c.stepsTitle} /></div>
                <ol className="ride__track" data-p="track">
                  {c.steps.map((s) => (
                    <li key={s.name}>
                      <h3>{s.name}</h3>
                      <p>{s.text}</p>
                    </li>
                  ))}
                </ol>
                <div className="ride__rail" data-p="rail" aria-hidden="true" />
              </div>
            </div>
          </section>

          <Info ground="pine" gets={c.gets} faq={c.faq} />
          <End ground="sun" topic="ki" />
        </main>
      </Shell>
    </Stage>
  );
}
