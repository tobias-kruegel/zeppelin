# Spec 062: Umbau zeigt, was eingebaut ist, und rechnet sauber zurück

Wunsch: „die aktuell ausgerüsteten objekte sind nicht ersichtlich, zudem kann ich bereits eingebaute objekte nochmals selektieren und kaufen, was keinen sinn macht.“ Dazu: Mit 30 PS fahren 11 Gäste, mit 85 PS 9, und zurück bei 30 PS bleiben es 9.

## Verhalten
- Beim Umbau trägt jedes Teil im Schiff das Schild „Eingebaut“. Wird es abgewählt oder ersetzt, steht dort „Wird ausgebaut“. Neu Gewähltes heißt „Neu“. Das gilt für Rumpfform, Gas, Motor, Unterbringung und Bordausstattung.
- Eingebaute Teile zeigen keinen Preis. Wer sie ab- und wieder anwählt, zahlt nichts.
- Über der Bordausstattung steht die Zeile „An Bord“ mit allen Einbauten und ihrer Stufe. Ein Klick darauf öffnet die passende Gruppe.
- Ist alles wie im Schiff und bringt die Werft nur neue Technik mit, heißt der Knopf „Technik nachrüsten“.
- Beim Teilewechsel bleibt die Reichweite gleich, Kraftstoff und Nutzlast folgen. Gerechnet wird vom Ausgangsstand, nicht vom letzten Zwischenstand: Zurück zum alten Teil heißt zurück zur alten Beladung. Stellt der Spieler Plätze, Post, Fracht oder Kraftstoff selbst ein, ist das der neue Ausgangsstand.
- Motoren und Einbauten laden nie ungefragt Post, Fracht oder Gäste dazu. Mehr Platz durch Länge, Form, Gas, Unterbringung oder kürzeres Ziel wird gefüllt.
- Der Vergleich nennt auch Kraftstoff, Post und Fracht und erklärt, wenn ein Antrieb wegen seines Verbrauchs Plätze kostet.

## Umsetzung
`umladen` in `src/sim/refit.ts` rechnet, `src/ui/refit.ts` merkt sich den Ausgangsstand, `src/ui/entwurf.ts` zeichnet Schilder und Zeile.

## Prüfung
`tests/refit.test.ts` und der Abschnitt `umbau` in `scripts/e2e.mjs`.
