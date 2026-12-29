# Spec 028: Ruhigeres Spieltempo

Wunsch: „ja, bitte ein langsameres spieltempo. passe alles an, damit es nicht hektisch wirkt. wenn die tage langsamer vergehen, dann soll aber in der relation entsprechend auch die zeit für das bauen und des entwickelns neuer technologien etc. entsprechend angepasst werden“

- Alle drei Tempostufen laufen dreimal langsamer: 1,3, 4,7 und 16 Spielstunden je Sekunde statt 4, 14 und 48. Die Zeitlupe bei Zwischenfällen ebenso. Fahrzeuge und Wetter behalten ihre echte Geschwindigkeit in der Spielzeit.
- Hallen, Landeplätze, Hafenanlagen, Schiffbau, Umbau, Überholung und Forschung brauchen ein Drittel der Spieltage. Am Schirm dauert das Warten also so lange wie bisher. Preise bleiben gleich.
- Der gemeinsame Faktor heißt `STRAFF` (src/sim/data.ts).
- Laufende Arbeiten in alten Spielständen werden beim Laden einmal gekürzt.
- Unverändert je Spieltag: Einnahmen, laufende Kosten, Fristen, Ereignisse und der Kalender der Epochen.
