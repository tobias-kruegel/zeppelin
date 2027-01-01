# 052 Linien in eigenen Farben

Wunsch: „kannst du bitte auf der karte die unterschiedlichen linien mit eigenen farben versehen. die zeppeline sollen die gleiche farbe haben“

## Verhalten
- Jede Linie hat auf der Karte eine eigene Farbe und behält sie, auch wenn ihre Halte sich ändern. Wird eine Linie eingestellt, ist ihre Farbe wieder frei.
- Es gibt 14 Farben. Ab der 15. Linie wiederholen sie sich, die seltenste zuerst.
- Schiffe tragen die Farbe ihrer Linie, ebenso der Rand ihres Schildes. Das Zeichen im Schild zeigt weiter Gäste (gelb) oder Fracht (blau).
- Schiffe ohne Linie und Schiffe im Auftrag bleiben gelb oder blau (Spec 041). Diese beiden Töne kommen bei den Linien nicht vor.
- Teilen sich mehrere Linien eine Strecke, liegen sie nebeneinander und laufen zu den Landeplätzen hin zusammen.
- Ein dunkler Rand hält die Linien auf Schnee und hellem Land sichtbar, nachts tragen die Farben selbst.
- Der Entwurf einer neuen Linie erscheint gestrichelt in der Farbe, die sie bekommen wird. Auf der Seite Linien steht die Farbe vor dem Namen.
- Alte Spielstände bekommen die Farben beim Laden.

## Umsetzung
`src/sim/linienfarben.ts` (Farben, Vergabe, gemeinsame Strecken), `umfaerben` in `src/ui/schiffe.ts` färbt die fertigen Schiffsbilder um, `spuren` in `src/ui/map.ts` zeichnet die Linien. Im Spielstand steht nur die Nummer der Farbe (`Route.farbe`).

## Prüfung
`tests/linienfarben.test.ts` und `scripts/e2e.mjs kurs`.

## Nachtrag: dezenter
Wunsch: „kannst du die linien und die luftschiffe in der karte noch etwas dezenter machen“
- Die 14 Farben sind gedämpft, bleiben aber unterscheidbar. Auch Gelb und Blau der Schiffe ohne Linie sind ruhiger.
- Linien sind knapp 40 % dünner und haben einen leichteren Rand.
- Schiffe sind rund 20 % kleiner mit schmalerer Umrandung, Schilder kleiner und leicht durchscheinend.
