# Spec 023: Fotorealistische Sequenzen

Auslöser: „Die Sequenzen sollen photorealistisch sein.“ Entschieden ist dazu: Flug, Sturm, Brand, Ausfahrt und Wettfahrt laufen in Echtzeit mit dem eigenen Schiff. Die Farben sind natürlich und modern, ein alter Filmlook bleibt Zeitungen und Rückblicken vorbehalten.

## Anforderungen

1. Tonkurve je Farbkanal. Orange Flammen brennen orange bis gelb, nicht rosa. Die Schärfung am Ende darf Farben nicht entsättigen (früherer Fehler: Untergrenze war die Helligkeit statt der Farbe der Nachbarpunkte).
2. Bäume in der Nähe bestehen aus Zweigen, Stamm und Ästen, nicht aus Kugeln und Kegeln.
3. Bäume, Häuser, Halle und Menschen werfen Schatten auf den Boden (eigene Schattenkarte vor der Kamera).
4. Felder liegen in Streifen und Blöcken mit Stoppeln, Klee, Erde und Weide, dazwischen lückige Hecken und Feldwege. Nah am Boden sind Halme und Erde zu sehen.
5. Flugfeld: Das Gelände ist eingeebnet, Wiese und Kiesweg gehen ineinander über. Halle aus Wellblech mit Rost, Putz mit Flecken, Ziegeln und Brettern.
6. Wettfahrt: Der Zug fährt auf einem Gleis mit Schotter und Schwellen, der Dampfer zieht Kielwasser und hat Fenster und Boote.
7. Vier Qualitätsstufen. Die Automatik senkt die Stufe auch während eines großen Films, wenn weniger als 34 Bilder je Sekunde kommen.

## Gemessen

RTX 4070 SUPER, 1920 mal 1080, Stufe 2:

| Szene | Bilder je Sekunde |
|---|---|
| Ausfahrt | 58 |
| Gewitter | 98 |
| Brand | 67 |
| Wettfahrt | 67 |
