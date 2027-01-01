// Spannung und Spielfluss: Lage der Zeit, Halbjahresziele, Glückssträhne, Wettfahrten, Daueranweisungen, nächste Schritte
import { dabei, startbar } from './expedition';
import { CITIES, CRISES, HOME, RIVALS, TECHS, city } from './data';
import { hallFits, specs } from './design';
import type { Eff } from './baum';
import * as D from './depth';
import * as G from './game';
import { frachter } from './gebraucht';
import type { Game, Ship } from './game';
import { neuesFlugbuch, type Flugbuch } from './fliegen';
import { DU, gefuehrt, imFeld, nameVon, offene, plaene, regionVon } from './regionen';
import { anlassSchritte } from './anlass';
import { brauchtWahl, neuerSonder, type SonderStand } from './sonder';
import { wegOffen } from './wege';
import { GEGENDEN, erreichbar, neueKarte, planen, type KartenStand } from './karte';

export type SchubEff = Eff | 'gewitter';
/** Eine befristete Wirkung: die Lage der Zeit oder ein Lohn */
export interface Schub { name: string; text: string; eff: Partial<Record<SchubEff, number>>; bis: number; art: 'lage' | 'lohn' }
export interface Vorhaben { id: string; ziel: number; start: number; bis: number; lohn: string }
export type Gegner = 'zug' | 'rivale' | 'uhr' | 'dampfer' | 'flugzeug' | 'front';
export interface Angebot { art: Gegner; name: string; bild: string; titel: string; text: string; from: string; to: string; km: number; bis: number; preis: number; einsatz: number; k: number; rival?: string; /** wartet auf ein freies Schiff */ bereit?: boolean }
export interface Rennen extends Omit<Angebot, 'bis' | 'bereit'> { ship: number; v: number; T: number; t: number; x: number; gx: number; hoehe: 0 | 1 | 2; schub: 0 | 1 | 2; hitze: number; stotter: number; steig: number; schaden: number; wind: number[][]; gefahr: (number | -1)[]; tempo: number[]; ende: null | { ok: boolean; km: number } }
/** Gäste steigen am Landeplatz ein oder aus. Nur für die Karte, sie räumt die Liste leer */
export interface Wechsel { ship: number; ort: string; art: 'ein' | 'aus'; n: number }
export interface Pop { p: [number, number]; text: string; ton: 'gut' | 'schlecht' | 'gold' }
export interface Spannung {
  schub: Schub[]; lageAb: number; vorhaben: Vorhaben | null; wahl: Vorhaben[] | null; wahlAb: number; erfuellt: number; serie: { n: number; topf: number; lampen: number; seit: number; best: number };
  angebot: Angebot | null; angebotAb: number; rennen: Rennen | null; siege: number; befehle: Record<string, number>; zaehl: Record<string, number>; flug: Flugbuch; karte: KartenStand; sonder: SonderStand; pops: Pop[]; wechsel: Wechsel[]; letzteLage?: string; zaehlArt?: Gegner;
}
export const neueSpannung = (): Spannung => ({ schub: [], lageAb: 24 * 160, vorhaben: null, wahl: null, wahlAb: 24 * 20, erfuellt: 0, serie: { n: 0, topf: 0, lampen: 3, seit: 0, best: 0 }, angebot: null, angebotAb: 24 * 25, rennen: null, siege: 0, befehle: {}, zaehl: {}, flug: neuesFlugbuch(), karte: neueKarte(), sonder: neuerSonder(), pops: [], wechsel: [] });
const de = (v: number) => Math.round(v).toLocaleString('de-DE'), rund = (v: number, s: number) => Math.max(s, Math.round(v / s) * s), pick = <T>(g: Game, a: readonly T[]) => a[Math.floor(G.rnd(g) * a.length)];
export const umsteigen = (g: Game, s: { id: number; at: string }, art: Wechsel['art'], n: number) => { if (!n) return; const a = g.x.s.wechsel; a.push({ ship: s.id, ort: s.at, art, n }); if (a.length > 30) a.shift(); };
export const pop = (g: Game, p: [number, number], text: string, ton: Pop['ton'] = 'gut') => { const a = g.x.s.pops; a.push({ p, text, ton }); if (a.length > 14) a.shift(); };
export const zaehle = (g: Game, k: string, n = 1) => { g.x.s.zaehl[k] = (g.x.s.zaehl[k] ?? 0) + n; };
export const schubK = (g: Game, e: SchubEff) => { let k = 1; for (const s of g.x.s.schub) { const v = s.eff[e]; if (v && s.bis > g.hour) k *= 1 + v; } return k; };
/** Ein Geldmaß, das mit der Reederei wächst: Prämien bleiben so im ganzen Spiel spürbar */
export const mass = (g: Game) => { const b = g.books.slice(-6), m = b.reduce((a, x) => a + x.book.fahrten, 0) / Math.max(1, b.length); return Math.max(8000 * G.wages(g) * (1 + g.epoch * .6), m * .22); };

// ---------- Lage der Zeit ----------
export const LAGEN: { id: string; name: string; text: string; eff: Schub['eff']; tage: number; from?: number }[] = [
  { id: 'fieber', name: 'Reisefieber', text: 'Alle Welt will fliegen. Ein Viertel mehr Fahrgäste.', eff: { nachfrage: .25 }, tage: 150 }, { id: 'sturm', name: 'Sturmjahr', text: 'Doppelt so viele Gewitter, aber Fahrkarten bringen ein Fünftel mehr.', eff: { gewitter: 1, fahrgeld: .2 }, tage: 170 },
  { id: 'hoch', name: 'Stabiles Hoch', text: 'Kaum Gewitter und ruhige Luft: Die Schiffe fahren schneller.', eff: { gewitter: -.65, tempo: .06 }, tage: 120 }, { id: 'oel', name: 'Kraftstoffkrise', text: 'Jeder Kilometer kostet fast das Doppelte.', eff: { verbrauch: .8 }, tage: 130, from: 1904 },
  { id: 'post', name: 'Briefflut', text: 'Postsäcke stapeln sich bis zur Decke. Post bringt die Hälfte mehr.', eff: { postgeld: .5 }, tage: 160, from: 1908 }, { id: 'messe', name: 'Jahr der Messen', text: 'Fabriken schicken ihre Maschinen durch die Luft. Fracht bringt 60 % mehr.', eff: { fracht: .6 }, tage: 160, from: 1912 },
  { id: 'nebel', name: 'Nebelherbst', text: 'Mehr Zwischenfälle unterwegs. Wer sie besteht, wird berühmt.', eff: { zwischenfall: .7, ruhm: 1 }, tage: 110 }, { id: 'geist', name: 'Erfinderfieber', text: 'Die Zeichenbüros arbeiten bis spät in die Nacht. Forschung läuft 40 % schneller.', eff: { forschung: .4 }, tage: 140 },
  { id: 'werft', name: 'Volle Werften', text: 'Gute Leute sind knapp, aber die Hallen laufen Tag und Nacht. Bau 30 % schneller, Pflege teurer.', eff: { bau: .3, unterhalt: .2 }, tage: 150 },
];

// ---------- Halbjahresziele ----------
interface VDef { id: string; titel: string; bild: string; text: (z: number) => string; /** Stand des Zählers */ stand: (g: Game) => number; ziel: (g: Game) => number; wenn?: (g: Game) => boolean; /** misst den Stand selbst statt den Zuwachs */ fest?: boolean; geld?: boolean }
const max = (g: Game, f: (s: Ship) => number) => Math.max(0, ...g.ships.map(f)), z = (k: string) => (g: Game) => g.x.s.zaehl[k] ?? 0;
export const VORHABEN: VDef[] = [
  { id: 'gaeste', titel: 'Volle Salons', bild: 'tech_salon', text: n => `Befördere ${de(n)} Fahrgäste.`, stand: g => g.stats.pax, ziel: g => rund(g.flow / 2 * 1.2 + 60 + g.epoch * 60, 20) },
  { id: 'post', titel: 'Der schnellste Brief', bild: 'tech_post', text: n => `Bringe ${de(n)} t Post ans Ziel.`, stand: g => g.stats.mail, ziel: g => rund(3 + (g.stats.mail / Math.max(1, G.yearOf(g) - 1902)) * .7, 1), wenn: g => G.has(g, 'post') && g.ships.some(s => s.design.mail > 0) },
  { id: 'fracht', titel: 'Schwere Kisten', bild: 'tech_fracht', text: n => `Bringe ${de(n)} t Fracht ans Ziel.`, stand: g => g.stats.freight, ziel: g => rund(20 + (g.stats.freight / Math.max(1, G.yearOf(g) - 1904)) * .7, 5), wenn: g => G.has(g, 'fracht') && g.ships.some(s => s.design.freight > 0) },
  { id: 'orte', titel: 'Neue Ufer', bild: 'hafen_1', text: n => n > 1 ? `Eröffne ${n} neue Landeplätze.` : 'Eröffne einen neuen Landeplatz.', stand: g => Object.values(g.ports).filter(p => p.level > 0).length, ziel: g => g.epoch > 1 ? 2 : 1, wenn: g => Object.keys(g.ports).length < CITIES.length - 4 },
  { id: 'wagnis', titel: 'Nerven aus Stahl', bild: 'raum_flotte', text: n => `Bestehe ${n} Zwischenfälle auf die kühne Art.`, stand: z('wagnis'), ziel: () => 2 }, { id: 'rennen', titel: 'Das Blaue Band', bild: 'tech_strom', text: n => n > 1 ? `Gewinne ${n} Wettfahrten.` : 'Gewinne eine Wettfahrt.', stand: g => g.x.s.siege, ziel: g => g.epoch > 0 ? 2 : 1 },
  { id: 'serie', titel: 'Wie am Schnürchen', bild: 'tech_nacht', text: n => `Bringe die Glückssträhne auf ${n} Fahrten.`, stand: g => g.x.s.serie.n, ziel: g => rund(g.x.s.serie.n + 14 + g.ships.length * 12, 5), fest: true }, { id: 'schiff', titel: 'Taufe im See', bild: 'tech_ringe', text: n => n > 1 ? `Stelle ${n} neue Schiffe in Dienst.` : 'Stelle ein neues Schiff in Dienst.', stand: g => g.stats.shipsBuilt, ziel: g => g.epoch > 2 && g.halls.length > 2 ? 2 : 1 },
  { id: 'technik', titel: 'Licht im Zeichenbüro', bild: 'tech_windkanal', text: n => n > 1 ? `Bringe ${n} Forschungen zu Ende.` : 'Bringe eine Forschung zu Ende.', stand: g => g.techs.length, ziel: g => g.engineers > 14 ? 2 : 1, wenn: g => TECHS.some(t => G.techOpen(g, t.id)) },
  { id: 'wunsch', titel: 'Ein Herz für Städte', bild: 'ort_mue', text: () => 'Erfülle einem Stadtrat seinen Wunsch.', stand: z('wunsch'), ziel: () => 1, wenn: g => g.x.wishes.length > 0 }, { id: 'auftrag', titel: 'Sonderfahrten', bild: 'tech_kran', text: n => `Erledige ${n} Aufträge.`, stand: z('auftrag'), ziel: () => 2 },
  { id: 'sterne', titel: 'Glänzende Arbeit', bild: 'mod_kanzel', text: n => `Sammle ${n} Sterne bei Sonderaufträgen.`, stand: z('sterne'), ziel: () => 5, wenn: g => g.charters.some(c => c.sonder) },
  { id: 'ruf', titel: 'In aller Munde', bild: 'tech_funk', text: n => `Steigere deinen Ruf auf ${de(n)}.`, stand: g => g.rep, ziel: g => Math.min(97, Math.ceil(g.rep + 3)), fest: true, wenn: g => g.rep < 90 }, { id: 'kasse', titel: 'Goldenes Halbjahr', bild: 'raum_kontor', text: n => `Bringe ${de(n)} M mehr in die Kasse.`, stand: g => g.cash, ziel: g => rund(mass(g) * 3.2, 5000), geld: true },
  { id: 'fern', titel: 'Weiter als je zuvor', bild: 'tech_blaugas', text: n => `Fahre mit Gästen eine Etappe von ${de(n)} km.`, stand: g => g.stats.maxLeg, ziel: g => rund(g.stats.maxLeg * 1.15 + 20, 10), fest: true, wenn: g => max(g, s => G.shipSpecs(s).range) > g.stats.maxLeg * 1.25 + 40 && g.stats.maxLeg > 0 && g.stats.maxLeg < 9000 },
  { id: 'heil', titel: 'Kein Kratzer', bild: 'tech_wartung', text: () => 'Halte alle drei Laternen der Glückssträhne ein halbes Jahr lang am Brennen.', stand: g => g.hour, ziel: () => 24 * 178, wenn: g => g.x.s.serie.lampen === 3 }, { id: 'selbst', titel: 'Hand am Steuerrad', bild: 'tech_ruder', text: () => 'Fliege selbst: eine Landung, eine Schaufahrt oder durch ein Gewitter.', stand: z('selbst'), ziel: () => 1 },
  { id: 'fund', titel: 'Augen auf der Karte', bild: 'mod_echolot', text: n => `Erreiche ${n} Funde auf der Karte.`, stand: z('fund'), ziel: () => 2 }, { id: 'gegend', titel: 'Weiße Flecken', bild: 'tech_karten', text: () => 'Schick ein Schiff in eine unbekannte Gegend.', stand: z('gegend'), ziel: () => 1, wenn: g => GEGENDEN.some(o => !g.x.s.karte.gegend.includes(o.id) && erreichbar(g, o.p)) },
  { id: 'region', titel: 'Platzhirsch', bild: 'raum_kontor', text: n => n > 1 ? `Führe in ${n} Regionen.` : 'Führe in einer Region.', stand: g => gefuehrt(g), ziel: g => gefuehrt(g) + 1, fest: true, wenn: g => g.stats.trips > 10 && gefuehrt(g) < offene(g).length - 1 },
  { id: 'kapitaen', titel: 'Alte Hasen', bild: 'raum_mannschaft', text: n => `Bilde einen Kapitän bis Können ${n} aus.`, stand: g => Math.max(0, ...D.allCaptains(g).map(c => c.skill)), ziel: g => Math.min(100, Math.floor(Math.max(0, ...D.allCaptains(g).map(c => c.skill))) + 4), fest: true, wenn: g => Math.max(0, ...D.allCaptains(g).map(c => c.skill)) < 94 },
];
export const LOHN: Record<string, { name: string; text: (g: Game) => string; gib: (g: Game) => void }> = {
  geld: { name: 'Prämie', text: g => `${de(rund(mass(g) * 1.5, 1000))} M`, gib: g => G.pay(g, 'praemien', rund(mass(g) * 1.5, 1000)) }, patent: { name: 'Erfahrung', text: () => 'Ein halbes Patent', gib: g => G.erfahrung(g, G.stufenMass(g) * .5) }, ruf: { name: 'Ruhm', text: () => 'Ruf +5', gib: g => G.addRep(g, 5) },
  wind: { name: 'Rückenwind', text: () => 'Ein Jahr 8 % schneller', gib: g => schub(g, 'Rückenwind', 'Alle Schiffe fahren 8 % schneller.', { tempo: .08 }) }, gaeste: { name: 'Stadtgespräch', text: () => 'Ein Jahr 15 % mehr Gäste', gib: g => schub(g, 'Stadtgespräch', '15 % mehr Fahrgäste.', { nachfrage: .15 }) },
  geist: { name: 'Geistesblitze', text: () => 'Ein Jahr 30 % mehr Forschung', gib: g => schub(g, 'Geistesblitze', 'Forschung läuft 30 % schneller.', { forschung: .3 }) }, hand: { name: 'Ruhige Hand', text: () => 'Ein Jahr 40 % weniger Zwischenfälle', gib: g => schub(g, 'Ruhige Hand', '40 % weniger Zwischenfälle.', { zwischenfall: -.4 }) },
};
export const lohnSchub = (g: Game, name: string, text: string, eff: Schub['eff']) => schub(g, name, text, eff);
const schub = (g: Game, name: string, text: string, eff: Schub['eff'], tage = 365, art: Schub['art'] = 'lohn') => { g.x.s.schub = g.x.s.schub.filter(s => s.name !== name); g.x.s.schub.push({ name, text, eff, bis: g.hour + tage * 24, art }); };
export const vdef = (id: string) => VORHABEN.find(v => v.id === id)!;
export const stand = (g: Game, v: Vorhaben) => { const d = vdef(v.id), n = d.stand(g); return Math.max(0, d.fest ? n : n - v.start); };
/** Drei verschiedene Ziele mit drei verschiedenen Belohnungen. Zuletzt gewählte kommen nicht gleich wieder. */
function vorschlagen(g: Game) {
  const s = g.x.s, frei = VORHABEN.filter(v => (!v.wenn || v.wenn(g)) && (s.zaehl['v_' + v.id] ?? -99) < s.erfuellt + (s.zaehl.verfehlt ?? 0) - 4), l = Object.keys(LOHN), out: Vorhaben[] = [];
  while (out.length < 3 && frei.length) { const v = frei.splice(Math.floor(G.rnd(g) * frei.length), 1)[0], lohn = l.splice(Math.floor(G.rnd(g) * l.length), 1)[0]; out.push({ id: v.id, ziel: v.ziel(g), start: 0, bis: 0, lohn }); } if (out.length) s.wahl = out;
}
export function waehle(g: Game, i: number) { const s = g.x.s, v = s.wahl?.[i]; if (!v) return; s.wahl = null; s.vorhaben = { ...v, start: vdef(v.id).stand(g), bis: g.hour + 24 * 182 }; s.zaehl['v_' + v.id] = s.erfuellt + (s.zaehl.verfehlt ?? 0); G.note(g, `Neues Ziel: ${vdef(v.id).titel}. ${vdef(v.id).text(v.ziel)}`); }

// ---------- Glückssträhne ----------
export const strahl = (g: Game) => 1 + Math.min(2, g.x.s.serie.n / (20 + 25 * Math.max(1, g.ships.length)));
export function gutGefahren(g: Game, inc: number) { const s = g.x.s.serie; s.n++; s.best = Math.max(s.best, s.n); s.topf += Math.max(0, inc) * .045 * strahl(g); if (s.lampen < 3 && ++s.seit >= 25 + g.ships.length * 14) { s.lampen++; s.seit = 0; G.note(g, 'Eine Laterne der Glückssträhne brennt wieder.', 'gut'); } }
/** Ein Schaden löscht eine Laterne. Ist die letzte aus, ist der Topf verloren. */
export function pech(g: Game, dmg: number) { const s = g.x.s.serie; if (dmg < 5 || !s.n) return; s.seit = 0; if (--s.lampen > 0) { G.note(g, `Eine Laterne erlischt. Noch ${s.lampen === 1 ? 'eine' : 'zwei'}, dann ist der Topf verloren.`, 'schlecht'); return; } reisst(g); }
export function reisst(g: Game) { const s = g.x.s.serie; if (s.topf > 1) G.note(g, `Die Glückssträhne ist gerissen. Der Topf mit ${de(s.topf)} M ist verloren.`, 'schlecht'); s.n = 0; s.topf = 0; s.lampen = 3; s.seit = 0; }
export const einloesbar = (g: Game) => g.x.s.serie.n >= 10;
export function einloesen(g: Game) { const s = g.x.s.serie; if (!einloesbar(g)) return 0; const v = Math.round(s.topf); G.pay(g, 'praemien', v); G.erfahrung(g, Math.min(30, s.n / 6)); G.addRep(g, Math.min(2, s.n / 60)); G.note(g, `Glückssträhne ausgezahlt: ${s.n} Fahrten, ${de(v)} M.`, 'gut'); s.n = 0; s.topf = 0; s.lampen = 3; s.seit = 0; return v; }

// ---------- Wettfahrten ----------
export const FELDER = 12;
const flott = (g: Game, km: number) => g.ships.filter(s => !G.linieVon(g, s) && !dabei(g, s) && s.status === 'dock' && s.charter == null && s.cond > 42 && !s.schaden?.length && !g.crises.some(c => c.ship === s.id) && G.shipSpecs(s).range >= km).sort((a, b) => G.shipSpecs(b).cruise * D.speedK(g, b) - G.shipSpecs(a).cruise * D.speedK(g, a));
/** Abgelehnt, abgesagt oder verfallen: Das Angebot ist sofort weg, das nächste kommt erst nach Wochen */
export function angebotWeg(g: Game) { const s = g.x.s; s.angebot = null; s.angebotAb = g.hour + 24 * (30 + G.rnd(g) * 60); }
export const startklar = (g: Game, a: Angebot) => flott(g, a.km);
/** Jedes Schiff, das weit genug kommt, fährt auf einer Linie: Ohne Umteilen kann die Wettfahrt nicht beginnen */
export const alleAufLinien = (g: Game, a: Angebot) => { const l = g.ships.filter(s => G.shipSpecs(s).range >= a.km); return l.length > 0 && l.every(s => G.linieVon(g, s)); };
const europa = (id: string) => { const c = city(id); return c.lon > -11 && c.lon < 32 && c.lat > 36; };
function anbieten(g: Game) {
  const s = g.x.s, y = G.yearOf(g), reach = Math.min(max(g, x => x.cond > 42 && x.charter == null && !x.schaden?.length ? G.shipSpecs(x).range : 0) * .92, 700 + g.epoch * 900); const start = pick(g, [HOME, HOME, ...Object.keys(g.ports).filter(c => G.portLevel(g, c))]), ziele = CITIES.filter(c => { const d = G.dist(start, c.id); return c.id !== start && d > 110 && d < reach; }); if (!ziele.length) return; const to = pick(g, ziele).id, km = G.dist(start, to), rv = g.rivals.filter(r => !r.owned && r.links.length && [start, to].some(o => imFeld(RIVALS.find(x => x.id === r.id)!, o))), m = mass(g), von = city(start).name, nach = city(to).name;
  const arten: Gegner[] = ['uhr', 'front', ...(rv.length ? ['rivale', 'rivale'] as const : []), ...(km < 900 && europa(start) && europa(to) && y < 1936 ? ['zug', 'zug'] as const : []), ...(km > 2400 ? ['dampfer', 'dampfer'] as const : []), ...(y > 1927 ? ['flugzeug', 'flugzeug'] as const : [])].filter(a => a !== s.zaehlArt) as Gegner[];
  const art = pick(g, arten), r = art === 'rivale' ? pick(g, rv) : null, rn = r ? RIVALS.find(x => x.id === r.id)!.name : ''; s.zaehlArt = art; const wer = pick(g, ['Doktor Amsel', 'Schwester Agathe', 'Professor Lindqvist', 'Doktor Paravicini']);
  const T: Record<Gegner, [string, string, string]> = {
    zug: [pick(g, ['der Rheingold-Express', 'der Adler-Schnellzug', 'der Nachtexpress']), `Wette gegen die Eisenbahn`, `Der Bahndirektor lacht über „Gasbeutel“. Sein Schnellzug fährt gleichzeitig mit dir von ${von} nach ${nach}.`], rivale: [rn, 'Um das Blaue Band', `${rn} fordert dich heraus: ${von} nach ${nach}, Bug an Bug, vor allen Zeitungen.`],
    uhr: ['die Uhr', 'Fahrt gegen die Uhr', `${wer} wartet in ${nach} auf ein Serum. Es liegt in ${von} und hält nur noch wenige Stunden.`], dampfer: ['die „Königin der Meere“', 'Luft gegen Wasser', `Der schnellste Dampfer der Welt legt in ${von} ab. Wer sieht ${nach} zuerst?`],
    flugzeug: [pick(g, ['die dreimotorige „Libelle“', 'das Postflugzeug D 1711']), 'Flügel gegen Gas', `Ein Flugzeug muss unterwegs zweimal tanken. Du nicht. Reicht das von ${von} bis ${nach}?`], front: ['die Gewitterfront', 'Vor dem Sturm her', `Von Westen rollt eine Front heran. Bring die Gäste von ${von} nach ${nach}, bevor sie dich einholt.`],
  }; const t = T[art]; s.angebot = { art, name: t[0], titel: t[1], text: t[2], bild: 'ort_' + to, from: start, to, km, bis: g.hour + 24 * 45, preis: rund(m * (1.1 + G.rnd(g) * .7), 500), einsatz: rund(m * .4, 500), k: 1.03 + G.rnd(g) * .09, rival: r?.id };
}
export function rennenStarten(g: Game, ship?: number): string | null {
  const a = g.x.s.angebot; if (!a || g.x.s.rennen) return 'Diese Wettfahrt gibt es nicht mehr.'; const l = flott(g, a.km), s = ship === undefined ? l[0] : l.find(x => x.id === ship); if (!s) { if (!g.ships.some(x => G.shipSpecs(x).range >= a.km)) return `Kein Schiff schafft ${de(a.km)} km.`; a.bereit = true; return null; }
  const v = G.shipSpecs(s).cruise * D.speedK(g, s), wind: number[][] = [], gefahr: number[] = [], tempo: number[] = []; let letzte = -1; for (let i = 0; i < FELDER; i++) { const w = [0, 1, 2].map(() => (G.rnd(g) * 2 - 1) * .24); wind.push(w); const h = i > 1 && i < FELDER - 1 && letzte < 0 && G.rnd(g) < .5 ? G.rnd(g) < .55 ? w.indexOf(Math.max(...w)) : Math.floor(G.rnd(g) * 3) : -1; gefahr.push(h); letzte = h; tempo.push(1 + (G.rnd(g) * 2 - 1) * .12); }
  const { bis: _b, bereit: _c, ...rest } = a; g.x.s.angebot = null; g.x.s.angebotAb = g.hour + 24 * (70 + G.rnd(g) * 90); g.x.s.rennen = { ...rest, ship: s.id, v, T: a.km / v, t: 0, x: 0, gx: a.art === 'front' ? -.06 : 0, hoehe: 1, schub: 1, hitze: 20, stotter: 0, steig: 0, schaden: 0, wind, gefahr, tempo, ende: null }; zaehle(g, 'rennen'); return null;
}
export const feld = (x: number) => G.clamp(Math.floor(x * FELDER), 0, FELDER - 1);
/** Fahrt in Bruchteilen der Reisegeschwindigkeit, so wie das Schiff gerade eingestellt ist */
export const rennTempo = (r: Rennen, h = r.hoehe, k = r.schub) => { const i = feld(r.x); return ([.84, 1, 1.22][k] * (r.stotter > 0 ? .52 : 1) + r.wind[i][h]) * (r.gefahr[i] === h ? .74 : 1) * (r.steig > 0 ? .93 : 1); };
export function rennSchritt(g: Game, dh: number) {
  const r = g.x.s.rennen; if (!r || r.ende) return; let rest = dh; const dt = r.T / 400; while (rest > 0 && !r.ende) { const d = Math.min(dt, rest); rest -= d; const f = d / r.T, i = feld(r.x); r.t += d; r.x += rennTempo(r) * f; r.gx += r.k * r.tempo[feld(Math.max(0, r.gx))] * f;
    if (r.stotter > 0) { r.stotter -= d; r.hitze = Math.max(35, r.hitze - 700 * f); } else { r.hitze = Math.max(0, r.hitze + [-190, -55, 215][r.schub] * f); if (r.hitze >= 100) { r.stotter = r.T * .09; r.schub = 1; r.schaden += 3; } } if (r.steig > 0) r.steig -= d; if (r.gefahr[i] === r.hoehe) r.schaden += 55 * f;
    if (r.x >= 1 || r.gx >= 1) r.ende = { ok: r.x >= r.gx, km: Math.abs(r.x - r.gx) * r.km }; }
}
export const lenke = (g: Game, h: number) => { const r = g.x.s.rennen; if (!r || r.ende) return; const n = G.clamp(h, 0, 2) as 0 | 1 | 2; if (n !== r.hoehe) { r.hoehe = n; r.steig = r.T * .02; } };
export const gib = (g: Game, k: number) => { const r = g.x.s.rennen; if (r && !r.ende && !(r.stotter > 0)) r.schub = G.clamp(k, 0, 2) as 0 | 1 | 2; };
/** So fährt ein Kapitän, wenn niemand eingreift. Je mehr Können, desto öfter findet er die beste Höhe. */
export function kapitaenFaehrt(g: Game, koennen = -1) { const r = g.x.s.rennen; if (!r) return; const s = g.ships.find(x => x.id === r.ship), k = koennen >= 0 ? koennen : .25 + (s?.captain.skill ?? 30) / 180; let i = -1; while (!r.ende) { const f = feld(r.x); if (f !== i) { i = f; if (G.rnd(g) < k) { const w = r.wind[f].map((v, h) => v - (r.gefahr[f] === h ? .5 : 0)); lenke(g, w.indexOf(Math.max(...w))); } } gib(g, r.hitze > 78 ? 0 : r.hitze < 30 ? 2 : r.schub); if (r.schub === 2 && r.hitze > 90) gib(g, 1); rennSchritt(g, r.T / 150); } }
export function rennenEnde(g: Game): { titel: string; text: string; ok: boolean; geld: number; ruf: number } | null {
  const r = g.x.s.rennen; if (!r?.ende) return null; g.x.s.rennen = null; const s = g.ships.find(x => x.id === r.ship), { ok, km } = r.ende, knapp = km < r.km * .02; if (s) { s.cond = Math.max(8, s.cond - r.schaden); D.learn(g, s.captain, ok ? 2 : 1); s.wait = Math.max(s.wait, 4); s.captain.tired = Math.min(100, s.captain.tired + 4); }
  const geld = ok ? r.preis : -r.einsatz, ruf = ok ? 2.5 : -.5; G.pay(g, 'praemien', geld); if (ok) { G.addRep(g, ruf); g.x.s.siege++; G.erfahrung(g, 20 + G.stufenMass(g) * .12); } else g.rep = Math.max(0, g.rep + ruf); if (r.rival) { const q = g.rivals.find(x => x.id === r.rival); if (q) q.rel += ok ? -4 : 8; } const c = city(r.to); pop(g, [c.lon, c.lat], `${geld > 0 ? '+' : '−'}${de(Math.abs(geld))} M`, ok ? 'gold' : 'schlecht');
  const titel = ok ? knapp ? 'Um eine Nasenlänge!' : 'Gewonnen!' : knapp ? 'Hauchdünn verloren' : 'Verloren', W: Record<Gegner, [string, string]> = { zug: ['Der Bahndirektor nimmt den Hut ab.', 'Auf dem Bahnsteig wird gewinkt.'], rivale: ['Das Blaue Band weht an deinem Bug.', 'Das Blaue Band fährt mit den anderen heim.'], uhr: ['Das Serum kommt rechtzeitig an.', 'Ein Automobil bringt gerade noch Ersatz.'], dampfer: ['Die Schiffssirene grüßt neidlos.', 'Der Dampfer liegt schon am Kai.'], flugzeug: ['Der Pilot spendiert Kaffee.', 'Der Pilot putzt schon seine Brille.'], front: ['Hinter dir schließt sich der Himmel.', 'Die Front rüttelt euch gründlich durch.'] };
  const text = `${s?.design.name ?? 'Das Schiff'} ${ok ? 'liegt' : 'fehlen'} ${de(Math.max(1, km))} km ${ok ? 'vorn' : 'zum Sieg'}. ${W[r.art][ok ? 0 : 1]}`; G.note(g, `${titel} ${r.titel}, ${city(r.from).name} – ${c.name}.`, ok ? 'gut' : 'schlecht'); return { titel, text, ok, geld, ruf };
}

// ---------- Nächste Schritte ----------
export interface Schritt { text: string; act: string; id: string; tab?: boolean }
export function besteLinie(g: Game, s: Ship) { let b: G.Route | null = null, t = 0; for (const r of g.routes) { if (r.stops.some((c, i) => i > 0 && G.legProblem(g, s, r.stops[i - 1], c))) continue; const n = g.ships.filter(x => x.route === r.id).length, v = G.tripEstimate(g, s, r) / (1 + n * .8); if (v > t) { t = v; b = r; } } return b; }
export function nochEins(g: Game, hall: number): string | null { const h = g.halls.find(x => x.id === hall), l = g.ships.filter(s => !s.gebraucht).at(-1)?.design; if (!h || !l) return 'Baue erst ein Schiff im Konstruktionsbüro.'; return G.orderShip(g, hall, { ...l, mods: [...(l.mods ?? [])], name: G.starterDesign(g).name }); }
export function schritte(g: Game): Schritt[] {
  const a: Schritt[] = []; const frage = g.charters.find(brauchtWahl); if (frage) a.push({ text: `„${frage.title}“: Wohin als Nächstes?`, act: 'sonder', id: String(frage.id) }); const plan = plaene(g).find(({ p }) => !p.eigen && [p.a, p.b].some(c => G.portLevel(g, c) || g.x.reg.fuehrt[regionVon(c)?.id ?? ''] === DU)); if (plan && g.ships.length) a.push({ text: `${nameVon(plan.r.id)} plant ${city(plan.p.a).name} – ${city(plan.p.b).name}`, act: 'wett', id: 'P:' + plan.r.id }); const neu = g.charters.find(c => c.sonder && c.ship == null && g.ships.some(s => !G.charterProblem(g, s, c))); if (neu) a.push({ text: `Auftrag wartet: ${neu.title}`, act: 'auftraege', id: '' }); const kaputt = g.ships.find(s => s.schaden?.length && s.status === 'dock' && !s.repWartet); if (kaputt) a.push({ text: `${kaputt.design.name} ist beschädigt. In der Halle reparieren`, act: 'repair', id: String(kaputt.id) });
  a.unshift(...anlassSchritte(g));
  if (g.stats.shipsBuilt && wegOffen(g)) a.unshift({ text: 'Reisen, Fracht oder Entdeckung: Wähle deinen Weg', act: 'wege', id: '' });
  const fund = g.x.s.karte.funde.find(f => !g.ships.some(s => s.ziel?.id === 'f' + f.id) && g.ships.some(s => !planen(g, s, f.p, 'f' + f.id).fehler)); if (fund) a.push({ text: `${fund.name}: ein Schiff hinschicken`, act: 'fund', id: 'f' + fund.id }); const lehre = !g.x.s.zaehl.kurs && g.stats.trips > 6 && g.ships.find(s => s.status === 'fahrt'); if (lehre) a.push({ text: `Zieh die ${lehre.design.name} auf der Karte auf einen neuen Kurs`, act: 'kurs-zeigen', id: String(lehre.id) });
  const nurFracht = (s: Ship) => frachter(s) && !G.has(g, 'fracht'), ladung = g.charters.find(c => c.kind === 'fracht' && c.ship == null && g.ships.some(s => frachter(s) && s.route == null && !G.charterProblem(g, s, c))); if (ladung) a.push({ text: `Frachtauftrag wartet: ${ladung.title}`, act: 'auftraege', id: '' });
  const frei = g.ships.filter(s => s.route == null && s.charter == null && s.status !== 'werft' && !s.schaden?.length && !nurFracht(s))[0]; if (frei) { const r = besteLinie(g, frei); a.push(r ? { text: `${frei.design.name} fährt ohne Linie. Auf ${r.name} schicken`, act: 'schicken', id: `${frei.id}:${r.id}` } : { text: `${frei.design.name} wartet auf eine Linie`, act: 'tab', id: 'linien', tab: true }); }
  if (!g.research) { const t = TECHS.filter(t => G.techOpen(g, t.id)).sort((x, y) => G.techCost(g, x.id) - G.techCost(g, y.id))[0]; if (t) a.push({ text: `Forschung ruht. ${t.name} beginnen`, act: 'research', id: t.id }); }
  const h = g.halls.find(h => h.ready <= g.hour && !h.job && h.service == null), l = g.ships.filter(s => !s.gebraucht).at(-1)?.design; if (h) { if (!g.stats.shipsBuilt && !l) a.push({ text: 'Die Halle ist leer. Dein erstes Schiff entwerfen', act: 'office', id: String(h.id) }); else if (l && hallFits(h.type, l) && specs(l, G.buildTechs(g)).cost * 1.25 * G.shipCostK(g) < g.cash) a.push({ text: `Halle frei. Noch ein Schiff wie ${l.name} bauen`, act: 'nocheins', id: String(h.id) }); }
  const p = G.patente(g); if (p) a.push({ text: p > 1 ? `${p} Patente vergeben` : 'Ein Patent vergeben', act: 'tab', id: 'technik', tab: true }); if (D.openPolicies(g).length) a.push({ text: 'Eine Leitlinie wählen', act: 'tab', id: 'reederei', tab: true }); if (D.allCaptains(g).some(c => c.picks)) a.push({ text: 'Ein Kapitän kann ein Talent wählen', act: 'tab', id: 'mannschaft', tab: true }); if (startbar(g)) a.push({ text: 'Eine Expedition in die Arktis ausrüsten', act: 'exp', id: '' }); return a;
}
/** Merkt sich eine Entscheidung. Künftig handeln alle Kapitäne in diesem Fall ebenso. */
export const befehl = (g: Game, def: string, i: number | null) => { if (i === null) delete g.x.s.befehle[def]; else if (!CRISES.find(c => c.id === def)?.options[i]?.fly) g.x.s.befehle[def] = i; };

// ---------- Tagesablauf ----------
export function spannungTag(g: Game) {
  const s = g.x.s; for (const b of s.schub) if (b.bis <= g.hour) G.note(g, `${b.name} geht zu Ende.`); s.schub = s.schub.filter(b => b.bis > g.hour);
  if (g.hour >= s.lageAb && g.ships.length) { const y = G.yearOf(g), l = LAGEN.filter(l => (!l.from || y >= l.from) && l.id !== s.letzteLage), n = pick(g, l); s.letzteLage = n.id; schub(g, n.name, n.text, n.eff, n.tage, 'lage'); s.lageAb = g.hour + 24 * (n.tage + 60 + G.rnd(g) * 120); G.note(g, `${n.name}: ${n.text}`); }
  const v = s.vorhaben; if (v) { if (v.id === 'heil' && s.serie.lampen < 3) v.bis = 0; if (stand(g, v) >= v.ziel) { s.vorhaben = null; s.erfuellt++; s.wahlAb = g.hour + 24 * 12; G.note(g, `Ziel geschafft: ${vdef(v.id).titel}. Lohn: ${LOHN[v.lohn].text(g)}.`, 'gut'); LOHN[v.lohn].gib(g); const c = city(HOME); pop(g, [c.lon, c.lat], vdef(v.id).titel, 'gold'); } else if (g.hour > v.bis) { s.vorhaben = null; zaehle(g, 'verfehlt'); s.wahlAb = g.hour + 24 * 12; G.note(g, `Nicht geschafft: ${vdef(v.id).titel}. Ein neues Ziel kommt bald.`); } } else if (!s.wahl && g.hour >= s.wahlAb && g.ships.length && g.stats.trips > 1) vorschlagen(g);
  const a = s.angebot; if (a) { if (a.bereit && !s.rennen && flott(g, a.km).length) { /* Das Spiel zeigt jetzt den Start an */ } if (g.hour > a.bis) angebotWeg(g); } else if (!s.rennen && g.hour >= s.angebotAb && g.ships.some(x => x.cond > 42) && g.stats.trips > 3) anbieten(g);
}
