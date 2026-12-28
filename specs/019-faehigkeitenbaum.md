# Spec 019: Technik als Fähigkeitenbaum

Auftrag: „bitte erweitere die technik seite. hier sollen mehr technologien in das spiel integriert werden. zudem soll es wie ein skill baum in einem rollenspiel aufgebaut sein. ändere oder erweitere dafür bei bedarf das spielkonzept“

## Anforderungen

1. Die Technikseite zeigt einen Baum mit sieben Ästen um eine Mitte. Ziehen verschiebt, das Mausrad zoomt, die Reiter fahren zu einem Ast.
2. Es gibt 59 statt 36 Technologien. Jede hat ein eigenes Bild, eine Wirkung und eine Erklärung. Ingenieure erforschen sie wie bisher.
3. Fahrten, neue Schiffe, Aufträge, Ziele, Forschung und bestandene Zwischenfälle bringen Erfahrung. Jede Stufe gibt ein Patent.
4. 28 Verfeinerungen haben je drei Stufen und kosten je ein Patent. Sie öffnen sich mit ihrer Technik.
5. Jeder Ast endet in zwei Meisterschaften, von denen nur eine geht. Sie kosten drei Patente und verlangen fünf Techniken und vier Verfeinerungsstufen im Ast.
6. Die Patente reichen in einem langen Spiel nicht für alles. Umlernen gibt alle Patente gegen Geld zurück.
7. Was im Schiff steckt, gilt für Neubauten und nach einem Umbau. Alles andere gilt sofort.
8. Alte Spielstände bekommen Erfahrung für das, was sie schon geleistet haben.

## Prüfung

- `tests/baum.test.ts`: Jede Wirkung verändert messbar eine Regel, der Baum hat keine Kreise, Meisterschaften schließen sich aus, Umlernen, Umbau, alte Spielstände.
- `tests/verlauf1..3.test.ts`: drei Probespiele bis 1955, nie zahlungsunfähig, zwischen 30 und 80 Stufen.
- `scripts/e2e.mjs spiel`, `seiten`, `platz`.
