# Spec 046: Ingenieure mit Fähigkeiten, Kosten der Entwicklung

Wunsch: „man soll ingenieure anheuern können, die unterschiedliche fähigkeiten haben, die zum spiel passen. zudem soll in der technik angezeigt werden, wieviel die ingenieure gerade für die entwicklung kosten.“

- Die Seite Technik hat drei Reiter: Technikbaum, Ingenieure, Bewerbungen.
- Ingenieure haben Namen, ein Fachgebiet (einer der sieben Äste), Können und ein bis drei Eigenschaften. Im Fachgebiet schaffen sie das Anderthalbfache. 14 Fähigkeiten wirken auf den Betrieb, etwa Kraftstoff minus 5 % oder Neubau 8 % schneller, solange die Person angestellt ist. Dazu kommen vier allgemeine Stärken und drei Schwächen.
- Alle zwei Monate bewerben sich drei Leute aus drei Fachgebieten. Platz ist für zwei, je Epoche einer mehr. Können wächst mit laufender Forschung.
- Die bisherigen namenlosen Ingenieure heißen Zeichner und arbeiten unverändert: ein Ingenieurtag am Tag, 9 Mark Grundlohn. Ein laufender Spielstand behält alle.
- Kosten: Über dem Technikbaum stehen die Gehälter im Monat und der Rest für die laufende Technik. Im Reiter Ingenieure stehen Tag, Monat, Aufteilung, bisherige und restliche Kosten. Vor dem Start nennt jede Technik ihre Gehälter.
- Regeln in `src/sim/ingenieure.ts`. Angezeigt und gebucht wird derselbe Wert (`tageskosten`). Das Zeichenbüro würfelt mit eigenem Vorrat.

## Prüfung

`tests/ingenieure.test.ts`, `scripts/e2e.mjs abbruch`
