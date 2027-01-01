# Spec 053: Rundkurse und übersichtliche Städteauswahl

Wunsch: „bitte erlaube auch rundkurse, also, dass man die ausgangs stadt auch als letze stadt in der linie markieren kann. kannst du die städteauswahl bei den linien noch übersichtlicher gestalten, sodass man nicht so viel pagen muss?“

## Rundkurse
- Ab drei Orten lässt sich die Linie zum Start schließen: mit „Zurück nach …“, in der Städteliste oder auf der Karte. Das Kreuz an der letzten Zeile öffnet sie wieder.
- Das Schiff fährt danach immer weiter im Kreis, zum Beispiel Wien, München, Mailand, Wien, München. Ohne Rückkehr zum Start kehrt es wie bisher am letzten Halt um.
- Beim Bearbeiten bleibt der Kreis geschlossen. Neue Halte kommen vor die Rückkehr, fällt der Start weg, ist der nächste Ort der Start.
- Gäste, Post und Fracht gibt es nur in Fahrtrichtung. Wer über Zwischenhalte mitfährt, auch über den Start hinweg, zahlt wie in Spec 048 die Direktfahrt. Für die lange Runde in die Gegenrichtung steigt niemand ein. Wer beide Richtungen bedienen will, legt eine zweite Linie andersherum an.
- Alte Linien, die schon am Start endeten, fahren ab dem nächsten Halt im Kreis.
- Nennt eine Linie dieselbe Strecke zweimal, kommen deren Gäste nur noch einmal am Tag.

## Städteauswahl
- Ab 1100 Pixeln Breite stehen links die Linie und rechts alle Städte mit Landeplatz in schmalen Zeilen. Reichen zwei Spalten nicht, wird das Fenster ab 1280 Pixeln breiter und zeigt drei.
- 24 Städte passen bei 1366 × 700 ohne Blättern, 36 bei 1600 × 900. Erst darüber gibt es ein zweites Blatt. Schmalere Fenster rollen.
- Sortieren nach Gästen, Nähe oder Namen, beim Start nach Größe oder Namen.
- Gewählte Städte bleiben mit ihrer Nummer in der Liste. Was kein Schiff vom letzten Halt aus erreicht, ist blass, hat rote Kilometer und steht hinten.
- Der Hinweis auf das angehaltene Spiel rückt neben das Fenster.

## Umsetzung
`src/sim/rundkurs.ts`, dazu Fahrt, Nachfrage und Schätzung in `src/sim/game.ts` und `src/sim/durchgang.ts`. Fenster in `src/ui/planung.ts`.

## Prüfung
`tests/rundkurs.test.ts`, `tests/durchgang.test.ts`, `scripts/e2e.mjs rundkurs`
