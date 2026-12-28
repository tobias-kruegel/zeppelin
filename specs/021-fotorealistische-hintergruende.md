# Spec 021: Fotorealistische Hintergründe

Auslöser: Die Hintergrundbilder der Seiten wirkten gebaut statt fotografiert.

## Anforderungen

1. Jede Seite hat einen eigenen Ort: Direktorzimmer (Reederei), Kapitänsmesse (Mannschaft), Kartenzimmer (Linien), Kontor mit Tresor, Lagerhaus (Märkte), Zeichensaal (Technik), Büro über der Bauhalle (Konstruktion), Morgen am Bodensee mit schwimmender Halle (Flotte).
2. Aufnahme wie mit einer echten Kamera: Augenhöhe, 44 bis 50 Grad Bildwinkel, Schärfe auf einem Gegenstand, davor und dahinter Unschärfe, helle Fenster.
3. Licht: Sonne durch die Fenster, Staub in der Luft macht die Strahlen sichtbar, Wände werfen Licht zurück.
4. Werkstoffe in echten Metern: Holz mit Jahresringen und Poren längs jedes Bretts, Leder mit Narbung, Tapete, Tuch, Putz, Ziegel, abgestoßener Lack.
5. Einrichtung mit echten Einzelteilen: Dielen und Parkett aus einzelnen Brettern, Täfelung mit Füllungen, Bugholzstühle, Ledersessel, Mäntel und Mützen, Kisten aus Brettern.
6. 1920 mal 1080 Punkte. Die Karten der Oberfläche bleiben gut lesbar.
7. Alles selbst gerechnet, keine fremden Fotos.

## Dateien

`werkstatt/kulissen.js` (Räume), `werkstatt/pt.js` (Staub im Licht), Bilder in `src/assets/bilder/raum_*.webp`. Neu rechnen: `node scripts/bilder.mjs raum_ 1 62`.
