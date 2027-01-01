# 059 Echte Flüsse auf der Karte

Wunsch: „kannst du noch realistisch die wichtigsten flüsse in die karten einarbeiten. als beispiel sei die donau gemaint, die durch budapest fliesst. oder der main druch frankfurt.“

## Verhalten
- Die Flüsse folgen ihren echten Verläufen, in Europa dichter als in der übrigen Welt. Vorher waren sie von Hand gesetzt und hatten künstliche Schlenker.
- Große Ströme sind breiter, und die meisten Flüsse werden zur Mündung hin breiter. In der Weltsicht sind nur die größten zu sehen, beim Heranfahren kommen Nebenflüsse dazu. Die Breite ist nicht maßstäblich.
- In 17 Städten läuft der Fluss sichtbar durch das Stadtbild, mit Brücken: Donau in Budapest und Wien, Main in Frankfurt, Rhein in Düsseldorf, Seine in Paris, Themse in London und so weiter. Das Wahrzeichen rückt dafür ein kleines Stück ans Ufer, der Landeplatz bleibt frei.
- Auf den Flüssen bleibt kein Schnee liegen.

## Umsetzung
- `node scripts/fluesse.mjs <Ordner>` baut `src/assets/fluesse.json` aus zwei Dateien von Natural Earth (gemeinfrei, siehe Kopf des Skripts). `WICHTIG` zieht bekannte Flüsse vor, die dort nur nach Größe eingestuft sind. Mündungen kurz vor der gröberen Küste der Karte werden bis zum Wasser verlängert.
- `src/ui/fluesse.ts` zeichnet. `AB` legt fest, ab welchem Maßstab ein Rang erscheint, `ufer` findet den Fluss einer Stadt.

## Grenzen
Die Verläufe sind die heutigen, Begradigungen und Stauseen seit 1900 sind nicht zurückgerechnet.

## Prüfung
`tests/landschaft.test.ts` hält fest, welcher Fluss durch welche Stadt läuft.
