# 073 Griffe für den Kurs eines Auftrags

Wunsch: „diese aufträge sind nicht intuitiv zu lösen. bitte gestalte das ux besser“, gezeigt an „Die Großherzogin reist“.

Vorher sagte das Spiel nicht, wo man ziehen muss, das Schiff lag oft außerhalb des Bildes, und die Ankunft stand nur während des Ziehens am Finger.

## Anforderungen

1. Fährt ein Auftrag los, bei dem der Kurs zählt (Hoheit, Film, Ballon, Gewitter), rückt die Karte von selbst Schiff, Ziel und Aufgabe ins Bild.
2. Der Weg vor dem Schiff ist hervorgehoben und trägt einen Griff. Ein Schild daran sagt, was der Kurs gerade bringt und dass man hier zieht. Der Weg lässt sich auch an jeder anderen Stelle anfassen, das Schiff selbst wie bisher.
3. Ein gesetzter Griff bleibt liegen und lässt sich nachziehen. Film erlaubt vier Biegungen, Gewitter drei, Hoheit und Ballon eine. Jeder Griff biegt nur sein Stück.
4. Die Auftragskarte nennt immer das Ergebnis des jetzigen Kurses mit Sternen und den nächsten Handgriff, beim Ziehen laufend mit. Weg und Griff werden grün, wenn der Kurs etwas bringt.
5. Hoheit: Eine Skala zeigt die Ankunft zwischen „zu früh“ und „zu spät“, dazu die Uhrzeit. Am Ziel steht, wann der Empfang ist.
6. Ballon: Eine Punktlinie zeigt, wohin er bis zur Begegnung treibt. Film: Die Karte zeigt, welche Motive auf dem Weg liegen.
7. Die Zeit steht nach jedem Zug wieder bis zu 25 Sekunden fast still. „So fahren“ beendet das, „Wieder geradeaus“ nimmt den Umweg zurück.
8. Wird ein Umweg kürzer, kommt das Geld für den gesparten Kraftstoff zurück.
9. Niemand muss eingreifen. Wertung, Lohn und Schwierigkeit bleiben gleich.

## Prüfung

- `tests/sonder.test.ts`, `tests/karte.test.ts`
- `node scripts/e2e-griffe.mjs`, `node scripts/e2e-sonder.mjs`
