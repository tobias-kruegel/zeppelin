# Spec 020: Spannung und Spielfluss

Auslöser: Das Spiel wirkte altmodisch, eintönig und wurde ständig von Ereignisfenstern angehalten.

## Anforderungen

1. **Nichts hält das Spiel an.** Zwischenfälle und Briefe erscheinen als Karten am linken Rand der Landkarte. Bei einem Zwischenfall läuft die Zeit in Zeitlupe weiter, und du hast 16 Sekunden. Danach nimmt der Kapitän den sicheren Weg. Solange der Zeiger auf der Karte liegt, wartet sie.
2. **Weniger Unterbrechungen.** Höchstens ein Zwischenfall zugleich, zwischen zwei Karten liegen 22 Sekunden (Gewitter) oder 60 Sekunden (alles andere). Alles Weitere regeln die Kapitäne. „Künftig immer so“ macht aus einer Entscheidung eine Daueranweisung, im Menü lässt sie sich aufheben.
3. **Auf ganzen Seiten** bleibt nur ein Hinweis rechts neben dem Menü, der sich aufklappen lässt. Er verdeckt keine Bedienung.
4. **Ziele.** Alle halbe Jahre stehen drei Vorhaben mit drei verschiedenen Belohnungen zur Wahl (17 Arten).
5. **Glückssträhne.** Jede heile Fahrt füllt einen Topf, immer schneller. Größere Schäden löschen eine von drei Laternen. Ohne Licht ist der Topf verloren. Auszahlen geht ab zehn Fahrten und beendet die Strähne.
6. **Wettfahrten.** Zug, Rivale, Dampfer, Flugzeug, Uhr oder Gewitterfront. Etwa 46 Sekunden als 3D-Szene: Höhe nach Wind und Gewitter wählen, Motoren schonen oder treiben. Bricht man ab, fährt der Kapitän zu Ende.
7. **Wechselnde Zeitlage.** Neun Lagen (Reisefieber, Sturmjahr, Kraftstoffkrise und andere) verändern für einige Monate die Regeln.
8. **Nächste Schritte.** Rechts stehen bis zu drei sinnvolle Handgriffe, die ein Klick erledigt.
9. **Spürbare Belohnung.** Einnahmen steigen als Zahlen über den Städten auf, Erfolge erscheinen kurz als Banner, Schiffe in Not tragen einen Warnring.
10. **Weniger Wiederholung.** 16 neue Ereignisse, seltener, und bekannte frühestens nach neun Jahren wieder.
11. **Aussehen.** Dunkles Glas, helle Schrift, wenige kräftige Farben statt Mahagoni, Messing und Papier.

## Dateien

`src/sim/spannung.ts` (Regeln), `src/ui/karten.ts` (Karten, Ziele, Schritte), `src/ui/rennen.ts` (Anzeige der Wettfahrt), `src/flight/rennen.js` (Szene), `src/main.ts` (Takt).

## Prüfung

`tests/spannung.test.ts`, drei Probespiele bis 1955 (`tests/verlauf*.test.ts`), `scripts/e2e.mjs karten`.
