# 041 Zeppeline auf der Karte hervorheben

Wunsch: „kannst du bitte die zeppeline auf der karte noch ein bisschen mehr hervorheben? reine Frachte zeppeline sollen eine andere farbe haben als die für den personenverkehr. zudem soll an jedem zeppelin die info stehen, wieviel personen bzw. fracht er geladen hat.“

## Verhalten
- Eigene Schiffe sind auf der Karte kräftig gefärbt, etwas größer und dunkel und hell umrandet. Gelb: Schiffe mit Plätzen für Gäste. Blau: Schiffe ohne Plätze, also reine Fracht- und Postschiffe.
- An jedem Schiff steht ein Schild im selben Farbton: Zahl der Gäste oder Tonnen Fracht. Hat ein Personenschiff auch Post oder Fracht an Bord, stehen die Tonnen daneben. Post zählt zur Fracht.
- Am Boden sind die Schiffe leer, das Schild zeigt 0. In der Fernsicht liegen mehrere Schiffe im selben Hafen eng beisammen und tragen dort kein Schild.
- Fahrten wie Festzug oder Polfahrt haben im Spiel keine gezählte Ladung, dort steht „Auftrag“.
- Schilder weichen Städten, Schiffen und einander aus. Ein Klick auf das Schild wählt das Schiff.

## Umsetzung
`src/ui/schiffe.ts` (Farbe, Ladung, Zeichnen, Lage der Schilder), aufgerufen aus `src/ui/map.ts`. Das Kartenbild bleibt eines, die Farben entstehen beim ersten Zeichnen.

## Prüfung
`tests/schiffe.test.ts` und `scripts/e2e.mjs kurs`.
