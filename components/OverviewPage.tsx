import { overview as c, services } from "./content";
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
                <Heading as="h1" id="h-top" className="big" text={c.h1} />
                <p className="lead">{c.lead}</p>
              </div>
              <ul className="all">
                {services.map((s) => (
                  <li key={s.id}><a href={s.href} data-p="svc" data-svc={s.id}>{s.name}</a></li>
                ))}
              </ul>
              <div className="aim__field aim__field--claw" data-p="field" aria-hidden="true" />
            </div>
          </section>

          <section className="sec info g-sun" data-sec="sun" aria-labelledby="h-detail">
            <div className="wrap info__grid" data-p="in">
              <Heading id="h-detail" text={c.detailTitle} />
              <p className="lead">{c.detailLead}</p>
              <dl className="faq">
                {services.map((s) => (
                  <div key={s.id}>
                    <dt><a href={s.href}>{s.name}</a></dt>
                    <dd>{s.more}</dd>
                  </div>
                ))}
                {c.notes.map((n) => (
                  <div key={n.name}>
                    <dt>{n.name}</dt>
                    <dd>{n.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <End ground="blue" text="Noch unsicher? Schreiben Sie uns" />
        </main>
      </Shell>
    </Stage>
  );
}
