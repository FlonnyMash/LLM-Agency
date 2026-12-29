import { Fragment, type ReactNode } from "react";
import { siteConfig } from "@/lib/site";
import { getDict } from "@/lib/i18n";
import { link } from "./content";
import { Bar, Foot, Heading, Shell } from "./parts";
import { Stage } from "./Stage";

/** The legal pages: calm on purpose. The wording is the one of the current site (lib/i18n/de.ts). */
function Legal({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stage calm>
      <Shell>
        <Bar />
        <main id="inhalt">
          <section className="sec legal g-paper" data-sec="paper" aria-labelledby="h-top">
            <div className="wrap" data-p="in">
              <Heading as="h1" id="h-top" className="head" text={title} />
              <div className="legal__text">{children}</div>
              <Foot />
            </div>
          </section>
        </main>
      </Shell>
    </Stage>
  );
}

const mail = <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>;

export function ImprintPage() {
  const i = getDict("de").imprint;
  return (
    <Legal title={i.title}>
      <p>{i.kicker}</p>
      <h2>{i.provider}</h2>
      <p>Webfluence Agency GbR<br />{i.street}<br />{i.zip}</p>
      <p>{i.partners}</p>
      <h2>{i.contact}</h2>
      <p>{i.emailLabel}: {mail}</p>
      <p>{i.vat}</p>
    </Legal>
  );
}

export function PrivacyPage() {
  const p = getDict("de").privacy;
  return (
    <Legal title={p.title}>
      {p.sections.map((s) => (
        <Fragment key={s.h}>
          <h2>{s.h}</h2>
          {s.p.map((text) => (
            <p key={text}>
              {text.split(/(\{email\}|\{imprint\})/).map((x, n) => (
                <Fragment key={n}>{x === "{email}" ? mail : x === "{imprint}" ? <a href={link.imprint}>Impressum</a> : x}</Fragment>
              ))}
            </p>
          ))}
        </Fragment>
      ))}
    </Legal>
  );
}
