# Zeppelin-Imperium

Browserspiel: Von einer Holzhalle am Bodensee im Jahr 1900 zur größten Luftreederei der Welt. Schiffe entwerfen, in der Werft bauen, Linien einrichten, forschen, Unwetter selbst durchfliegen.

## Starten

```
npm install
npm run dev
```

Dann http://localhost:5190 öffnen. Gebraucht werden Node 22 oder neuer und ein Browser mit WebGL 2.

## Prüfen

| Befehl | Zweck |
| --- | --- |
| `npm test` | Berechnung der Schiffe gegen echte Vorbilder, Wirtschaft über alle Epochen (rund 45 Sekunden) |
| `npm run build` | Typprüfung und fertige Dateien in `dist/` |
| `npm run e2e` | Spielt die wichtigsten Wege in Edge durch, während `npm run dev` läuft. Einzeln: `node scripts/e2e.mjs spiel`, `flug`, `karte`, `kurs`, `wetter`, `seiten`, `platz`, `fenster`, `umbau`, `gebraucht`, `ausbau`, `abbruch`, `regionen` oder `film` |
| `node scripts/e2e-sonder.mjs` (einzeln: `film`, `ballon`, `sturm`, `hoheit`, `schatz`, `runde`, `griffe`) | Spielt die Sonderaufträge im Browser bis zum Ergebnis |
| `node scripts/e2e-flug.mjs sturm` (oder `schau`, `landung`, `rettung`, `rettung-see`, `abwurf`, `pass`) | Fliegt einen Auftrag mit Autopilot bis zum Ziel |

## Aufbau

- `src/sim/`: Spielregeln ohne Oberfläche. Der Spielstand ist ein einfaches JSON-Objekt, ein Takt ist eine Stunde.
- `src/ui/`: Karte, Fenster, Konstruktionsbüro und Umbau (`entwurf.ts`), Ereignisfenster (`kino.ts`) und die Bestimmung der Umgebung (`umfeld.ts`)
- `src/sim/gebraucht.ts`, `src/ui/gebraucht.ts`: Gebrauchtmarkt der Werft mit Schäden, Reparatur und Frachtaufträgen
- `src/sim/ingenieure.ts`, `src/ui/ingenieure.ts`: Zeichenbüro mit Bewerbungen, Fähigkeiten und Gehältern
- `src/sim/abbruch.ts`, `src/ui/abbruch.ts`: laufende Arbeiten abbrechen und was davon zurückkommt
- `src/ui/betrieb.ts`: Monatskosten der Schiffe und Vorteil durch die Märkte in Flotte und Werft
- `src/sim/markt.ts`, `src/ui/markt.ts`: Rohstoffe, Lager, eigene Werke und die Übersicht, was sie der Kasse bringen
- `src/sim/extras.ts`, `src/ui/ausbau.ts`: Einbauten, Hafenanlagen, Hallenteile und Linienausbau mit ihren Stufen
- `src/sim/regionen.ts`, `src/ui/regionen.ts`: Wettstreit um die Regionen der Welt, ferne erscheinen mit der Erkundung, angekündigte Linien und Schiffe der Rivalen
- `src/sim/expedition.ts`, `src/ui/expedition.ts`: Expeditionen in die Arktis, Ausrüsten, Etappen mit Gabelungen auf der Karte, Begegnungen, Funde und Heimkehr. Prüfung im Browser: `node scripts/e2e-expedition.mjs`
- `src/sim/anlass.ts`, `src/ui/anlass.ts`: Große Ereignisse: Olympia und Weltausstellung mit Ankündigung, Andrang und bleibendem Bau, dazu Vulkanausbruch und Bahnstreik
- `src/sim/wandel.ts`, `src/ui/vororte.ts`, `src/ui/entwicklung.ts`: Orte wachsen, werden Kurort, Industriestadt oder Postknoten und fallen ohne Verkehr zurück
- `src/sim/sonder.ts`, `src/ui/sonder.ts`: Sonderaufträge von sechs Auftraggebern, die auf der Karte gelöst und mit Sternen bewertet werden
- `src/sim/durchgang.ts`: Gäste, die auf einer Linie über mehrere Halte mitfahren
- `src/sim/linienfarben.ts`: eigene Farbe je Linie, auch für die Schiffe darauf
- `src/ui/arbeiten.ts`: bewegte Zeichen auf der Karte für Versorgung, Überholung und Umbau. Prüfung im Browser: `node scripts/e2e-arbeiten.mjs`
- `src/ui/teile.ts`: Tabs und Blätterleiste, mit denen jede Seite ohne Rollen auskommt
- `src/hangar/`: Werfthalle in 3D
- `src/studio/`: 3D-Ansicht ganzer Schiffe und Modelle der Bauteile für die Bildwerkstatt
- `src/flight/`: Flugszene mit Aufträgen, Führergondel und den Filmen für das Ereignisfenster (`film.js`, `szenen.js`)
- `werkstatt/` und `bilder.html`: Bildwerkstatt, berechnet die Bilder in `src/assets/bilder/`. Neu rechnen bei laufendem `npm run dev`: `node scripts/bilder.mjs ware_` (Namensmuster, ohne Angabe alle)
- `scripts/grenzen.mjs`: baut die Staatsgrenzen um 1900 (`src/assets/grenzen1900.json`) und prüft sie an 76 Städtepaaren
- `scripts/seen.mjs`: baut die Seen der Karte (`src/assets/seen.json`) aus dem Satellitenbild und von Hand gesetzten Uferlinien
- `lab.html`: Entwicklerseite, zeigt Halle und Flug in beliebigem Zustand
- `specs/`: Anforderungen

Fremde Bestandteile stehen in [THIRD_PARTY.md](THIRD_PARTY.md).
