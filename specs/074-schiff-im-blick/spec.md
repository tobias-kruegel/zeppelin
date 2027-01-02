# Spec 074: Ein Schiff auf der Karte auswählen

Wunsch: „kannst du auf der karte bitte noch eine möglichkeit einbauen, dass ich ein luftschiff selektieren kann und es dann auf der karte in den fokus kommt.“

## Verhalten
- Unten links auf der Karte liegt der Knopf „Schiffe“. Er öffnet eine Liste aller eigenen Schiffe mit Linienfarbe, Name und Lage. Ab sechs Schiffen lässt sie sich nach Name oder Linie sortieren, ab zehn ist sie zweispaltig.
- Ein Klick auf eine Zeile wählt das Schiff. Die Karte fährt weich hin und zoomt heran, wenn sie weiter weg war. Die Liste bleibt offen, das Schiff steht frei daneben. Auf schmalen Schirmen schließt sie sich.
- Das gewählte Schiff trägt den weißen Ring und seinen Namen. Der Knopf nennt Name und Lage.
- Die Karte folgt dem Schiff: Kommt es dem Rand nahe, rückt sie nach. Zoomen hält es an seinem Platz. Wer die Karte selbst schiebt, löst sie vom Schiff, die Auswahl bleibt.
- Auch ein Klick auf ein Schiff auf der Karte wählt es. Der zweite Klick oder „Flotte“ in der Liste öffnet die Flottenseite. Bisher öffnete sie schon der erste Klick.
- Escape schließt erst die Liste und hebt dann die Auswahl auf, ebenso ein Klick auf eine leere Stelle.
- Schiffe in der Werft führen nach Friedrichshafen. Bei reduzierter Bewegung springt die Karte, statt zu fahren.

## Umsetzung
`src/ui/fokus.ts` hält Auswahl, Liste und die Rechnung der Fahrt. `src/ui/map.ts` bewegt die Karte (`folgen`). `view`, `rahmen` und `focus` lösen sie wieder vom Schiff.

## Prüfung
`tests/fokus.test.ts` und `scripts/e2e-fokus.mjs`.
