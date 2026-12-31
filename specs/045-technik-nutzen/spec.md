# Spec 045: Vorschau im Technikbaum lesbar, Nutzen jeder Technik erklärt

Wunsch: „bei einigen techniken gibt es in der vorschau noch optische probleme … Zudem wird nicht aus allen techniken im baum ersichtlich, welchen nutzen sie haben. z.B. Wachplan oder Gaswache“

- Die drei Stufen einer Verfeinerung stehen wieder untereinander. Sie teilten sich den Klassennamen `stufen` mit den Punkten im Ausbau und heißen jetzt `feinstufen`.
- Jede der 71 Techniken, 28 Verfeinerungen und 14 Meisterschaften hat in der Vorschau ein Feld „Nutzen“: was sich im Spiel ändert und warum das hilft. Die Texte stehen in `src/ui/nutzen.ts` und folgen den Regeln in `src/sim`.
- Steckt die Wirkung im Schiff, steht dabei, ob sie nur für neue Schiffe gilt oder auch nach einem Umbau.
- Fährt die Maus über einen Knoten, erscheint die Wirkung in einer Zeile.
- Berichtigt: Der Bordfunk versprach weniger Verspätung und der Ankermast eine schnellere Abfertigung. Beides gibt es in den Regeln nicht.

An den Regeln selbst ändert sich nichts.

## Prüfung

`tests/baum.test.ts` (jeder Knoten hat einen Nutzen), `scripts/e2e.mjs spiel` (alle Vorschauen ohne Überlappung).
