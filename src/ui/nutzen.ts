// Was eine Technik im Spiel bringt, in einem Satz. Jeder Text beschreibt die Regel, in der die Wirkung steckt.
import { EFF, IM_SCHIFF, SKILLS, MASTERS, type Eff, type Effs } from '../sim/baum';
import { tech } from '../sim/data';
import { fest } from '../sim/refit';
export const WIRKT: Record<Eff, string> = {
  gerippe: 'Was das Gerippe weniger wiegt, trägt das Schiff mehr: Platz für Fahrgäste, Post, Fracht oder Kraftstoff.',
  widerstand: 'Weniger Luftwiderstand macht das Schiff bei gleichen Motoren schneller und bringt es mit einer Tankfüllung weiter.',
  schraube: 'Mehr Schub macht das Schiff bei gleichen Motoren schneller und bringt es mit einer Tankfüllung weiter.',
  auftrieb: 'Mehr Auftrieb heißt mehr Nutzlast: Fahrgäste, Post, Fracht oder Kraftstoff.',
  festigkeit: 'Ein festeres Schiff nimmt bei Zwischenfällen weniger Schaden und nutzt sich langsamer ab.',
  reichweite: 'Das Schiff schafft mit einer Tankfüllung längere Strecken, also auch weiter entfernte Ziele.',
  zelle: 'Leichtere Gaszellen lassen mehr Gewicht für die Nutzlast.',
  preis: 'Jedes neue Schiff aus deiner Werft kostet weniger.',
  bau: 'Neue Schiffe verlassen die Halle früher und verdienen eher Geld.',
  verschleiss: 'Der Zustand der Schiffe sinkt langsamer. Sie müssen seltener zur Überholung und haben weniger Zwischenfälle.',
  schaden: 'Bei jedem Zwischenfall verliert das Schiff weniger von seinem Zustand.',
  sturm: 'Gerät ein Schiff ins Gewitter, verliert es weniger von seinem Zustand.',
  brand: 'Wasserstoff kann im Gewitter Feuer fangen, und ein brennendes Schiff ist verloren. Heliumschiffe betrifft das nicht.',
  verbrauch: 'Jede Fahrt braucht weniger Kraftstoff und kostet dich weniger.',
  fahrgeld: 'Jeder Fahrgast zahlt mehr, auf allen Linien.',
  postgeld: 'Jede Tonne Post bringt mehr Geld, auf allen Linien.',
  fracht: 'Jede Tonne Fracht auf den Linien bringt mehr Geld.',
  abfertigung: 'Schiffe liegen nach der Landung kürzer am Boden und schaffen mehr Fahrten im Monat.',
  heimat: 'In Friedrichshafen legen Schiffe schneller wieder ab und schaffen mehr Fahrten im Monat.',
  ermuedung: 'Kapitäne ermüden mit jeder Stunde Fahrt. Ab 60 % Müdigkeit gibt es mehr Zwischenfälle und größere Schäden. Mit dieser Technik bleiben sie länger ausgeruht.',
  lernen: 'Kapitäne sammeln schneller Können. Gute Kapitäne haben weniger Zwischenfälle und kleinere Schäden und bekommen früher Talente.',
  zwischenfall: 'Pannen wie Motorschaden oder Nebel treten unterwegs seltener auf. Das spart Reparaturen und Verspätung.',
  tempo: 'Alle Schiffe fahren schneller und schaffen mehr Fahrten im Monat.',
  gas: 'Schiffe verlieren unterwegs Gas, das du nachkaufen musst. Diese Rechnung wird kleiner.',
  helium: 'Heliumschiffe verlieren weniger vom teuren Gas. Bei Wasserstoff ändert sich nichts.',
  nachfrage: 'An allen Orten wollen mehr Menschen mitfahren. Das lohnt sich, wenn auf deinen Schiffen noch Plätze frei sind.',
  unterhalt: 'Ersatzteile und Pflege deiner Schiffe kosten jeden Tag weniger.',
  hallen: 'Neue Hallen kosten weniger. Mit mehr Hallen baust und überholst du mehrere Schiffe zugleich.',
  hafen: 'Landeplätze, Häfen und ihre Anlagen kosten weniger.',
  ueberholung: 'Schiffe sind nach einer Überholung schneller wieder im Dienst.',
  forschung: 'Deine Ingenieure schließen jede Forschung früher ab.',
  ruhm: 'Jede pünktliche Fahrt bringt mehr Ruf. Mit dem Ruf steigt die Zahl der Reisenden.',
  vertrauen: 'Das Vertrauen der Leute in Luftschiffe steigt schneller. Je höher es ist, desto mehr fahren mit.',
  flugzeug: 'Ab 1931 nehmen dir Flugzeuge Reisende weg. Es werden weniger.',
};
/** Techniken, die etwas freischalten oder fest in den Regeln stehen */
export const BRINGT: Record<string, string> = {
  dreieck: WIRKT.gerippe, dural: 'Neues Gerippe zur Wahl im Konstruktionsbüro. Das Schiff trägt mehr und nimmt weniger Schaden.', kiel: 'Festigkeit plus 15 %. ' + WIRKT.festigkeit,
  ringe: 'Neues Gerippe zur Wahl im Konstruktionsbüro, leichter und fester als Duralumin allein. Gut für große Schiffe.', leicht: 'Das leichteste und festeste Gerippe zur Wahl im Konstruktionsbüro.',
  gondeln: 'Neue Rumpfform im Konstruktionsbüro. Das Schiff fährt mit denselben Motoren schneller und weiter.', strom: 'Neue Rumpfform im Konstruktionsbüro: noch schneller, dafür passt etwas weniger Gas in den Rumpf.', windkanal: 'Neue Rumpfform im Konstruktionsbüro: die schnellste von allen, mit etwas weniger Platz für Gas.',
  leitwerk: 'Festigkeit plus 10 %. ' + WIRKT.festigkeit,
  m85: 'Neuer Motor im Konstruktionsbüro. Mehr Kraft macht das Schiff schneller.', m145: 'Neuer Motor im Konstruktionsbüro: stärker und sparsamer je PS als der mit 85 PS.', m240: 'Neuer Motor im Konstruktionsbüro: deutlich mehr Kraft und dabei leichter als der mit 145 PS.', m550: 'Neuer Motor im Konstruktionsbüro: bringt große Schiffe auf Reisetempo.',
  diesel: 'Neuer Motor im Konstruktionsbüro mit dem geringsten Verbrauch je PS. Gut für sehr lange Strecken.', turbine: 'Der stärkste Motor im Konstruktionsbüro, nur halb so schwer wie der Diesel. Er braucht dafür mehr Kraftstoff.', blaugas: WIRKT.reichweite,
  haut: WIRKT.gas, gelatine: 'Die Rechnung für das Nachfüllen halbiert sich. Leichtere Zellen lassen neuen Schiffen mehr Nutzlast.', helium: 'Neue Schiffe können mit Helium fahren. Sie fangen nie Feuer, tragen aber weniger, und das Gas ist teuer.', wasser: WIRKT.gas,
  funk: 'Grundlage für Nachtfahrt, Wetterdienst und Kreiselkompass. Dazu gibt es den Funkpostraum, das Zollamt und den Verlässlichen Fahrplan.', mast: 'Orte lassen sich zum Ankermast ausbauen. Dort landen Schiffe bis 125.000 m³, am Landeplatz nur bis 32.000 m³.',
  nacht: 'Ohne sie stehen Schiffe von 21 bis 5 Uhr still. Mit ihr sind sie schneller am Ziel und schaffen mehr Fahrten im Monat.', wetter: 'Du siehst Gewitter über Europa rechtzeitig und kannst den Kurs auf der Karte darum herum ziehen.',
  peilung: 'Alle Schiffe fahren 5 % schneller, und Schäden durch Nebel halbieren sich.', weltwetter: 'Du siehst Gewitter auf der ganzen Welt. Drei von vier umfahren deine Schiffe von selbst und verlieren dabei nur zwei Stunden.', radar: 'Im Gewitter nehmen Schiffe nur halb so viel Schaden, und die Brandgefahr sinkt um 40 %.',
  post: 'Neue Einnahme: Schiffe mit Postraum nehmen auf Linien Briefe mit. Den Postraum legst du im Konstruktionsbüro fest.', salon: 'Neue Kabine im Konstruktionsbüro: Gäste zahlen 40 % mehr und fahren bis zu 22 Stunden mit, statt nur 9.', fracht: 'Neue Einnahme: Schiffe mit Laderaum nehmen auf Linien Fracht mit. Den Laderaum legst du im Konstruktionsbüro fest.',
  kabine: 'Neue Kabine im Konstruktionsbüro: Gäste fahren bis zu 140 Stunden mit. Damit lohnen sich Linien über den Ozean.', decks: 'Neue Kabine im Konstruktionsbüro: Gäste zahlen 75 % mehr als in der offenen Gondel. Flugzeuge nehmen dir weniger als halb so viele Reisende weg.', kran: 'Fracht auf den Linien bringt doppelt so viel Geld.',
  stahl: 'Du kannst längere Schiffe bauen. Größere Schiffe tragen mehr und kommen weiter.', gross: 'Du kannst größere Schiffe bauen. Dazu lassen sich Orte zum Luftschiffhafen ausbauen, an dem jede Größe landet.', riesig: 'Du kannst die größten Schiffe bauen. Dazu lassen sich Orte zum Weltlufthafen ausbauen.',
};
/** Ab wann es gilt: Was im Schiff steckt, kommt erst mit Neubau oder Umbau, was im Gerippe steckt, nur mit einem Neubau */
const IM_BAU = new Set(['dreieck', 'kiel', 'leitwerk', 'blaugas']);
export const nutzen = (id: string, eff?: Effs) => {
  const e = Object.keys(eff ?? {}) as Eff[], ab = fest(id) ? 'ilt nur für neue Schiffe.' : 'ilt für neue Schiffe und nach einem Umbau.', im = e.filter(k => IM_SCHIFF.includes(k)).length, wann = IM_BAU.has(id) || (im && im === e.length) ? 'G' + ab : im ? `${e.filter(k => IM_SCHIFF.includes(k)).map(k => EFF[k]).join(' und ')}: g${ab}` : '';
  return { text: [...(BRINGT[id] ? [BRINGT[id]] : []), ...e.map(k => WIRKT[k])].join(' '), wann };
};
export const nutzenVon = (id: string) => nutzen(id, SKILLS.find(s => s.id === id)?.eff ?? MASTERS.find(m => m.id === id)?.eff ?? tech(id)?.eff);
