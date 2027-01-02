# Spec 075: Eine Linie auf der Karte zeigen

Wunsch: „bitte füge noch einen button in den einzelnen linien auf der linienseite hinzu, mit dem man zur karte navigiert, wobei die entsprechende linie angezeigt wird und der fokus so gesetzt wird, dass man die vollständige linie auf der karte sieht. alle anderen linien sollen über den marker filter ausgeblendet sein.“

## Verhalten
- Jede Linie hat oben rechts neben den Ortsbildern den Knopf „Karte“. Er verdeckt keinen Ortsnamen.
- Ein Klick öffnet die Landkarte. Dort ist von den eigenen Linien nur diese zu sehen, auch wenn sie vorher ausgeblendet war. Die anderen sind unter „Markierungen“ ausgeblendet und lassen sich dort einzeln zurückholen.
- Der ganze geflogene Weg liegt frei zwischen Kopfleiste, Zielen, Karten, Filmfenster, Meldungen und unterer Leiste, auch über den Atlantik, über die Datumsgrenze und auf kleinen Schirmen.
- Über „Markierungen“ steht „Andere Linien wieder zeigen“. Der Knopf stellt genau die Auswahl her, die vor dem ersten Klick galt, auch nach dem Laden. Er verschwindet, sobald keine Linie mehr fehlt.
- Landeplätze, Regionen und die übrigen Markierungen bleiben, wie sie sind. Schiffe anderer Linien bleiben sichtbar (Spec 061).

## Umsetzung
`src/ui/linienblick.ts` berechnet Weg und Ausschnitt und misst, was über der Karte liegt. `src/ui/ebenen.ts` blendet aus und stellt wieder her, die alte Auswahl steht im Spielstand (`Game.linienVorher`).

## Prüfung
`tests/linienblick.test.ts` und `scripts/e2e-linienkarte.mjs`.
