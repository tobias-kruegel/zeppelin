# Spec 072: Umbau kostet nur, was gewählt ist

Fehler: „obwohl ich genug geld habe, kann ich den umbau wegen der fehlermeldung ‚Geld fehlt‘ nicht starten.“

## Ursache
Jeder Umbau rüstete ungefragt alle neue Technik nach, je Technik 3 % des Schiffspreises. Ein Motor für 10.000 M kostete so leicht über 50.000 M. Sichtbar war das nur im Reiter „Rechnung“, der Knopf sagte bloß „Geld fehlt“.

## Verhalten
- Neue Technik ist eine eigene Wahl über dem Startknopf, mit Aufpreis, zu Beginn aus. Ohne sie behält das Schiff seine alte Technik.
- Reicht das Geld nicht, nennt der Knopf den fehlenden Betrag. Darüber stehen Umbaupreis und Kasse.
- Die Motorkarten zeigen beim Umbau den Preis für alle Motoren samt Einbau, abzüglich der alten.
- Ein vorgemerkter Umbau behält die Wahl. Vormerkungen aus alten Spielständen rüsten wie bisher nach.

## Prüfung
`tests/refit.test.ts` und der Abschnitt `umbau` in `scripts/e2e.mjs`.
