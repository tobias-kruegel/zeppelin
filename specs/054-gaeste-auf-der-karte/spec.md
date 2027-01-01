# 054 Gäste auf der Karte, weniger Züge, dezentere Landeplätze

Wunsch: „kannst du bitte auf der karte noch bei den zeppelinen eine kleine animation hinzufügen, dass Gäste ein und aussteigen. bitte zeige an wieviele menschen jeweils ein und aussteigen. Bitte lasse weniger Züge fahren. etwa die hälfte. mache die Kennzeichnung des Landeplatzes auf den Karten etwas dezenter.“

## Verhalten
- Setzt ein Schiff auf, gehen kleine Figuren nach links von Bord. Darunter steht für drei Sekunden etwa „14 steigen aus“.
- Beim Ablegen gehen Figuren von rechts an Bord, dazu „18 steigen ein“. Wer über den Halt hinaus mitfährt, zählt nicht mit.
- Es laufen höchstens acht Figuren, das Schild nennt die genaue Zahl. Steigt niemand um, erscheint nichts.
- In der Fernsicht bleibt nur das Schild, auf der Weltkarte entfällt auch das. Bei reduzierter Bewegung erscheint nur das Schild.
- Die Animation läuft in Echtzeit, sonst wäre sie im Zeitraffer nicht zu sehen. Das Schiff kann dann schon abgelegt haben.
- Sonderaufträge und Ausflüge zählen im Spiel keine Gäste und zeigen deshalb nichts.
- Es fährt jeder zweite Zug.
- Landeplätze haben einen feinen hellen Ring statt des rot-weißen, kleinere matte Schilder und schwächere Randfeuer. Angewählt leuchtet der Ring golden. Die Trefferflächen sind so groß wie vorher.

## Umsetzung
`umsteigen` in `src/sim/spannung.ts` merkt sich jeden Wechsel, die Karte räumt die Liste leer. `src/ui/gaeste.ts` zeichnet Figuren und Schild.

## Prüfung
`tests/gaeste.test.ts`, dazu `scripts/e2e.mjs karte` und `kurs`.
