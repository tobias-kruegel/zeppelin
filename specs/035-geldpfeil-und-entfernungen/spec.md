# 035 Geldpfeil und Entfernungen

## Verhalten
- Neben der Kasse steht ein Zeichen: grüner Pfeil nach oben (mehr), roter Pfeil nach unten (weniger), zwei graue Striche (etwa gleich). Verglichen wird mit dem Stand vor drei Spieltagen. Beim Überfahren steht der Betrag da. Unter 0,02 % der Kasse am Tag (mindestens 25 M) gilt das Geld als gleichbleibend.
- Ein Klick auf die freie Karte hebt die Auswahl der Stadt auf. Ziehen der Karte und das Planen einer Linie ändern daran nichts.
- Von der gewählten Stadt führen gestrichelte Linien zu den fünf nächsten Orten mit fertigem Landeplatz, mit Kilometern. Liegt das Ziel außerhalb des Bildes oder unter einem Fenster, steht sein Name dabei.

## Umsetzung
`src/ui/kasse.ts`, `src/ui/entfernung.ts`, Rückruf `onLeer` in `src/ui/map.ts`. Der Geldverlauf wird nicht gespeichert.
