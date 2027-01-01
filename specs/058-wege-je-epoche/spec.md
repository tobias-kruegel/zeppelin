# Spec 058: Eigener Weg je Epoche

Wunsch: Der Verlauf soll weniger linear sein und mehr Anreiz zum Weiterspielen geben. Dazu Dutzes Auftrag „setze 1, 2 und 3 bitte um“, hier Nummer 3: „Du wählst zwischen Reisen, Fracht und Entdeckung, jeweils mit eigenen Zielen und einer eigenen Belohnung. Die anderen Wege bleiben für die nächste Partie.“

## Anforderungen

1. In jeder der sechs Epochen wählt man einmal einen Weg: Reisen, Fracht oder Entdeckung. Die Wahl gilt für die ganze Epoche, in der nächsten steht wieder alles offen.
2. Jeder Weg hat drei eigene Ziele. Dazu kommen je Epoche zwei Grundziele, die auf jedem Weg gelten. Die übrigen bisherigen Epochenziele entfallen oder stecken in einem der Wege.
3. Mengen wie Fahrgäste, Fracht, Funde oder Siege zählen ab der Wahl. Bestleistungen wie Ruf, Strecke oder entdeckte Gegenden zählen insgesamt.
4. Jedes Ziel bringt wie bisher ein Fünftel der Förderung. Sind alle fünf geschafft, gibt es die volle Förderung und die Belohnung des Wegs. Sie wirkt für immer.
5. Endet die Epoche vorher, bleibt der Weg unvollendet. Die letzte Epoche hat keine Frist.
6. Das Fenster zur Wahl zeigt alle drei Wege mit Zielen und Belohnung nebeneinander, ohne Blättern. Solange es offen ist, steht die Zeit. Man kann es schließen und später wählen.
7. Auf der Landkarte erinnert „Nächste Schritte“ an die offene Wahl, danach zeigt eine schmale Zeile den Fortschritt. Verdiente Belohnungen stehen in der Reederei unter „Lage der Reederei“.
8. Alte Spielstände laufen weiter. In ihrer laufenden Epoche gelten alle bisherigen Ziele, bis ein Weg gewählt ist. Die Förderung einer Epoche gibt es nur einmal.

Die Leitlinien bleiben, wie sie sind, und sind unabhängig vom Weg.

## Wo es steht

Regeln, Ziele und Belohnungen in `src/sim/wege.ts`, Anzeige in `src/ui/wege.ts`. Der gewählte Weg liegt im Spielstand unter `x.wege`. Welche Ziele aus `EPOCHS` dem Weg weichen, steht in `WEICHEN`. Ein neues Ziel in `EPOCHS` gilt ohne weiteres Zutun auf jedem Weg.

Die Zielgrößen sind an drei Probepartien des Testmitspielers gemessen und sind für ihn auf den Wegen Reisen und Fracht gut erreichbar. Frachtaufträge sind mit einem einzelnen Frachtschiff gemessen (etwa 40 im Jahr). Den Weg Entdeckung spielt er nicht, dort sind die Zahlen geschätzt. Wie schwer sie sich für Menschen anfühlen, muss sich beim Spielen zeigen.

## Prüfung

- `tests/wege.test.ts`
- `node scripts/e2e-wege.mjs`
