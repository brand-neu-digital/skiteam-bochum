# Website SkiTeam Bochum – Pflegeanleitung

Diese Anleitung richtet sich an alle, die die Website pflegen, und ausdrücklich auch an **Claude** oder andere KI-Assistenten, die dabei helfen. Bitte vor jeder Änderung einmal lesen.

## Das Wichtigste in drei Sätzen

1. Die Website ist **reines HTML/CSS/JavaScript** ohne Datenbank und ohne Redaktionssystem. Was in diesem Repository liegt, ist 1:1 die Website.
2. **Inhalte stehen in Datendateien** (`data/*.json`), nicht im HTML. Für neue Beiträge oder Reisetermine muss fast nie eine HTML-Datei angefasst werden.
3. Jede Änderung, die auf GitHub im Branch `main` landet, wird von **Plesk automatisch auf den Webserver übertragen**. Es gibt keinen manuellen Upload.

## ⚠️ Design-Schutz: Das Design bleibt, wie es ist

Das Design dieser Website wurde in vielen Abstimmungsrunden erarbeitet und ist freigegeben (Yetis-Design: Graphit, Eisblau, Schneefall, Parallax-Berge, Laufband, Pisten-Linie mit Stationen). **Folgendes bleibt genau so, wie es erstellt ist:**

- das Layout (Aufbau, Reihenfolge und Anordnung der Bereiche, Abstände, Raster)
- der Look (Stil, Effekte, Animationen, Hell-/Dunkelmodus)
- die Farben
- die Typografie (Schriften, Schriftgrößen, Schriftschnitte)
- die Art der Bilder (Bildsprache, Motive, Bildausschnitte)
- die Größen der Bilder (Abmessungen, Seitenverhältnisse)
- das Bildformat (WebP mit 80 % Qualität)
- das Logo (niemals verzerren, nie verändern)
- Navigation, Icons, Schaltflächen und alle übrigen gestalterischen Elemente

**Inhaltliche Änderungen sind jederzeit erlaubt** und dürfen sofort umgesetzt werden: Texte, Termine, neue oder entfernte Beiträge und Fotos (im vorhandenen Format), Kontaktdaten, Impressum, Datenschutz, Links.

**Änderungen am Layout oder am Look brauchen eine ausdrückliche Genehmigung von Oliver Kranz (brand-neu-digital).** Wer Farben, Typografie, Bildstil, Bildgrößen, Anordnung oder sonstige Gestaltung ändern möchte, fragt vorher nach und setzt erst nach der Freigabe um. Das gilt für Menschen genauso wie für Claude und andere KI-Assistenten: Bei einem gestalterischen Änderungswunsch zuerst nachfragen, nicht eigenmächtig umsetzen. Im Zweifel gilt eine Änderung als gestalterisch.

## Aufbau

```
index.html              Startseite (Über uns, Reisen, Skischule, Tourenbuch-Vorschau, Mitglied, Kontakt)
tourenbuch.html         Archiv aller Beiträge mit Fotogalerien
datenschutz.html        Datenschutzerklärung
data/beitraege.json     ALLE Tourenbuch-Beiträge (Texte, Fotoliste, PDFs)
data/reisen.json        Reisetermine der aktuellen Saison (Startseite, Bereich „Reisen“)
touren/<slug>/          Fotos je Beitrag: 001.webp … (groß) und klein/001.webp … (Vorschau)
img/                    Bilder der Startseite, Logo, Favicon
pdf/                    Flyer, Ausschreibungen, Anmeldeformular
fonts/                  Schriften (lokal, keine Verbindung zu Google)
css/  js/               Gestaltung und Funktionen je Seite
werkzeuge/neuer-beitrag.py   Hilfsskript für neue Beiträge
```

## Typische Aufgaben

### Neuen Tourenbuch-Beitrag anlegen

**Am einfachsten mit dem Hilfsskript** (benötigt Python 3 und `pip install Pillow`):

```bash
python3 werkzeuge/neuer-beitrag.py \
  --titel "Silvesterfahrt 2026/2027 – Impressionen" \
  --datum 2027-01-08 \
  --rubrik "Yetis on Snow" \
  --fotos /pfad/zum/fotoordner \
  --text "Erster Absatz …" --text "Zweiter Absatz …" \
  --teaser "Ein kurzer Satz für die Startseite."
```

Das Skript wandelt die Fotos um, legt den Ordner an und trägt den Beitrag in `data/beitraege.json` ein. Danach nur noch committen und pushen.

**Von Hand** (falls kein Python verfügbar): einen Eintrag in `data/beitraege.json` ergänzen und die Fotos selbst ablegen.

```json
{
  "slug": "2027-01-08-silvesterfahrt-2026-2027",
  "titel": "Silvesterfahrt 2026/2027 – Impressionen",
  "datum": "2027-01-08",
  "rubrik": "Yetis on Snow",
  "text": ["Erster Absatz.", "Zweiter Absatz."],
  "fotos": ["001.webp", "002.webp"],
  "pdfs": [],
  "teaser": "Optional: kurzer Satz für die Karte auf der Startseite."
}
```

Regeln für Beiträge:
- `slug` = Datum + Kurztitel, nur Kleinbuchstaben, Ziffern und Bindestriche, eindeutig. Er ist zugleich der Ordnername unter `touren/` und der Link-Anker (`tourenbuch.html#<slug>`).
- `rubrik` ist genau eine von: `Yetis on Snow`, `Dein Weg zum Skilehrer`, `Yeti Events`.
- `datum` im Format `JJJJ-MM-TT`. Die Saison (z. B. „2026/27“) wird automatisch berechnet: ab August zählt ein Datum zur nächsten Wintersaison.
- Fotos: **WebP, 80 % Qualität**, groß max. 1400 px (`touren/<slug>/001.webp`), Vorschau max. 560 px (`touren/<slug>/klein/001.webp`). Beide Versionen müssen existieren und gleich heißen.
- Texte eins zu eins übernehmen, E-Mail-Adressen und Web-Adressen werden automatisch verlinkt.
- Die Reihenfolge in der Datei ist egal, die Seite sortiert nach Datum.

Was automatisch passiert: Der Beitrag erscheint im Tourenbuch. Ist die Rubrik nicht „Yeti Events“, erscheint er unter den 10 neuesten Karten auf der Startseite. „Yeti Events“ mit mehr als einem Foto erscheinen als Event-Link auf der Startseite. Die Zähler („36 Beiträge · 244 Fotos“) aktualisieren sich selbst.

### Reisetermine der neuen Saison eintragen

Nur `data/reisen.json` bearbeiten:

```json
{
  "hinweis": "Programm 2026 / 2027",
  "reisen": [
    {
      "monate": "Okt – Nov",
      "von": "30.10",
      "bis": "03.11.",
      "ort": "Hintertux · Österreich",
      "titel": "Season Opening",
      "text": "Kurzbeschreibung in einem Satz.",
      "link_text": "Flyer & Anmeldung",
      "link": "tourenbuch.html#2026-08-15-anmeldung-season-opening-2026"
    }
  ]
}
```

- `hinweis` kann leer (`""`) sein, dann wird kein Hinweis angezeigt.
- `link` kann auf einen Tourenbuch-Beitrag (mit Flyer), auf `#kontakt` oder auf eine externe Seite (`https://…`) zeigen.
- Bewährt hat sich: Anmeldung/Flyer als Beitrag der Rubrik „Yeti Events“ anlegen und aus `reisen.json` darauf verlinken.

### Texte auf der Startseite ändern

Feste Texte (Über uns, Skischule, Mitgliedsbeiträge, Kontakt, Impressum im Footer) stehen direkt in `index.html`. Einfach den Text zwischen den HTML-Tags ändern, Struktur und Klassen bitte nicht verändern.

### Foto aus dem Tourenbuch entfernen (z. B. auf Wunsch einer abgebildeten Person)

1. In `data/beitraege.json` beim Beitrag den Dateinamen aus `fotos` löschen.
2. Die Datei in `touren/<slug>/` **und** `touren/<slug>/klein/` löschen.

Laut Datenschutzerklärung soll das zeitnah passieren.

## Regeln für die Gestaltung

- **Logos niemals verzerren.** Immer im Original-Seitenverhältnis 600 × 517 skalieren (`height:auto`).
- Alle neuen Bilder als **WebP mit 80 % Qualität**.
- Farben nur über die vorhandenen CSS-Variablen (`--ice`, `--rock` usw.), damit Hell- und Dunkelmodus weiter funktionieren. Die Seite folgt automatisch dem Hell/Dunkel-Modus des Besuchergeräts.
- Keine externen Dienste einbinden (Google Fonts, Analytics, eingebettete Karten, Facebook-Widgets), ohne die Datenschutzerklärung anzupassen. Externe **Links** sind unproblematisch.

## Lokal ansehen

Weil die Inhalte per JavaScript aus `data/` geladen werden, funktioniert ein Doppelklick auf `index.html` **nicht** zuverlässig. Stattdessen im Hauptordner einen kleinen Webserver starten:

```bash
python3 -m http.server 8000
```

und im Browser `http://localhost:8000` öffnen.

## Veröffentlichen

```bash
git add -A
git commit -m "Tourenbuch: Silvesterfahrt 2026/27 ergänzt"
git push
```

Plesk holt die Änderung automatisch (Webhook) und die Seite ist nach wenigen Sekunden live. Ein Fehler? Mit `git revert <commit>` und erneutem `git push` lässt sich jede Änderung zurücknehmen.

## Offene Punkte

- In `datenschutz.html`, Abschnitt „Hosting“, den Hosting-Anbieter eintragen (Platzhalter in eckigen Klammern).
- Mitgliedsbeiträge (Stand 2015) und Reisetermine (Saison 2022/23) vom Vorstand prüfen lassen.
- Kontaktformular hat noch keinen Versand. Es verweist auf die E-Mail-Adresse.
