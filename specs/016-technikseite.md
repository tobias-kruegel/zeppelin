# Spec 016: Technikseite

Auftrag: „bitte gestalte die seite technik übersichtlicher und nutze realistischere bilder, wie bei märkte“

## Anforderungen

1. Der Tab „Jetzt möglich“ zeigt zuerst, was sofort erforscht werden kann. Danach folgt ein Tab je Bereich mit dem Stand, zum Beispiel „Antrieb 2/7“.
2. Jede der 36 Techniken hat eine gerechnete Aufnahme im selben Stil wie die Waren auf der Seite Märkte (`werkstatt/technik.js`, `tech_*.webp`). Helium und Ankermast verwenden vorhandene Aufnahmen.
3. Große Bildkarten zeigen den Stand auf einen Blick: beherrscht, in Arbeit, möglich oder gesperrt. Gesperrte Karten nennen die fehlende Vorarbeit.
4. Rechts stehen die Einzelheiten zur gewählten Technik. „Baut auf“ und „Öffnet“ sind Schaltflächen und führen zur verknüpften Technik.
5. Laufende Forschung und Ingenieure stehen in einer schmalen Leiste darüber.
6. Kein Scrollen bei 1920×950, 1600×900, 1536×730 und 1000×760.

## Prüfung

`scripts/e2e.mjs`: `spiel` (alle Techniken haben eine ladbare Aufnahme, Sprung zur verknüpften Technik, Forschung beginnt), `seiten` und `platz`.
