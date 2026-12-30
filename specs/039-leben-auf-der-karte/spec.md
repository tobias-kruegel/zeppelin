# 039 Leben auf der Karte

Wunsch: „noch weitere interaktionen auf der karte“, und zwar „ohne nur events mit kleinen dialogen, die man anklickt“.

## Anforderungen

1. **Kurs ziehen:** Ein Schiff in Fahrt lässt sich anfassen und ziehen. Dabei erscheinen Windpfeile, der neue Kurs und ein Schild mit Umweg, Ankunft und Gewittern auf dem Weg. Loslassen setzt den Kurs, Escape bricht ab. Mehrweg kostet Kraftstoff. Solange gezogen wird, läuft die Zeit langsam.
2. **Wind:** Ein Feld über der ganzen Karte, das langsam zieht. Es ersetzt den alten zufälligen Wind und hebt sich im Mittel auf, damit das Spiel nicht schneller oder langsamer wird.
3. **Funde:** Alle paar Wochen erscheint in Reichweite ein Schiffbruch, ein Ballon in Not, ein Dorffest, ein Bergdorf in Not oder Treibgut. Ein Schiff im Hafen fährt hin und zurück, ein Schiff in Fahrt macht einen Umweg. Hinziehen oder antippen und ein Schiff wählen. Am Ziel fliegt man selbst (Spec 036), oder der Kapitän erledigt es für 40 % des Lohns. Nach 16 Sekunden entscheidet er allein.
4. **Erkundung:** Über Gegenden, in denen noch kein eigenes Schiff war, liegt Dunst. Schiffe lichten ihn auf ihrem Weg. 18 ferne Gegenden bringen beim ersten Besuch Geld, Ruf, Erfahrung und ein Jahr lang eine eigene Wirkung. Städte bleiben auch unter dem Dunst nutzbar.
5. Umwege und Ausflüge zählen nicht für die weiteste Etappe und bringen keine zusätzliche Erfahrung je Kilometer.
6. Alte Spielstände laufen weiter. Rund um Heimat, Landeplätze und Linien ist die Karte dort schon frei.

## Wo es steht

Rechnung in `src/sim/karte.ts`, Zeichnung in `src/ui/kurs.ts`, Ziehen in `src/ui/map.ts`, Karten links in `src/ui/karten.ts`.

## Prüfung

- `tests/karte.test.ts`
- `node scripts/e2e.mjs kurs`
