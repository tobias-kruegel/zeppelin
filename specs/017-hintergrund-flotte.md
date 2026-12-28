# Spec 017: Hintergrund der Seite Flotte

Auftrag: „die seite flotte hat noch keinen hintergund. bitte ergänze hier einen passenden hintergund“

## Anforderungen

1. Die Seite Flotte zeigt immer ein gerechnetes Hintergrundbild (`raum_flotte`), auch solange noch kein Schiff im Dienst ist.
2. Das Bild zeigt das Flugfeld am See: Hallen, Ankermast, Zuschauer und Automobile, dahinter See und Alpen.
3. Das drehbare Schiff schwebt davor. Über dem Feld bleibt genug Himmel, damit es sich gut abhebt.

## Prüfung

`scripts/e2e.mjs seiten`: Das Hintergrundbild ist da und lädt.
