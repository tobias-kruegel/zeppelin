# 034 Schnelle Anfänge in der Forschung

Wunsch: „mehr technische entwicklungen, die gerade am anfang schneller fertig sind.“

## Anforderungen

1. Technik aus den ersten Jahren braucht nur einen Teil der Arbeit: bis 1910 ein Fünftel, danach bis 1920 allmählich die ganze (`anfang` in `src/sim/game.ts`). Mit drei Ingenieuren und schnellstem Tempo dauert der Dreiecksträger so unter zwei Minuten statt acht.
2. Zwölf kleine Erfindungen der Jahre 1900 bis 1904 stehen am Fuß der Äste, ohne oder mit einer Vorarbeit, jede in etwa einer halben bis ganzen Minute fertig: Spanndrähte, Imprägniertes Leinen, Bienenwabenkühler, Maschinentelegraf, Goldschlägerhaut, Schnellablass für Ballast, Höhenmesser, Schleppseil, Bugscheinwerfer, Bordpostkarten, Picknickkorb, Windsack am Platz.
3. Jede hat ein eigenes Bild, eine Zeile Geschichte und eine kleine Wirkung im Betrieb. Einige helfen zusätzlich beim Selbstfliegen (Spec 036).
4. Kleine Erfindungen bringen weniger Erfahrung (10 statt 25), damit die Stufen im langen Spiel gleich bleiben.
5. Spielstände bleiben gültig. Keine Kennung einer vorhandenen Technik ändert sich.

## Prüfung

- `tests/baum.test.ts`: 71 Techniken, alle mit Lage, Bild und Text.
- `tests/verlauf1–3.test.ts`: ein besonnener Mitspieler kommt weiter durch alle Epochen, Stufe zwischen 30 und 90.
