# Spec 048: Über mehrere Halte mitfahren

Wunsch: „fahren gäste auch über mehrere stationen mit. beispiel: ein gast will von wien nach mailand. ich habe aber nur eine linie von wien, über münchen und dann nach mailand.“

## Verhalten
- Auf Linien mit mehr als zwei Halten warten auch Gäste, die über einen oder mehrere Halte hinweg fahren wollen, in beide Richtungen.
- Sie behalten ihren Platz bis zum Ziel. An jedem Halt steigen nur die aus, die dort hinwollen, und Wartende füllen die freien Plätze.
- Sie zahlen am Ziel einmal den Preis der Direktfahrt mal Preisstufe der Linie. Wien–Mailand kostet 1905 etwa 121 M statt 189 M für beide Teilstrecken.
- Bei Platzmangel steigt zuerst ein, wer die kürzeste Strecke fährt. Das bringt je Platz am meisten, Durchreisende füllen freie Plätze. So verdient eine volle Linie nicht weniger als vorher.
- Bis 10 % Umweg gegenüber der Luftlinie kommt die volle Nachfrage, darüber sinkt sie, ab 90 % fährt niemand mit. Auf Rundlinien nimmt keiner die lange Runde.
- Ob die Kabine die Reisezeit zumutbar macht, entscheidet die längste Fahrt ohne Halt.
- Fährt das Schiff seine Linie nicht weiter (Werft, Auftrag, andere Linie, Verkauf, Schaden, Halt gestrichen), steigen die Gäste dort aus und zahlen nur bis dorthin.
- Gunst, Wünsche und Hotels zählen Gäste nur an Start und Ziel, die Statistik zählt jede Reise einmal. Wein gibt es einmal je Reise.
- Post und Fracht laufen weiter nur zwischen benachbarten Halten. Umsteiger zwischen zwei Linien bleiben unverändert.
- Alte Spielstände laufen weiter: Wer schon an Bord ist, steigt am nächsten Halt aus. Neue Durchreisende kommen ab dem nächsten Tag.

## Anzeigen
Linienkarte (Nachfrage über mehrere Halte), Linienplanung (Gäste und Preis der ganzen Strecke), Schiff in der Flotte („An Bord“ mit Zielen).

## Umsetzung
`src/sim/durchgang.ts`. Die Gäste an Bord stehen als `gaeste` am Schiff, `load.pax` ist ihre Summe. Wartende liegen wie bisher unter `von>nach` in `wait` der Linie.

## Prüfung
`tests/durchgang.test.ts`, `scripts/e2e.mjs linie`
