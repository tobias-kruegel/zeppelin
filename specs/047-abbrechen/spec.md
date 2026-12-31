# Spec 047: Laufende Arbeiten abbrechen

Wunsch: „bitte mache noch, dass man den bau von schiffen und alle anderen aktionen die laufen bei bedarf abbrechen kann. das geld bekommt man dann zum teil wieder zurück, jedoch nicht vollständig“

- Abbrechen lassen sich: Schiffbau, Umbau, Überholung, Reparatur, neue Hallen, Vergrößern einer Halle, Halleneinrichtung, Landeplätze und ihr Ausbau, Anlagen und ihre Stufen, Forschung, angenommene Aufträge.
- Zurück kommen 80 % des gezahlten Geldes am Anfang, 30 % kurz vor dem Ende, dazwischen gleichmäßig weniger. Verbautes Material aus dem Lager ist weg.
- Vor jedem Abbruch nennt eine Rückfrage: gezahlt, zurück, verloren und die Folge. Das Spiel ruht so lange.
- Forschung kostet nur Gehälter, davon kommt nichts zurück. Die Hälfte der Arbeit zählt für die nächste Forschung, wie beim Wechsel.
- Aufträge sind noch nicht bezahlt. Wer einen abgibt, verliert Ruf. Atlantik, Weltfahrt und Arktis lassen sich später neu versuchen.
- Eine abgebrochene Überholung beginnt nicht sofort neu: Die Schwelle „Überholen ab Zustand“ sinkt unter den jetzigen Zustand.
- Bauten aus älteren Spielständen kennen ihren Preis nicht, dort gilt der übliche Grundpreis.
- Regeln in `src/sim/abbruch.ts`. Neue Arbeiten mit Bauzeit gehören dort hinein und merken sich `gezahlt`.

## Prüfung

`tests/abbruch.test.ts`, `scripts/e2e.mjs abbruch`
