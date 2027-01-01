# Spec 063: Kapitänswechsel jederzeit wählen

Wunsch: „der wechsel des kapitäns soll in der flotten ansicht jederzeit wählbar sein. der tatsächliche wechsel soll aber erst stattfinden können wenn das luftschiff in einer stadt gelandet ist, nicht wärend der fahrt selbst“

## Verhalten
- In der Flotte lässt sich unter „Kapitän“ immer ein Nachfolger aus der Reserve wählen, auch während der Fahrt.
- Am Boden wechselt der Kapitän sofort. In der Luft wird der Wechsel vorgemerkt, das Fenster nennt den Nachfolger und die Stadt. Nach der Landung dort geht er an Bord, der bisherige Kapitän kommt in die Reserve. Eine Meldung sagt es.
- Bis dahin lässt sich ein anderer wählen oder der Wechsel absagen.
- Ein vorgemerkter Kapitän ist für andere Schiffe gesperrt, auch für die Ablösung bei Müdigkeit und für neue Schiffe. Wird er entlassen oder geht er in den Ruhestand, entfällt die Vormerkung.
- Die Vormerkung geht der Ablösung bei Müdigkeit in Friedrichshafen vor.

## Umsetzung
`abloese` am Schiff hält den Namen und fehlt in alten Spielständen. `swapCaptain` merkt vor oder wechselt, `abloesen` vollzieht nach `arrive` (`src/sim/depth.ts`). `kapitaenWahl` in `src/ui/panels.ts` zeichnet die Auswahl.

## Prüfung
`tests/kapitaenswechsel.test.ts` und `scripts/e2e-kapitaen.mjs`.
