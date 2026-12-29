# 031 Wege auf der Karte

## Anlass
Bahnlinien liefen durchs Meer, Schiffe fuhren über Land und nicht bis zu den Häfen. Fluglinien verbanden die Orte statt der Landeplätze.

## Verhalten
- Gleise bleiben an Land und umgehen Meere und Seen. An Meerengen ohne Brücke (Japan) enden sie am Ufer und gehen drüben weiter.
- Dampfer und Segler fahren auf Linien von Hafen zu Hafen, nur auf dem Wasser. Sie legen am Rand des Stadtbildes an.
- Häfen im Landesinneren (Hamburg, London, Bremen, Stettin, Kalkutta und andere) erreichen sie über gezeichnete Flussmündungen.
- Linien über die Datumsgrenze laufen nicht mehr quer über die ganze Karte.
- Eigene Fluglinien und die Luftschiffe darauf verbinden die Landeplätze.

## Umsetzung
- `BAHN`, `SEELINIEN` und `FAHRWASSER` in `src/ui/orte.ts` nennen Orte und Mündungen. `node scripts/wege.mjs` rechnet daraus `src/ui/wege.json`. Nach jeder Änderung daran neu ausführen.
- `scripts/kueste.mjs` prüft gegen dieselben Umrisse, die die Karte zeichnet. `tests/landschaft.test.ts` hält fest, dass kein Weg falsch liegt.
