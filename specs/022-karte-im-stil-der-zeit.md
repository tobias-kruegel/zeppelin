# Spec 022: Karte im Stil der Zeit

Auslöser: Die Karte sollte farblich schlichter und ruhiger wirken, ohne Einzelheiten zu verlieren. Städte realistischer, und beim Öffnen dauerte es zu lange, bis alle geladen waren.

## Anforderungen

1. Farben wie auf einem gedruckten Atlasblatt: gedämpftes Grün und Ocker, graublaues Wasser, Grenzen in Sepia mit rosa Band, dunkle Tintenschrift mit hellem Saum.
2. Alle Einzelheiten bleiben: Relief, Flüsse, Bahnen, Dörfer, Wälder, Felder, Wolken.
3. Jede der 49 Städte hat einen Stadtplan mit Baublöcken, Straßen, Gärten, Vorstadt, Bahnhof und Fabriken. In Amerika liegt ein Raster darunter. Die Wahrzeichen bleiben erkennbar.
4. Licht und Schatten sind vorab gerechnet (Pfadverfolgung), Hintergrund durchsichtig.
5. Alle Stadtbilder sind beim Öffnen der Karte da. Gemessen: vorher 5,2 s, jetzt unter 0,3 s.

## Umsetzung

- `werkstatt/stadtmodell.js` Körper, `werkstatt/karte.js` Stadtpläne und Aufnahme, `scripts/karte.mjs` rechnet alles nach `src/assets/karte/` (zwei Sammelbilder und ein großes Bild je Stadt).
- `src/ui/kartenbilder.ts` lädt die Sammelbilder sofort und das große Bild erst beim Heranfahren.
- Neu rechnen: `node scripts/karte.mjs . 768 5 src/assets/karte` (etwa 8 Minuten auf einer RTX 4070 SUPER).
