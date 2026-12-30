/** Texts and links of the whole site. Visitors are addressed formally ("Sie"). */

export const HOME = "/";
export const ACTION = "Projekt anfragen";
export const link = {
  contact: `${HOME}kontakt/`,
  services: `${HOME}leistungen/`,
  social: `${HOME}leistungen/social-media/`,
  content: `${HOME}leistungen/reels-und-fotos/`,
  ads: `${HOME}leistungen/anzeigen/`,
  web: `${HOME}leistungen/websites/`,
  hosting: `${HOME}leistungen/hosting-und-seo/`,
  ai: `${HOME}leistungen/ki/`,
  games: `${HOME}leistungen/werbespiele/`,
  about: `${HOME}ueber-uns/`,
  imprint: `${HOME}impressum/`,
  privacy: `${HOME}datenschutz/`,
};
export const contactFor = (topic?: string) => (topic ? `${link.contact}?thema=${topic}` : link.contact);

/** A question with its answer. "more" is the address of the service that fits, it becomes a link. */
export type Qa = { q: string; a: string; more?: string };

/**
 * The seven services in the order of the home page. The ids match the pieces in lib/punkt/pieces.ts.
 * "text" is the note on the home page: two lines at most on a computer, three on a phone. "more" is on the overview page.
 */
export const services = [
  {
    id: "social-media", href: link.social, name: "Social Media",
    text: "Wir legen fest, was Sie wo posten, und betreuen Ihre Kanäle laufend: Instagram, Facebook, TikTok und weitere.",
    more: "Strategie, Redaktionsplan und laufende Betreuung für Instagram, Facebook, TikTok und weitere Kanäle. Sie geben so viel ab, wie Sie möchten, und sehen vorher, was wann erscheint.",
  },
  {
    id: "content", href: link.content, name: "Reels und Fotos",
    text: "Wir drehen Reels und Videos, fotografieren und gestalten Beiträge, Flyer und Werbemittel.",
    more: "Wir drehen Reels und Videos, fotografieren und gestalten Grafiken, Flyer und Werbemittel. In München und im Landkreis kommen wir dafür zu Ihnen in den Betrieb.",
  },
  {
    id: "werbung", href: link.ads, name: "Anzeigen",
    text: "Wir planen Ihre Kampagne und schalten die Anzeigen dazu in den sozialen Netzwerken.",
    more: "Kampagnen auf Instagram, Facebook und TikTok: Wir klären das Ziel, gestalten die Anzeigen, schalten sie und passen an. Auf Wunsch erscheinen sie nur rund um Ihren Betrieb.",
  },
  {
    id: "websites", href: link.web, name: "Webdesign",
    text: "Wir planen, gestalten und bauen Ihre Website, vom ersten Entwurf bis zum Start.",
    more: "Websites für kleine und mittlere Unternehmen, fürs Handy genauso wie für den Computer. Wir bauen neu oder bauen um, auf Wunsch mit Domain, Hosting und Fotos.",
  },
  {
    id: "technik", href: link.hosting, name: "Hosting und SEO",
    text: "Wir übernehmen Domain, Hosting und Technik und machen Ihre Seite schnell und auffindbar.",
    more: "Domain, Hosting, Ladezeit und technische Suchmaschinenoptimierung. Wir betreuen auch Websites, die wir nicht gebaut haben, und übernehmen den Umzug vom bisherigen Anbieter.",
  },
  {
    id: "ki", href: link.ai, name: "KI und Apps",
    text: "Wir automatisieren Aufgaben, die sich jede Woche wiederholen, und entwickeln Apps für Ihren Betrieb.",
    more: "Automatische Abläufe für Anfragen, Rechnungen oder Termine und Apps, die zu Ihrem Betrieb passen. Wir fangen mit dem Ablauf an, der am meisten bringt.",
  },
  {
    id: "advergaming", href: link.games, name: "Werbespiele",
    text: "Wir machen aus Ihrer Marke ein Spiel: für die Messe, das Event, den Online-Shop oder die Verpackung.",
    more: "Browserspiele im Look Ihrer Marke, auch Advergames genannt. Sie starten per Link oder QR-Code und laufen ohne App: auf der Messe, beim Event, im Online-Shop oder über die Verpackung.",
  },
];

export const overview = {
  title: "Leistungen von Webdesign bis Werbespiel | Webfluence Agency",
  description: "Webdesign, Werbespiele, Social Media, Reels und Fotos, Anzeigen, SEO und KI: einzeln oder kombiniert, für Unternehmen in München und im Landkreis.",
  // One line on a laptop, and the lead two: else the last services slip below the edge of the screen.
  h1: "Alle Leistungen",
  lead: "Webdesign, Werbespiele, Social Media und mehr für Betriebe in und um München.",
  detailTitle: "Was wir genau machen",
  detailLead: "Sie können eine einzelne Leistung anfragen oder mehrere kombinieren. Das erste Gespräch ist kostenlos, danach bekommen Sie Plan und Preis.",
  notes: [
    { name: "Für wen wir arbeiten", text: "Für kleine und mittlere Unternehmen, von der Praxis über den Handwerksbetrieb bis zum Laden. Sie sprechen immer direkt mit Lisa oder Luca." },
    { name: "Wo wir arbeiten", text: "In München und im Landkreis kommen wir zu Ihnen. Webdesign, KI und Werbespiele machen wir deutschlandweit, per Video oder Telefon." },
  ],
};

export const topics = [
  { id: "social", name: "Social Media" },
  { id: "content", name: "Reels und Fotos" },
  { id: "anzeigen", name: "Anzeigen" },
  { id: "website", name: "Website" },
  { id: "hosting", name: "Hosting und SEO" },
  { id: "ki", name: "KI und Apps" },
  { id: "spiel", name: "Werbespiel" },
  { id: "offen", name: "Weiß ich noch nicht" },
];

export const ads = {
  title: "Werbung auf Instagram, Facebook, TikTok | Webfluence Agency",
  description: "Wir planen Ihre Kampagne, gestalten die Anzeigen und schalten sie auf Instagram, Facebook und TikTok. Auf Wunsch nur in München oder rund um Ihren Betrieb.",
  h1: "Anzeigen, die treffen",
  lead: "Wir planen Ihre Kampagne, gestalten die Anzeigen und schalten sie auf Instagram, Facebook und TikTok, auf Wunsch nur rund um Ihren Betrieb.",
  stepsTitle: "So entsteht Ihre Kampagne",
  steps: [
    { name: "Ziel festlegen", text: "Mehr Anfragen, ein Event oder ein neues Angebot?" },
    { name: "Zielgruppe wählen", text: "Wer soll die Anzeige sehen, wo und wie lange?" },
    { name: "Anzeigen gestalten", text: "Bild, Text und Zielseite passen zusammen." },
    { name: "Schalten und anpassen", text: "Was gut läuft, läuft weiter. Den Rest ändern wir." },
  ],
  intro: "Werbung in sozialen Netzwerken lässt sich eingrenzen: nach Ort, Alter und Interessen. So sehen Ihre Anzeige vor allem Menschen, für die Ihr Angebot infrage kommt, zum Beispiel im Landkreis München.",
  gets: ["Kampagnenplan mit klarem Ziel", "Anzeigen mit Bild, Video und Text", "Betreuung, solange die Kampagne läuft", "Auf Wunsch eine eigene Zielseite"],
  faq: [
    { q: "Geht auch eine einzelne Aktion?", a: "Ja, zum Beispiel für ein Event oder ein neues Angebot." },
    { q: "Wo läuft die Werbung?", a: "Auf Instagram, Facebook, TikTok und ähnlichen Plattformen. Was zu Ihnen passt, klären wir im Gespräch." },
    { q: "Kann ich nur in meiner Gegend werben?", a: "Ja. Die Anzeigen lassen sich auf München, den Landkreis oder den Umkreis Ihres Betriebs begrenzen." },
    { q: "Wohin führt die Anzeige?", a: "Auf Ihr Profil, Ihre Website oder eine eigene Zielseite, auf der man gleich anfragen kann.", more: link.web },
    { q: "Woher kommen Bilder und Videos?", a: "Wir nehmen, was Sie haben, oder drehen und fotografieren bei Ihnen.", more: link.content },
    { q: "Was kostet eine Kampagne?", a: "Das hängt von Ziel und Laufzeit ab. Das erste Gespräch ist kostenlos, danach nennen wir Ihnen den Preis." },
  ] as Qa[],
};

export const ai = {
  title: "KI-Automatisierung und Apps für Betriebe | Webfluence Agency",
  description: "Wir automatisieren Aufgaben, die sich ständig wiederholen, und entwickeln Apps für kleine und mittlere Unternehmen, in München und deutschlandweit.",
  h1: "KI, die Arbeit abnimmt",
  lead: "Wir automatisieren Aufgaben, die sich ständig wiederholen, und entwickeln Apps für Ihren Betrieb.",
  stepsTitle: "So gehen wir vor",
  steps: [
    { name: "Abläufe ansehen", text: "Wo geht bei Ihnen Zeit verloren? Bei Anfragen, Rechnungen, Terminen?" },
    { name: "Einen auswählen", text: "Wir fangen mit dem Ablauf an, der am meisten bringt." },
    { name: "Bauen und testen", text: "Mit echten Fällen aus Ihrem Alltag, bis das Ergebnis stimmt." },
    { name: "Einführen", text: "Wir zeigen Ihrem Team, wie es geht, und bessern nach." },
  ],
  intro: "KI-Automatisierung heißt: Ein Programm erledigt, was sonst jemand von Hand macht. Es sortiert Anfragen, trägt Termine ein oder legt Rechnungen ab. Zuerst sehen wir uns an, welche Programme Sie schon benutzen.",
  gets: ["Automatische Abläufe", "KI für Ihr Marketing", "Apps und Anwendungen", "Begleitung nach dem Start"],
  faq: [
    { q: "Ersetzt das meine Leute?", a: "Nein. Es nimmt ihnen die Handarbeit ab, die niemand gern macht." },
    { q: "Woher weiß ich, was sich lohnt?", a: "Wir gehen Ihre Abläufe im ersten Gespräch gemeinsam durch. Das kostet nichts." },
    { q: "Bauen Sie auch Apps?", a: "Ja, wenn eine App zu Ihrem Ablauf passt." },
    { q: "Was passiert mit unseren Daten?", a: "Welche Daten ein Ablauf braucht und wo sie verarbeitet werden, legen wir mit Ihnen fest, bevor wir bauen." },
    { q: "Geht das auch außerhalb von München?", a: "Ja, KI und Apps machen wir deutschlandweit. Wir sprechen per Video oder Telefon, in München und im Landkreis auch bei Ihnen." },
    { q: "Was kostet eine Automatisierung?", a: "Das hängt vom Ablauf ab. Plan und Preis bekommen Sie nach dem ersten Gespräch." },
  ] as Qa[],
};

export const after = [
  { name: "Wir lesen Ihre Nachricht", text: "Lisa oder Luca, je nach Thema." },
  { name: "Wir melden uns per E-Mail", text: "Mit Fragen oder einem Vorschlag für ein Gespräch." },
  { name: "Sie bekommen Plan und Preis", text: "Danach entscheiden Sie." },
];

export const social = {
  title: "Social-Media-Agentur bei München | Webfluence Agency",
  description: "Wir planen Ihre Beiträge und betreuen Instagram, Facebook, TikTok und weitere Kanäle. Für kleine und mittlere Unternehmen in München und im Landkreis.",
  h1: "Social Media mit Plan",
  lead: "Wir planen Ihre Beiträge und betreuen Instagram, Facebook, TikTok und weitere Kanäle, für Unternehmen in München und im Landkreis.",
  hint: "Tippen Sie auf die Fragen, dann antwortet der Punkt.",
  stepsTitle: "So kommt Leben in Ihre Kanäle",
  steps: [
    { name: "Kanäle aussuchen", text: "Wo ist Ihre Kundschaft unterwegs? Den Rest lassen wir weg." },
    { name: "Themen sammeln", text: "Was passiert bei Ihnen im Betrieb? Daraus werden Beiträge." },
    { name: "Plan machen", text: "Sie sehen vorher, was wann erscheint." },
    { name: "Posten und betreuen", text: "Wir veröffentlichen laufend und passen den Plan an." },
  ],
  intro: "Wir sind eine kleine Social-Media-Agentur. Um Ihre Kanäle kümmert sich Lisa, vom ersten Gespräch bis zum fertigen Beitrag. Wie viel Sie abgeben, entscheiden Sie: nur die Strategie, den Redaktionsplan oder die ganze Betreuung.",
  gets: ["Strategie für jeden Kanal", "Redaktionsplan mit Terminen", "Laufende Betreuung", "Auf Wunsch Reels und Fotos"],
  faq: [
    { q: "Muss ich auf jedem Kanal sein?", a: "Nein. Besser wenige Kanäle, die regelmäßig laufen. Welche das sind, klären wir im Gespräch." },
    { q: "Ich habe keine Fotos. Geht das trotzdem?", a: "Ja. In München und im Landkreis kommen wir zu Ihnen und machen Reels und Fotos im Betrieb.", more: link.content },
    { q: "Kann ich nur den Plan buchen?", a: "Ja. Strategie und Betreuung gibt es auch einzeln." },
    { q: "Sehe ich die Beiträge vorher?", a: "Ja. Im Redaktionsplan sehen Sie, was wann erscheint, bevor wir es veröffentlichen." },
    { q: "Schalten Sie auch Werbung?", a: "Ja, auf Instagram, Facebook und TikTok, zum Beispiel für ein Event oder ein neues Angebot.", more: link.ads },
    { q: "Was kostet die Betreuung?", a: "Das hängt von der Zahl der Kanäle und Beiträge ab. Das erste Gespräch ist kostenlos, danach nennen wir Ihnen den Preis." },
  ] as Qa[],
};

export const reels = {
  title: "Reels und Fotos für Betriebe in München | Webfluence Agency",
  description: "Wir drehen Reels und Videos, fotografieren und gestalten Beiträge, Flyer und Werbemittel. In München und im Landkreis kommen wir zu Ihnen in den Betrieb.",
  h1: "Reels und Fotos",
  lead: "Wir drehen, fotografieren und gestalten: für Ihre Kanäle, Ihre Flyer und Ihre Werbung. In München und im Landkreis kommen wir zu Ihnen.",
  hint: "Tippen Sie ins Bild, um ein Foto zu machen.",
  stepsTitle: "Vom Einfall zum Bild",
  steps: [
    { name: "Idee festlegen", text: "Was soll hängen bleiben? Das klären wir vor dem Dreh." },
    { name: "Drehen und fotografieren", text: "Reels, Videos und Bilder für Ihre Beiträge." },
    { name: "Schneiden und gestalten", text: "Alles bekommt denselben Look: Ihren." },
    { name: "Veröffentlichen", text: "Auf Ihren Kanälen oder gedruckt." },
  ],
  intro: "Am meisten sagen Bilder aus Ihrem eigenen Betrieb: Ihre Räume, Ihre Arbeit, Ihr Team. Lisa dreht und fotografiert bei Ihnen vor Ort und macht daraus Reels, Fotos und Grafiken, die zusammenpassen.",
  gets: ["Reels und Videos", "Fotos für Beiträge", "Grafiken für Social Media", "Flyer und Werbemittel"],
  faq: [
    { q: "Wo wird gedreht?", a: "Bei Ihnen im Betrieb, in München und im Landkreis. Was wir zeigen, legen wir vorher gemeinsam fest." },
    { q: "Was brauchen Sie von mir?", a: "Ein Gespräch darüber, was Sie zeigen möchten. Danach machen wir einen Vorschlag." },
    { q: "Gestalten Sie auch Gedrucktes?", a: "Ja, zum Beispiel Flyer. Im selben Look wie Ihre Beiträge." },
    { q: "Brauche ich dazu die Kanalbetreuung?", a: "Nein. Reels, Fotos und Gestaltung können Sie einzeln anfragen.", more: link.social },
    { q: "Passen die Bilder auch für Anzeigen?", a: "Ja. Sagen Sie uns vorher, wo sie erscheinen sollen, dann drehen wir gleich im richtigen Format.", more: link.ads },
    { q: "Was kosten Reels und Fotos?", a: "Das hängt davon ab, wie viel wir drehen und gestalten. Das erste Gespräch ist kostenlos, danach nennen wir Ihnen den Preis." },
  ] as Qa[],
};

export const web = {
  title: "Webdesign München für kleine Unternehmen | Webfluence Agency",
  description: "Wir planen, gestalten und bauen Websites für kleine und mittlere Unternehmen. Webdesign aus Putzbrunn bei München, das erste Gespräch ist kostenlos.",
  h1: "Webdesign nach Maß",
  lead: "Wir planen, gestalten und bauen Websites für kleine und mittlere Unternehmen in München, im Landkreis und bundesweit.",
  hint: "Tippen Sie die Teile an und bauen Sie die Seite zusammen.",
  stepsTitle: "So entsteht Ihre Website",
  steps: [
    { name: "Aufräumen", text: "Was muss auf die Seite, was kann weg?" },
    { name: "Entwerfen", text: "Sie sehen den Look, bevor wir bauen, und sagen, was Sie stört." },
    { name: "Bauen", text: "Für Handy und Computer, mit kurzer Ladezeit." },
    { name: "Online gehen", text: "Auf Wunsch mit Domain, Hosting und Betreuung." },
  ],
  intro: "Gutes Webdesign zeigt in wenigen Sekunden, was Sie anbieten, wo Sie sind und wie man Sie erreicht. Darauf bauen wir auf. Luca plant und baut die Seite, neue Fotos macht auf Wunsch Lisa.",
  gets: ["Aufbau und Struktur", "Gestaltung passend zur Marke", "Umsetzung für jedes Gerät", "Auf Wunsch Domain und Hosting"],
  faq: [
    { q: "Was kostet eine Website?", a: "Das hängt davon ab, wie viele Seiten und Funktionen Sie brauchen. Das erste Gespräch ist kostenlos, danach bekommen Sie Plan und Preis." },
    { q: "Meine Homepage gibt es schon. Was nun?", a: "Wir schauen sie uns an und sagen Ihnen, ob ein Umbau reicht oder eine neue besser ist." },
    { q: "Kann ich später selbst etwas ändern?", a: "Das planen wir so, wie Sie arbeiten möchten. Sagen Sie es uns im Gespräch." },
    { q: "Findet man mich dann bei Google?", a: "Wir bauen jede Seite so, dass Suchmaschinen sie gut lesen können: klarer Aufbau, eigene Titel, kurze Ladezeit.", more: link.hosting },
    { q: "Muss ich dafür nach Putzbrunn kommen?", a: "Nein. In München und im Landkreis kommen wir zu Ihnen, überall sonst sprechen wir per Video oder Telefon." },
    { q: "Haben Sie ein Beispiel?", a: "Ja: mashedgames.dev, die Website zu einem eigenen Projekt von Luca." },
  ] as Qa[],
};

export const hosting = {
  title: "SEO und Hosting für Ihre Website | Webfluence Agency",
  description: "Domain, Hosting, kurze Ladezeit und technische Suchmaschinenoptimierung (SEO) für Ihre Website. Auch für Websites, die wir nicht gebaut haben.",
  h1: "Hosting und SEO",
  lead: "Schnell geladen, gut gefunden: Wir kümmern uns um Domain, Hosting, Ladezeit und die technische Suchmaschinenoptimierung (SEO).",
  hint: "Der Balken hängt. Tippen Sie ihn an und helfen Sie nach.",
  stepsTitle: "So kommt Tempo rein",
  steps: [
    { name: "Nachsehen", text: "Wir prüfen Website, Hosting und Domain." },
    { name: "Einrichten oder umziehen", text: "Auch von Ihrem bisherigen Anbieter." },
    { name: "Schneller machen", text: "Kürzere Ladezeit, klare Struktur für Suchmaschinen." },
    { name: "Dranbleiben", text: "Wir halten die Technik aktuell." },
  ],
  intro: "Suchmaschinenoptimierung beginnt bei der Technik: Google muss Ihre Seiten finden, lesen und schnell laden können. Das richten wir ein und halten es aktuell, zusammen mit Domain und Hosting. Für alles Technische schreiben Sie dann nur noch uns.",
  gets: ["Domain und Hosting", "Technische Betreuung", "Technische SEO", "Kürzere Ladezeiten"],
  faq: [
    { q: "Was heißt technische SEO?", a: "Wir sorgen dafür, dass Suchmaschinen Ihre Seite gut lesen können: klarer Aufbau, eigene Titel, kurze Ladezeit, saubere Technik." },
    { q: "Stehe ich dann auf Platz 1?", a: "Das kann niemand versprechen. Eine schnelle, gut lesbare Website ist die Grundlage, dazu kommen Ihre Inhalte und Ihre Konkurrenz." },
    { q: "Wie findet man mich in meiner Nähe?", a: "Ihr Ort muss auf der Website stehen: in Titeln, Texten und Firmendaten. Dann kann Google Sie zuordnen, wenn jemand in München oder im Landkreis sucht." },
    { q: "Betreuen Sie auch Websites, die Sie nicht gebaut haben?", a: "Ja. Hosting, Domain und Technik übernehmen wir auch dort." },
    { q: "Kann ich meine Domain behalten?", a: "Ja. Sie zieht mit um, oder sie bleibt beim bisherigen Anbieter und zeigt auf die neue Website.", more: link.web },
    { q: "Wer hilft, wenn etwas hakt?", a: "Sie schreiben direkt uns. Den schnellsten Weg klären wir zum Start." },
  ] as Qa[],
};

export const games = {
  title: "Werbespiele und Advergames für Marken | Webfluence Agency",
  description: "Wir bauen kurze Browserspiele im Look Ihrer Marke: für Messe, Event, Online-Shop oder Verpackung. Ohne App, per Link oder QR-Code, deutschlandweit.",
  h1: "Werbespiele für Marken",
  lead: "Kurze Browserspiele im Look Ihrer Marke, auch Advergames genannt. Sie starten per QR-Code oder Link, ganz ohne App.",
  stepsTitle: "So entsteht Ihr Spiel",
  steps: [
    { name: "Idee finden", text: "Geschick, Quiz oder Rennen: Was passt zu Ihnen?" },
    { name: "Einsatz festlegen", text: "Messe, Event, Online-Shop oder Verpackung." },
    { name: "Spiel bauen", text: "Mit Ihren Farben, Ihrem Logo und auf Wunsch Ihrem Produkt." },
    { name: "Losspielen", text: "Per Link oder QR-Code, auf Wunsch mit Rangliste oder Rabattcode." },
  ],
  intro: "Am Messestand holt ein Spiel mit Rangliste die Leute zu Ihnen. Im Online-Shop genügt ein Link, beim Event und auf der Verpackung ein QR-Code.",
  // Only while the scene runs: the plain page has no game to try.
  introLive: "Wie sich das anfühlt, können Sie hier ausprobieren: Ganz oben auf dieser Seite läuft ein kleines Spiel.",
  gets: ["Spiel im Look Ihrer Marke", "Start per Link oder QR-Code", "Auf Wunsch mit Rangliste", "Auf Wunsch mit Rabattcode"],
  faq: [
    { q: "Was ist ein Advergame?", a: "Ein Spiel, das für eine Marke wirbt. Das Wort verbindet die englischen Wörter für Werbung und Spiel. Auf Deutsch sagt man Werbespiel." },
    { q: "Braucht man eine App?", a: "Nein. Es ist ein Browserspiel und läuft auf dem Handy genauso wie am großen Bildschirm." },
    { q: "Kann das Spiel E-Mail-Adressen sammeln?", a: "Ja, zum Beispiel gegen einen Rabattcode. Welche Daten das sind, legen wir vorher gemeinsam fest." },
    { q: "Lohnt sich das auch für kleine Unternehmen?", a: "Ja, wenn es einen Anlass gibt: eine Messe, ein Event oder eine Aktion im Online-Shop. Ob es zu Ihnen passt, klären wir im Gespräch." },
    { q: "Arbeiten Sie auch außerhalb von München?", a: "Ja, Werbespiele bauen wir deutschlandweit. Wir sprechen per Video oder Telefon, in München und im Landkreis auch bei Ihnen." },
    { q: "Was kostet ein Werbespiel?", a: "Das hängt von Idee und Umfang ab. Das erste Gespräch ist kostenlos, danach nennen wir Ihnen den Preis." },
  ] as Qa[],
};

export const about = {
  title: "Über uns: Agentur aus Putzbrunn | Webfluence Agency",
  description: "Webfluence ist eine junge Agentur aus Putzbrunn bei München. Lisa macht Marketing und Content, Luca Webdesign, Technik und KI.",
  lead: "Webfluence ist eine junge Agentur aus Putzbrunn bei München. Sie sprechen immer direkt mit uns beiden.",
  people: [
    { name: "Lisa", text: "Marketing und Content: Social Media, Reels, Fotos, Gestaltung und Anzeigen." },
    { name: "Luca", text: "Webdesign, Technik und KI: Hosting, SEO, Automatisierung, Apps und Werbespiele." },
  ],
  facts: [
    ["Sitz", "Putzbrunn bei München"],
    ["Vor Ort", "In München und im Landkreis"],
    ["Für wen", "Kleine und mittlere Unternehmen"],
    ["Rechtsform", "GbR, in Gründung"],
    ["Erstes Gespräch", "Kostenlos, danach Plan und Preis"],
  ],
};
