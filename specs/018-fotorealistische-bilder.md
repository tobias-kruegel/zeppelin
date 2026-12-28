# Spec 018: Fotorealistischere Illustrationen

Auftrag: „bitte gestalte sämtliche illustrationen fotorealistischer“

## Anforderungen

1. Jede Fläche zeigt Gebrauch: Flecken, Laufspuren, Staub, ungleichen Glanz und feine Unebenheit. Glas, Leuchten und Laub sind ausgenommen.
2. Alle Bilder sehen aus wie mit einer Kamera aufgenommen: weicher Lichterverlauf, natürliche Farben, leichte Unschärfe der Linse, Filmkorn.
3. Bäume haben Äste und einzelne Blätter, Holz hat Jahresringe und Äste, hinter Fenstern liegen Zimmer mit Vorhängen.
4. Menschen haben Körperbau, Kleidung mit Schnitt und verschiedene Haltungen.
5. In den Stadtbildern steht das Wahrzeichen in glaubhafter Größe zwischen dichten Häusern mit Schornsteinen, Berge verschwinden im Dunst.
6. Die Porträts der Kapitäne sind Atelieraufnahmen der Zeit in Sepia, mit gekämmten Haarsträhnen, Hautstruktur und Stehkragen.
7. Alle Bilder in `src/assets/bilder/` sind mit derselben Werkstatt neu gerechnet, keines bleibt im alten Stil.

## Prüfung

- Jede Bildgruppe auf Übersichtsbögen durchgesehen.
- `scripts/e2e.mjs seiten`, `platz` und `fenster`: alle Bilder laden, die Seiten passen weiter ohne Scrollen.
