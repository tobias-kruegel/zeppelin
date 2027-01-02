# Spec 076: Überholung vormerken

Fehler: „ich habe den button überholen geklickt, aber das schiff fährt nicht zur überholung“

## Ursache
Der Knopf hob unterwegs nur die Schwelle „Überholen ab Zustand“ an. War daheim keine passende Halle frei, flog das Schiff ohne Meldung wieder auf seine Linie. Danach wiederholte sich das bei jeder Landung, und jede Rückfahrt war leer.

## Verhalten
- „Überholen“ merkt die Überholung vor. Die Schwelle bleibt, wie sie eingestellt ist.
- Das Schiff fährt heim, sobald eine passende Halle frei ist. Bis dahin fährt es mit Gästen auf seiner Linie weiter. Das gilt auch, wenn die Schwelle die Überholung auslöst.
- Unter 30 % Zustand oder ohne Linie wartet es in Friedrichshafen.
- In der Flotte steht, dass die Überholung ansteht und was als Nächstes geschieht: Landung, belegte Halle mit Restdauer, laufender Auftrag, zu große Entfernung. Daneben liegt „Absagen“.
- Passt das Schiff in keine eigene Halle, sagt der Knopf das gleich.
- Ein Umbau überholt das Schiff mit und löscht die Vormerkung.
- Regeln in `src/sim/ueberholung.ts`.

## Prüfung
`tests/ueberholung.test.ts`, `scripts/e2e-ueberholung.mjs`
