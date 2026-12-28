# 014 Konstruktionsbüro als Seite und Stil der Zeit um 1900

## Anlass

Das Konstruktionsbüro soll eine eigene Seite mit schönem Hintergrund sein. Die Konstruktion soll Bilder zeigen: die Bordausstattung, das Traggas als Gasflaschen in passender Farbe mit Beschriftung. Die weißen Fenster sollen in einem zeitgemäßen Stil erscheinen. "Zeitgemäß" heißt hier: passend zur Zeit, in der das Spiel beginnt, um 1900.

## Anforderungen

- **014-1** Das Konstruktionsbüro ist eine Seite wie Märkte oder Mannschaft. Hintergrund ist ein Büro mit Glaswand zur Bauhalle, dahinter hängt ein halb fertiges Schiff.
- **014-2** Über den Karten hängt das entworfene Schiff als drehbares Modell. Ein Schalter zeigt stattdessen die Zeichnung. Jede Änderung ist sofort zu sehen.
- **014-3** Fünf Baugruppen: Rumpf, Gerippe und Gas, Antrieb, Nutzlast, Bordausstattung. Jeder Reiter nennt die jetzige Wahl.
- **014-4** Rumpfform, Gerippe, Traggas, Motor, Unterbringung und alle 13 Einbauten werden über Bildkarten gewählt. Wasserstoff: rote Flaschen, Aufschrift H₂. Helium: graue Flaschen mit brauner Schulter, Aufschrift He.
- **014-5** Noch nicht erforschte Teile sind abgedunkelt zu sehen und nennen die fehlende Technik.
- **014-6** Das Datenblatt rechts zeigt Kennzahlen, Gewichte, Mängel und Preis. "Kiel legen" ist immer sichtbar.
- **014-7** Der Umbau eines Schiffs nutzt dieselbe Seite, mit Vorher und Nachher und Rechnung.
- **014-8** Das Menü unten bleibt sichtbar und führt aus dem Büro hinaus. Escape schließt es. Solange es offen ist, steht die Zeit.
- **014-9** Alle Fenster, Karten, Knöpfe, Auswahlfelder und Regler: altes Papier, Rahmen aus Mahagoni, Linien und Knöpfe aus Messing, Hauptknöpfe in rotem Emaille.
- **014-10** Die Bildkarten sind mit der Tastatur bedienbar, die gewählte Karte trägt zusätzlich zur Farbe einen Haken.

## Umsetzung

- `src/ui/entwurf.ts`: gemeinsamer Aufbau. `office.ts` und `refit.ts` füllen ihn.
- `werkstatt/ausstattung.js`: Aufnahmen `mod_*`, `gas_*`, `motor_*`, `gerippe_*`, `form_*`, `platz_*`. `werkstatt/raeume.js`: `raum_buero`. `werkstatt/flaechen.js`: kachelbares Papier und Holz.

## Prüfung

`node scripts/e2e.mjs spiel` prüft Seite, Modell, Zeichnung, alle Bilder, Text und Preis der Einbauten und das Verlassen über das Menü. `umbau` prüft den Umbau.
