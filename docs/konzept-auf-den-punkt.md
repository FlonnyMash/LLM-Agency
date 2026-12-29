# Konzept: „Auf den Punkt“

Neue Startseite für Webfluence, komplett neu gestaltet. Der Prototyp liegt unter `/neu/`. Er ist nicht verlinkt, nicht in der Sitemap und für Suchmaschinen gesperrt. Die jetzige Website ist unverändert.

## Idee

Der Schlusspunkt der Überschrift ist eine Spielfigur mit einem Auge. Er bringt das Marketing-Chaos wörtlich auf den Punkt: Er räumt auf, sammelt dabei Punkte und landet am Ende als Schlusspunkt hinter der letzten Überschrift. Wer durch die Seite scrollt, erlebt also, was ihr verkauft, inklusive eines kleinen Werbespiels.

## Ablauf

| Szene | Was man sieht | Was man tun kann | Was es sagt |
|---|---|---|---|
| 1. Chaos (Rosa) | 27 Teile fallen ins Bild: unbeantwortete Kommentare, Anzeigen, 404-Fenster, Ladebalken. Der Punkt landet hinter „Ihr Marketing auf den Punkt“. | Teile greifen und werfen, am Handy antippen | So fühlt sich Marketing nebenbei an |
| 2. Sortieren (Tanne) | Die Teile werden schwerelos. Der Punkt rollt los, und hinter ihm stapelt sich jedes Teil in seine Leistung. | „Chaos sortieren“ spielt die Szene ab, jeder Stapel zeigt seinen Text | Sieben Leistungen, klar geordnet |
| 3. Lisa und Luca (Gelb) | Der Punkt teilt sich in zwei große Figuren, die dem Mauszeiger nachschauen. | Zuschauen lassen | Zwei Menschen, zwei Schwerpunkte |
| 4. Mashed Games (Orange) | Der Punkt setzt sich auf den Bildrand der Referenz. | Demo spielen, Website ansehen | Eigenes Projekt von Luca, kein Kundenauftrag |
| 5. Ablauf (Blau) | Der Punkt rollt eine Kugelbahn mit vier Schritten hinunter und sammelt Punkte. | Scrollen steuert die Kugel, auch rückwärts | So läuft ein Projekt |
| 6. Kontakt (Rosa) | Der Punkt prallt auf den Button, springt hinter „Schreiben Sie uns, was ansteht“ und löst Konfetti aus. | Anfragen | Zwölf von zwölf Punkten |

**Farbregel:** Der Punkt trägt immer die Farbe der nächsten Szene. Beim Wechsel läuft sie aus ihm heraus und füllt den Bildschirm.

## Unterseiten

Der Punkt ist überall dabei, aber jede Seite bekommt ihr eigenes Spiel, passend zur Leistung. Die Kugelbahn gibt es nur auf der Startseite.

Alle Seiten sind gebaut. Am Handy wird überall getippt statt gezogen, und jedes Spiel macht sich nach ein paar Sekunden selbst einmal vor. Mashed Games steht als Referenz auf der Startseite und unter „Über uns“, die ausführliche Vorstellung ist auf der Seite Werbespiele.

| Seite | Spielidee |
|---|---|
| Leistungen | Greifautomat: Zeigt man auf eine Leistung, holt der Greifer ein passendes Teil. Der Punkt sitzt auf dem Dach und steuert. |
| Social Media | Kommentare beantworten: Fragen ploppen auf, jeder Tipp macht daraus ein Herz. |
| Reels und Fotos | Kamera: Der Punkt posiert, jeder Klick macht ein echtes Foto vom Bildausschnitt. |
| Anzeigen | Schleuder: Punkt zurückziehen, loslassen, Zielscheibe treffen. Am Handy stattdessen Scheiben antippen, sie zerspringen. |
| Websites | Baukasten: Teile antippen, bis die Seite komplett und online ist. |
| Hosting und SEO | Ladebalken: Er hängt bei 99 %, der Punkt rammt ihn bei jedem Tipp ein Stück weiter. |
| KI und Apps | Fließband: Erst sortiert man selbst, dann legt man den Schalter um, und kleine Punkte übernehmen. |
| Werbespiele | Ein echtes Spiel: 20 Sekunden lang Gelb fangen und Orange ausweichen, mit Maus, Finger oder Pfeiltasten. |
| Über uns | Lisa und Luca werfen sich den Ball zu. |
| Kontakt | Der Punkt liest beim Ausfüllen mit und jubelt nach dem Absenden. |
| Impressum, Datenschutz | Ruhig, nur der Punkt hinter der Überschrift. |

### Idee für die Kontaktseite: „Wir beißen nicht“ (noch nicht gebaut)

1. Unter der Überschrift steht „Keine Sorge, wir beißen nicht.“ Der Punkt sitzt harmlos daneben.
2. Kommt der Mauszeiger ihm zu nah, reißt er das Maul auf, schnappt zu und stoppt knapp vor dem Zeiger. Am Handy passiert das beim Antippen.
3. Danach schaut er unschuldig zur Seite, und der Satz wird zu „Fast nie.“
4. Beim zweiten Mal erwischt er die Ecke der Formularkarte. Der Bissabdruck bleibt, der Satz wird zu „Entschuldigung.“

Regeln: Er schnappt nie beim Tippen und nie bei den Feldern oder dem Senden-Button. Nach zwei Bissen ist Schluss. Bei reduzierter Bewegung wechselt nur der Satz. Die Nachricht selbst frisst er nicht, sonst wirkt sie verloren.

## Gestaltung

- **Farben:** Rosa `#ffb0cf`, Tanne `#123a2c`, Gelb `#ffd53d`, Blau `#2250ff`, Orange `#ff8433`. Alle Textkontraste liegen bei mindestens 5 : 1.
- **Schriften:** Gabarito (Überschriften) und Onest (Text), selbst ausgeliefert, kein Aufruf bei Google.
- **Aus der alten Seite übernommen:** nur Fakten, also Namen, Leistungen, Ort, E-Mail und die Links zu Kontakt, Impressum und Datenschutz.
- **Aus der Referenz übernommen:** nur Prinzipien, also herabfallende Objekte, sehr große Schrift und ganze Farbwechsel. Inhalte und Farbwelt der Ukraine-Seite passen nicht zu einer Agentur und bleiben außen vor.

## Technik

- **PixiJS 8** zeichnet eine einzige Fläche hinter der Seite, **Matter.js** rechnet den Haufen. Alle 27 Teile sind im Code gezeichnet, es gibt keine Bilddateien.
- **Text bleibt HTML.** Die Szene liest ihre Positionen aus den Elementen. Ohne JavaScript oder WebGL steht dort eine normale, farbige Seite.
- **Handy:** weniger Teile, Tippen statt Ziehen. Wischen scrollt immer, auch über dem Haufen.
- **Reduzierte Bewegung:** keine Flüge, kein Konfetti, harte Farbwechsel.
- **Ruhe spart Strom:** Bewegt sich nichts, wird nichts gezeichnet.

| Gemessen am fertigen Build | Wert |
|---|---|
| Bildrate (Desktop-Chrome, GTX 1650 Super) | rund 60 Bilder pro Sekunde |
| JavaScript, komprimiert | 315 KB, davon lädt die Spielszene erst nach dem Text |
| Verschiebungen im Layout (CLS) | 0 |
| Geprüfte Größen | 360, 390, 768, 1024, 1440 und 1920 Pixel Breite |

Code: `app/(neu)/` (Seite und Stile), `components/neu/` (Inhalt), `lib/punkt/` (Szene und Teile).

## Noch offen

1. Auf echten Handys und in Safari testen. Bisher nur in Chrome simuliert.
2. Impressum vervollständigen (Straße, Postleitzahl, voller Name von Luca, gegebenenfalls USt-ID). Der Datenschutztext ist unverändert übernommen und nennt noch Konfigurator und Rangliste der alten Seite.
3. Der E-Mail-Versand des Formulars ist nur simuliert geprüft. Er braucht die Einrichtung bei Cloudflare.
4. Englische Fassung.
5. Umzug von `/neu/` auf die Startseite. Dabei entfallen auch zwei alte Schriftdateien (rund 119 KB), die Next.js wegen der alten 404-Seite noch mitlädt.
