# Spec 044: Technikbaum ohne Filterleiste, Kategorien in eigenen Farben

Wunsch: „bitte entferne den folgenden filter der seite technik und gestalte die kategorien der zu erforschenden techniken im baum farblich interschiedlich, sodass man einen besseren überblick hat“

- Die Reiterleiste „Ganzer Baum, Gerippe, Reise …“ über dem Baum entfällt. Der Baum bekommt den Platz.
- Jede der sieben Kategorien hat eine eigene, klar unterscheidbare Farbe: Gerippe blau, Reise rosa, Betrieb gelb, Gas türkis, Hallen grün, Antrieb orange, Form violett. Sie steckt in Kreisen, Linien und Namen und auch in noch gesperrten Techniken. Der Hintergrund bleibt einfarbig (Nachtrag: „es reicht, wenn die kreise farbig sind. die hintergundfarbe kann weg“).
- Der Stand bleibt erkennbar: Beherrschte Techniken haben ein farbiges Foto, einen doppelten Rahmen und einen Haken, mögliche ein farbiges Foto und pulsieren, gesperrte sind in der Farbe ihrer Kategorie eingefärbt.
- Am Namen jeder Kategorie steht, wie viele Techniken beherrscht sind. Ein Klick darauf holt den Ast heran, ein Knopf über der Lupe zeigt wieder den ganzen Baum.

## Prüfung

`scripts/e2e.mjs`, Abschnitte `seiten` und `platz`.
