# Spec 070: Hinweis, wenn ein Kapitän ermüdet

Wunsch: „kannst du bitte einen hinweis bringen, wenn ein kapitän ermüdet“

## Verhalten
- Erreicht ein Kapitän im Dienst 65 Ermüdung, erscheint auf der Karte ein Hinweis mit Kapitän und Schiff. Bei 85 folgt ein zweiter, weil er nun erschöpft ist. Jeder kommt nur einmal, bis sich der Kapitän erholt hat (unter 50) oder abgelöst wurde.
- Der Hinweis sagt, was zu tun ist: Ablösung wählen, einen Kapitän für die Reserve finden, oder nichts, weil die ausgeruhte Reserve in Friedrichshafen von selbst übernimmt.
- Ein Klick auf den Hinweis öffnet das Schiff in der Flotte im Reiter „Kapitän“.
- Ist ein Wechsel schon vorgemerkt, kommt kein Hinweis.
- In der Flotte steht „Kapitän müde“ oder „Kapitän erschöpft“ am Schiff. Ein Punkt am Knopf „Flotte“ bleibt, solange jemand müde ist und keine Ablösung in Aussicht steht.
- Die Auswahl der Ablösung nennt auch die Müdigkeit der Reserve.

## Umsetzung
`tire` ruft `muedeMelden` (`src/sim/depth.ts`), `gemeldet` am Kapitän merkt sich die Stufe und fehlt in alten Spielständen. `kapitaen` an der Meldung trägt das Schiff für den Klick.

## Prüfung
`tests/muede.test.ts` und `scripts/e2e-muede.mjs`.
