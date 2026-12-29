# Spec 029: Fenster „Neue Linie“ und lebendige Hintergründe

Wunsch: „bitte gestalte das fenster "Neue Linie" schöner. es soll nicht immer friedrichshaven ausgewählt sein. die buttons sind auch nicht schön. füge generell ggf. auch kleine grafiken zum aufhübschen hinzu.“ und „Kannst du noch bei den hintergrundbildern der rederei etc. eine dezente animation einbauen, die es etwas lebhafter und realistischer wirken lässt.“

## Neue Linie (`src/ui/planung.ts`)

- Kein Ort ist vorausgewählt. Das Fenster fragt „Wo beginnt die Linie?“ und zeigt zuerst Orte, an denen Schiffe liegen. Nur „Linie ab hier planen“ im Stadtfenster setzt den Start selbst.
- Oben zeigt ein Streckenbild auf Papier die Halte maßstäblich, ein kleines Luftschiff fährt die letzte Strecke ab.
- Halte mit Nummer, Bild und Entfernung, jeder einzeln entfernbar.
- Kennzahlen: Strecke, Fahrzeit des schnellsten passenden Schiffs, Gäste am Tag, Fahrpreis. Darunter, welche Schiffe die Linie schaffen.
- Ziele als Bildkarten, nach Nachfrage geordnet. Die Karte bleibt ebenfalls anklickbar.
- Der Hauptknopf steht fest unten und sagt, was noch fehlt.

## Zeichen (`src/ui/zeichen.ts`)

Kleine Strichzeichen in Überschriften und Knöpfen von Reederei, Linien, Flotte und Kontor.

## Hintergründe (`src/ui/atmo.ts`)

- Bewegung im Bild selbst: Laub, Vorhänge, Wolken, Lichtflecken, Staub im Licht, Dampf über Tassen, das hängende Modell im Zeichensaal, Wasser und Rauchfahne am See.
- Langsam und klein, höchstens 30 Bilder je Sekunde. Das Standbild bleibt darunter und erscheint, solange die Bewegung lädt oder wenn die Grafikkarte sie nicht kann.
- Aus bei „Bewegung reduzieren“ im Betriebssystem und über „Hintergründe anhalten“ im Menü.

## Prüfung

`scripts/e2e.mjs spiel`: Kein Startort ist vorausgewählt, der Hintergrund bewegt sich.
