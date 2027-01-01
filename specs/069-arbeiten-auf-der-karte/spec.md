# Spec 069: Versorgung, Überholung und Umbau auf der Karte

Wunsch: „kannst du bitte auf der karte noch eine kleine animation einbauen, wenn der zeppelin an der landestation neu versorgt wird. das gleiche bitte wenn er überholt wird oder umgebaut wird. nutze jeweils passende symbole und eine kleine animation dazu“

## Verhalten
- Versorgung: Nach jeder Landung zeigt ein rundes Zeichen am Schild des Schiffs einen Tank, in den Tropfen fallen. Er füllt sich, bis das Schiff abgefertigt ist. Wartet ein Schiff nur auf Wetter oder Aufträge, fehlt das Zeichen.
- Überholung: Ein Schraubenschlüssel zieht eine Mutter an. Reparaturen gebrauchter Schiffe zeigen dasselbe Zeichen.
- Umbau: Ein Kran setzt ein Bauteil ein.
- Der Ring um jedes Zeichen zeigt den Fortschritt.
- Schiffe in der Halle sind auf der Karte nicht zu sehen. Ihre Zeichen stehen mit dem Schiffsnamen neben dem Landeplatz von Friedrichshafen, in der Fernsicht ohne Namen. Ein Klick öffnet das Schiff.
- Die Bewegung ist ruhig und steht still, solange das Spiel angehalten ist oder das System weniger Bewegung wünscht.
- Wer „Schilder der Schiffe“ ausblendet, blendet auch die Zeichen aus, außer beim gewählten Schiff.

## Umsetzung
`src/ui/arbeiten.ts` bestimmt Art und Fortschritt und zeichnet, aufgerufen aus `src/ui/map.ts`. `Ship.versorgung` merkt sich die Stunden der laufenden Versorgung. Alte Spielstände zeigen sie ab der nächsten Landung.

## Prüfung
`tests/arbeiten.test.ts` und `scripts/e2e-arbeiten.mjs`. Mit `FILM=datei.mp4` nimmt das Skript einen kurzen Film auf.
