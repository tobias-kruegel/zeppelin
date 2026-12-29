# Spec 031: Gebrauchthandel in der Werft

Wunsch: „kannst du bitte in der werft noch einen Gebrauchthandel für Luftschiffe einführen. dort soll es zunächst nur kleinere fracht luftschiffe geben, mit denen man verschiedenen frachtaufträgen erledigen kann. die am gebrauchtmarkt angebotenen luftschiffe sollen nur sehr wenige sein, oft nur ein einziges, die oft auch schon schäden haben die repariert werden müssen. es kann auch vorkommen, dass es zeitweise gar keine luftschiffe gibt. zu spielbeginn soll es eines geben.“

## Markt (`src/sim/gebraucht.ts`)

- Zu Spielbeginn steht genau ein Schiff zum Verkauf, mit zwei Schäden und 150 Tage lang.
- Danach meist eines, selten zwei. Ist der Markt geräumt, bleibt er 20 bis 95 Tage leer. Nicht gekaufte Schiffe finden nach 40 bis 100 Tagen einen anderen Käufer. Neue Angebote kommen als Meldung.
- Nur kleine Frachtschiffe, die in die Holzhalle passen, mit der Technik ihres Baujahrs. Andere Arten können später dazukommen.
- Der Preis folgt Größe, Alter, Zustand und Schäden. Kauf und Reparatur zusammen kosten immer mehr, als ein sofortiger Verkauf bringt.

## Schäden und Reparatur

- Gut zwei Drittel der Schiffe haben ein bis drei Schäden: Gerippe, Gaszelle, Hülle, Motor, Ruder oder Gondel. Ein beschädigtes Schiff fährt nicht.
- Die Reparatur belegt eine Halle und schließt die Überholung ein. Ist keine Halle frei, wird sie vorgemerkt. Bezahlt wird bei Beginn.

## Frachtaufträge

- Wer ein reines Frachtschiff besitzt, bekommt laufend Frachtaufträge, die ersten beiden gleich beim Kauf. Sie stehen in der Reederei unter „Aufträge“.
- Zehn Waren in drei Arten: gewöhnliche Fracht, Eilfracht mit Frist (zu spät: 60 % Lohn) und zerbrechliche Fracht (nur ab Zustand 60 %, bei größerem Schaden unterwegs halber Lohn).
- Die Ladung geht ab Friedrichshafen, nach Friedrichshafen oder zwischen zwei anderen Städten. Einen Landeplatz braucht der Ort nicht.
- Auf Linien fährt ein reines Frachtschiff erst mit der Technik „Laderaum im Rumpf“.

## Oberfläche (`src/ui/gebraucht.ts`)

- Reiter „Gebraucht“ in der Werft. Das gewählte Angebot steht zur Besichtigung in der 3D-Halle.
- Ist nichts da, sagt es die Seite, mit einem Bild aus der Bildwerkstatt.
- Schäden und Reparaturknopf auch in der Flotte. Reparatur und offene Frachtaufträge stehen auf der Karte unter den nächsten Schritten.

## Prüfung

`tests/gebraucht.test.ts` und `scripts/e2e.mjs gebraucht`. Alte Spielstände bekommen den Markt beim Laden.
