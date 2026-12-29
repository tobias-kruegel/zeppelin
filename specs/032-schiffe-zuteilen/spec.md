# Spec 032: Schiffe einfach den Linien zuteilen

Wunsch: „die zuordnung der schiffe zu den linien ist noch nicht intuitiv und komisch zu bedienen. kannst du das bitte noch besser machen?“

- Seite Linien: Oben liegt eine Leiste mit allen Schiffen ohne Linie. Ein Schiff lässt sich mit der Maus auf eine Linie ziehen. Dabei zeigt jede Linie, ob es passt, was es einbringt oder woran es scheitert.
- Jede Linie zeigt ihre Schiffe als Schildchen mit Kapitän. Das Kreuz oder das Ziehen auf die Leiste nimmt ein Schiff ab.
- „Schiff zuteilen“ öffnet ein Auswahlfenster mit allen Schiffen, ein Klick auf ein Schiff öffnet dasselbe mit allen Linien. Ein Klick teilt zu, ein zweiter nimmt ab, mehrere nacheinander sind möglich. Unpassendes steht unten mit Begründung. Das Spiel ruht so lange.
- Seite Flotte: Statt der Aufklappliste ein Knopf mit den Bildern der Linie, er öffnet das Auswahlfenster.
- Nach dem Eröffnen einer Linie fährt das einzige freie Schiff sofort los, sonst erscheint die Auswahl.
- Alle Prüfungen laufen über `routeProblem` (src/sim/game.ts). Neue Bedingungen für Linien gehören dorthin.

## Prüfung

`scripts/e2e.mjs spiel`: zuteilen und abnehmen im Fenster, zuteilen durch Ziehen.
