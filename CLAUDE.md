# Hinweis für Claude

Dies ist die statische Website des SkiTeam Bochum – Yetis aus Leidenschaft e.V.
Bevor du etwas änderst, lies **ANLEITUNG.md**. Sie beschreibt Aufbau, Datendateien und Regeln.

Kurzfassung:
- Inhalte stehen in `data/beitraege.json` (Tourenbuch) und `data/reisen.json` (Reisetermine), nicht im HTML.
- Neue Beiträge mit `python3 werkzeuge/neuer-beitrag.py …` anlegen.
- Bilder immer WebP mit 80 % Qualität. Logos nie verzerren.
- Vor dem Pushen lokal mit `python3 -m http.server` prüfen. Der Push auf `main` geht automatisch live.
- Die Sprache der Website und der Commit-Nachrichten ist Deutsch.
