# Spec 051: Tag und Nacht, Jahreszeiten und echtes Wetter

Wunsch: „kannst du auf der karte bitte noch tageszeiten anzeigen. im besten fall wird es nachts dunkel und die städte und luftschiffe haben lichter. […] im winter soll schnee liegen und es soll schneien. auch die gewitterhäufigkeit soll der realität entsprechen. […] wenn es in Europa hell wird, ist es in amerika noch dunkel“ und „die gewitter und wolken sollen entstehen und sich wieder auflösen, wie in der realität auch.“

## Tag und Nacht
- Die Spieluhr ist Mitteleuropäische Zeit. Aus Datum und Stunde folgt der Sonnenstand für jeden Ort, mit Dämmerung, Mitternachtssonne und Polarnacht.
- Nachts wird die Karte dunkelblau. Städte, Orte, Bahnen, Schiffe auf See, Häfen und Luftschiffe haben Lichter. Die Farben der eigenen Luftschiffe (Gäste gelb, Fracht blau) bleiben erkennbar.
- Beim schnellsten Tempo dauert ein Tag nur zwei Sekunden. Dort ist die Nacht schwächer, damit die Karte nicht flackert.
- Neben dem Wochentag steht die Uhrzeit, solange das Spiel steht oder im langsamsten Tempo läuft. Das Schild an einer Stadt nennt Ortszeit, Jahreszeit, Temperatur und Schnee.

## Jahreszeiten
- Das Land färbt sich je Ort nach der Jahreszeit, südlich des Äquators umgekehrt.
- Schnee liegt und fällt nach Temperatur und Niederschlag des Ortes. In München liegt er im Januar fast immer, in London selten, am Mittelmeer nicht.
- Grundlage ist eine Tafel mit rund 215 Orten: Temperatur im Januar und Juli, Gewittertage je Monat, Schneereichtum. Es sind gerundete Mittelwerte, keine Messreihen.

## Gewitter und Wolken
- Gewitter entstehen nach den Gewittertagen je Ort und Monat: in Deutschland fast nur von Mai bis September, am Kongo das ganze Jahr, über Land häufiger als über See und meist am Nachmittag.
- Ein Gewitter lebt ein bis zwei Tage. Es quillt 8 Stunden lang auf, treibt ein Stück und zerfällt in 10 Stunden. Kommt es in eine Gegend ohne Gewitter, löst es sich vorzeitig auf.
- Auch die übrigen Wolken entstehen und vergehen, während sie langsam ziehen.
- Damit gelten die langen Lebenszeiten aus Spec 009 und 024 nicht mehr. Das langsame Ziehen bleibt.
- Gewitter alter Spielstände laufen beim Laden in den nächsten zwei Tagen aus.

## Umsetzung
`src/sim/klima.ts` (Sonne, Klima, Schnee, Gewittertage), `src/ui/himmel.ts` (Jahreszeit, Schnee, Nacht und Lichter), `src/ui/clouds.ts` (Wolken), `weather` und `STURM` in `src/sim/game.ts`.

## Prüfung
`tests/klima.test.ts`, `tests/wetter.test.ts`, `scripts/e2e.mjs himmel`
