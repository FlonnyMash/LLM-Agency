import { services } from "./content";
import { Bar, End, Heading, Shell } from "./parts";
import { Stage } from "./Stage";

/** All services. The play: a claw machine that fetches a piece of the service you point at. */
export function OverviewPage() {
  return (
    <Stage play="claw">
      <Shell>
        <Bar points="Griffe" />
        <main id="inhalt">
          <section className="sec aim allsec g-rose" data-sec="rose" aria-labelledby="h-top">
            <div className="wrap allsec__grid" data-p="in">
              <div className="allsec__head">
                <Heading as="h1" id="h-top" className="big" text="Was wir machen" />
                <p className="lead">Sie können eine einzelne Leistung anfragen oder mehrere kombinieren.</p>
              </div>
              <ul className="all">
                {services.map((s) => (
                  <li key={s.id}><a href={s.href} data-p="svc" data-svc={s.id}>{s.name}</a></li>
                ))}
              </ul>
              <div className="aim__field aim__field--claw" data-p="field" aria-hidden="true" />
            </div>
          </section>
          <End ground="blue" text="Noch unsicher? Schreiben Sie uns" />
        </main>
      </Shell>
    </Stage>
  );
}
