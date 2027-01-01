# Spec 057: Orte verändern sich

Wunsch: „Städte, die sich durch dich verändern – Gut angebundene Orte wachsen sichtbar und entwickeln sich je nach Ladung zu Kurort, Industriestadt oder Postknoten. Vernachlässigte fallen zurück. So sieht die Karte in jeder Partie anders aus.“

- Gäste, Post und Fracht, die deine Schiffe an einem Ort bringen oder holen, lassen ihn wachsen. Mehrere befahrene Linien helfen zusätzlich. Große Städte und spätere Epochen brauchen mehr Verkehr.
- Das Wachstum hat vier Stufen und reicht bis etwa 90 % mehr Einwohner. Es folgt dem Verkehr langsam, über Monate.
- Ab der zweiten Stufe prägt die Ladung den Ort: Gäste machen ihn zum Kurort, Post zum Postknoten, Fracht zur Industriestadt. Lage und passende Anlagen (Hotel, Garten, Postamt, Schuppen, Kühlhaus) geben eine leichte Neigung, den Ausschlag gibt die Ladung. Ein Wechsel ist möglich, braucht aber einen klaren Vorsprung und ein halbes Jahr Abstand.
- Gewachsene Orte haben mehr Nachfrage. Dazu kommt je Ausprägung: Kurort 4 % mehr Reisende, Postknoten 12 % mehr Post, Industriestadt 12 % mehr Fracht. Eine neue Art bringt einmalig etwas Ruf und Erfahrung.
- Landet 120 Tage kein Schiff an einem Ort mit Landeplatz, fällt er zurück, bis etwa 15 % unter den Anfang. Mit neuem Verkehr erholt er sich.
- Auf der Karte wachsen Vororte um die Stadt, dazu bis zu drei Fabriken mit Rauch, Kurhäuser mit Park oder Postgebäude. Sie meiden Wasser, Gleise, Hafengelände und Nachbarorte. Vernachlässigte Städte verlieren Farbe. Ein kleines Zeichen neben dem des Lufthafens nennt die Art.
- Das Ortsfenster zeigt Einwohner, Wachstum, Richtung, Anteile der Ladung und Wirkung.

Alte Spielstände laufen weiter: Alle Orte beginnen dort unverändert und entwickeln sich ab dem Laden.

## Umsetzung

Regeln in `src/sim/wandel.ts`, Stand in `g.x.orte`. Bilder in `werkstatt/wandel.js`, Bogen `bogen_o.webp`, gezeichnet in `src/ui/vororte.ts`. Karte im Ortsfenster: `src/ui/entwicklung.ts`.

## Prüfung

`tests/wandel.test.ts`.
