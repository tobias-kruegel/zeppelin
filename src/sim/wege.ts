// Eigener Weg je Epoche: Reisen, Fracht oder Entdeckung. Jeder Weg hat drei eigene Ziele und eine Belohnung, die für immer bleibt.
// Die Wahl gilt für die ganze Epoche, die beiden anderen Wege bleiben für die nächste Partie.
import { EPOCHS, HOME, city } from './data';
import { wirkung, type Eff, type Effs } from './baum';
import * as D from './depth';
import * as G from './game';
import { frachter } from './gebraucht';
import { GEGENDEN } from './karte';
import type { Game } from './game';

export type WegId = 'reise' | 'fracht' | 'entdeckung';
/** Gewählter Weg einer Epoche. ab: Zählerstände bei der Wahl */
export interface Weg { id: WegId; ab: Record<string, number>; /** alle Ziele geschafft, die Belohnung wirkt */ fertig?: boolean }
export interface WegZiel { id: string; text: string; n: number; stand: (g: Game) => number; /** zählt erst ab der Wahl */ seit?: boolean }
export interface WegDef { id: WegId; epoche: number; titel: string; text: string; bild: string; ziele: WegZiel[]; lohn: string; eff: Effs }
export const WEGE: { id: WegId; name: string }[] = [{ id: 'reise', name: 'Reisen' }, { id: 'fracht', name: 'Fracht' }, { id: 'entdeckung', name: 'Entdeckung' }];
export const wegName = (id: WegId) => WEGE.find(w => w.id === id)!.name;

/** Ziele aus EPOCHS, an deren Stelle die Ziele des Wegs treten. Alle übrigen gelten auf jedem Weg */
export const WEICHEN = new Set(['p2', 'p4', 'l2', 'l4', 'l5', 'n3', 'n4', 'n5', 'n6', 'o1', 'o2', 'o4', 's3', 's4', 's5', 'z1', 'z4', 'z5']);

const de = (v: number) => v.toLocaleString('de-DE'), zahl = (k: string) => (g: Game) => g.x.s.zaehl[k] ?? 0, ja = (v: boolean) => v ? 1 : 0;
type Z = Omit<WegZiel, 'id'>;
const gaeste = (n: number): Z => ({ text: `${de(n)} Fahrgäste befördern`, n, stand: g => g.stats.pax, seit: true }), post = (n: number): Z => ({ text: `${de(n)} t Post befördern`, n, stand: g => g.stats.mail, seit: true }), last = (n: number): Z => ({ text: `${de(n)} t Fracht befördern`, n, stand: g => g.stats.freight, seit: true });
const ruf = (n: number): Z => ({ text: `Ruf ${n} erreichen`, n, stand: g => g.rep }), technik = (id: string, text: string): Z => ({ text, n: 1, stand: g => ja(G.has(g, id)) }), kabine = (ids: string[], text: string): Z => ({ text, n: 1, stand: g => ja(g.ships.some(s => s.design.pax > 0 && ids.includes(s.design.cabin))) });
const gunst = (n: number, ab: number): Z => ({ text: `${n} Städte mit Gunst ab ${ab}`, n, stand: g => Object.keys(g.ports).filter(c => G.portLevel(g, c) && D.favor(g, c) >= ab).length }), werke = (n: number): Z => ({ text: `${n} Werkstufen besitzen`, n, stand: g => Object.values(g.x.works).reduce((a, b) => a + b, 0) });
const auftraege = (n: number): Z => ({ text: `${n} Frachtaufträge abliefern`, n, stand: zahl('fracht'), seit: true }), funde = (n: number): Z => ({ text: `${n} Funde auf der Karte erreichen`, n, stand: zahl('fund'), seit: true }), siege = (n: number): Z => ({ text: `${n} Wettfahrten gewinnen`, n, stand: g => g.x.s.siege, seit: true });
const gegenden = (n: number): Z => ({ text: n === 1 ? 'Eine unbekannte Gegend entdecken' : n === GEGENDEN.length ? 'Alle unbekannten Gegenden entdecken' : `${n} unbekannte Gegenden entdecken`, n, stand: g => g.x.s.karte.gegend.length }), strecke = (n: number): Z => ({ text: `Strecke über ${de(n)} km bedienen`, n, stand: g => g.stats.maxLeg }), marke = (id: string, text: string): Z => ({ text, n: 1, stand: g => ja(g.stats.marks.includes(id)) });
const W = (epoche: number, id: WegId, titel: string, bild: string, text: string, ziele: () => Z[], lohn: string, eff: Effs) => ({ epoche, id, titel, bild, text, ziele, lohn, eff });
const ROH = [
  W(0, 'reise', 'Ausflug über den See', 'tech_korb', 'Sonntagsgäste, Picknick und winkende Kinder. Wer einmal oben war, erzählt es allen.', () => [gaeste(15000), ruf(25), { text: '4 Wünsche der Städte erfüllen', n: 4, stand: zahl('wunsch'), seit: true }], 'Liebling der Ausflügler', { nachfrage: .06 }),
  W(0, 'fracht', 'Kisten und Körbe', 'gebraucht', 'Ein altes Frachtschiff, ein paar Seile und Kunden, denen die Bahn zu langsam ist.', () => [{ text: 'Ein Frachtschiff kaufen oder bauen', n: 1, stand: g => ja(g.ships.some(frachter)) }, auftraege(20), technik('post', 'Die Luftpost einführen')], 'Zuverlässiger Fuhrmann', { fracht: .2 }),
  W(0, 'entdeckung', 'Neugier an Bord', 'tech_karten', 'Auf der Karte ist mehr los, als im Fahrplan steht. Fahr hin und sieh nach.', () => [funde(8), { text: '20 Sterne bei Sonderaufträgen sammeln', n: 20, stand: zahl('sterne'), seit: true }, strecke(350)], 'Gute Spürnase', { forschung: .08 }),
  W(1, 'reise', 'Salon über den Wolken', 'tech_salon', 'Polstersessel statt Korbstuhl. Die feinen Leute buchen jetzt Luftschiff.', () => [gaeste(60000), kabine(['salon', 'kabine', 'decks'], 'Ein Schiff mit Fahrgastsalon im Dienst'), ruf(40)], 'Erste Adresse', { fahrgeld: .06 }),
  W(1, 'fracht', 'Die fliegende Post', 'tech_post', 'Ein Brief, der morgens aufgegeben wird, ist abends da. Das spricht sich in allen Ämtern herum.', () => [post(2500), auftraege(50), technik('fracht', 'Laderaum im Rumpf beherrschen')], 'Vertrag mit der Reichspost', { postgeld: .2 }),
  W(1, 'entdeckung', 'Über den Kartenrand', 'tech_kreisel', 'Am Rand der Karte liegt Dunst. Dahinter war noch nie ein Luftschiff.', () => [gegenden(1), funde(15), siege(4)], 'Wetterfeste Mannschaft', { zwischenfall: -.12, sturm: -.15 }),
  W(2, 'reise', 'Einschlafen und ankommen', 'tech_kabine', 'Abends einsteigen, morgens in einer anderen Stadt frühstücken.', () => [gaeste(180000), kabine(['kabine', 'decks'], 'Ein Schiff mit Schlafkabinen im Dienst'), ruf(55)], 'Haus der guten Träume', { nachfrage: .08 }),
  W(2, 'fracht', 'Maschinen durch die Luft', 'tech_fracht', 'Die Fabriken laufen wieder, und jede wartet auf ein Teil aus einer anderen Stadt.', () => [last(25000), post(8000), werke(2)], 'Eingespielte Ladekolonne', { abfertigung: -.15 }),
  W(2, 'entdeckung', 'Ins ewige Eis', 'tech_hoehe', 'Gelehrte stehen mit ihren Messgeräten vor der Halle und wollen nach Norden.', () => [marke('pol', 'Forschungsfahrt in die Arktis bestehen'), gegenden(3), strecke(1800)], 'Eigenes Kartenwerk', { tempo: .04 }),
  W(3, 'reise', 'Die große Gesellschaft', 'bau_hotel', 'Filmstars, Minister und Hochzeitsreisende. Überall kennt man deine Häuser und Häfen.', () => [gaeste(350000), gunst(6, 70), ruf(68)], 'Auf allen Titelseiten', { ruhm: .5, fahrgeld: .04 }),
  W(3, 'fracht', 'Handel zwischen den Erdteilen', 'tech_kuehl', 'Orchideen, Arznei und Ersatzteile. Was eilt und weit muss, fährt bei dir.', () => [last(70000), post(15000), technik('kuehl', 'Kühlräume beherrschen')], 'Haus am Welthafen', { fracht: .25 }),
  W(3, 'entdeckung', 'Einmal um die Erde', 'tech_blaugas', 'Zwei Ozeane, eine Wüste aus Eis und überall Menschen, die nach oben schauen.', () => [marke('atlantik', 'Nordatlantik überqueren'), marke('weltfahrt', 'Rund um die Welt fahren'), gegenden(7)], 'Kenner aller Winde', { verbrauch: -.15 }),
  W(4, 'reise', 'Der Weg ist das Ziel', 'tech_decks', 'Flugzeuge sind schneller. Aber haben sie einen Speisesaal und ein Klavier?', () => [gaeste(700000), kabine(['decks'], 'Ein Schiff mit Decks im Dienst'), gunst(10, 70)], 'Lieber langsam und schön', { flugzeug: -.4 }),
  W(4, 'fracht', 'Schwere Brocken', 'bau_schuppen', 'Ganze Turbinen hängen am Haken. Kein Flugzeug und keine Brücke trägt so etwas.', () => [last(160000), post(20000), werke(6)], 'Ersatzteile aus eigener Hand', { unterhalt: -.12 }),
  W(4, 'entdeckung', 'Die letzten weißen Flecken', 'mod_echolot', 'Dschungel, Gletscher und Inseln, zu denen keine Straße führt.', () => [gegenden(11), funde(20), strecke(5500)], 'Mit allen Wassern gewaschen', { schaden: -.25, verschleiss: -.1 }),
  W(5, 'reise', 'Urlaub beginnt am Mast', 'mod_kanzel', 'Die Welt hat es eilig. Bei dir hat sie Zeit.', () => [gaeste(1000000), gunst(14, 80), { text: 'Vertrauen 90 erreichen', n: 90, stand: g => g.x.trust }], 'Die schönste Art zu reisen', { fahrgeld: .12 }),
  W(5, 'fracht', 'Kran am Himmel', 'tech_kran', 'Häuser, Brücken und Windräder kommen von oben und stehen am Abend.', () => [last(250000), technik('kran', 'Den Schwebekran beherrschen'), werke(9)], 'Lastenträger der Welt', { fracht: .3, postgeld: .2 }),
  W(5, 'entdeckung', 'Alles gesehen', 'tech_weltwetter', 'Ein Atlas ohne Lücken, gezeichnet aus der Gondel.', () => [gegenden(GEGENDEN.length), funde(25), strecke(8000)], 'Legende der Lüfte', { tempo: .06, ruhm: 1 }),
];
let fertigeListe: WegDef[] | null = null;
/** Alle Wege. Entsteht beim ersten Zugriff, weil die Ziele Listen aus anderen Dateien brauchen */
export const wegDefs = () => fertigeListe ??= ROH.map(w => ({ ...w, ziele: w.ziele().map((z, i) => ({ ...z, id: `w${w.epoche}${w.id[0]}${i + 1}` })) }));
export const wegDef = (epoche: number, id: WegId) => wegDefs().find(w => w.epoche === epoche && w.id === id)!;
export const auswahl = (g: Game) => WEGE.map(w => wegDef(g.epoch, w.id));

/** Der Weg der laufenden Epoche */
export const weg = (g: Game): Weg | null => g.x.wege[g.epoch] ?? null;
export const wegOffen = (g: Game) => !weg(g);
/** Das Jahr, in dem die laufende Epoche endet und mit ihr der Weg */
export const wegBis = (g: Game) => EPOCHS[g.epoch + 1]?.year ?? null;
/** Ältere Spielstände behalten in ihrer laufenden Epoche alle bisherigen Ziele, bis ein Weg gewählt ist */
export const ausAlterZeit = (g: Game) => { g.x.flags.altziele = g.epoch; };
const altziele = (g: Game) => !weg(g) && g.x.flags.altziele === g.epoch;

export interface Zielstand { id: string; text: string; n: number; wert: number; fertig: boolean }
const zielstand = (g: Game, k: { id: string; text: string; n: number }, wert: number): Zielstand => ({ id: k.id, text: k.text, n: k.n, wert: Math.max(0, wert), fertig: g.goalsDone.includes(k.id) });
/** Ziele, die auf jedem Weg gelten */
export const grundziele = (g: Game) => EPOCHS[g.epoch].goals.filter(k => altziele(g) || !WEICHEN.has(k.id)).map(k => zielstand(g, k, G.goalValue(g, k)));
/** Ziele des gewählten Wegs */
export const wegziele = (g: Game) => { const w = weg(g); return w ? wegDef(g.epoch, w.id).ziele.map(k => zielstand(g, k, k.stand(g) - (k.seit ? w.ab[k.id] ?? 0 : 0))) : []; };

export function waehleWeg(g: Game, id: string): string | null {
  const d = wegDefs().find(w => w.epoche === g.epoch && w.id === id); if (!d) return 'Diesen Weg gibt es nicht.'; if (weg(g)) return 'Für diese Epoche ist der Weg schon gewählt.';
  g.x.wege[g.epoch] = { id: d.id, ab: Object.fromEntries(d.ziele.filter(k => k.seit).map(k => [k.id, k.stand(g)])) }; G.note(g, `Dein Weg für „${EPOCHS[g.epoch].name}“: ${wegName(d.id)}. ${d.titel}.`, 'gut'); return null;
}

/** Jeden Tag: erreichte Ziele auszahlen. Sind alle geschafft, gibt es die Förderung und die Belohnung des Wegs */
export function zieleTag(g: Game) {
  const e = EPOCHS[g.epoch], w = weg(g), liste = () => [...grundziele(g), ...wegziele(g)], schonGefoerdert = !!w && e.goals.every(k => g.goalsDone.includes(k.id)); let neu = false;
  for (const k of liste()) if (!k.fertig && k.wert >= k.n) { neu = true; g.goalsDone.push(k.id); G.erfahrung(g, 60); G.pay(g, 'praemien', e.prize / 5); G.addRep(g, 1); G.note(g, `Ziel erreicht: ${k.text}.`, 'gut'); }
  if (!neu || !w && !altziele(g) || !liste().every(k => k.fertig)) return;
  if (!schonGefoerdert) { G.pay(g, 'praemien', e.prize); G.note(g, `Epoche „${e.name}“ gemeistert! Förderer zahlen ${e.prize.toLocaleString('de-DE')} Mark.`, 'gut'); }
  if (w) { const d = wegDef(g.epoch, w.id), h = city(HOME); w.fertig = true; g.x.skillsN++; const text = `${wirkung(d.eff).join(', ')}, für immer.`; G.note(g, `Belohnung auf dem Weg ${wegName(w.id)}: „${d.lohn}“. ${text}`, 'gut'); D.zeigen(g, { art: 'bild', p: [h.lon, h.lat], titel: d.lohn, text, bild: d.bild }); }
}
/** Beim Wechsel der Epoche, bevor sie weiterzählt */
export function epocheEndet(g: Game) { const w = weg(g); if (w && !w.fertig) G.note(g, `Der Weg „${wegDef(g.epoch, w.id).titel}“ bleibt unvollendet.`); }

/** Verdiente Belohnungen aus allen Epochen */
export const belohnungen = (g: Game) => Object.entries(g.x.wege).filter(([, w]) => w.fertig).map(([e, w]) => wegDef(+e, w.id));
export function belohnungK(g: Game, e: Eff) { let k = 1; for (const d of belohnungen(g)) k *= 1 + (d.eff[e] ?? 0); return k; }
