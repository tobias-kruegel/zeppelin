# 071 Silbergraue Luftschiffe

Wunsch: „kannst du die luftschiffe bitte noch optisch an die der damaligen zeit anpassen. ich habe da immer silbergraue zeppeline im kopf“

## Verhalten
- Alle Luftschiffe sind silbergrau wie mit Aluminiumlack gestrichene Baumwolle: auf der Karte, in der Werfthalle, beim Fliegen, im Konstruktionsbüro und auf den gezeichneten Bildern.
- Auf der Karte tragen nur noch die Ruder, ein Ring am Heck und ein schmaler Ring am Bug die Farbe der Linie (Spec 052). Der Rand des Schildes bleibt in der Linienfarbe.
- Schiffe ohne Linie und im Auftrag tragen dort Gelb (Gäste) oder Blau (Fracht), Schiffe der Rivalen die Farbe ihrer Reederei.
- Frachtschiffe erkennt man auf der Karte an dunklen Luken im Rücken.
- In den großen Ansichten entfallen der rote Ring und die roten Ruder. Name und Nummer stehen dunkel auf Silber.

## Umsetzung
`src/flight/ship.js` ist das Modell für alle großen Ansichten, `src/hangar/hangar.js` gleicht das warme Hallenlicht aus. `werkstatt/karte.js` rechnet die Kartenbilder mit reinem Rot als Kennfarbe, `umfaerben` in `src/ui/schiffe.ts` tauscht nur dieses Rot. Alle Bilder mit Luftschiffen sind mit `scripts/karte.mjs` und `scripts/bilder.mjs` neu gerechnet.

## Prüfung
`tests/linienfarben.test.ts` und `scripts/e2e.mjs kurs`.

## Nachtrag: im gesamten Spiel
Wunsch: „der silber graue loiok soll im gesamten spiel tragen. alle zeppeline sollen silbergrau sein. auch die in der flotte dargestellten.“
- In Flotte, Konstruktionsbüro, Umbau und Werfthalle sahen die Schiffe durch helles, warmes Licht fast weiß oder beige aus. `silbern` in `src/flight/ship.js` gleicht den Lack an das Licht der Szene an.
- Auch der Tauffilm und alle gezeichneten Bilder mit Luftschiffen sind mit diesem Silber neu gerechnet.
