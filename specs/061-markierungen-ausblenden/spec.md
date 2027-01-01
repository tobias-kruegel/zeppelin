# Spec 061: Markierungen auf der Karte ein- und ausblenden

Wunsch: „ich möchte auf der kartensicht noch eine möglichkeit, markierungen ein und auszublenden. z.B. einzelne linien ein und ausblenden. landeplätze ein und ausblenden, buttons für regionen ein und ausblenden etc.“

## Verhalten
- Unten rechts auf der Karte liegt der Knopf „Markierungen“. Er öffnet eine Liste, in der ein Klick auf eine Zeile sie ein- oder ausblendet. Die Karte zeigt die Änderung sofort. Solange die Liste offen ist, weicht ihr die rechte Spalte mit den Zielen.
- Schaltbar sind Landeplätze, Regionen (Umrisse und Schilder), Konkurrenz (Linien, Pläne und Schiffe), Schilder der Schiffe, Funde und ferne Gegenden, Ortsnamen sowie Grenzen und Ländernamen.
- Darunter steht jede eigene Linie mit ihrer Farbe und lässt sich einzeln schalten, dazu alle auf einmal. Ab zehn Linien wird die Liste zweispaltig.
- Ist etwas ausgeblendet, nennt der Knopf die Anzahl. „Alles wieder zeigen“ holt alles zurück.
- Ausgeblendetes ist auch nicht anklickbar. Orte selbst und eigene Schiffe bleiben immer zu sehen und anklickbar.
- Was gerade gewählt ist oder gebraucht wird, erscheint trotzdem: der gewählte Ort, alle Landeplätze und Namen beim Planen einer Linie, Funde beim Ziehen eines Kurses, eine aus dem Kontor geöffnete Region. Ziele laufender Sonderaufträge lassen sich nicht ausblenden.
- Escape schließt die Liste.

## Umsetzung
`src/ui/ebenen.ts` hält die Arten und zeichnet Knopf und Liste, `src/ui/map.ts` fragt dort nach. Die Arten speichert der Browser in den Einstellungen, ausgeblendete Linien stehen im Spielstand (`Route.versteckt`).

## Prüfung
`tests/ebenen.test.ts` und `scripts/e2e-ebenen.mjs`.
