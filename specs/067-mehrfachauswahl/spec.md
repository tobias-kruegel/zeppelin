# Spec 067: Mehrere Ausbauteile zugleich wählen

Wunsch: „dort soll eine mehrfach selektion von ausbauteilen möglich sein. bereits selektierte und eingebaute teile sollen entsprechend als solche gekennzeichnet sein. sollten sich teile gegenseitig ausschließen, so führt eine selektion zur deselektion des sich ausschließenden teils.“ Gilt beim Bau im Konstruktionsbüro und beim Umbau.

## Verhalten
- Jedes Schiff hat zwei Plätze mehr für Einbauten: mindestens 4, große Schiffe entsprechend mehr. Gewicht und Preis bleiben die eigentliche Grenze.
- Ein Klick nimmt ein Teil dazu, ein zweiter nimmt es wieder heraus. Andere Teile bleiben gewählt.
- Ausschlüsse: Rauchsalon und Lesezimmer, Promenadendeck und Aussichtskanzel, Funkpostraum und Postabwurf, Landekufen und Landeanker, Robbenfell am Bug und Versteifter Bug. Sie brauchen denselben Ort im Schiff. Wer eines wählt, wählt das andere ab.
- Erst wenn alle Plätze belegt sind, weicht wie bisher das zuletzt gewählte Teil.
- Was nebenbei abgewählt wurde und warum, steht in der Zeile über den Gruppen. Auf der Karte steht vorher „statt …“.
- Die Zeile mit allen gewählten Teilen und den freien Plätzen gibt es jetzt auch im Konstruktionsbüro. Gewählte Teile tragen dort das Schild „Gewählt“, beim Umbau „Eingebaut“, „Neu“ oder „Wird ausgebaut“.
- Alte Schiffe mit zwei Teilen, die sich ausschließen, behalten beide.

## Umsetzung
`AUSSCHLUSS`, `weichen` und `einbauen` in `src/sim/extras.ts`, Plätze in `src/sim/design.ts`, Anzeige in `src/ui/entwurf.ts`.

## Prüfung
`tests/ausbau.test.ts` und der Abschnitt `ausbau` in `scripts/e2e.mjs`.
