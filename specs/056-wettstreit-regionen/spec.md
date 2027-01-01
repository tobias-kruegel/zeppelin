# Spec 056: Wettstreit um Regionen

Wunsch: „hast du noch ein moderne idee, wie man das spiel noch interessanter gestalten kann., sodass es vom spielverlauf weniger linear ist und mehr anreiz zum weiterspielen bringt.“ Von den Vorschlägen dazu: „setze 1, 2 und 3 bitte um“. Dies ist der erste, vorerst nur für Europa.

## Regionen

- Sieben Regionen: Alpen, Rhein und Ruhr, Nordsee, Elbe und Donau, Atlantikküste, Mittelmeer, Ostsee und Russland. Jeder Ort gehört zu höchstens einer.
- Gezählt werden Gäste am Start und am Ziel ihrer Reise, gleitend über drei Monate. Mit weniger als 40 Gästen führt niemand. Ein Herausforderer braucht ein Zehntel mehr, damit die Führung nicht täglich wechselt.
- Wo du führst, wirkt ein eigener Vorteil, in jeder Region ein anderer. Überholt dich jemand, ist er weg, bis du wieder vorn liegst. Die erste Führung in einer Region bringt einmalig Ruf und Erfahrung.
- Wo ein Rivale führt, fahren 8 % weniger Gäste mit dir. Eine Absprache im Kontor hebt das auf.

## Rivalen

- Neu ist die kleine Reederei „Luftschiffer Helvetia“ aus Zürich, ab 1900. Sie bleibt bei vier kurzen Linien und ist schon ab Ruf 30 zu übernehmen.
- Jede neue Linie eines Rivalen ist 50 bis 80 Tage vorher auf der Karte zu sehen. Du kannst
  - zuvorkommen: Kommt vorher eines deiner Linienschiffe dort an, gibt er auf, und du gewinnst Ruf,
  - absprechen: gegen Geld lässt er dir die Strecke,
  - ihn gewähren lassen.
- Fährst du die Strecke schon bei der Ankündigung, gibt es nichts zuvorzukommen.
- Die großen Rivalen wachsen stetig. Hohe Gunst vertreibt sie von einem Ort, aber nicht aus ihrer Heimatstadt.

## Karte und Kontor

- Zarte Umrisse und kleine Schilder in der Farbe dessen, der führt, darunter ein Balken mit den Anteilen. Ganz weit draußen und ganz nah verschwinden sie.
- Ist eine Region angewählt, wird die Karte ringsum dunkler. Die Region hat dann einen kräftigen Rand über Wolken und Nacht, ein größeres Schild, und ihre Orte tragen helle Ringe.
- Auf jeder Linie eines Rivalen pendelt ein Schiff in seiner Farbe mit wahrer Geschwindigkeit. Sein Ort folgt aus der Spielzeit und steht nicht im Spielstand.
- Ein Klick auf Schild oder Plan öffnet links eine Karte. Das Kontor zeigt alle Regionen auf einen Blick.

## Alte Spielstände

Die Rangliste entsteht beim Laden aus den bestehenden Linien. Helvetia kommt nur in Spielen bis 1908 nachträglich dazu.

## Prüfung

`tests/regionen.test.ts`, `tests/verlauf1.test.ts` bis `verlauf3.test.ts`, `scripts/e2e.mjs regionen`.
