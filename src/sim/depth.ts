import { engineOf } from './design';
// Die tieferen Spielebenen: Kapitäne, Ausstattung, Hafenanlagen, Gunst, Rohstoffe, Werke, Konjunktur, Vertrauen, Rivalen, Umsteiger, Leitlinien
import { CAPTAINS, EINTRITT, HOME, RIVALS, city } from './data';
import { BAU_KRAFT, BAU_PREIS, BAU_STUFEN, BAU_UNTERHALT, BUILDINGS, ECON, MODULES, POLICIES, SLOTS, TALENTS, TRAITS, modK, type Good } from './extras';
import { specs } from './design';
import { anBord } from './durchgang';
import * as G from './game';
import { andrang, bodenK, neuerAnlass, type AnlassStand } from './anlass';
import { neueRegionen, type RegionStand } from './regionen';
import { neueSpannung, zaehle, type Spannung } from './spannung';
import { neuerHandel, type Handel } from './gebraucht';
import { neuesBuero, type Buero } from './ingenieure';
import type { Weg } from './wege';
import { nachfrageK, umschlag, wandelTag, type Wandel } from './wandel';
import { bauPreis, jeWare, market, materialNehmen, neuerMarkt, workIncome, type Markt } from './markt';
export * from './markt';
import { neueExpeditionen, type ExpStand } from './expedition';
import type { Captain, Game, Rival, Route, Ship } from './game';
const { clamp } = { clamp: (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)) };
export interface Wish { id: number; city: string; kind: 'linie' | 'gaeste' | 'anlage' | 'fracht'; to?: string; build?: string; need: number; got: number; until: number; favor: number; pay: number }
export interface Film { name: string; L: number; D: number; shape: string; engines: number; kw: number; tag: string; land: 'berge' | 'huegel' | 'meer'; hour: number; people: number; saved: number; place: string; cause: string; p: [number, number] }
/** Ein Ereignis für das kleine Fenster: Film (start, gewitter, feuer) am Ort p oder ein Bild */
export interface Szene extends Partial<Film> { art: 'taufe' | 'start' | 'gewitter' | 'feuer' | 'bild'; p: [number, number]; titel?: string; text?: string; bild?: string; leise?: boolean }
export const zeigen = (g: Game, s: Szene) => { g.x.szenen.push(s); if (g.x.szenen.length > 6) g.x.szenen.shift(); };
export const bauart = (g: Game, s: Ship) => ({ name: s.design.name, L: s.design.L, D: s.design.D, shape: s.design.shape, engines: s.design.engines, kw: engineOf(s.design).kw, tag: 'LZ ' + (Math.max(0, g.used.indexOf(s.design.name)) + 1), hour: clamp(g.hour % 24, 8, 18.4) });
/** Eine Hafenanlage. Während des Ausbaus auf die nächste Stufe arbeitet sie weiter. */
export interface Anlage { id: string; ready: number; /** fehlt in Stufe 1 */ stufe?: number; /** Stunde, in der die nächste Stufe fertig ist */ aus?: number; /** für den laufenden Bau */ gezahlt?: number }
export interface Depth {
  policies: string[]; crew: Captain[]; applicants: Captain[]; favor: Record<string, number>; build: Record<string, Anlage[]>; wishes: Wish[];
  price: Record<Good, number>; stock: Record<Good, number>; works: Record<string, number>; econ: { level: number; until: number }; trust: number; race: Record<string, number>; transfers: number;
  /** Wachstum und Art der Orte */ orte: Record<string, Wandel>;
  event: { id: string; ship?: number; rival?: string; city?: string; bis?: number } | null; later: { h: number; id: string; ship?: number; rival?: string; city?: string }[]; flags: Record<string, number>; nextEvent: number; film: Film | null; szenen: Szene[]; /** Erfahrung der Reederei */ xp: number; /** Stufen der Verfeinerungen und Meisterschaften */ skills: Record<string, number>; /** zählt Änderungen am Baum */ skillsN: number; /** Ziele, Glückssträhne, Wettfahrten */ s: Spannung; /** Gebrauchte Schiffe */ handel: Handel; /** Wettstreit um Regionen */ reg: RegionStand; /** Ingenieure mit Namen */ buero: Buero; /** Verbrauch, Einkaufspreise und Wirkung der Märkte */ markt: Markt; /** Gewählter Weg je Epoche */ wege: Record<number, Weg>;
  /** Expeditionen */ exp: ExpStand;
  /** Große Ereignisse: Feste, Ausbrüche, Streiks */ gross: AnlassStand;
}
export const newDepth = (): Depth => ({ policies: [], crew: [], applicants: [], favor: { [HOME]: 60 }, build: {}, wishes: [], price: { ...jeWare(1), helium: 1.1 }, stock: jeWare(0), works: {}, econ: { level: 2, until: 24 * 400 }, trust: 62, race: {}, transfers: 0, event: null, later: [], flags: {}, nextEvent: 24 * 50, film: null, szenen: [], xp: 0, skills: {}, skillsN: 0, s: neueSpannung(), handel: neuerHandel(), reg: neueRegionen(), buero: neuesBuero(), markt: neuerMarkt(), orte: {}, wege: {}, exp: neueExpeditionen(), gross: neuerAnlass() });
export const pol = (g: Game, id: string) => g.x.policies.includes(id);
export const openPolicies = (g: Game) => { for (let e = 0; e <= g.epoch; e++) if (!POLICIES.some(p => p.epoch === e && pol(g, p.id))) return POLICIES.filter(p => p.epoch === e); return []; };
export function choosePolicy(g: Game, id: string) { if (!openPolicies(g).some(p => p.id === id)) return 'Diese Leitlinie steht jetzt nicht zur Wahl.'; g.x.policies.push(id); G.note(g, `Neue Leitlinie: ${POLICIES.find(p => p.id === id)!.name}.`, 'gut'); return null; }

// ---------- Kapitäne ----------
export const trait = (c: Captain, t: string) => c.traits.includes(t);
export const traitDef = (id: string) => [...TRAITS, ...TALENTS].find(t => t.id === id)!;
export function newCaptain(g: Game, lo = 18, hi = 58): Captain {
  const taken = new Set([...g.ships.map(s => s.captain.name), ...g.x.crew.map(c => c.name), ...g.x.applicants.map(c => c.name)]), free = CAPTAINS.filter(n => !taken.has(n)); const f = CAPTAINS[Math.floor(G.rnd(g) * CAPTAINS.length)].split(' ')[0], n0 = Math.floor(G.rnd(g) * CAPTAINS.length), l = CAPTAINS.map((_, i) => CAPTAINS[(n0 + i) % CAPTAINS.length].split(' ')[1]).find(l => !taken.has(`${f} ${l}`)) ?? CAPTAINS[n0].split(' ')[1]; /* Kapitäne werden am Namen erkannt, keiner darf doppelt sein */
  const good = TRAITS.filter(t => !t.bad), bad = TRAITS.filter(t => t.bad), traits = [good[Math.floor(G.rnd(g) * good.length)].id]; if (G.rnd(g) < .4) traits.push(bad[Math.floor(G.rnd(g) * bad.length)].id); else if (G.rnd(g) < .3) { const t = good[Math.floor(G.rnd(g) * good.length)].id; if (!traits.includes(t)) traits.push(t); }
  const skill = Math.round(lo + G.rnd(g) * (hi - lo)); const name = free.length ? free[Math.floor(G.rnd(g) * free.length)] : `${f} ${l}`, alter = EINTRITT[CAPTAINS.findIndex(n => n.split(' ')[0] === name.split(' ')[0])]; return { name, skill, wage: Math.round((9 + skill * .16) * (traits.includes('teuer') ? 1.6 : 1)), traits, talents: [], tired: 0, picks: 0, born: Math.round(G.yearOf(g) - alter + 2 - G.rnd(g) * 4) };
}
export function learn(g: Game, c: Captain, v: number) { const k = v * (pol(g, 'schule') ? 2 : 1) * G.K(g, 'lernen') * (g.ships.some(s => trait(s.captain, 'lehrer')) ? 1.25 : 1), a = c.skill; c.skill = Math.min(100, a + k * Math.max(.02, Math.pow(1 - a / 104, 1.5))); for (const m of [40, 60, 80, 95]) if (a < m && c.skill >= m) { c.picks++; G.note(g, `${c.name} hat dazugelernt und kann ein Talent wählen.`, 'gut'); } }
export const talentChoice = (c: Captain) => { const h = [...c.name].reduce((a, x) => a + x.charCodeAt(0), 0); const free = TALENTS.filter(t => !c.talents.includes(t.id)); return [0, 3, 5].map(i => free[(h + i + c.talents.length) % free.length]).filter((t, i, a) => a.indexOf(t) === i); };
export function pickTalent(g: Game, name: string, id: string) { const c = allCaptains(g).find(x => x.name === name); if (!c || !c.picks || !talentChoice(c).some(t => t.id === id)) return; c.picks--; c.talents.push(id); c.wage += 2; }
export const allCaptains = (g: Game) => [...g.ships.map(s => s.captain), ...g.x.crew];
export function hireCaptain(g: Game, name: string) { const c = g.x.applicants.find(x => x.name === name); if (!c) return 'Dieser Bewerber ist nicht mehr da.'; const p = hirePrice(c); if (g.cash < p) return 'Dafür reicht das Geld nicht.'; G.pay(g, 'loehne', -p); g.x.applicants = g.x.applicants.filter(x => x !== c); g.x.crew.push(c); return null; }
export const hirePrice = (c: Captain) => Math.round((400 + c.skill * 45) / 100) * 100;
export function fireCaptain(g: Game, name: string) { g.x.crew = g.x.crew.filter(c => c.name !== name); for (const s of g.ships) if (s.abloese === name) delete s.abloese; }
/** Das Schiff, auf dem dieser Kapitän nach der nächsten Landung übernimmt */
export const vorgemerkt = (g: Game, name: string) => g.ships.find(s => s.abloese === name);
/** Kapitäne an Land, die noch keinem Schiff versprochen sind */
export const freieReserve = (g: Game) => g.x.crew.filter(c => !vorgemerkt(g, c.name));
/** Ein Schiff verliert seinen Kapitän: Erst kommt der vorgemerkte, dann die freie Reserve, sonst ein neuer */
export function nachruecken(g: Game, s: Ship) { const c = g.x.crew.find(c => c.name === s.abloese) ?? freieReserve(g)[0]; delete s.abloese; if (c) g.x.crew = g.x.crew.filter(x => x !== c); s.captain = c ?? newCaptain(g); }
/** Nach der Landung in einer Stadt geht der vorgemerkte Kapitän an Bord */
export function abloesen(g: Game, s: Ship) { const n = s.abloese, alt = s.captain.name; if (!n || s.status === 'fahrt') return; delete s.abloese; if (!swapCaptain(g, s, n)) G.note(g, `${n} löst ${alt} in ${city(s.at).name} auf ${s.design.name} ab.`); }
/** Am Boden wechselt der Kapitän sofort, während der Fahrt wird der Wechsel für die nächste Landung vorgemerkt */
export function swapCaptain(g: Game, s: Ship, name: string) { const c = g.x.crew.find(x => x.name === name); if (!c) return 'Nicht in der Reserve.'; const o = vorgemerkt(g, name); if (o && o !== s) return `${name} ist schon für die ${o.design.name} vorgemerkt.`; if (s.status === 'fahrt') { s.abloese = name; return null; } delete s.abloese; g.x.crew = g.x.crew.filter(x => x !== c); delete s.captain.gemeldet; g.x.crew.push(s.captain); s.captain = c; return null; }
export function tire(g: Game, s: Ship) { const c = s.captain; c.tired = Math.min(100, c.tired + .085 * (trait(c, 'ruhig') ? .65 : 1) * (trait(c, 'morgenmuffel') ? 1.5 : 1) * (pol(g, 'schule') ? .8 : 1) * G.K(g, 'ermuedung') * modK(s.design, 'ermuedung')); muedeMelden(g, s); }
/** Ab hier gilt ein Kapitän als müde und als erschöpft */
export const MUEDE = 65, ERSCHOEPFT = 85;
const ausgeruht = (g: Game) => freieReserve(g).filter(c => c.tired < 25).sort((a, b) => b.skill - a.skill);
/** In Friedrichshafen löst die Reserve von selbst ab, wenn das Schiff dort hinkommt */
export const abloesungBereit = (g: Game, s: Ship) => s.charter == null && !!g.routes.find(r => r.id === s.route)?.stops.includes(HOME) && ausgeruht(g).length > 0;
/** Kapitäne im Kommando, um die sich der Spieler selbst kümmern muss */
export const brauchtAbloesung = (g: Game, s: Ship) => s.captain.tired >= MUEDE && !s.abloese && !abloesungBereit(g, s);
/** Einmal Bescheid geben, wenn ein Kapitän müde wird, und noch einmal, wenn er erschöpft ist. Wer sich erholt hat, wird wieder gemeldet */
function muedeMelden(g: Game, s: Ship) {
  const c = s.captain, n = c.tired >= ERSCHOEPFT ? ERSCHOEPFT : c.tired >= MUEDE ? MUEDE : 0; if (c.tired < 50) delete c.gemeldet; if (!n || n <= (c.gemeldet ?? 0) || s.abloese) return; c.gemeldet = n;
  const rat = abloesungBereit(g, s) ? 'In Friedrichshafen steht Ablösung bereit.' : freieReserve(g).length ? 'In der Flotte kannst du die Ablösung wählen.' : 'Für die Ablösung fehlt ein Kapitän in der Reserve.';
  G.note(g, `${c.name} auf ${s.design.name} ist ${n === ERSCHOEPFT ? 'erschöpft, das Risiko für Zwischenfälle steigt' : 'müde'}. ${rat}`, 'schlecht', s.id);
}
/** Ein müder Kapitän macht Fehler */
export const tiredFactor = (c: Captain) => 1 + Math.max(0, c.tired - 60) / 80;
export function relieve(g: Game, s: Ship) { if (s.at !== HOME || s.captain.tired < MUEDE || s.charter != null || s.abloese) return; const c = ausgeruht(g)[0]; if (c) { const o = s.captain; swapCaptain(g, s, c.name); G.note(g, `${c.name} löst ${o.name} auf ${s.design.name} ab.`); } }

// ---------- Ausstattung und Werte eines Schiffs ----------
export const mod = (s: { design: { mods?: string[] } }, id: string) => !!s.design.mods?.includes(id);
const hasC = (s: Ship, t: string) => s.captain.traits.includes(t) || s.captain.talents.includes(t);
export const speedK = (g: Game, s: Ship) => G.K(g, 'tempo') * modK(s.design, 'tempo') * (G.linienTeil(g, s, 'wegmarken') ? 1.04 : 1) * (hasC(s, 'antreiber') ? 1.06 : 1) * (hasC(s, 'navigator') ? 1.05 : 1);
export const wearK = (g: Game, s: Ship) => G.K(g, 'verschleiss') * modK(s.design, 'verschleiss') * (hasC(s, 'antreiber') ? 1.15 : 1) * (hasC(s, 'tueftler') ? .8 : 1) * (hasC(s, 'pfleger') ? .85 : 1) * (mod(s, 'werkstatt') ? .75 : 1) * (pol(g, 'vorsicht') ? .85 : 1);
export const fuelK = (g: Game, s: Ship) => G.K(g, 'verbrauch') * modK(s.design, 'verbrauch') * (hasC(s, 'sparsam') ? .88 : 1) * (hasC(s, 'sparfahrt') ? .9 : 1) * (pol(g, 'leise') ? .6 : 1);
export const fareK = (g: Game, s: Ship) => G.K(g, 'fahrgeld') * modK(s.design, 'fahrgeld') * (hasC(s, 'gastgeber') ? 1.08 : 1) * (hasC(s, 'tafel') ? 1.06 : 1) * (mod(s, 'kueche') ? 1.09 : 1) * (mod(s, 'promenade') ? 1.14 : 1) * (pol(g, 'glanz') ? 1.1 : 1) * (pol(g, 'volk') ? .92 : 1);
export const mailK = (g: Game, s: Ship) => G.K(g, 'postgeld') * modK(s.design, 'postgeld') * (mod(s, 'funkpost') ? 1.3 : 1) * (pol(g, 'postreich') ? 1.2 : 1);
export const freightK = (g: Game, s: Ship) => G.K(g, 'fracht') * modK(s.design, 'fracht') * (mod(s, 'ladewinde') ? 1.1 : 1) * (pol(g, 'postreich') ? 1.2 : 1) * (pol(g, 'schwerlast') ? 1.6 : 1);
export const turnK = (g: Game, s: Ship) => G.K(g, 'abfertigung') * modK(s.design, 'abfertigung') * (G.linienTeil(g, s, 'fahrplan') ? .85 : 1) * (mod(s, 'ladewinde') ? .67 : 1) * (hasC(s, 'lotse') ? .75 : 1) * (1 - .1 * Math.max(0, bauStufe(g, s.at, 'nebel') - 1)) * (pol(g, 'takt') ? .8 : 1) * bodenK(g, s.at);
export const damageK = (g: Game, s: Ship, def: string) => G.K(g, 'schaden') * modK(s.design, 'schaden') * (def === 'sturm' ? G.K(g, 'sturm') * modK(s.design, 'sturm') : 1) * (hasC(s, 'ruhig') ? .8 : 1) * (pol(g, 'vorsicht') ? .8 : 1) * tiredFactor(s.captain) * (def === 'sturm' ? (hasC(s, 'wetterfuchs') ? .67 : 1) * (hasC(s, 'sturmflug') ? .75 : 1) : 1) * (def === 'motor' && mod(s, 'werkstatt') ? .4 : 1) * (def === 'nebel' ? (mod(s, 'echolot') ? .25 : 1) * (hasC(s, 'navigator') ? .7 : 1) * (built(g, s.to, 'nebel') ? .05 : 1) : 1) * (def === 'eis' && mod(s, 'heizung') ? .1 : 1);
/** Wahrscheinlichkeit, dass ein Blitz das Schiff in dieser Front in Brand setzt */
export function fireRisk(g: Game, s: Ship, power: number, option: 'fliegen' | 'durch' | 'umfahren' = 'durch') { if (s.design.gas !== 'H2') return 0; return .15 * G.K(g, 'brand') * modK(s.design, 'brand') * power * (option === 'umfahren' ? .06 : 1) * (mod(s, 'erdung') ? .3 : 1) * (mod(s, 'loesch') ? .5 : 1) * (mod(s, 'schutzgas') ? .2 : 1) * (hasC(s, 'wetterfuchs') ? .67 : 1) * (pol(g, 'wasserstoff') ? .5 : 1) * (1.25 - s.captain.skill / 200) * (1.3 - s.cond / 330) * (G.has(g, 'radar') ? .6 : 1); }
export const modSlots = (V: number) => 2 + Math.floor(Math.sqrt(V / 14000));

// ---------- Hafenanlagen, Gunst, Wünsche ----------
export const built = (g: Game, c: string, id: string) => !!g.x.build[c]?.some(b => b.id === id && b.ready <= g.hour);
/** Ausbaustufe einer fertigen Anlage, sonst 0 */
export const bauStufe = (g: Game, c: string, id: string) => { const l = g.x.build[c]; if (!l?.length) return 0; const b = l.find(b => b.id === id && b.ready <= g.hour); return b ? b.stufe ?? 1 : 0; };
/** Stärke der Wirkung: 0 ohne die Anlage, 1 in der ersten Stufe, danach mehr */
export const bauK = (g: Game, c: string, id: string) => BAU_KRAFT[bauStufe(g, c, id)];
export const favor = (g: Game, c: string) => g.x.favor[c] ?? 30;
export const addFavor = (g: Game, c: string, v: number) => { g.x.favor[c] = clamp(favor(g, c) + v * (v > 0 && pol(g, 'stadt') ? 1.5 : 1), 0, 100); };
export const anlageGrund = (g: Game, id: string, stufe = 1) => BUILDINGS.find(b => b.id === id)!.cost * BAU_PREIS[stufe - 1] * (pol(g, 'stadt') ? .75 : 1) * G.K(g, 'hafen');
export const buildCost = (g: Game, id: string, stufe = 1) => Math.round(bauPreis(g, anlageGrund(g, id, stufe), ECON[g.x.econ.level].p));
export function addBuilding(g: Game, c: string, id: string) { const b = BUILDINGS.find(x => x.id === id)!, l = G.portLevel(g, c), a = g.x.build[c] ??= []; if (!l) return 'Erst braucht die Stadt einen Landeplatz.'; if (b.heim && c !== HOME) return 'Das gibt es nur in Friedrichshafen.'; if (a.some(x => x.id === id)) return 'Das steht hier schon.'; if (a.length >= SLOTS[l]) return 'Kein Bauplatz frei. Baue den Hafen aus.'; if (b.req && !G.has(g, b.req)) return 'Dafür fehlt noch die Technik.'; const k = buildCost(g, id); if (g.cash < k) return 'Dafür reicht das Geld nicht.'; materialNehmen(g, anlageGrund(g, id)); G.pay(g, 'bau', -k); a.push({ id, ready: g.hour + b.days * 24, gezahlt: k }); return null; }
/** Baut eine fertige Anlage auf die nächste Stufe aus */
export function anlageAusbauen(g: Game, c: string, id: string) { const a = g.x.build[c]?.find(x => x.id === id), b = BUILDINGS.find(x => x.id === id)!; if (!a) return 'Diese Anlage gibt es hier nicht.'; if (a.ready > g.hour || a.aus) return 'Hier wird schon gebaut.'; const n = (a.stufe ?? 1) + 1; if (n > BAU_STUFEN) return 'Größer wird diese Anlage nicht.'; if (G.portLevel(g, c) < n) return `Dafür braucht der Ort erst ${n === 2 ? 'einen Ankermast' : 'einen Luftschiffhafen'}.`; const k = buildCost(g, id, n); if (g.cash < k) return 'Dafür reicht das Geld nicht.'; materialNehmen(g, anlageGrund(g, id, n)); G.pay(g, 'bau', -k); a.aus = g.hour + b.days * 24; a.gezahlt = k; return null; }
const wishText = (w: Wish) => w.kind === 'linie' ? `Eine Linie nach ${city(w.to!).name}` : w.kind === 'gaeste' ? `${w.need} Gäste herbringen oder abholen` : w.kind === 'fracht' ? `${w.need} t Fracht und Post umschlagen` : `${BUILDINGS.find(b => b.id === w.build)!.name} bauen`;
export { wishText };
function wishes(g: Game) {
  const x = g.x; for (const w of x.wishes.slice()) { if (w.kind === 'linie') w.got = g.routes.some(r => r.stops.includes(w.city) && r.stops.includes(w.to!) && r.trips > (r.seit ?? 0)) ? 1 : 0; if (w.kind === 'anlage') w.got = built(g, w.city, w.build!) ? 1 : 0;
    if (w.got >= w.need) { x.wishes = x.wishes.filter(o => o !== w); addFavor(g, w.city, w.favor); G.pay(g, 'praemien', w.pay); G.addRep(g, 1); G.erfahrung(g, 20); zaehle(g, 'wunsch'); G.note(g, `${city(w.city).name} dankt: „${wishText(w)}“ erfüllt. ${w.pay.toLocaleString('de-DE')} Mark und viel Gunst.`, 'gut'); } else if (w.until < g.hour) { x.wishes = x.wishes.filter(o => o !== w); addFavor(g, w.city, -w.favor * .6); G.note(g, `${city(w.city).name} ist enttäuscht: „${wishText(w)}“ blieb unerfüllt.`, 'schlecht'); } }
  if (!g.ships.length || x.wishes.length >= 4 || G.rnd(g) > .022) return; const ports = Object.keys(g.ports).filter(c => G.portLevel(g, c) && !x.wishes.some(w => w.city === c)); if (!ports.length) return; const c = ports[Math.floor(G.rnd(g) * ports.length)], y = G.yearOf(g), k = G.rnd(g), pay = (v: number) => Math.round(v * (1 + (y - 1900) * .06) / 500) * 500; const w: Wish = { id: g.nid++, city: c, kind: 'gaeste', need: Math.round((60 + g.epoch * 160 + G.rnd(g) * 120) / 10) * 10, got: 0, until: g.hour + 24 * 240, favor: 16, pay: pay(9000) };
  const reach = Math.max(...g.ships.map(s => G.shipSpecs(s).range)), others = Object.keys(g.ports).filter(o => o !== c && G.portLevel(g, o) && G.dist(o, c) < reach * .9 && !g.routes.some(r => r.stops.includes(o) && r.stops.includes(c))), miss = BUILDINGS.filter(b => (!b.req || G.has(g, b.req)) && b.cost < 100e3 && (!b.heim || c === HOME) && !x.build[c]?.some(o => o.id === b.id));
  if (k < .35 && others.length) Object.assign(w, { kind: 'linie', to: others[Math.floor(G.rnd(g) * others.length)], need: 1, favor: 22, pay: pay(14000) }); else if (k < .65 && miss.length && (x.build[c]?.length ?? 0) < SLOTS[G.portLevel(g, c)]) { const b = miss[Math.floor(G.rnd(g) * miss.length)]; Object.assign(w, { kind: 'anlage', build: b.id, need: 1, favor: 20, pay: Math.round(b.cost * .35 / 500) * 500 }); } else if (k < .8 && G.has(g, 'post')) Object.assign(w, { kind: 'fracht', need: 4 + g.epoch * 12, favor: 14, pay: pay(8000) });
  x.wishes.push(w); G.note(g, `Der Stadtrat von ${city(c).name} hat einen Wunsch: ${wishText(w)}.`);
}
/** Ein Ort dankt für die Gäste, die dort ein- oder aussteigen. Wer nur durchfährt, zählt nicht. */
export function served(g: Game, s: Ship) { const an = anBord(g, s), gaeste = (c: string) => an.reduce((a, x) => a + ((c === s.from ? x.von : x.nach) === c ? x.n : 0), 0); for (const c of [s.from, s.to]) { umschlag(g, c, gaeste(c), s.load.mail, s.load.freight); addFavor(g, c, .02 + gaeste(c) * .004 * (built(g, c, 'hotel') ? 1.6 : 1) * (built(g, c, 'garten') ? 1.25 : 1)); for (const w of g.x.wishes) if (w.city === c) { if (w.kind === 'gaeste') w.got += gaeste(c); if (w.kind === 'fracht') w.got += s.load.mail + s.load.freight; } } const gast = bauK(g, s.to, 'hotel') * 7 + bauK(g, s.to, 'garten') * 2; if (gast && gaeste(s.to)) G.pay(g, 'praemien', gaeste(s.to) * gast * G.wages(g)); if (built(g, s.to, 'dock')) s.cond = Math.min(100, s.cond + 1.6 * bauK(g, s.to, 'dock')); s.captain.tired = Math.max(0, s.captain.tired - 5 * bauK(g, s.to, 'heimstatt')); }

// ---------- Umsteiger ----------
/** Reisende über einen Umsteigeort: Zwei Linien, die sich an einer Fahrgasthalle treffen, füllen einander die Plätze */
export function transfers(g: Game, r: Route, a: string, b: string) {
  let n = 0; for (const [hub, end] of [[a, b], [b, a]]) { if (!built(g, hub, 'gasthalle')) continue; for (const q of g.routes) { if (q === r || !q.stops.includes(hub) || !g.ships.some(s => s.route === q.id)) continue; for (const c of new Set(q.stops)) if (c !== hub && c !== end && !r.stops.includes(c)) { const d = G.dist(end, c), way = G.dist(end, hub) + G.dist(hub, c); if (way < d * 1.9) n += .16 * Math.pow(Math.sqrt(city(end).pop * city(c).pop) / 160, .4) * clamp(d / 500, .3, 1.6); } } } return Math.min(n * (pol(g, 'netz') ? 2 : 1), 9) * G.saturation(g) * (.5 + g.rep / 100) * 3;
}
/** Alles, was die Nachfrage zwischen zwei Orten zusätzlich verändert */
export function demandK(g: Game, a: string, b: string) {
  const e = ECON[g.x.econ.level].d, f = .9 + (favor(g, a) + favor(g, b)) / 1000, tr = .5 + g.x.trust / 156, h = (c: string) => (1 + .08 * bauK(g, c, 'gasthalle')) * bahn(c) * (G.portLevel(g, c) > 3 ? 1.1 : 1), bahn = (c: string) => 1 + .06 * bauK(g, c, 'bahn'), alle = bahn(a) * bahn(b), zoll = G.dist(a, b) > 500 ? (1 + .12 * bauK(g, a, 'zoll')) * (1 + .12 * bauK(g, b, 'zoll')) : 1, m = G.dateOf(g).getUTCMonth(), warm = g.ships.some(s => mod(s, 'heizung') && g.routes.some(r => r.id === s.route && r.stops.includes(a) && r.stops.includes(b))), winter = Math.abs(city(a).lat) > 40 && [11, 0, 1].includes(m) && !warm ? .8 : m === 6 || m === 7 ? 1.1 : 1, he = g.ships.length && pol(g, 'heliumwelt') ? 1 + .15 * g.ships.filter(s => s.design.gas === 'He').length / g.ships.length : 1;
  const war = g.rivals.some(r => !r.owned && r.war > g.hour && r.links.some(l => l.includes(a) || l.includes(b))) ? .9 : 1, o = nachfrageK(g, a, b), x = andrang(g, a, b);
  return { pax: x.pax * o.pax * G.K(g, 'nachfrage') * e * f * tr * h(a) * h(b) * zoll * winter * he * war * (pol(g, 'volk') ? 1.2 : 1), mail: x.mail * o.mail * e * alle * (1 + .45 * bauK(g, a, 'postamt')) * (1 + .45 * bauK(g, b, 'postamt')), freight: x.freight * o.freight * e * alle * zoll * (1 + .5 * bauK(g, a, 'schuppen')) * (1 + .5 * bauK(g, b, 'schuppen')) * (1 + .4 * bauK(g, a, 'kuehlhaus')) * (1 + .4 * bauK(g, b, 'kuehlhaus')) };
}

// ---------- Rivalen ----------
const klein = (r: Rival) => !!RIVALS.find(x => x.id === r.id)?.klein;
const rname = (r: Rival) => RIVALS.find(x => x.id === r.id)!.name;
export const mood = (v: number) => v > 45 ? 'freundlich' : v > 12 ? 'umgänglich' : v > -20 ? 'kühl' : 'feindselig';
export const pactPrice = (g: Game, r: Rival) => Math.round((9000 + r.links.length * 9000) * (1.4 - r.rel / 100) * G.wages(g) / 1000) * 1000;
export function pact(g: Game, id: string) { const r = g.rivals.find(x => x.id === id)!, p = pactPrice(g, r); if (r.rel < 5) return `${rname(r)} verhandelt nicht mit dir. Verbessere erst das Verhältnis.`; if (g.cash < p) return 'Dafür reicht das Geld nicht.'; G.pay(g, 'praemien', -p); r.pact = g.hour + 24 * 730; r.war = 0; r.rel = Math.min(100, r.rel + 8); G.note(g, `Absprache mit ${rname(r)}: Zwei Jahre lang kommt ihr euch nicht in die Quere.`, 'gut'); return null; }
export function war(g: Game, id: string) { const r = g.rivals.find(x => x.id === id)!; if (r.war > g.hour) { r.war = 0; return null; } r.war = g.hour + 24 * 180; r.pact = 0; r.rel = Math.max(-100, r.rel - 45); G.note(g, `Preiskampf gegen ${rname(r)}. Das kostet dich Geld, aber sie noch mehr.`); return null; }
export function gift(g: Game, id: string) { const r = g.rivals.find(x => x.id === id)!, p = giftPrice(g); if (g.cash < p) return 'Dafür reicht das Geld nicht.'; G.pay(g, 'praemien', -p); r.rel = Math.min(100, r.rel + 14 * (pol(g, 'diplomat') ? 1.6 : 1)); return null; }
export const giftPrice = (g: Game) => Math.round(6000 * G.wages(g) * (1 + g.epoch * .6) / 500) * 500;
export const warCost = (g: Game, r: Rival) => (60 + r.links.length * 28) * G.wages(g);
function rivalry(g: Game) {
  const y = G.yearOf(g); for (const r of g.rivals) { if (r.owned || !r.links.length) continue; r.rel += ((pol(g, 'diplomat') ? 25 : 0) - r.rel) * .0012;
    if (r.war > g.hour) { G.pay(g, 'praemien', -warCost(g, r)); r.cash -= klein(r) ? 130 + r.links.length * 70 : 340 + r.links.length * 190; if (r.cash < -20000 && r.links.length > 1) { const l = r.links.pop()!; r.cash = 10000; G.note(g, `${rname(r)} gibt ${city(l[0]).name} – ${city(l[1]).name} auf.`, 'gut'); } if (r.war <= g.hour + 24) G.note(g, `Der Preiskampf gegen ${rname(r)} ist vorbei.`); }
    else if (r.pact < g.hour && r.rel < -25 && G.rnd(g) < .0012) { r.war = g.hour + 24 * 120; G.note(g, `${rname(r)} beginnt einen Preiskampf gegen dich!`, 'schlecht'); }
    if (G.rnd(g) < .00012) { g.x.trust = Math.max(5, g.x.trust - 14); r.cash = Math.max(-10000, r.cash - 90000); G.note(g, `Unglück bei ${rname(r)}: Ein Schiff ist verbrannt. Das Vertrauen in alle Luftschiffe sinkt.`, 'schlecht'); }
    if (y > 1920.5 && !klein(r) && !RIVALS.find(x => x.id === r.id)?.feld && !g.stats.marks.includes('atlantik') && !g.x.flags.atlantikRival) { g.x.race[r.id] = (g.x.race[r.id] ?? 0) + (.00016 + r.links.length * .00002) * (.7 + G.rnd(g) * .6); if (g.x.race[r.id] >= 1) { g.x.flags.atlantikRival = 1; const c = g.charters.find(c => c.kind === 'atlantik'); if (c) { c.pay = Math.round(c.pay * .4); c.rep = Math.round(c.rep * .5); c.title = 'Atlantiküberquerung'; } G.addRep(g, -4); G.note(g, `${rname(r)} hat als Erste den Atlantik überquert. Der Ruhm ist vergeben.`, 'schlecht'); } }
  }
}
/** Verdrängte Rivalen meiden Orte mit hoher Gunst für dich. Aus ihrer Heimatstadt vertreibt sie niemand */
export const rivalMay = (g: Game, r: Rival, a: string, b: string) => !(r.pact > g.hour && (G.portLevel(g, a) || G.portLevel(g, b))) && [a, b].every(c => favor(g, c) < 70 || !G.portLevel(g, c) || RIVALS.find(x => x.id === r.id)?.home === c);

/** Steuer auf den Jahresgewinn. Wer investiert, zahlt weniger. */
export const taxRate = (p: number) => clamp(.1 + Math.log10(Math.max(1, p / 1e5)) * .12, .08, .5);
// ---------- Tagesablauf ----------
export function depthDay(g: Game) {
  const x = g.x, d = G.dateOf(g); market(g); wishes(g); rivalry(g); wandelTag(g); G.pay(g, 'werke', workIncome(g)); G.pay(g, 'loehne', -x.crew.reduce((a, c) => a + c.wage * .7, 0) * G.wages(g)); G.pay(g, 'unterhalt', -Object.values(x.build).flat().reduce((a, b) => a + (b.ready <= g.hour ? BUILDINGS.find(q => q.id === b.id)!.upkeep * BAU_UNTERHALT[b.stufe ?? 1] : 0), 0) * G.wages(g));
  for (const [c, l] of Object.entries(x.build)) for (const b of l) if (b.aus && b.aus <= g.hour) { b.stufe = (b.stufe ?? 1) + 1; delete b.aus; delete b.gezahlt; G.note(g, `${BUILDINGS.find(q => q.id === b.id)!.name} in ${city(c).name}: Stufe ${b.stufe} ist fertig.`, 'gut'); }
  if (built(g, HOME, 'museum')) G.pay(g, 'praemien', (30 + g.rep * 1.6) * bauK(g, HOME, 'museum') * G.wages(g));
  for (const c of x.crew) c.tired = Math.max(0, c.tired - 3.2); for (const s of g.ships) if (s.status !== 'fahrt') s.captain.tired = Math.max(0, s.captain.tired - (s.status === 'werft' ? 3 : .9));
  if (d.getUTCDate() === 2 && d.getUTCMonth() === 0) for (const c of allCaptains(g)) if (G.yearOf(g) - c.born > 61 + G.rnd(g) * 5) { const s = g.ships.find(s => s.captain === c); x.crew = x.crew.filter(o => o !== c); const v = vorgemerkt(g, c.name); if (v) delete v.abloese; if (s) nachruecken(g, s); G.addRep(g, 1); G.note(g, `${c.name} geht in den Ruhestand${s ? `. ${s.captain.name} übernimmt die ${s.design.name}` : ''}.`); }
  if (d.getUTCDate() === 3 && d.getUTCMonth() === 0) { const p = g.books.slice(-12).reduce((a, b) => a + Object.values(b.book).reduce((q, v) => q + v, 0), 0); if (p > 20000) { const t = p * taxRate(p); G.pay(g, 'steuern', -t); G.note(g, `Steuerbescheid: ${Math.round(t).toLocaleString('de-DE')} Mark, das sind ${Math.round(taxRate(p) * 100)} % des Jahresgewinns.`); } }
  const cap = 72 + 24 * (g.ships.length ? g.ships.filter(s => s.design.gas === 'He' || mod(s, 'schutzgas')).length / g.ships.length : 0) + g.ships.filter(s => s.captain.talents.includes('vorbild')).length; if (x.trust < cap) x.trust = Math.min(cap, x.trust + .02 * G.K(g, 'vertrauen') * (1 + .4 * bauK(g, HOME, 'museum')) * (pol(g, 'vorsicht') ? 2 : 1) * (g.ships.some(s => s.captain.talents.includes('vorbild')) ? 1.4 : 1)); else x.trust -= .01;
  if (d.getUTCDate() === 1 && d.getUTCMonth() % 2 === 0) { x.applicants = []; const n = 2 + Math.floor(G.rnd(g) * 2); for (let i = 0; i < n; i++) x.applicants.push(newCaptain(g, 15 + g.epoch * 4, 50 + g.epoch * 6)); }
  x.transfers = 0; for (const r of g.routes) for (let i = 1; i < r.stops.length; i++) x.transfers += transfers(g, r, r.stops[i - 1], r.stops[i]);
  for (const c of Object.keys(x.favor)) if (c !== HOME && x.favor[c] > 40 && !g.routes.some(r => r.stops.includes(c))) x.favor[c] -= .03;
}
export { specs, MODULES };
