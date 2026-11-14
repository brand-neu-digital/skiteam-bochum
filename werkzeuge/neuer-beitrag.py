#!/usr/bin/env python3
"""
Neuen Beitrag ins Tourenbuch eintragen (oder Fotos an einen bestehenden anhängen).

Was das Skript macht:
  1. legt den Ordner touren/<slug>/ an
  2. wandelt alle Fotos in WebP um (80 % Qualität):
       touren/<slug>/001.webp        Großansicht, längste Kante 1400 px
       touren/<slug>/klein/001.webp  Vorschau,    längste Kante 560 px
  3. trägt den Beitrag in data/beitraege.json ein (neueste zuerst)

Voraussetzung: Python 3 und Pillow  ->  pip install Pillow
(Für iPhone-Fotos im HEIC-Format zusätzlich: pip install pillow-heif)

Beispiele (aus dem Hauptordner der Website aufrufen):

  Neuer Beitrag:
    python3 werkzeuge/neuer-beitrag.py \
        --titel "Silvesterfahrt 2026/2027 – Impressionen" \
        --datum 2027-01-08 \
        --rubrik "Yetis on Snow" \
        --fotos ~/Desktop/silvester-fotos \
        --text "Sieben Tage Sonne am Kronplatz ..." \
        --text "Zweiter Absatz ..." \
        --teaser "Sieben Tage Sonne am Kronplatz."

  Mit Flyer (PDF wird nach pdf/ kopiert):
    python3 werkzeuge/neuer-beitrag.py --titel "Anmeldung Season Opening 2027" \
        --datum 2027-08-15 --rubrik "Yeti Events" --pdf ~/Downloads/Flyer.pdf

  Fotos an bestehenden Beitrag anhängen:
    python3 werkzeuge/neuer-beitrag.py --slug 2027-01-08-silvesterfahrt-2026-2027-impressionen \
        --fotos ~/Desktop/nachzuegler
"""
import argparse, json, re, shutil, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "beitraege.json"
RUBRIKEN = ["Yetis on Snow", "Dein Weg zum Skilehrer", "Yeti Events"]
GROSS, KLEIN, QUALITAET = 1400, 560, 80
ENDUNGEN = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif", ".tif", ".tiff"}


def slugify(text: str) -> str:
    s = text.lower()
    for a, b in (("ä", "ae"), ("ö", "oe"), ("ü", "ue"), ("ß", "ss")):
        s = s.replace(a, b)
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")[:55].rstrip("-")


def fotos_umwandeln(quelle: Path, ziel: Path, start: int) -> list[str]:
    try:
        from PIL import Image, ImageOps
    except ImportError:
        sys.exit("Pillow fehlt. Bitte installieren: pip install Pillow")
    try:
        import pillow_heif  # optional, für iPhone-Fotos
        pillow_heif.register_heif_opener()
    except ImportError:
        pass
    dateien = sorted(p for p in quelle.iterdir() if p.suffix.lower() in ENDUNGEN) if quelle.is_dir() else [quelle]
    if not dateien:
        sys.exit(f"Keine Fotos gefunden in: {quelle}")
    (ziel / "klein").mkdir(parents=True, exist_ok=True)
    namen = []
    for i, datei in enumerate(dateien, start):
        name = f"{i:03d}.webp"
        bild = ImageOps.exif_transpose(Image.open(datei)).convert("RGB")
        gross = bild.copy(); gross.thumbnail((GROSS, GROSS), Image.LANCZOS)
        gross.save(ziel / name, "WEBP", quality=QUALITAET, method=4)
        klein = bild.copy(); klein.thumbnail((KLEIN, KLEIN), Image.LANCZOS)
        klein.save(ziel / "klein" / name, "WEBP", quality=QUALITAET, method=4)
        namen.append(name)
        print(f"  {datei.name} -> {name}")
    return namen


def main():
    ap = argparse.ArgumentParser(description="Beitrag ins Tourenbuch eintragen")
    ap.add_argument("--titel")
    ap.add_argument("--datum", help="JJJJ-MM-TT, z. B. 2027-01-08")
    ap.add_argument("--rubrik", choices=RUBRIKEN)
    ap.add_argument("--text", action="append", default=[], help="ein Absatz; mehrfach angeben für mehrere Absätze")
    ap.add_argument("--teaser", help="kurzer Satz für die Karte auf der Startseite (optional)")
    ap.add_argument("--fotos", type=Path, help="Ordner mit Fotos oder ein einzelnes Foto")
    ap.add_argument("--pdf", type=Path, action="append", default=[], help="Flyer o. Ä. (mehrfach möglich)")
    ap.add_argument("--slug", help="bestehenden Beitrag ergänzen statt neuen anzulegen")
    a = ap.parse_args()

    beitraege = json.loads(DATA.read_text(encoding="utf-8"))

    if a.slug:  # bestehenden Beitrag ergänzen
        eintrag = next((b for b in beitraege if b["slug"] == a.slug), None)
        if not eintrag:
            sys.exit(f"Kein Beitrag mit slug '{a.slug}' gefunden.")
    else:
        if not (a.titel and a.datum and a.rubrik):
            sys.exit("Für einen neuen Beitrag bitte --titel, --datum und --rubrik angeben.")
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", a.datum):
            sys.exit("Datum bitte im Format JJJJ-MM-TT angeben.")
        slug = f"{a.datum}-{slugify(a.titel)}"
        if any(b["slug"] == slug for b in beitraege):
            sys.exit(f"Beitrag '{slug}' gibt es schon. Zum Ergänzen --slug {slug} nutzen.")
        eintrag = {"slug": slug, "titel": a.titel, "datum": a.datum, "rubrik": a.rubrik,
                   "text": [], "fotos": [], "pdfs": []}
        beitraege.append(eintrag)

    eintrag["text"] += a.text
    if a.teaser:
        eintrag["teaser"] = a.teaser
    if a.fotos:
        print("Fotos werden umgewandelt:")
        eintrag["fotos"] += fotos_umwandeln(a.fotos.expanduser(), ROOT / "touren" / eintrag["slug"], len(eintrag["fotos"]) + 1)
    for pdf in a.pdf:
        pdf = pdf.expanduser()
        shutil.copy(pdf, ROOT / "pdf" / pdf.name)
        if pdf.name not in eintrag["pdfs"]:
            eintrag["pdfs"].append(pdf.name)

    beitraege.sort(key=lambda b: b["datum"], reverse=True)
    DATA.write_text(json.dumps(beitraege, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"\nFertig: {eintrag['titel']}  ({len(eintrag['fotos'])} Fotos)")
    print(f"Link:   tourenbuch.html#{eintrag['slug']}")


if __name__ == "__main__":
    main()
