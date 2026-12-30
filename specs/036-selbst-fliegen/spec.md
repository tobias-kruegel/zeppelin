# 036 Selbst fliegen, aber spannend

Wunsch: „die minispiele zum selbstfliegen des zepelins sind langweilig. kann man das nicht besser machen?“

## Anforderungen

1. Jeder Auftrag dauert etwa eine Minute und verlangt eine andere Fertigkeit. Am Ende stehen Punkte von 0 bis 100.
2. **Landung:** Sinken, Fahrt abbauen, gegen den Wind vorhalten und die Seile über der Haltemannschaft abwerfen. Zwei Versuche. Gezählt werden Abstand, Fahrt über Grund und Sinken.
3. **Sturm:** Zwei Wolkentore schließen sich. Aufwinde tragen nach oben, wo die Böen schwächer sind. Ein stehender Motor wird nur bei halber Kraft geflickt, eine gerissene Gaszelle nur in ruhiger Luft und ohne Höhenruder.
4. **Rettung:** Rote Leuchtkugeln zeigen, wo Boote oder Ballonfahrer sind. Dort tief und langsam stehen bleiben, bis alle im Korb oben sind.
5. **Postabwurf:** Drei Dörfer, fünf Säcke. Fahrt und Wind tragen den Sack weiter, auf der kleinen Karte steht, wo er aufschlägt.
6. **Alpenpass:** Von Signalfeuer zu Signalfeuer durch ein enges Tal im Nebel.
7. Auf der Karte wird ab und zu angeboten, die nächste Landung selbst zu fliegen. Das Angebot verfällt nach 14 Sekunden, hält nichts auf und lässt sich im Menü abschalten. Ohne Antwort landet der Kapitän.
8. Frühe Erfindungen helfen: Höhenmesser, Schleppseil, Bugscheinwerfer, Windsack, Kühler, Maschinentelegraf, Ballast und Leinen.

## Wo es steht

Aufträge in `src/flight/auftraege.js`, Ort und Wind in `vorbereiten` in `src/flight/flight.js`, Lohn und Flugbuch in `src/sim/fliegen.ts`.

## Prüfung

- `node scripts/e2e-flug.mjs landung` (auch `sturm`, `rettung`, `rettung-see`, `abwurf`, `pass`, `schau`) fliegt den Auftrag mit Autopilot bis zum Ende.
- `tests/karte.test.ts`: Lohn, Rekord, alte Spielstände.
