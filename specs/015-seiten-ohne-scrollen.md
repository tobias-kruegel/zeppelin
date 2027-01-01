# 015 Seiten ohne Scrollen

Auftrag: Die Seiten sollen vertikal weniger Platz brauchen, möglichst ohne Scrollen. Tabs sind erlaubt.

## Anforderungen

1. Bei 1920 × 950, 1600 × 900 und 1536 × 730 Pixeln passt jede Seite, jeder Tab und jedes Seitenfenster vollständig auf den Bildschirm, auch in einem späten Spielstand mit acht Schiffen, sechs Linien und allen Techniken.
2. Der Seitenkopf ist flach: Titel und ein Satz links neben der Kopfleiste, darunter die Tabs. Der Inhalt beginnt bei rund 136 Pixeln.
3. Tabs:
   - Reederei: Übersicht, Aufträge, Wünsche der Städte, Meldungen
   - Mannschaft: Bewerber, Reserve an Land, Im Kommando
   - Märkte: Rohstoffe, Eigene Werke
   - Kontor: Bücher und Bank, Andere Reedereien
   - Flotte: Einsatz, Datenblatt, Kapitän
   - Werft: Hallen, Neue Halle. Nur die gewählte Halle ist aufgeklappt.
   - Stadt: Ort, Ausbau, Anlagen, Verkehr
   - Umbau: Vergleich, Rechnung
4. Listen, die nicht auf eine Seite passen, werden umgeblättert („Blatt 1 von 3“). Wie viele Karten auf ein Blatt passen, richtet sich nach der Fenstergröße und ändert sich beim Verkleinern sofort.
5. Bilder in Karten nehmen den Platz, der übrig bleibt. Texte und Knöpfe werden nie abgeschnitten.
6. Der Technikbaum zeigt alle Bauteile auf einmal, mit dem Namen auf dem Bild.
7. Im Konstruktionsbüro stehen alle 13 Einbauten auf einen Blick, mit kurzer Wirkung, Gewicht und Preis. Der ausführliche Satz erscheint beim Darüberfahren.
8. Das Ereignisfenster liegt auf Seiten klein links neben dem Menü und verdeckt nichts. Auf der Karte bleibt es links oben.

9. Im Ortsfenster passt der Tab „Ort“ auch mit Wunsch des Stadtrats, voller Gunst und Entwicklung für jede Stadt, zusätzlich bei 1366 × 700. Das Bild gibt dafür zuerst Höhe ab. Das Wahrzeichen steht im Bild, Anlage und Schiffsgröße teilen sich eine Zeile.

## Grenzen

Auf kleineren Fenstern, zum Beispiel 1000 × 760, bleibt im Konstruktionsbüro und im Technikbaum das Rollen als Ausweg.

## Umsetzung

`src/ui/teile.ts` enthält Tabs, Blätterleiste und die Berechnung der Spalten und Zeilen. Prüfung: `node scripts/e2e.mjs platz`.
