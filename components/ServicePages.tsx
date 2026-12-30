import type { ReactNode } from "react";
import { ACTION, contactFor, games, hosting, reels, social, web, type Qa } from "./content";
import { Bar, End, Heading, Info, Reference, Shell } from "./parts";
import { Stage, type PlayName } from "./Stage";

type Copy = { h1: string; lead: string; hint?: string; stepsTitle: string; steps: { name: string; text: string }[]; intro: string; introLive?: string; gets: string[]; faq: Qa[] };
type Looks = { play: PlayName; points: string; topic: string; grounds: [string, string, string, string] };

/** Text on the left, the play on the right (below it on a phone). */
function Top({ c, looks, field = "", action }: { c: Copy; looks: Looks; field?: string; action?: ReactNode }) {
  const [g] = looks.grounds;
  return (
    <section className={`sec aim g-${g}`} data-sec={g} aria-labelledby="h-top">
      <div className="wrap aim__grid" data-p="in">
        <div>
          <Heading as="h1" id="h-top" className="big" text={c.h1} />
          <p className="lead">{c.lead}</p>
          <div className="row">
            <a className="btn" href={contactFor(looks.topic)}>{ACTION}</a>
            {action}
          </div>
          {c.hint && <p className="hint live-only">{c.hint}</p>}
          {looks.play === "game" && <p className="hint live-only" data-p="state" />}
        </div>
        <div className={`aim__field ${field}`} data-p="field" aria-hidden="true" />
      </div>
    </section>
  );
}

function Page({ c, looks, top, steps, between }: { c: Copy; looks: Looks; top: ReactNode; steps: ReactNode; between?: ReactNode }) {
  return (
    <Stage play={looks.play}>
      <Shell>
        <Bar points={looks.points} topic={looks.topic} />
        <main id="inhalt">
          {top}
          {between}
          {steps}
          <Info ground={looks.grounds[2]} intro={c.intro} live={c.introLive} gets={c.gets} faq={c.faq} />
          <End ground={looks.grounds[3]} topic={looks.topic} />
        </main>
      </Shell>
    </Stage>
  );
}

const Heart = () => (
  <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M12 21C5 15.5 2 12 2 8a5 5 0 0 1 10-1.6A5 5 0 0 1 22 8c0 4-3 7.5-10 13Z" /></svg>
);

export function SocialPage() {
  const looks: Looks = { play: "talk", points: "beantwortet", topic: "social", grounds: ["orange", "blue", "sun", "pine"] };
  return (
    <Page c={social} looks={looks} top={<Top c={social} looks={looks} field="aim__field--talk" />} steps={
      <section className="sec feedsec g-blue" data-sec="blue" aria-labelledby="h-steps">
        <div className="sec__pin">
          <div className="wrap two" data-p="in">
            <Heading id="h-steps" text={social.stepsTitle} />
            <div className="handy">
              <i data-p="perch" aria-hidden="true" />
              <div className="handy__in">
                <ol className="feed" data-p="feed">
                  {social.steps.map((s) => (
                    <li key={s.name}>
                      <h3>{s.name}</h3>
                      <p>{s.text}</p>
                      <Heart />
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>
    } />
  );
}

export function ReelsPage() {
  const looks: Looks = { play: "photo", points: "Fotos", topic: "content", grounds: ["rose", "pine", "sun", "blue"] };
  return (
    <Page c={reels} looks={looks} top={<Top c={reels} looks={looks} field="aim__field--photo" />} steps={
      <section className="sec dealsec g-pine" data-sec="pine" aria-labelledby="h-steps">
        <div className="sec__pin">
          <div className="wrap two" data-p="in">
            <Heading id="h-steps" text={reels.stepsTitle} />
            <ol className="deal" data-p="deal">
              {reels.steps.map((s) => (
                <li key={s.name}>
                  <i aria-hidden="true" />
                  <h3>{s.name}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    } />
  );
}

export function WebPage() {
  const looks: Looks = { play: "build", points: "Teile", topic: "website", grounds: ["rose", "blue", "sun", "pine"] };
  return (
    <Page c={web} looks={looks} top={<Top c={web} looks={looks} field="aim__field--build" />} steps={
      <section className="sec mocksec g-blue" data-sec="blue" aria-labelledby="h-steps">
        <div className="sec__pin">
          <div className="wrap two" data-p="in">
            <div>
              <Heading id="h-steps" text={web.stepsTitle} />
              <ol className="ringsteps">
                {web.steps.map((s) => (
                  <li key={s.name} data-p="step">
                    <h3>{s.name}</h3>
                    <p>{s.text}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="mock" data-p="mock" data-step="3" aria-hidden="true">
              <i data-p="perch" />
              <div className="mock__bar"><b /><b /><b /><span>ihre-firma.de</span></div>
              <div className="mock__page">
                <div className="mock__nav" />
                <div className="mock__text"><u /><u /><u /><em>Anfragen</em></div>
                <div className="mock__pic" />
                <div className="mock__row"><s /><s /><s /></div>
              </div>
            </div>
          </div>
        </div>
      </section>
    } />
  );
}

export function HostingPage() {
  const c = hosting;
  const looks: Looks = { play: "load", points: "geladen", topic: "hosting", grounds: ["pine", "rose", "blue", "sun"] };
  return (
    <Page c={c} looks={looks} top={
      <section className="sec loadsec g-pine" data-sec="pine" aria-labelledby="h-top">
        <div className="wrap loadsec__in" data-p="in">
          <div>
            <Heading as="h1" id="h-top" className="big" text={c.h1} />
            <p className="lead">{c.lead}</p>
            <div className="row"><a className="btn" href={contactFor("hosting")}>{ACTION}</a></div>
            <p className="hint live-only">{c.hint}</p>
          </div>
          <div className="live-only loadsec__play" aria-hidden="true">
            <p className="pct" data-p="pct">99 %</p>
            <div className="loadbar" data-p="bar" />
          </div>
        </div>
      </section>
    } steps={
      <section className="sec gaugesec g-rose" data-sec="rose" aria-labelledby="h-steps">
        <div className="sec__pin">
          <div className="wrap gaugesec__in" data-p="in">
            <Heading id="h-steps" text={c.stepsTitle} />
            <div className="gauge" data-p="gauge">
              <ol>
                {c.steps.map((s) => (
                  <li key={s.name} data-p="step">
                    <h3>{s.name}</h3>
                    <p>{s.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>
    } />
  );
}

export function GamesPage() {
  const looks: Looks = { play: "game", points: "Punkte", topic: "spiel", grounds: ["blue", "pine", "sun", "blue"] };
  return (
    <Page c={games} looks={looks} top={
      <Top c={games} looks={looks} field="aim__field--game" action={<button className="btn btn--line live-only" type="button" data-p="start">Spiel starten</button>} />
    } between={
      <Reference
          title="Referenz: Mashed Games" picture="game"
          text="Kein Werbespiel, sondern ein eigenes Computerspiel von Luca: Game Launcher Tycoon. Man leitet eine Spieleplattform, von der Garage im Jahr 2003 bis ins eigene Büro. Die Demo läuft gratis im Browser am Computer und dauert etwa eine halbe Stunde."
      />
    } steps={
      <section className="sec stairsec g-pine" data-sec="pine" aria-labelledby="h-steps">
        <div className="sec__pin">
          <div className="wrap stairsec__in" data-p="in">
            <Heading id="h-steps" text={games.stepsTitle} />
            <ol className="stairs" data-p="stairs">
              {games.steps.map((s) => (
                <li key={s.name}>
                  <h3>{s.name}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    } />
  );
}
