# Spec 043: Betriebskosten der Flotte und Vorteil durch die Märkte

Wunsch: „bei der seite flotte bitte noch die kosten für die materialien auflisten, die für den flugbetrieb erforderlich sind. auch die kosten für personal. es soll auch in der werft und in der flotte ersichtlich sein, welchen vorteil die rohstoffe etc. der märkte haben“

## Flotte

- Neuer Reiter „Kosten“ je Schiff, alles im Monat: Kraftstoff, Traggas, Schmieröl, Kautschuk, Proviant und Ersatzteile, dazu Mannschaft, Kapitän und Bodenpersonal. Jede Zeile zeigt Menge, Kosten und den Vorteil gegenüber dem üblichen Preis.
- Daneben steht „Vorteil durch die Märkte“, aufgeteilt nach Tagespreisen, Lager, eigenen Werken und Wein, mit der Summe für die ganze Flotte und einem Knopf zum Einkauf.
- Der Reiter „Einsatz“ nennt die Monatskosten in einer Zeile. „Betrieb“ im Datenblatt enthält jetzt auch Kraftstoff, Gas und Haltemannschaft.
- Die Mengen kommen aus einem Fahrtbuch (`ship.verbrauch`), geglättet über zwei Monate. Ältere Spielstände bekommen es aus ihrem bisherigen Schnitt an Fahrten.
- Lagerware zählt zum Einkaufspreis, damit ein volles Lager nicht wie geschenkt aussieht.

## Werft

- Beim Schiff in der Halle steht, was das noch nötige Material kostet und was Preise, Lager und Werke daran ändern. Mit weniger Platz wird die Liste kürzer.
- Neubau und Vergrößern nennen den Vorteil bei Zement, Stahl und Holz, das Konstruktionsbüro den Vorteil beim Material des Entwurfs.

Am Ablauf und an den Kosten des Spiels ändert sich nichts, nur an der Anzeige.

## Prüfung

`tests/markt.test.ts` vergleicht die Kostentafel mit der Buchhaltung und die Materialliste mit den Baukosten. `scripts/e2e.mjs seiten`, `fenster` und `platz`.
