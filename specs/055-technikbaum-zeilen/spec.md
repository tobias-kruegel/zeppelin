# Spec 055: Technikbaum in Zeilen, laufende Entwicklung rechts

Wunsch: „Bitte passe den Technik baum an. die titelleiste mit der aktuell laufenden entwicklung soll rechts über der beschreibung platziert werden. der Technikbaum ist optisch noch zu unübersichtlich. kannst du das noch schöner gestalten.“

- Die Leiste mit der laufenden Entwicklung steht rechts über der Beschreibung, mit Bild, Restzeit, Restkosten, Stufe, Patenten und Kosten des Zeichenbüros. Ein Klick darauf wählt die Technik im Baum. Der Baum bekommt den frei gewordenen Platz.
- Statt eines Sterns um eine Mitte hat jeder der sieben Äste eine eigene Zeile. Sie läuft von links nach rechts, Vorarbeiten stehen immer links von dem, was auf ihnen aufbaut. Ganz rechts stehen die beiden Meisterschaften.
- Alle Namen sind ohne Vergrößern lesbar. Lange Namen sind im Feld gekürzt, der volle Name steht in der Beschreibung.
- Der Stand ist an Helligkeit und Zeichen zu erkennen: beherrscht mit Haken, möglich mit hellem Rand, gesperrt dunkel mit Schloss, in Arbeit rot mit Fortschritt. Die Farbe des Astes steckt in Kreis, Linie und Name (Spec 044).
- Eine Verfeinerung ist ein kleiner Knopf an der Ecke ihrer Technik. Der Ring füllt sich mit jeder Stufe.
- Verbindungen zwischen den Ästen erscheinen erst, wenn eine Technik gewählt ist. Dann ist ihr ganzer Weg golden.
- Der Baum füllt die Fläche genau aus. In Fenstern unter etwa 1.500 Pixeln Breite zeigt er zuerst die frühen Techniken, der Rest ist durch Ziehen oder „Ganzen Baum zeigen“ erreichbar.

An den Regeln selbst ändert sich nichts.

## Prüfung

`tests/baum.test.ts` (Lage im Technikbaum), `scripts/e2e.mjs spiel`.
