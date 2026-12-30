# Webfluence Agency: Website

Marketing- und Webagentur in Putzbrunn bei München. Next.js 16, statischer Export, Hosting auf Cloudflare Pages (jeder Push auf `main` geht live).

## Befehle

```bash
npm run dev     # Entwicklung
npm run build   # statischer Export nach out/
npm run lint
```

## Aufbau

- `app/`: die Routen (kleine Dateien), `globals.css` mit der gesamten Gestaltung, 404, Sitemap.
- `components/`: die Seiten. Alle Texte und Links stehen in `content.ts`, Impressum und Datenschutz in `legal.ts`, gemeinsame Teile in `parts.tsx`.
- `lib/site.ts`: Adresse, Mail und Metadaten. Sobald die eigene Domain verbunden ist, dort `url` ändern.
- `lib/schema.ts`: strukturierte Daten für Suchmaschinen (JSON-LD) auf der Startseite und den sieben Leistungsseiten.
- `lib/punkt/`: die PixiJS-Szenen. `scene.ts` ist die Startseite, `sub.ts` das Gerüst der Unterseiten, `play-*.ts` je ein Spiel, `pieces.ts` die gezeichneten Teile, `edge.ts` die Farbe der Browserbalken, `place.ts` die Lesestelle, die beim Drehen des Handys erhalten bleibt. Wann eine Szene läuft und wann die schlichte Seite steht, entscheidet `components/Stage.tsx`.
- `functions/api/contact.js`: Cloudflare Pages Function für das Formular (braucht das Mail-Binding `EMAIL`).
- `public/_redirects`: Umleitungen alter Adressen. `public/_headers`: langer Cache für Dateien mit Hash im Namen.
- `public/favicon.svg` ist die Vorlage für `favicon.ico`, `apple-touch-icon.png` und `icon-512.png` (auch das Logo in den strukturierten Daten).

Die Szenen finden ihre Anker über `data-p` im HTML. Text ist immer HTML, die Zeichenfläche dahinter ist Dekoration. Runde Formen mit `disc` und `slab` aus `disc.ts` zeichnen, die eingebauten von PixiJS zeigen vergrößert eine feine Naht.

Idee und Ablauf: `docs/konzept-auf-den-punkt.md`.
