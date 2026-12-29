# 030 Karte steht nicht still

## Anlass
Auf der Karte bewegten sich Züge und Wolken nicht, und auf den Linien war kein Luftschiff zu sehen.

## Ursachen
- Seit Spec 027 hängt alle Bewegung an der Spielzeit. Ein geladenes Spiel begann aber angehalten, und nichts auf der Karte sagte das.
- Schiffe am Landeplatz wurden nicht gezeichnet. Mit einem oder zwei Schiffen ist im Schnitt nur jedes vierte bis fünfte unterwegs, und seit dem ruhigeren Tempo (Spec 028) blieb die Karte so bis zu 20 Sekunden leer.
- Eigene Linien lagen unter den Stadtbildern und Wolken.

## Verhalten
- „Weiterspielen“ startet mit normalem Tempo. Ein neues Spiel wartet weiter auf den Spieler.
- Steht die Zeit, zeigt die Karte den Hinweis „Das Spiel ist angehalten“. Ein Klick darauf lässt sie im letzten Tempo weiterlaufen.
- Wartende Schiffe liegen etwas kleiner an ihrem Landeplatz und lassen sich anklicken. Schiffe in der Werft bleiben unsichtbar.
- Beim Start und bei der Landung gleitet das Schiff zwischen Liegeplatz und Linie.
- Eigene Linien liegen über Städten und Wolken.
