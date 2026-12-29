/** Texts and links of the redesign. The base path moves to "/" when the redesign replaces the current site. */

export const HOME = "/neu/";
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

/** The seven services in the order of the home page. The ids match the pieces in lib/punkt/pieces.ts. */
export const services = [
  { id: "social-media", href: link.social, name: "Social Media", text: "Wir legen fest, was Sie wo posten, und betreuen Ihre Kanäle laufend: Instagram, Facebook, TikTok und weitere." },
  { id: "content", href: link.content, name: "Reels und Fotos", text: "Wir drehen Reels und Videos, fotografieren und gestalten Beiträge, Flyer und Werbemittel." },
  { id: "werbung", href: link.ads, name: "Anzeigen", text: "Wir planen Ihre Kampagne und schalten die Anzeigen dazu in den sozialen Netzwerken." },
  { id: "websites", href: link.web, name: "Websites", text: "Wir planen, gestalten und bauen Ihre Website, vom ersten Entwurf bis zum Start." },
  { id: "technik", href: link.hosting, name: "Hosting und SEO", text: "Wir übernehmen Domain, Hosting und Technik und machen Ihre Seite schnell und auffindbar." },
  { id: "ki", href: link.ai, name: "KI und Apps", text: "Wir automatisieren Aufgaben, die sich jede Woche wiederholen, und entwickeln Apps für Ihren Betrieb." },
  { id: "advergaming", href: link.games, name: "Werbespiele", text: "Wir machen aus Ihrer Marke ein Spiel: für die Messe, das Event, den Online-Shop oder die Verpackung." },
];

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
  title: "Anzeigen für Instagram, Facebook und TikTok | Webfluence Agency",
  description: "Wir planen Ihre Kampagne, gestalten die Anzeigen und schalten sie auf Instagram, Facebook und TikTok. Für kleine und mittlere Unternehmen.",
  h1: "Anzeigen, die treffen",
  lead: "Wir planen Ihre Kampagne, gestalten die Anzeigen und schalten sie auf Instagram, Facebook und TikTok.",
  stepsTitle: "So entsteht Ihre Kampagne",
  steps: [
    { name: "Ziel festlegen", text: "Mehr Anfragen, ein Event oder ein neues Angebot?" },
    { name: "Zielgruppe wählen", text: "Wer soll die Anzeige sehen, wo und wie lange?" },
    { name: "Anzeigen gestalten", text: "Bild, Text und Zielseite passen zusammen." },
    { name: "Schalten und anpassen", text: "Was gut läuft, läuft weiter. Den Rest ändern wir." },
  ],
  gets: ["Kampagnenplan mit klarem Ziel", "Anzeigen mit Bild, Video und Text", "Betreuung, solange die Kampagne läuft", "Auf Wunsch eine eigene Zielseite"],
  faq: [
    { q: "Geht auch eine einzelne Aktion?", a: "Ja, zum Beispiel für ein Event oder ein neues Angebot." },
    { q: "Wo läuft die Werbung?", a: "Auf Instagram, Facebook, TikTok und ähnlichen Plattformen. Was zu Ihnen passt, klären wir im Gespräch." },
    { q: "Was kostet eine Kampagne?", a: "Das hängt von Ziel und Laufzeit ab. Den Preis nennen wir Ihnen nach dem ersten Gespräch." },
  ],
};

export const ai = {
  title: "KI, Automatisierung und Apps für Betriebe | Webfluence Agency",
  description: "Wir automatisieren Aufgaben, die sich ständig wiederholen, und entwickeln Apps für kleine und mittlere Unternehmen.",
  h1: "KI, die Arbeit abnimmt",
  lead: "Wir automatisieren Aufgaben, die sich ständig wiederholen, und entwickeln Apps für Ihren Betrieb.",
  stepsTitle: "So gehen wir vor",
  steps: [
    { name: "Abläufe ansehen", text: "Wo geht bei Ihnen Zeit verloren?" },
    { name: "Einen auswählen", text: "Wir fangen mit dem Ablauf an, der am meisten bringt." },
    { name: "Bauen und testen", text: "Mit echten Fällen aus Ihrem Alltag." },
    { name: "Einführen", text: "Wir zeigen Ihrem Team, wie es geht, und bessern nach." },
  ],
  gets: ["Automatische Abläufe", "KI für Ihr Marketing", "Apps und Anwendungen", "Begleitung nach dem Start"],
  faq: [
    { q: "Ersetzt das meine Leute?", a: "Nein. Es nimmt ihnen die Handarbeit ab, die niemand gern macht." },
    { q: "Woher weiß ich, was sich lohnt?", a: "Wir gehen Ihre Abläufe im Gespräch gemeinsam durch." },
    { q: "Bauen Sie auch Apps?", a: "Ja, wenn eine App zu Ihrem Ablauf passt." },
  ],
};

export const after = [
  { name: "Wir lesen Ihre Nachricht", text: "Lisa oder Luca, je nach Thema." },
  { name: "Wir melden uns per E-Mail", text: "Mit Fragen oder einem Vorschlag für ein Gespräch." },
  { name: "Sie bekommen Plan und Preis", text: "Danach entscheiden Sie." },
];

export const social = {
  title: "Social Media für Betriebe: Planung und Betreuung | Webfluence Agency",
  description: "Wir planen Ihre Beiträge und betreuen Instagram, Facebook, TikTok und weitere Kanäle. Für kleine und mittlere Unternehmen.",
  h1: "Social Media mit Plan",
  lead: "Wir planen Ihre Beiträge und betreuen Instagram, Facebook, TikTok und weitere Kanäle.",
  hint: "Tippen Sie auf die Fragen, dann antwortet der Punkt.",
  stepsTitle: "So kommt Leben in Ihre Kanäle",
  steps: [
    { name: "Kanäle aussuchen", text: "Wo ist Ihre Kundschaft unterwegs? Den Rest lassen wir weg." },
    { name: "Themen sammeln", text: "Was passiert bei Ihnen im Betrieb? Daraus werden Beiträge." },
    { name: "Plan machen", text: "Sie sehen vorher, was wann erscheint." },
    { name: "Posten und betreuen", text: "Wir veröffentlichen laufend und passen den Plan an." },
  ],
  gets: ["Strategie für jeden Kanal", "Redaktionsplan mit Terminen", "Laufende Betreuung", "Auf Wunsch Reels und Fotos"],
  faq: [
    { q: "Muss ich auf jedem Kanal sein?", a: "Nein. Besser wenige Kanäle, die regelmäßig laufen. Welche das sind, klären wir im Gespräch." },
    { q: "Ich habe keine Fotos. Geht das trotzdem?", a: "Ja. Reels und Fotos können wir selbst produzieren." },
    { q: "Kann ich nur den Plan buchen?", a: "Ja. Strategie und Betreuung gibt es auch einzeln." },
  ],
};

export const reels = {
  title: "Reels, Videos und Fotos für Betriebe | Webfluence Agency",
  description: "Wir drehen Reels und Videos, fotografieren und gestalten Beiträge, Flyer und Werbemittel. Für kleine und mittlere Unternehmen.",
  h1: "Reels und Fotos",
  lead: "Wir drehen, fotografieren und gestalten: für Ihre Kanäle, Ihre Flyer und Ihre Werbung.",
  hint: "Tippen Sie ins Bild, um ein Foto zu machen.",
  stepsTitle: "Vom Einfall zum Bild",
  steps: [
    { name: "Idee festlegen", text: "Was soll hängen bleiben? Das klären wir vor dem Dreh." },
    { name: "Drehen und fotografieren", text: "Reels, Videos und Bilder für Ihre Beiträge." },
    { name: "Schneiden und gestalten", text: "Alles bekommt denselben Look: Ihren." },
    { name: "Veröffentlichen", text: "Auf Ihren Kanälen oder gedruckt." },
  ],
  gets: ["Reels und Videos", "Fotos für Beiträge", "Grafiken für Social Media", "Flyer und Werbemittel"],
  faq: [
    { q: "Gestalten Sie auch Gedrucktes?", a: "Ja, zum Beispiel Flyer. Im selben Look wie Ihre Beiträge." },
    { q: "Brauche ich dazu die Kanalbetreuung?", a: "Nein. Reels, Fotos und Gestaltung können Sie einzeln anfragen." },
    { q: "Was brauchen Sie von mir?", a: "Ein Gespräch darüber, was Sie zeigen möchten. Danach machen wir einen Vorschlag." },
  ],
};

export const web = {
  title: "Websites für kleine und mittlere Unternehmen | Webfluence Agency",
  description: "Wir planen, gestalten und bauen Ihre Website, fürs Handy genauso wie für den Computer. Auf Wunsch mit Domain und Hosting.",
  h1: "Websites nach Maß",
  lead: "Wir planen, gestalten und bauen Ihre Website, fürs Handy genauso wie für den Computer.",
  hint: "Tippen Sie die Teile an und bauen Sie die Seite zusammen.",
  stepsTitle: "So entsteht Ihre Website",
  steps: [
    { name: "Aufräumen", text: "Was muss auf die Seite, was kann weg?" },
    { name: "Entwerfen", text: "Sie sehen den Look, bevor wir bauen." },
    { name: "Bauen", text: "Für Handy und Computer." },
    { name: "Online gehen", text: "Auf Wunsch mit Domain und Hosting." },
  ],
  gets: ["Aufbau und Struktur", "Gestaltung passend zur Marke", "Umsetzung für jedes Gerät", "Auf Wunsch Domain und Hosting"],
  faq: [
    { q: "Kann ich später selbst etwas ändern?", a: "Das planen wir so, wie Sie arbeiten möchten. Sagen Sie es uns im Gespräch." },
    { q: "Meine Website gibt es schon. Was nun?", a: "Wir schauen sie uns an und sagen Ihnen, ob ein Umbau reicht oder eine neue besser ist." },
    { q: "Haben Sie ein Beispiel?", a: "Ja: mashedgames.dev, die Website zu einem eigenen Projekt von Luca." },
  ],
};

export const hosting = {
  title: "Hosting, Domain und SEO | Webfluence Agency",
  description: "Wir kümmern uns um Domain, Hosting, Ladezeit und technische Suchmaschinenoptimierung Ihrer Website.",
  h1: "Schnell geladen, gut gefunden",
  lead: "Wir kümmern uns um Domain, Hosting und Ladezeit und um die Technik, die Suchmaschinen brauchen.",
  hint: "Der Balken hängt. Tippen Sie ihn an und helfen Sie nach.",
  stepsTitle: "So kommt Tempo rein",
  steps: [
    { name: "Nachsehen", text: "Wir prüfen Website, Hosting und Domain." },
    { name: "Einrichten oder umziehen", text: "Auch von Ihrem bisherigen Anbieter." },
    { name: "Schneller machen", text: "Kürzere Ladezeit, klare Struktur für Suchmaschinen." },
    { name: "Dranbleiben", text: "Wir halten die Technik aktuell." },
  ],
  gets: ["Domain und Hosting", "Technische Betreuung", "Technische SEO", "Kürzere Ladezeiten"],
  faq: [
    { q: "Betreuen Sie auch Websites, die Sie nicht gebaut haben?", a: "Ja. Hosting, Domain und Technik übernehmen wir auch dort." },
    { q: "Was heißt technische SEO?", a: "Wir sorgen dafür, dass Suchmaschinen Ihre Seite gut lesen können: Aufbau, Tempo, saubere Technik." },
    { q: "Wer hilft, wenn etwas hakt?", a: "Sie schreiben direkt uns. Den schnellsten Weg klären wir zum Start." },
  ],
};

export const games = {
  title: "Werbespiele für Messe, Event und Online-Shop | Webfluence Agency",
  description: "Wir bauen kurze Browserspiele im Look Ihrer Marke: für Messe, Event, Online-Shop oder Verpackung. Ohne App, per Link oder QR-Code.",
  h1: "Ein Spiel mit Ihrer Marke",
  lead: "Es läuft im Browser, startet per Link oder QR-Code und braucht keine App.",
  stepsTitle: "So entsteht Ihr Spiel",
  steps: [
    { name: "Idee finden", text: "Geschick, Quiz oder Rennen: Was passt zu Ihnen?" },
    { name: "Einsatz festlegen", text: "Messe, Event, Online-Shop oder Verpackung." },
    { name: "Spiel bauen", text: "Mit Ihren Farben und Ihrem Logo." },
    { name: "Losspielen", text: "Auf Wunsch mit Rangliste oder Rabattcode." },
  ],
  gets: ["Spiel im Look Ihrer Marke", "Start per Link oder QR-Code", "Auf Wunsch mit Rangliste", "Auf Wunsch mit Rabattcode"],
  faq: [
    { q: "Braucht man eine App?", a: "Nein. Das Spiel läuft im Browser, auf dem Handy und am großen Bildschirm." },
    { q: "Kann das Spiel E-Mail-Adressen sammeln?", a: "Ja, zum Beispiel gegen einen Rabattcode. Welche Daten das sind, legen wir vorher gemeinsam fest." },
    { q: "Was kostet ein Werbespiel?", a: "Das hängt von Idee und Umfang ab. Den Preis nennen wir Ihnen nach dem ersten Gespräch." },
  ],
};

export const about = {
  title: "Über uns: Lisa und Luca | Webfluence Agency",
  description: "Webfluence ist eine junge Agentur aus Putzbrunn bei München. Lisa macht Marketing und Content, Luca Web, Technik und KI.",
  lead: "Webfluence ist eine junge Agentur aus Putzbrunn bei München. Sie sprechen immer direkt mit uns beiden.",
  people: [
    { name: "Lisa", text: "Marketing und Content: Social Media, Reels, Fotos, Gestaltung und Anzeigen." },
    { name: "Luca", text: "Web, Technik und KI: Websites, Hosting, Automatisierung, Apps und Werbespiele." },
  ],
  facts: [
    ["Sitz", "Putzbrunn bei München"],
    ["Für wen", "Kleine und mittlere Unternehmen"],
    ["Rechtsform", "GbR, in Gründung"],
    ["Preise", "Nach dem ersten Gespräch"],
  ],
};
