# Hinweis für Claude

Dies ist die statische Website des SkiTeam Bochum – Yetis aus Leidenschaft e.V.
Bevor du etwas änderst, lies **ANLEITUNG.md**. Sie beschreibt Aufbau, Datendateien und Regeln.

**Design-Schutz (wichtig):** Layout, Look, Farben, Typografie, Art und Größe der Bilder, Bildformat (WebP 80 %) und Logo bleiben exakt wie erstellt.
- Inhalte (Texte, Termine, Beiträge, Fotos im vorhandenen Format, Kontaktdaten) darfst du sofort ändern.
- Für jede gestalterische Änderung brauchst du vorher die ausdrückliche Genehmigung von Oliver Kranz (brand-neu-digital). Frag nach, bevor du etwas am Design änderst. Im Zweifel gilt eine Änderung als gestalterisch.

Kurzfassung:
- Inhalte stehen in `data/beitraege.json` (Tourenbuch) und `data/reisen.json` (Reisetermine), nicht im HTML.
- Neue Beiträge mit `python3 werkzeuge/neuer-beitrag.py …` anlegen.
- Bilder immer WebP mit 80 % Qualität. Logos nie verzerren.
- Vor dem Pushen lokal mit `python3 -m http.server` prüfen. Der Push auf `main` geht automatisch live.
- Die Sprache der Website und der Commit-Nachrichten ist Deutsch.
