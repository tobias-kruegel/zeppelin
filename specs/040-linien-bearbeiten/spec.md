# 040 Linien bearbeiten

Wunsch: „bitte baue noch ein, dass man linien bearbeiten kann“

## Verhalten
- Jede Linienkarte hat neben dem Namen den Knopf „Bearbeiten“. Er öffnet das Fenster „Neue Linie“ (Spec 029) als „Linie bearbeiten“ mit den jetzigen Halten.
- Halte anhängen (im Fenster oder auf der Karte), entfernen und mit dem Pfeil einen Platz nach vorn schieben. Den Pfeil gibt es auch bei neuen Linien.
- Es gilt erst mit „Änderung übernehmen“. „Zurücksetzen“ holt die alten Halte, „Abbrechen“ lässt alles, wie es war. Auf der Karte ersetzt der Entwurf solange die alte Linie.
- Fahrpreis, Ausbau, Einnahmen, Fahrten und Wartende bleiben. Der Name folgt den Halten.
- Laufende Fahrten gehen zu Ende, danach gilt die neue Strecke. Schiffe, die sie nicht schaffen, verlassen die Linie. Das Fenster sagt das vorher.
- Ändern ist kostenlos. Hat die Linie einen Ausbau, wird er für zusätzliche Kilometer zum üblichen Preis ergänzt, sonst ließe sich eine kurze Linie billig ausbauen und dann verlängern. Kürzen bringt kein Geld zurück.
- Reedereien verärgert nur eine Strecke, die neu dazukommt. Der Wunsch einer Stadt nach einer Linie braucht nach der Änderung erst eine Fahrt.

## Umsetzung
`changeRoute`, `aendernPreis` und `aendernVerlierer` in `src/sim/game.ts`, Fenster in `src/ui/planung.ts`. `seit` an der Linie merkt sich die Fahrten bis zur letzten Änderung.

## Prüfung
`tests/linien.test.ts` und `scripts/e2e.mjs linie`.
