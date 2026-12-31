# Spec 042: Mehr Rohstoffe und verständliche Märkte

Wunsch: „kannst du bitte die märkte noch erweitern. ich möchte viel mehr rohstoffe. zudem ist nicht intuitiv ersichtlich was die märkte bringen und wie sie sich auswirken.“

## Rohstoffe

- 18 statt 5, geordnet danach, wo sie verbraucht werden:
  - Schiffbau: Aluminium, Holz, Stahl, Kupfer, Hüllenstoff, Goldschlägerhaut, Spannlack, Glas, Leder
  - Fahrbetrieb: Kraftstoff, Schmieröl, Wasserstoff, Helium, Kautschuk
  - Orte und Gäste: Kohle, Zement, Proviant, Wein
- Jeder Rohstoff wird wirklich verbraucht. Die neuen Mengen stecken in Kosten, die es schon gab (Bau, Unterhalt, Heizung). Bei üblichen Preisen wird deshalb nichts teurer, erst Kurse, Lager und Werke machen den Unterschied.
- Wein ist die Ausnahme: Er wird nie von selbst gekauft. Liegt er im Lager, zahlen Fahrgäste 4 % mehr.
- Goldschlägerhaut verschwindet mit den Kunststoffzellen, dann bestehen die Gaszellen aus Kautschuk.
- Drei neue Werke: Sägewerk, Landgut, Zeche. Weberei, Aluminiumhütte und Raffinerie machen jetzt auch Spannlack, Kupfer und Schmieröl billiger.
- Das Lager ist etwas größer, weil mehr hineingehört.

## Verständlichkeit

- Neuer Reiter „Überblick“: wo Rohstoffe hinfließen und was das im Monat kostet, was Preise, Lager, Werke und Wein in zwölf Monaten gebracht haben, und was sich heute zu kaufen oder zu verkaufen lohnt.
- Reiter „Lager“: alles Vorhandene mit Menge, Wert heute, Unterschied zum Einkaufspreis und Reichweite, das Wertvollste zuerst. Darunter steht, was fehlt. (Wunsch: „einen überblick machen, was aktuell an material auf lager ist“)
- Jede Karte zeigt Verwendung, Preisverlauf über ein Jahr gegen den üblichen Preis, Bedarf, Reichweite des Vorrats und den Betrag auf dem Knopf.
- Werke zeigen Gewinn und Ersparnis der nächsten Stufe und wann sie bezahlt ist.
- Die Werft zeigt beim Bau, ob das Material gerade teuer ist und wie viel im Lager liegt.

## Alte Spielstände

`marktErgaenzen` in `src/sim/markt.ts` füllt nur Fehlendes auf. Vorrat, Preise, Werke und Kasse bleiben. Der Einkaufspreis des alten Vorrats ist unbekannt, er zählt ab dem Laden zum Tagespreis.

## Prüfung

`tests/markt.test.ts`, die drei Verlaufstests, `scripts/e2e.mjs seiten`, `fenster` und `platz`. Bilder: `werkstatt/rohstoffe.js`.
