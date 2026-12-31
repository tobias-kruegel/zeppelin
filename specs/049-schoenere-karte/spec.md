# 049 Schönere Symbolbauten und Zeppeline auf der Karte

Wunsch: „ebenso die detailtiefe der symbolbauten der städte. auch die zeppeline könnten ein bisschen detailreicher und schöner auf der karte gestaltet sein.“

## Verhalten
- Die Symbolbauten aller 49 Städte haben Gesimse, Fensterrahmen, Strebepfeiler, Gauben, Kuppelrippen, Mauerwerk und Dachziegel. Jede Stadt hat dazu eigene Nebenbauten, zum Beispiel Marktstände, Denkmäler, Hochbahn, Boote oder Tiere.
- Der Platz um das Wahrzeichen ist gepflastert und belebt: Menschen, Kutschen, Laternen, Bäume. In großen Städten ist das Wahrzeichen etwas größer als bisher.
- Die eigenen Zeppeline sind schräg von oben zu sehen wie die Städte, mit Gondel, Motoren, Leitwerk, Zierstreifen und Wimpel. Das Licht kommt in jeder Fahrtrichtung von derselben Seite. Die drei Bauformen (Tropfen, Zylinder, verkleidet) sind zu unterscheiden.
- Unverändert: gelb für Personenschiffe, blau für Fracht und Post, das Schild mit der Ladung, die Auswahl und das Ziehen auf einen neuen Kurs.
- Auch im Flug und auf den Stadtansichten stehen die feineren Bauten.

## Umsetzung
- `src/ui/wahrzeichen.js` baut die Grundformen, `src/ui/wahrzeichen-mehr.js` die Feinheiten je Stadt. Im Flug werden die Modelle nach Werkstoff zusammengefasst (`buendeln`).
- `werkstatt/stadtleben.js` füllt den Platz, `werkstatt/karte.js` rechnet die Bilder. Schiffe liegen je Bauform und Einsatz auf einem Bogen mit 32 Blickrichtungen (`l_*.webp`), den die Karte erst lädt, wenn ein solches Schiff fährt.
- Neu rechnen: `node scripts/karte.mjs '^[sh]:' 1024 4` für Städte und Häfen, `'^l:'` für Schiffe.

## Prüfung
`tests/landschaft.test.ts`, `tests/schiffe.test.ts` und `scripts/e2e.mjs karte` sowie `kurs`.
