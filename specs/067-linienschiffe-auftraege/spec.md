# 067 Schiffe auf Linien und Aufträge

Wunsch: „luftschiffe, die linien zugeteilt sind, sollen bei den aufträgen nicht auswählbar sein“

## Anforderungen

1. Ein Schiff, das einer Linie zugeteilt ist, kann keinen Auftrag bekommen. Das gilt für einfache Aufträge, Frachtaufträge, Sonderaufträge und die großen Fahrten.
2. In der Auswahl stehen die freien Schiffe zuerst. Schiffe auf Linien sind gesperrt und nennen ihre Linie. Passt ein Schiff ohnehin nicht, steht dieser Grund da.
3. Fahren alle passenden Schiffe auf Linien, steht statt der Auswahl ein Hinweis mit einem Knopf zu den Linien.
4. Auch Wettfahrten nehmen nur Schiffe ohne Linie. Eine angenommene Wettfahrt wartet, bis ein passendes Schiff frei wird, und die Karte sagt das.
5. Aufträge, die in alten Spielständen schon laufen, gehen normal zu Ende. Danach fährt das Schiff wieder auf seiner Linie.

## Nicht betroffen

- Das Vormerken für große Ereignisse: Dort kehren die Schiffe von selbst auf ihre Linie zurück.
- Expeditionen, Funde auf der Karte und das Ziehen eines Kurses.
