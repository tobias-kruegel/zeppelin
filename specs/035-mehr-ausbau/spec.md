# Spec 035: Viel mehr Ausbaumöglichkeiten

Wunsch: „zusätzlich sollen noch viel mehr ausbaumöglichkeiten für luftschiffe, orte etc. möglich sein.“

## Luftschiffe

- 29 statt 13 Einbauten in fünf Gruppen: Sicherheit, Fahrt, Fahrgäste, Post und Fracht, Mannschaft und Betrieb.
- Jeder Einbau hat drei Stufen. Eine höhere Stufe belegt keinen zusätzlichen Platz, wiegt und kostet aber mehr. Beim Umbau zählt nur der Unterschied.
- Stufen stehen als Marken in `design.mods` (`tanks`, `tanks#2`, `tanks#3`), wie bei den Verfeinerungen im Fähigkeitenbaum. Alte Spielstände gelten unverändert als Stufe 1.
- Neue Einbauten brauchen keine eigene Regel: `eff` und `plus` in `src/sim/extras.ts` reichen, `modK` rechnet sie überall ein.

## Orte

- 18 statt 8 Anlagen, zwei davon nur in Friedrichshafen. Jede wächst in drei Stufen. Stufe 2 braucht einen Ankermast, Stufe 3 einen Luftschiffhafen. Während des Ausbaus arbeitet die Anlage weiter.
- Mehr Bauplätze: 3, 6, 10 und 14 je nach Größe des Hafens.
- Neue vierte Hafenstufe Weltlufthafen: Abfertigung in 8 statt 12 Stunden, zehn Prozent mehr Reisende.

## Werft, Linien, Werke

- Reiter „Ausbau“ in der Werft: sieben Einrichtungen je Halle, dazu lässt sich eine leere Halle zur nächstgrößeren umbauen. 60 Prozent des alten Werts werden angerechnet, die Einrichtung bleibt.
- Knopf „Ausbau“ auf jeder Linie: sechs dauerhafte Verbesserungen. Der Preis hängt an der Streckenlänge.
- Eigene Werke gehen bis Stufe 5 statt 3.

## Grenzen

- Es kommen keine Techniken dazu und keine fallen weg. Einbauten und Anlagen hängen an vorhandenen Techniken.
- Bauzeiten sind gestrafft wie alles andere (`gestrafft`).
- Die Reederei bringt am Ende etwas mehr Erfahrung ein. Die Obergrenze im Verlaufstest liegt deshalb bei Stufe 95 statt 90.

## Prüfung

`tests/ausbau.test.ts`, die drei Verlaufstests und `scripts/e2e.mjs ausbau`. Bilder: `werkstatt/ausbau.js`, gerechnet mit `scripts/bilder.mjs`.
