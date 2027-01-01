# 050 Sonderaufträge

Wunsch: „die aufträge sind noch ein bisschen langweilig.“ Abwechslung soll nicht nur aus Ereignissen mit kleinen Dialogen bestehen.

## Anforderungen

1. Sechs Auftraggeber stellen je eine eigene Aufgabe, die auf der Karte gelöst wird:
   - **Film** (Regisseurin): Den Kurs so ziehen, dass er durch drei Kreise führt. Hin- und Rückweg zählen.
   - **Ballon** (Zirkusdirektor): Einen Ausreißer einfangen, der mit dem Wind treibt.
   - **Gewitter** (Professor): Im Ring um ein Gewitter messen, ohne hineinzugeraten. Er fragt nur in der Gewitterzeit, sein Gewitter hält bis zum Ende des Auftrags durch.
   - **Hoheit** (Hofmarschall): Auf die Stunde pünktlich ankommen, weder zu früh noch zu spät.
   - **Schatz** (Baronin): Rätsel lösen und die gemeinte Stadt auf der Karte antippen. Ein Irrtum kostet einen Stern und bringt einen Hinweis.
   - **Runde** (Postrat): Mehrere Orte in der kürzesten Reihenfolge anfahren, später mit einem Eilbrief.
2. Das Ergebnis wird mit null bis drei Sternen bewertet, davon hängen Geld und Ruf ab. Vor der Zusage lässt sich alles auf drei Sterne setzen: fast doppelter Lohn, sonst kaum etwas.
3. Das Schild beim Ziehen sagt, was der Kurs für den Auftrag bringt. Beim Losfahren steht die Zeit bis zu 25 Sekunden fast still.
4. Auftraggeber merken sich die Sterne. Je drei Sterne geht ihre Geschichte weiter, die Aufgabe wird schwerer und besser bezahlt. Je neun Sterne gibt es ein Jahr lang eine besondere Wirkung.
5. Niemand muss eingreifen: Der Kapitän bringt jeden Auftrag allein zu Ende, meist mit weniger Sternen.
6. Einfache Aufträge, Frachtaufträge und die drei großen Fahrten bleiben. Alte Spielstände laufen weiter.
7. Wie Städte und Schiffe gezeichnet werden, ändert sich nicht.
8. Kein Griff auf der Karte bleibt ohne Antwort:
   - Bei Schatz und Runde lässt sich das Schiff auch im Hafen auf den nächsten Ort ziehen. Beim Schatz schickt zweimaliges Antippen der Stadt es ebenfalls los. Danach steht da, wohin es geht und wann es ablegt.
   - Geht etwas gerade nicht, sagt das Schild am Schiff, warum.
   - Die Antwort auf einen Auftrag holt dessen Karte nach vorn, auch wenn ein Fund, ein Brief oder ein Ergebnis davor lag.
   - Ein Schiff lässt sich am ganzen Rumpf anfassen, auch wenn ein Zeichen darüber liegt.

## Wo es steht

Regeln in `src/sim/sonder.ts`, Karten in `src/ui/sonder.ts`, Zeichnung auf der Landkarte in `src/ui/kurs.ts`.

## Prüfung

- `tests/sonder.test.ts`
- `node scripts/e2e-sonder.mjs`
