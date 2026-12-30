# 038 Auslastung der Luftschiffe

Wunsch: „bei den luftschiffen in der flotten seite die auslastung mit passagieren und post zeigen. aktuell und durchschnittlich. zudem ob die tendenz sinkend ist oder steigend“

## Verhalten
- Auf der Flottenseite steht neben dem gewählten Schiff eine Karte, für Gäste und Post je eine Zeile: Auslastung der laufenden Fahrt (am Boden die der letzten), Schnitt der letzten 20 Fahrten und Tendenz. Der Strich im Balken markiert den Schnitt.
- In der Schiffsliste stehen die aktuellen Werte mit demselben Tendenzzeichen.
- Auslastung heißt: geladen geteilt durch Plätze oder Postraum. Gezählt werden nur Linienfahrten, keine Aufträge und Leerfahrten zur Werft.
- Tendenz: Schnitt der letzten bis zu sechs Fahrten gegen gleich viele davor. Immer eine gerade Zahl, damit Hin- und Rückweg sich ausgleichen. Unter 4 Prozentpunkten gilt sie als gleichbleibend, unter vier Fahrten steht ein Strich.
- Schiffe ohne Plätze oder ohne Postraum zeigen das an. Alte Spielstände zählen ab der nächsten Linienfahrt.

## Umsetzung
`src/sim/auslastung.ts` (Merken beim Ablegen, Rechnen), `src/ui/auslastung.ts` (Anzeige). Die Fahrten liegen als `voll` am Schiff im Spielstand. Das Zeichen ist dasselbe wie bei der Kasse (`trendZeichen`).
