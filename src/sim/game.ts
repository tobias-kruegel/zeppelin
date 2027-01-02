// Spielzustand und Regeln. Alles liegt in einem einfachen JSON-Objekt, der Zeittakt ist eine Stunde.
import { canComeHome, refitDay, startRefit } from './refit';
import { geoDistance, geoInterpolate } from 'd3-geo';
import { istRund, strecken } from './rundkurs';
import { CABINS, CITIES, CRISES, EPOCHS, HALLS, HOME, PHASES, PORTS, RIVALS, SHIP_NAMES, STRAFF, TECHS, city, tech, type CrisisDef } from './data';
import * as D from './depth';
import * as B from './baum';
import { afterFire, eventDay } from './events';
import { HALLENTEILE, LINIENTEILE, modK } from './extras';
import * as H from './gebraucht';
import * as I from './ingenieure';
import * as S from './spannung';
import * as Karte from './karte';
import { gewittertage, ortszeit } from './klima';
import { fahrtMerken, type Fahrt } from './auslastung';
import * as W from './durchgang';
import * as O from './sonder';
import * as R from './regionen';
import * as A from './anlass';
import * as Wege from './wege';
import * as Exp from './expedition';
import { freieFarbe } from './linienfarben';
import { balance, cabinOf, engineOf, hallFits, specs, type Design, type Specs } from './design';

export interface Captain { name: string; skill: number; wage: number; traits: string[]; talents: string[]; /** Müdigkeit 0 bis 100 */ tired: number; /** schon gemeldete Müdigkeit, damit jeder Hinweis nur einmal kommt */ gemeldet?: number; /** offene Talentwahlen */ picks: number; born: number }
export interface Ship { /** vorgemerkter Umbau ohne Nachrüsten neuer Technik */ planOhneTechnik?: boolean; /** Verbrauch der Fahrten, geglättet über zwei Monate */ verbrauch?: D.Fahrtbuch; id: number; design: Design; techs: string[]; built: number; cond: number; status: 'dock' | 'fahrt' | 'werft'; at: string; route: number | null; leg: number; dir: 1 | -1; from: string; to: string; km: number; done: number; wait: number; /** Stunden der laufenden Versorgung nach der Landung, fehlt beim Warten aus anderen Gründen */ versorgung?: number; captain: Captain; /** Name des Kapitäns, der nach der nächsten Landung übernimmt */ abloese?: string; auto: 'fragen' | 'vorsicht' | 'zuegig'; load: { pax: number; mail: number; freight: number }; /** Gäste an Bord nach Ziel, zusammen load.pax */ gaeste?: W.Gruppe[]; late: number; /** von Hand gezogener Kurs */ bahn?: [number, number][]; /** Punkte, durch die der gezogene Kurs führt */ via?: [number, number][]; /** Mehrweg durch gezogene Kurse und was sein Kraftstoff gekostet hat */ mehr?: { km: number; geld: number }; /** Fund oder Gegend auf dem Weg, km ab Start */ ziel?: { id: string; km: number }; earned: number; trips: number; calm: number; charter: number | null; overhaulAt: number; hoursTotal: number; /** vorgemerkter Umbau */ plan?: Design | null; /** aus zweiter Hand */ gebraucht?: boolean; /** offene Schäden, damit fährt es nicht */ schaden?: string[]; /** Reparatur bestellt, wartet auf eine Halle */ repWartet?: boolean; /** übrige Manntage der Reparatur */ arbeit?: number; /** Auf dieser Fahrt wird Wein aus dem Lager ausgeschenkt */ wein?: boolean; /** Auslastung der letzten Linienfahrten */ voll?: Fahrt[] }
export interface Hall { id: number; type: string; ready: number; job: Job | null; service: number | null; refit?: Refit | null; /** Einrichtung der Halle */ teile?: { id: string; ready: number; gezahlt?: number }[]; /** laufender Bau: vorherige Größe oder null beim Neubau */ bau?: { alt: string | null; gezahlt: number }; /** laufende Überholung oder Reparatur und der Zustand zu Beginn */ wartung?: { ship: number; gezahlt: number; von: number; rep: boolean } }
export interface Refit { ship: number; design: Design; techs: string[]; done: number; work: number; gezahlt?: number }
export interface Job { design: Design; techs: string[]; done: number; work: number; rush: boolean; paid: number; /** bisher gezahlte Mark */ gezahlt?: number }
export interface Route { id: number; name: string; stops: string[]; price: number; wait: Record<string, { pax: number; mail: number; freight: number }>; earned: number; trips: number; /** Ausbau der Linie */ teile?: string[]; /** Fahrten bis zur letzten Änderung der Strecke */ seit?: number; /** Platz in LINIENFARBEN */ farbe?: number; /** Auf der Karte ausgeblendet */ versteckt?: boolean }
export interface Port { level: number; next: number; ready: number; /** für den laufenden Ausbau */ gezahlt?: number }
export interface Storm { id: number; lat: number; lon: number; r: number; power: number; /** Zug in Grad je 6 Stunden */ vx: number; vy: number; until: number; born?: number; /** gehört zu einem Messauftrag und zieht langsam */ mess?: boolean }
export interface Crisis { id: number; def: string; ship: number; storm?: number }
export interface Charter { id: number; kind: 'auftrag' | 'fracht' | 'atlantik' | 'weltfahrt' | 'pol' | 'schau'; title: string; text: string; stops: string[]; needKm: number; pay: number; rep: number; until: number; ship: number | null; step: number; minT: number; /** Eilfracht: Tage ab Zusage */ frist?: number; bis?: number; /** zerbrechlich */ zart?: boolean; /** Zustand des Schiffs beim Beladen */ start?: number; /** Sonderauftrag mit eigener Aufgabe */ sonder?: O.Sonder }
export interface Rival { id: string; cash: number; ships: number; links: [string, string][]; owned: boolean; /** Verhältnis zu dir, -100 bis 100 */ rel: number; war: number; pact: number; /** angekündigte Linie */ plan?: R.LinienPlan }
export interface Note { h: number; text: string; tone: 'gut' | 'schlecht' | 'info'; /** Schiff, dessen Kapitän gemeint ist: Ein Klick führt zu ihm */ kapitaen?: number }
export type Book = Record<'fahrten' | 'gas' | 'loehne' | 'unterhalt' | 'bau' | 'schiffe' | 'zinsen' | 'forschung' | 'praemien' | 'markt' | 'werke' | 'steuern', number>;
export interface Game {
  v: 5; x: D.Depth; seed: number; hour: number; cash: number; loan: number; rep: number; techs: string[]; research: { id: string; pts: number; /** Gehälter seit Beginn */ kosten?: number } | null; engineers: number; meteo: number;
  halls: Hall[]; ships: Ship[]; routes: Route[]; /** Linien, die ausgeblendet waren, bevor die Karte nur eine zeigte */ linienVorher?: number[]; ports: Record<string, Port>; storms: Storm[]; crises: Crisis[]; charters: Charter[]; rivals: Rival[]; notes: Note[]; nid: number;
  stats: { pax: number; mail: number; freight: number; trips: number; lost: number; maxLeg: number; maxV: number; marks: string[]; shipsBuilt: number }; epoch: number; goalsDone: string[]; month: Book; books: { m: string; book: Book; cash: number }[]; used: string[]; broke: number; over: boolean; lastTrial: number; /** Fahrgäste der letzten zwölf Monate, geglättet */ flow: number;
}
export const START = Date.UTC(1900, 2, 1);
export const dateOf = (g: Game) => new Date(START + g.hour * 3600e3);
export const yearOf = (g: Game) => { const d = dateOf(g); return d.getUTCFullYear() + (d.getUTCMonth() + d.getUTCDate() / 31) / 12; };
const emptyBook = (): Book => ({ fahrten: 0, gas: 0, loehne: 0, unterhalt: 0, bau: 0, schiffe: 0, zinsen: 0, forschung: 0, praemien: 0, markt: 0, werke: 0, steuern: 0 });
export function rnd(g: Game) { g.seed = g.seed + 0x6D2B79F5 | 0; let t = Math.imul(g.seed ^ g.seed >>> 15, 1 | g.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const pick = <T>(g: Game, a: readonly T[]) => a[Math.floor(rnd(g) * a.length)];
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const dist = (a: string, b: string) => { const p = city(a), q = city(b); return geoDistance([p.lon, p.lat], [q.lon, q.lat]) * 6371; };
export const has = (g: Game, t: string) => g.techs.includes(t);
export const note = (g: Game, text: string, tone: Note['tone'] = 'info', kapitaen?: number) => { g.notes.unshift({ h: g.hour, text, tone, ...(kapitaen === undefined ? {} : { kapitaen }) }); g.notes.length = Math.min(g.notes.length, 60); };
/** Ruf wächst immer langsamer, je höher er für die Epoche schon ist */
export const addRep = (g: Game, v: number) => { g.rep = clamp(g.rep + (v > 0 ? v * Math.max(.04, 1 - g.rep / (46 + g.epoch * 11)) : v), 0, 100); };
export const pay = (g: Game, k: keyof Book, v: number) => { g.cash += v; g.month[k] += v; };
export const shipSpecs = (() => { const m = new WeakMap<Design, Specs>(); return (s: { design: Design; techs: string[] }) => { let x = m.get(s.design); if (!x) m.set(s.design, x = specs(s.design, s.techs)); return x; }; })();
/** Techniken und Leitlinien, die in einen Entwurf einfließen */
export const buildTechs = (g: Game) => [...g.techs, ...(D.pol(g, 'entdecker') ? ['entdecker'] : []), ...B.marken(g.x.skills).filter(B.inSchiff)];
// ---------- Fähigkeitenbaum ----------
const FAKTOR = new WeakMap<Game, { n: string; k: Map<B.Eff, number> }>();
/** Faktor einer Wirkung aus Technik, Verfeinerungen und Meisterschaften */
export function K(g: Game, e: B.Eff) { const n = g.techs.length + ':' + g.x.skillsN; let c = FAKTOR.get(g); if (!c || c.n !== n) FAKTOR.set(g, c = { n, k: new Map() }); let v = c.k.get(e); if (v === undefined) c.k.set(e, v = B.faktor([...g.techs, ...B.marken(g.x.skills)], e) * Wege.belohnungK(g, e)); if (g.x.buero.leute.length) v *= I.gabenK(g, e); v *= R.vorteilK(g, e); return g.x.s.schub.length ? v * S.schubK(g, e) : v; }
export const stufe = (g: Game) => B.stufeVon(g.x.xp);
/** Erfahrung zwischen dieser und der nächsten Stufe */
export const stufenMass = (g: Game) => B.xpFuer(stufe(g) + 1) - B.xpFuer(stufe(g));
export const rang = (g: Game, id: string) => g.x.skills[id] ?? 0;
const ausgegeben = (g: Game) => Object.entries(g.x.skills).reduce((a, [id, n]) => a + (id.startsWith('m_') ? B.MEISTER_PREIS : n), 0);
export const patente = (g: Game) => Math.max(0, stufe(g) - ausgegeben(g));
export function erfahrung(g: Game, v: number) { const a = stufe(g); g.x.xp += v; const b = stufe(g); if (b > a) note(g, `Stufe ${b} erreicht: ${b - a > 1 ? `${b - a} neue Patente` : 'Ein neues Patent'} für den Fähigkeitenbaum.`, 'gut'); }
export function skillProblem(g: Game, id: string): string | null {
  const s = B.SKILLS.find(x => x.id === id), m = B.MASTERS.find(x => x.id === id);
  if (s) { if (rang(g, id) >= B.STUFEN) return 'Ganz ausgebaut.'; if (!has(g, s.at)) return `Erst: ${tech(s.at).name}.`; if (!patente(g)) return 'Dafür fehlt ein Patent.'; return null; }
  if (!m) return 'Unbekannt.'; if (rang(g, id)) return 'Diese Meisterschaft hast du.'; const o = B.MASTERS.find(x => x.branch === m.branch && x.id !== id)!; if (rang(g, o.id)) return `Du hast dich für „${o.name}“ entschieden.`;
  const f = meisterStand(g, m.branch); if (f.technik < B.MEISTER_TECHNIK || f.stufen < B.MEISTER_STUFEN) return `Nötig sind ${B.MEISTER_TECHNIK} Techniken und ${B.MEISTER_STUFEN} Verfeinerungsstufen in diesem Ast.`; if (patente(g) < B.MEISTER_PREIS) return `Dafür brauchst du ${B.MEISTER_PREIS} Patente.`; return null;
}
export const meisterStand = (g: Game, b: string) => ({ technik: TECHS.filter(t => t.branch === b && has(g, t.id)).length, stufen: B.SKILLS.filter(s => s.branch === b).reduce((a, s) => a + rang(g, s.id), 0) });
export function lernen(g: Game, id: string) { const p = skillProblem(g, id); if (p) return p; g.x.skills[id] = rang(g, id) + 1; g.x.skillsN++; note(g, id.startsWith('m_') ? `Meisterschaft: ${B.MASTERS.find(m => m.id === id)!.name}.` : `${B.SKILLS.find(s => s.id === id)!.name} auf Stufe ${rang(g, id)}.`, 'gut'); return null; }
export const umlernPreis = (g: Game) => Math.round(ausgegeben(g) * 4000 * wages(g) / 1000) * 1000;
/** Alle Patente kommen zurück. Schiffe behalten, was in ihnen verbaut ist. */
export function umlernen(g: Game) { const p = umlernPreis(g); if (!ausgegeben(g)) return 'Es ist noch kein Patent vergeben.'; if (g.cash < p) return 'Dafür reicht das Geld nicht.'; pay(g, 'forschung', -p); g.x.skills = {}; g.x.skillsN++; note(g, 'Alle Patente sind wieder frei.', 'gut'); return null; }
/** Nachlass auf Schiffe aus Motorenwerk und Leitlinie */
export const shipCostK = (g: Game) => (1 - .05 * (g.x.works.motoren ?? 0)) * (D.pol(g, 'werftwelt') ? .8 : 1) * K(g, 'preis');

const neuerRivale = (r: typeof RIVALS[number]): Rival => ({ id: r.id, cash: r.klein ? 18e3 : 70e3, ships: 0, links: [], owned: false, rel: 0, war: 0, pact: 0 });
export function newGame(seed = 1900): Game {
  const g: Game = { v: 5, x: D.newDepth(), seed, hour: 6, cash: 620e3, loan: 0, rep: 8, techs: [], research: null, engineers: 3, meteo: 0, halls: [{ id: 1, type: 'holz', ready: 0, job: null, service: null }], ships: [], routes: [], ports: { [HOME]: { level: 1, next: 0, ready: 0 } }, storms: [], crises: [], charters: [], rivals: RIVALS.map(neuerRivale), notes: [], nid: 10,
    stats: { pax: 0, mail: 0, freight: 0, trips: 0, lost: 0, maxLeg: 0, maxV: 0, marks: [], shipsBuilt: 0 }, epoch: 0, goalsDone: [], month: emptyBook(), books: [], used: [], broke: 0, over: false, lastTrial: -1e9, flow: 0 };
  for (let i = 0; i < 3; i++) g.x.applicants.push(D.newCaptain(g)); H.handelEroeffnen(g); I.bueroEroeffnen(g); note(g, 'Ein Graf, eine Holzhalle und 620.000 Mark: Deine Reederei ist gegründet.', 'gut'); return g;
}
/** Ältere Spielstände: Was gerade läuft, wird im Verhältnis k kürzer. Bis Fassung 2 galt noch das alte Tempo, in Fassung 3 war es dreimal langsamer, in Fassung 4 viermal */
function straffen(g: Game, k: number) {
  const rest = (t: number) => t > g.hour ? g.hour + Math.ceil((t - g.hour) / k) : t, kurz = (x: { ready: number; aus?: number }) => { x.ready = rest(x.ready); if (x.aus) x.aus = rest(x.aus); };
  for (const h of g.halls) { kurz(h); h.teile?.forEach(kurz); if (h.job) h.job.work /= k; if (h.refit) h.refit.work /= k; } Object.values(g.ports).forEach(kurz); Object.values(g.x.build).flat().forEach(kurz); for (const s of g.ships) if (s.arbeit) s.arbeit /= k;
  if (g.research) g.research.pts /= k; if (g.x.flags.vorarbeit) g.x.flags.vorarbeit /= k;
}
/** Hebt alte Spielstände auf den heutigen Aufbau */
export function migrate(o: any): Game { if (!o || !Array.isArray(o.ships)) throw new Error('Kein Spielstand'); const g = o as Game, alt = o.x?.xp === undefined, ohneWege = !o.x?.wege; if (!g.x) g.x = D.newDepth(); else g.x = { ...D.newDepth(), ...g.x, szenen: [] }; if (ohneWege) Wege.ausAlterZeit(g); if (!g.x.buero.bewerber.length && !g.x.buero.neuAb) I.bueroEroeffnen(g); D.marktErgaenzen(g); g.x.s = { ...S.neueSpannung(), ...g.x.s, pops: [], wechsel: [], rennen: null }; if (g.x.s.wahlAb < g.hour - 24 * 60 && !g.x.s.vorhaben && !g.x.s.wahl) g.x.s.wahlAb = g.hour; const v = (o.v ?? 1) as number; if (v < 5) straffen(g, STRAFF / (v < 3 ? 1 : v)); g.v = 5; for (const s of g.storms ?? []) if (Math.abs(s.vx) < 1.18 && !s.mess) { Object.assign(s, sturmZug(s.lat, 22 + (s.id * 7) % 23, 0)); s.until = Math.min(s.until, g.hour + 168); } /* Früher zogen Gewitter tagelang über die Karte. Was noch unterwegs ist, löst sich nach und nach auf */ for (const s of g.storms ?? []) if (!s.mess) s.until = Math.min(s.until, g.hour + 12 + s.id % 30); if (alt) g.x.xp = Math.round(g.stats.trips * .2 + g.stats.pax / 400 + g.stats.shipsBuilt * 40 + g.techs.length * 25 + g.goalsDone.length * 60); for (const r of g.routes) r.farbe ??= freieFarbe(g.routes); /* Der kleine Gegner gehört in die ersten Jahre, später käme er zu spät. Die Reedereien ferner Regionen kommen immer dazu */ for (const d of RIVALS) if (!g.rivals.some(r => r.id === d.id) && (d.feld || yearOf(g) < d.from + 9)) g.rivals.push(neuerRivale(d)); for (const r of g.rivals) { r.rel ??= 0; r.war ??= 0; r.pact ??= 0; } for (const b of [g.month, ...g.books.map(b => b.book)]) { b.markt ??= 0; b.werke ??= 0; b.steuern ??= 0; } for (const c of [...g.ships.map(s => s.captain), ...g.x.crew]) if (!c.traits) { const n = D.newCaptain(g); c.traits = n.traits; c.talents = []; c.tired = 0; c.born = n.born; c.picks = [40, 60, 80, 95].filter(m => c.skill >= m).length; } if (g.research && g.research.kosten === undefined) g.research.kosten = Math.round(g.research.pts / Math.max(1, tempo(g, g.research.id)) * I.tageskosten(g).summe); return g; }
export const starterDesign = (g: Game): Design => { const free = SHIP_NAMES.filter(n => !g.used.includes(n)); return balance({ name: free[0] ?? 'Luftschiff ' + (g.stats.shipsBuilt + 1), L: 128, D: 12.4, shape: 'zyl', frame: 'alu', gas: 'H2', engine: 'e30', engines: 2, cabin: 'offen', pax: 0, mail: 0, freight: 0, fuel: 0 }, g.techs, 260); };

// ---------- Werft ----------
export function orderShip(g: Game, hallId: number, d: Design): string | null {
  const h = g.halls.find(x => x.id === hallId); if (!h) return 'Diese Halle gibt es nicht.';
  if (h.ready > g.hour) return 'Die Halle ist noch im Bau.'; if (h.job || h.service != null) return 'Die Halle ist belegt.'; if (!hallFits(h.type, d)) return 'Das Schiff passt nicht in diese Halle.';
  const T = buildTechs(g), s = specs(d, T); if (s.problems.length) return s.problems[0]; const down = s.cost * .3 * shipCostK(g) * hallenPreis(g, h); if (g.cash < down) return 'Für die Anzahlung fehlt Geld.';
  pay(g, 'schiffe', -down); h.job = { design: { ...d }, techs: T, done: 0, work: s.work, rush: false, paid: .3, gezahlt: down }; g.used.push(d.name); note(g, `Kiellegung: ${d.name}, ${Math.round(s.V).toLocaleString('de-DE')} m³.`, 'gut'); return null;
}
/** Was der Bau bisher gekostet hat. Ältere Spielstände haben nicht mitgezählt, dort gilt der übliche Preis. */
export const bauGezahlt = (g: Game, h: Hall, j: Job) => j.gezahlt ?? shipSpecs(j).cost * shipCostK(g) * hallenPreis(g, h) * (.3 + .7 * j.done);
export function phaseOf(p: number) { let a = 0; for (const f of PHASES) { if (p < a + f.share || f === PHASES[PHASES.length - 1]) return { phase: f, t: clamp((p - a) / f.share, 0, 1) }; a += f.share; } return { phase: PHASES[0], t: 0 }; }
export const hallType = (h: Hall) => HALLS.find(t => t.id === h.type)!;
/** Preise ohne Markt. Was gezahlt wird, hängt zusätzlich an Zement, Stahl und Holz */
export const halleGrund = (g: Game, t: { cost: number }) => t.cost * K(g, 'hallen'), hafenGrund = (g: Game, p: { cost: number }) => p.cost * K(g, 'hafen');
export const hallCost = (g: Game, t: { cost: number }) => Math.round(D.bauPreis(g, halleGrund(g, t))), portCost = (g: Game, p: { cost: number }) => Math.round(D.bauPreis(g, hafenGrund(g, p)));
export function buildHall(g: Game, type: string): string | null { const t = HALLS.find(x => x.id === type)!; if (t.req && !has(g, t.req)) return 'Dafür fehlt noch die Technik.'; if (g.halls.length >= 6) return 'Am See ist kein Platz für eine weitere Halle.'; if (g.cash < hallCost(g, t)) return 'Dafür reicht das Geld nicht.'; const preis = hallCost(g, t); D.materialNehmen(g, halleGrund(g, t)); pay(g, 'bau', -preis); g.halls.push({ id: g.nid++, type, ready: g.hour + t.days * 24, job: null, service: null, bau: { alt: null, gezahlt: preis } }); note(g, `${t.name} in Auftrag gegeben. Fertig in ${t.days} Tagen.`); return null; }
export function buildPort(g: Game, id: string): string | null { const p = g.ports[id] ?? { level: 0, next: 0, ready: 0 }; if (p.ready > g.hour) return 'Hier wird schon gebaut.'; const n = PORTS[p.level + 1]; if (!n) return 'Mehr geht hier nicht.'; if (n.req && !has(g, n.req)) return 'Dafür fehlt noch die Technik.'; if (g.cash < portCost(g, n)) return 'Dafür reicht das Geld nicht.'; const k = portCost(g, n); D.materialNehmen(g, hafenGrund(g, n)); pay(g, 'bau', -k); g.ports[id] = { ...p, next: p.level + 1, ready: g.hour + n.days * 24, gezahlt: k }; note(g, `${n.name} in ${city(id).name} im Bau, fertig in ${n.days} Tagen.`); return null; }
/** Einrichtung, die in dieser Halle schon arbeitet */
export const hallenTeil = (g: Game, h: Hall, id: string) => !!h.teile?.some(t => t.id === id && t.ready <= g.hour);
/** Nachlass auf Schiffe, die in dieser Halle entstehen */
export const hallenPreis = (g: Game, h: Hall) => hallenTeil(g, h, 'zeichensaal') ? .95 : 1;
export const hallenTeilPreis = (g: Game, h: Hall, id: string) => Math.round(halleGrund(g, hallType(h)) * HALLENTEILE.find(t => t.id === id)!.k / 500) * 500;
export function halleEinrichten(g: Game, hallId: number, id: string): string | null { const h = g.halls.find(x => x.id === hallId), t = HALLENTEILE.find(x => x.id === id); if (!h || !t) return 'Diese Halle gibt es nicht.'; if (h.ready > g.hour) return 'Die Halle ist noch im Bau.'; if (h.teile?.some(x => x.id === id)) return 'Das hat diese Halle schon.'; if (t.req && !has(g, t.req)) return 'Dafür fehlt noch die Technik.'; const p = hallenTeilPreis(g, h, id); if (g.cash < p) return 'Dafür reicht das Geld nicht.'; pay(g, 'bau', -p); (h.teile ??= []).push({ id, ready: g.hour + t.days * 24, gezahlt: p }); note(g, `${t.name} für die ${hallType(h).name} bestellt. Fertig in ${t.days} Tagen.`); return null; }
/** Die nächstgrößere Halle an derselben Stelle. Die alte wird angerechnet, ihre Einrichtung zieht um. */
export const groessereHalle = (h: Hall) => HALLS[HALLS.findIndex(t => t.id === h.type) + 1] ?? null;
export const vergroessernGrund = (g: Game, h: Hall) => { const n = groessereHalle(h); return n ? halleGrund(g, n) - halleGrund(g, hallType(h)) * .6 : 0; };
export const vergroessernPreis = (g: Game, h: Hall) => Math.round(D.bauPreis(g, vergroessernGrund(g, h)) / 1000) * 1000;
export function halleVergroessern(g: Game, hallId: number): string | null { const h = g.halls.find(x => x.id === hallId); if (!h) return 'Diese Halle gibt es nicht.'; const n = groessereHalle(h); if (!n) return 'Größer geht es nicht.'; if (h.ready > g.hour) return 'Die Halle ist noch im Bau.'; if (h.job || h.service != null) return 'Erst muss die Halle leer sein.'; if (n.req && !has(g, n.req)) return 'Dafür fehlt noch die Technik.'; const p = vergroessernPreis(g, h); if (g.cash < p) return 'Dafür reicht das Geld nicht.'; D.materialNehmen(g, vergroessernGrund(g, h)); pay(g, 'bau', -p); h.bau = { alt: h.type, gezahlt: p }; h.type = n.id; h.ready = g.hour + n.days * 24; note(g, `Aus der Halle wird eine ${n.name}. Fertig in ${n.days} Tagen.`); return null; }
/** Ausbau der Linie, auf der ein Schiff gerade fährt */
export const linienTeil = (g: Game, s: Ship, id: string) => s.route != null && s.charter == null && !!g.routes.find(r => r.id === s.route)?.teile?.includes(id);
export const linienKm = (r: Route) => r.stops.slice(1).reduce((a, c, i) => a + dist(r.stops[i], c), 0);
export const linienTeilPreis = (g: Game, r: Route, id: string) => { const t = LINIENTEILE.find(x => x.id === id)!; return Math.round((t.cost + t.km * linienKm(r)) * wages(g) / 500) * 500; };
export function linieAusbauen(g: Game, routeId: number, id: string): string | null { const r = g.routes.find(x => x.id === routeId), t = LINIENTEILE.find(x => x.id === id); if (!r || !t) return 'Diese Linie gibt es nicht.'; if (r.teile?.includes(id)) return 'Das hat diese Linie schon.'; if (t.req && !has(g, t.req)) return 'Dafür fehlt noch die Technik.'; const p = linienTeilPreis(g, r, id); if (g.cash < p) return 'Dafür reicht das Geld nicht.'; pay(g, 'bau', -p); (r.teile ??= []).push(id); note(g, `${r.name}: ${t.name}.`, 'gut'); return null; }
/** Nachfrage auf einer Linie: was die Orte hergeben, dazu der Ausbau der Linie. Umsteiger kommen extra. */
export function linienNachfrage(g: Game, r: Pick<Route, 'teile'>, a: string, b: string) { const n = demand(g, a, b), t = (id: string) => !!r.teile?.includes(id); n.pax *= (t('plakate') ? 1.08 : 1) * (t('fahrkarten') ? 1.07 : 1); if (t('postvertrag')) n.mail *= 1.33; if (t('frachtvertrag')) n.freight *= 1.33; return n; }
export const portLevel = (g: Game, id: string) => g.ports[id]?.level ?? 0;
export function startService(g: Game, s: Ship): string | null {
  if (s.status !== 'dock' || s.at !== HOME) { s.overhaulAt = Math.max(s.overhaulAt, s.cond + 1); return 'Das Schiff kommt nach der laufenden Fahrt zur Überholung heim.'; }
  const h = g.halls.find(h => h.ready <= g.hour && !h.job && h.service == null && hallFits(h.type, s.design)); if (!h) return 'Keine passende Halle ist frei.';
  if (H.beschaedigt(s)) { const p = H.reparaturPreis(s); if (g.cash < p) return 'Für die Reparatur reicht das Geld nicht.'; h.service = s.id; s.status = 'werft'; s.repWartet = false; s.arbeit = H.reparaturArbeit(s); h.wartung = { ship: s.id, gezahlt: p, von: s.cond, rep: true }; pay(g, 'unterhalt', -p); note(g, `${s.design.name} liegt zur Reparatur in der Halle.`); return null; }
  const p = shipSpecs(s).cost * .0009 * (100 - s.cond); h.service = s.id; s.status = 'werft'; h.wartung = { ship: s.id, gezahlt: p, von: s.cond, rep: false }; pay(g, 'unterhalt', -p); return null;
}
// ---------- Strecken ----------
export function legProblem(g: Game, s: Ship, a: string, b: string): string | null {
  const sp = shipSpecs(s), d = dist(a, b); if (d > sp.range) return `${city(a).name}–${city(b).name}: ${Math.round(d)} km, das Schiff schafft ${Math.round(sp.range)} km.`;
  for (const c of [a, b]) { const l = portLevel(g, c); if (!l) return `${city(c).name} hat keinen Landeplatz.`; if (sp.V > PORTS[l].maxV) return `${city(c).name}: ${PORTS[l].name} ist zu klein für dieses Schiff.`; } return null;
}
const halteProblem = (g: Game, stops: string[]): string | null => { if (stops.length < 2) return 'Eine Linie braucht mindestens zwei Orte.'; for (let i = 0; i < stops.length; i++) { if (!portLevel(g, stops[i])) return `${city(stops[i]).name} hat noch keinen Landeplatz.`; if (i && stops[i] === stops[i - 1]) return 'Zweimal derselbe Ort hintereinander geht nicht.'; } return null; };
const linienName = (stops: string[]) => stops.map(s => city(s).name).join(' – '), faehrt = (stops: string[], a: string, b: string) => stops.some((c, i) => i > 0 && (c === a && stops[i - 1] === b || c === b && stops[i - 1] === a));
/** Reedereien ärgern sich über Strecken, die sie selbst fahren. „alt“ sind die Halte vor einer Änderung */
const verstimmen = (g: Game, stops: string[], alt: string[] = []) => { for (const v of g.rivals) if (!v.owned && v.links.some(([a, b]) => faehrt(stops, a, b) && !faehrt(alt, a, b))) v.rel -= 9; };
export function createRoute(g: Game, stops: string[]): Route | string { const p = halteProblem(g, stops); if (p) return p; const r: Route = { id: g.nid++, name: linienName(stops), stops: [...stops], price: 1, wait: {}, earned: 0, trips: 0, farbe: freieFarbe(g.routes) }; g.routes.push(r); verstimmen(g, stops); return r; }
/** Was eine neue Strecke kostet: Der vorhandene Ausbau wird für die zusätzlichen Kilometer ergänzt */
export const aendernPreis = (g: Game, r: Route, stops: string[]) => Math.max(0, (r.teile ?? []).reduce((a, t) => a + linienTeilPreis(g, { ...r, stops }, t) - linienTeilPreis(g, r, t), 0));
/** Schiffe der Linie, die eine andere Strecke nicht fahren könnten, mit Grund */
export const aendernVerlierer = (g: Game, r: Route, stops: string[]) => g.ships.filter(s => s.route === r.id).flatMap(s => { const p = routeProblem(g, s, { ...r, stops }); return p ? [{ s, p }] : []; });
/** Neue Halte für eine bestehende Linie. Preis, Ausbau, Einnahmen und Wartende bleiben, laufende Fahrten gehen zu Ende. */
export function changeRoute(g: Game, id: number, stops: string[]): string | { weg: Ship[] } {
  const r = g.routes.find(x => x.id === id); if (!r) return 'Diese Linie gibt es nicht.'; const p = halteProblem(g, stops); if (p) return p; const preis = aendernPreis(g, r, stops); if (preis && g.cash < preis) return 'Dafür reicht das Geld nicht.';
  const weg = aendernVerlierer(g, r, stops).map(x => x.s), alt = r.stops; if (preis) pay(g, 'bau', -preis); verstimmen(g, stops, alt); r.stops = [...stops]; r.name = linienName(stops); r.seit = r.trips;
  for (const s of g.ships) if (s.route === id) {
    if (weg.includes(s)) { s.route = null; continue; }
    // Platz auf der neuen Strecke suchen und möglichst in dieselbe Richtung weiterfahren
    const ort = s.status === 'fahrt' ? s.to : s.at, j = alt[s.leg] === ort ? s.leg : alt.indexOf(ort), i = istRund(alt) && j === alt.length - 1 ? 0 : j, dann = i < 0 ? undefined : alt[i + s.dir] ?? alt[i - s.dir]; s.leg = Math.max(0, stops.indexOf(ort)); s.dir = !istRund(stops) && dann !== undefined && s.leg > 0 && stops[s.leg - 1] === dann ? -1 : 1;
  }
  note(g, `Neue Strecke: ${r.name}.`); return { weg };
}
/** Warum ein Schiff eine Linie nicht fahren kann, sonst null */
export function routeProblem(g: Game, s: Ship, r: Route): string | null { if (H.frachter(s) && !has(g, 'fracht')) return `Die ${s.design.name} trägt nur Fracht. Auf Linien gibt es die erst mit der Technik „${tech('fracht').name}“, bis dahin fährt sie Frachtaufträge.`; for (let i = 1; i < r.stops.length; i++) { const p = legProblem(g, s, r.stops[i - 1], r.stops[i]); if (p) return p; } return null; }
export function assign(g: Game, s: Ship, routeId: number | null): string | null {
  if (routeId == null) { s.route = null; return null; } const r = g.routes.find(x => x.id === routeId)!;
  const p = routeProblem(g, s, r); if (p) return p;
  s.route = routeId; s.leg = 0; s.dir = 1; return null;
}
export function removeRoute(g: Game, id: number) { g.routes = g.routes.filter(r => r.id !== id); for (const s of g.ships) if (s.route === id) s.route = null; }
export const fare = (g: Game, d: number) => (42 + .15 * Math.min(d, 400) + .085 * clamp(d - 400, 0, 1600) + .05 * Math.max(0, d - 2000)) * (1 + clamp(yearOf(g) - 1905, 0, 55) * .008);
/** Löhne und Preise steigen, alte Schiffe brauchen mehr Pflege */
export const wages = (g: Game) => 1 + clamp(yearOf(g) - 1905, 0, 55) * .018;
export const ageCost = (g: Game, s: Ship) => { const a = (g.hour - s.built) / 8766; return 1 + a / 16 + Math.max(0, a - 16) * .2; };
export const shipUpkeep = (g: Game, s: Ship) => { const sp = shipSpecs(s); return (sp.crew * 6 + s.captain.wage + 70 * Math.pow(sp.V / 20000, 2)) * wages(g) + pflegeKosten(g, s); };
/** Der Teil des Unterhalts, der mit dem Wert des Schiffs wächst: Ersatzteile, Öl, Dichtungen */
export const pflegeKosten = (g: Game, s: Ship) => shipSpecs(s).cost * .00014 * ageCost(g, s) * K(g, 'unterhalt') * modK(s.design, 'unterhalt');
export function planeFactor(g: Game, d: number, decks: boolean) { const k = (D.pol(g, 'lufthotel') ? .5 : 1) * K(g, 'flugzeug') * clamp((yearOf(g) - 1931) / 24, 0, 1) * (d < 1500 ? .6 : d < 4000 ? .45 : .3); return 1 - k * (decks ? .45 : 1); }
/** Zahlungskräftige Kundschaft im Jahr: wächst um 6,5 % jährlich. Je mehr davon schon fahren, desto schwerer findet man neue. */
export const market = (g: Game) => 4000 * Math.pow(1.065, yearOf(g) - 1900);
export const saturation = (g: Game) => 1 / (1 + g.flow / market(g));
/** Viele Linien ab demselben Ort teilen sich dessen Reisende */
export const share = (g: Game, a: string, b: string) => { const n = Math.max(...[a, b].map(c => g.routes.filter(r => r.stops.includes(c)).length)); return 1 / (1 + .22 * Math.max(0, n - 2)); };
/** Nachfrage je Tag und Richtung */
export function demand(g: Game, a: string, b: string) {
  const d = dist(a, b), m = Math.sqrt(city(a).pop * city(b).pop) / 160, y = yearOf(g), grow = clamp(.8 + (y - 1900) * .034, .8, 1.8), rep = .45 + g.rep / 75, near = clamp((d - 25) / 90, .15, 1), rival = (g.rivals.some(r => !r.owned && r.links.some(l => l.includes(a) && l.includes(b))) ? .65 : 1) * share(g, a, b), x = D.demandK(g, a, b);
  return { pax: x.pax * (g.x.flags.zubringer ? 1.12 : 1) * 5.7 * Math.pow(m, .4) * saturation(g) * grow * rep * near * rival * planeFactor(g, d, has(g, 'decks')) * R.treueK(g, a, b), mail: has(g, 'post') ? x.mail * .06 * Math.pow(m, .45) * grow * near * rival * (y > 1938 ? .7 : 1) : 0, freight: has(g, 'fracht') ? x.freight * .3 * Math.pow(m, .5) * grow * rival : 0 };
}
const legKey = (a: string, b: string) => a + '>' + b;
export function legIncome(g: Game, s: Ship, a: string, b: string, price: number, load: Ship['load']) { const d = dist(a, b), c = CABINS.find(x => x.id === s.design.cabin)!; return load.pax * fare(g, d) * c.fare * price * D.fareK(g, s) + load.mail * (180 + .9 * Math.min(d, 1000) + .24 * Math.max(0, d - 1000)) * price * D.mailK(g, s) + load.freight * (34 + .12 * Math.min(d, 1000) + .045 * Math.max(0, d - 1000)) * price * (has(g, 'kran') ? 2 : 1) * D.freightK(g, s); }
/** Hin und zurück zu einem Punkt auf der Karte */
export const ausflug = (g: Game, s: Ship, bahn: [number, number][]) => depart(g, s, s.at, null, bahn);
/** Was eine Fahrt braucht: Traggas zum Nachfüllen, Kraftstoff und die Haltemannschaft. gasK und benzinK sind Nachlässe durch Anlagen am Startort */
export function fahrtBedarf(g: Game, s: Ship, von: string, km: number) {
  const sp = shipSpecs(s), loss = (has(g, 'gelatine') ? .012 : has(g, 'haut') ? .024 : .045) * (has(g, 'wasser') ? .4 : 1) * K(g, 'gas') * modK(s.design, 'gas') * (s.design.gas === 'He' ? K(g, 'helium') : 1);
  return { gasArt: (s.design.gas === 'H2' ? 'gas' : 'helium') as 'gas' | 'helium', gas: sp.V / 1000 * loss, gasK: [1, .5, .35, .25][D.bauStufe(g, von, 'gaswerk')], benzin: sp.burn * km / Math.max(15, sp.cruise) * D.fuelK(g, s), benzinK: 1 - .2 * D.bauK(g, von, 'tanklager'), boden: sp.V * .003 * (1 + sp.V / 40000) * wages(g) };
}
function depart(g: Game, s: Ship, to: string, r: Route | null, bahn?: [number, number][]) {
  if (!r) W.absetzen(g, s); delete s.ziel; delete s.wein; delete s.versorgung; delete s.via; delete s.mehr; if (bahn) s.bahn = bahn; else delete s.bahn; s.from = s.at; s.to = to; s.km = bahn ? Karte.bahnKm(bahn) : dist(s.at, to); s.done = 0; s.status = 'fahrt'; s.late = 0; const sp = shipSpecs(s);
  if (r) {
    const w = r.wait[legKey(s.from, to)], i = s.leg - s.dir, vorn = new Set(istRund(r.stops) ? r.stops : r.stops.filter((_, j) => (j - i) * s.dir > 0)); W.absetzen(g, s, x => !vorn.has(x.nach)); s.load = { pax: s.load.pax, mail: 0, freight: 0 };
    const neu = W.einsteigen(s, r, i, s.dir, km => s.design.pax * (km / Math.max(15, sp.cruise) > cabinOf(s.design).maxH * (D.mod(s, 'kueche') ? 1.33 : 1) ? .2 : 1)); if (w) for (const k of ['mail', 'freight'] as const) { const n = Math.min(w[k], s.design[k]); s.load[k] = n; w[k] -= n; }
    S.umsteigen(g, s, 'ein', neu.reduce((a, x) => a + x.n, 0)); fahrtMerken(s); D.weinLaden(g, s, neu);
  } else s.load = { pax: 0, mail: 0, freight: 0 };
  const f = fahrtBedarf(g, s, s.from, s.km); pay(g, 'gas', -(D.use(g, f.gasArt, f.gas, f.gasK) + D.use(g, 'benzin', f.benzin, f.benzinK))); pay(g, 'loehne', -f.boden); D.fahrtbuch(g, s, f);
}
function wear(s: Ship, v: number) { s.cond = clamp(s.cond - v, 0, 100); }
function arrive(g: Game, s: Ship) {
  s.at = s.to; s.status = 'dock'; const lvl = Math.max(1, portLevel(g, s.at)); s.wait = Math.round(PORTS[lvl].turn * (s.at === HOME ? .8 * K(g, 'heimat') : 1) * D.turnK(g, s)); if (s.wait > 0) s.versorgung = s.wait; else delete s.versorgung; D.served(g, s); const aus = W.aussteigen(g, s), n = aus.reduce((a, x) => a + x.n, 0); R.gefahren(g, aus); A.angekommen(g, aus); R.zuvorgekommen(g, s); const wein = aus.filter(x => x.wein); S.umsteigen(g, s, 'aus', n); D.relieve(g, s); s.trips++; g.stats.trips++; const luft = dist(s.from, s.to); erfahrung(g, .12 + luft / 6000 + n / 400); D.learn(g, s.captain, .1 * modK(s.design, 'lernen'));
  const r = g.routes.find(x => x.id === s.route);
  if (s.charter == null && (s.load.pax || s.load.mail || s.load.freight)) { const geld = (l: W.Gruppe[]) => l.reduce((a, x) => a + W.fahrgeld(g, s, x), 0), inc = (geld(aus) + legIncome(g, s, s.from, s.to, r?.price ?? 1, { ...s.load, pax: 0 })) * (s.late > (D.pol(g, 'takt') ? 24 : 10) ? .8 : 1) * A.preisK(g, s.from, s.to) + (wein.length ? D.weinErtrag(g, s, geld(wein)) : 0); pay(g, 'fahrten', inc); s.earned += inc; if (s.late <= 24) S.gutGefahren(g, inc); if (inc) { const c = city(s.at); S.pop(g, [c.lon, c.lat], `+${Math.round(inc).toLocaleString('de-DE')} M`); } if (r) { r.earned += inc; r.trips++; } g.stats.pax += n; g.flow += n; g.stats.mail += s.load.mail; g.stats.freight += s.load.freight; g.stats.maxLeg = Math.max(g.stats.maxLeg, luft); addRep(g, s.late > (D.pol(g, 'takt') ? 24 : 10) ? -.12 : (.035 + luft / 40000) * (D.mod(s, 'musik') ? 3 : 1) * modK(s.design, 'ruhm') * (1 + .5 * D.bauK(g, s.at, 'tribuene')) * K(g, 'ruhm') * (s.captain.traits.includes('liebling') ? 1.7 : 1)); }
  s.load = { pax: s.gaeste!.reduce((a, x) => a + x.n, 0), mail: 0, freight: 0 };
  if (s.charter != null) { const c = g.charters.find(x => x.id === s.charter); if (!c) { s.charter = null; return; } if ((c.kind === 'fracht' || c.sonder) && c.stops[c.step] !== s.at) return; if (c.sonder) O.ankunft(g, s, c); c.step++; if (c.step >= c.stops.length) finishCharter(g, s, c); }
}
function finishCharter(g: Game, s: Ship, c: Charter) { if (c.sonder) { if (!O.weiter(g, s, c)) O.sonderFertig(g, s, c); return; } if (c.kind === 'fracht') { const v = H.frachtFertig(g, s, c), o = city(s.at); erfahrung(g, 8); D.learn(g, s.captain, .6); s.earned += v; s.charter = null; g.charters = g.charters.filter(x => x !== c); S.zaehle(g, 'auftrag'); S.zaehle(g, 'fracht'); S.pop(g, [o.lon, o.lat], `+${Math.round(v).toLocaleString('de-DE')} M`); return; } const fee = c.pay * (D.pol(g, 'entdecker') ? 1.4 : 1); pay(g, 'praemien', fee); addRep(g, c.rep); erfahrung(g, c.kind === 'auftrag' ? 15 : 150); D.learn(g, s.captain, c.kind === 'auftrag' ? 1 : 8); if (c.kind !== 'auftrag') g.stats.marks.push(c.kind); s.earned += fee; s.charter = null; g.charters = g.charters.filter(x => x !== c); S.zaehle(g, 'auftrag'); note(g, `${s.design.name} meldet: „${c.title}“ geschafft! ${Math.round(fee).toLocaleString('de-DE')} Mark Prämie.`, 'gut'); }
/** Linie, der ein Schiff zugeteilt ist. Solange es dort fährt, steht es für Aufträge und Wettfahrten nicht zur Wahl */
export const linieVon = (g: Game, s: Ship) => g.routes.find(r => r.id === s.route);
export function charterProblem(g: Game, s: Ship, c: Charter): string | null { const r = linieVon(g, s); return eignung(g, s, c) ?? (r ? `Fährt auf der Linie ${r.name}.` : null); }
/** Was gegen ein Schiff spricht, wenn man seine Linie außer Acht lässt */
export function eignung(g: Game, s: Ship, c: Charter): string | null { const sp = shipSpecs(s); if (s.charter != null) return 'Das Schiff hat schon einen Auftrag.'; if (Exp.dabei(g, s)) return 'Das Schiff ist auf Expedition.'; if (H.beschaedigt(s)) return 'Erst reparieren lassen.'; if (c.kind === 'fracht' && s.design.freight < c.minT) return `Laderaum ${s.design.freight.toLocaleString('de-DE')} t, nötig sind ${c.minT.toLocaleString('de-DE')} t.`; if (c.zart && s.cond < 60) return 'Zerbrechliche Fracht nur ab Zustand 60 %.'; if (sp.range < c.needKm) return `Reichweite ${Math.round(sp.range)} km, nötig sind ${Math.round(c.needKm)} km.`; if (s.design.mail + s.design.freight + s.design.pax * .1 < c.minT) return `Nutzlast zu klein, nötig sind ${c.minT} t.`; if (s.cond < 45) return 'Erst überholen: Zustand unter 45 %.'; if (dist(s.status === 'fahrt' ? s.to : s.at, c.stops[0]) > sp.range) return 'Der Startort ist außer Reichweite.'; return null; }
export function takeCharter(g: Game, s: Ship, c: Charter) { const p = charterProblem(g, s, c); if (p) return p; c.ship = s.id; c.step = 0; if (c.sonder) O.zusage(c); if (c.frist) c.bis = g.hour + c.frist * 24; s.charter = c.id; return null; }

// ---------- Krisen ----------
export const pos = (s: Ship): [number, number] => { const a = city(s.status === 'fahrt' ? s.from : s.at); if (s.status !== 'fahrt') return [a.lon, a.lat]; if (s.bahn) return Karte.punkt(s.bahn, s.done); const b = city(s.to); return geoInterpolate([a.lon, a.lat], [b.lon, b.lat])(clamp(s.done / s.km, 0, 1)) as [number, number]; };
export const crisisDef = (c: Crisis): CrisisDef => CRISES.find(d => d.id === c.def)!;
export const crisisText = (g: Game, c: Crisis) => { const s = g.ships.find(x => x.id === c.ship)!; return crisisDef(c).text.replace('{schiff}', s.design.name).replace('{kapitaen}', s.captain.name).replace('{ziel}', city(s.to).name); };
export interface Outcome { text: string; damage: number; lost: boolean; fire?: boolean }
export function resolveCrisis(g: Game, id: number, opt: number, flown?: { damage: number; hours: number; ok: boolean; fire?: boolean }): Outcome {
  const c = g.crises.find(x => x.id === id)!; g.crises = g.crises.filter(x => x !== c); const s = g.ships.find(x => x.id === c.ship); if (!s) return { text: '', damage: 0, lost: false }; const o = crisisDef(c).options[opt], sp = shipSpecs(s); s.calm = g.hour + 14;
  let dmg: number, h = o.hours; if (flown) { dmg = flown.damage; h = flown.hours; D.learn(g, s.captain, 2); if (flown.ok) { addRep(g, 1.5); erfahrung(g, 25); S.zaehle(g, 'selbst'); S.zaehle(g, 'wagnis'); } }
  else { dmg = D.damageK(g, s, c.def) * o.risk * (.25 + rnd(g) * 1.35) * (1.35 - s.captain.skill / 130) / sp.strength; if (c.def === 'sturm' && !o.safe) { const st = g.storms.find(x => x.id === c.storm); dmg *= .6 + (st?.power ?? .6); if (has(g, 'radar')) dmg *= .5; } if (c.def === 'nebel' && has(g, 'peilung')) dmg *= .5; }
  pay(g, 'unterhalt', -o.cost); if (o.rep) addRep(g, o.rep); if (h > 0) { s.late += h; s.wait = h; } else s.done = Math.min(s.km, s.done - h * sp.cruise);
  const st0 = g.storms.find(x => x.id === c.storm), fire = flown ? !!flown.fire : s.design.gas === 'H2' && c.def === 'funkenflug' && opt === 1 ? rnd(g) < .12 * (D.mod(s, 'loesch') ? .3 : 1) : c.def === 'sturm' && rnd(g) < D.fireRisk(g, s, st0?.power ?? .6, o.safe ? 'umfahren' : 'durch'); wear(s, dmg); if (!flown && !o.safe && o.risk > 2) { if (dmg < 9 && !fire) { S.zaehle(g, 'wagnis'); addRep(g, .4); g.x.s.serie.topf *= 1.08; } } S.pech(g, dmg);
  if (s.cond <= 0 && !fire && s.captain.talents.includes('retter') && rnd(g) < .66) { s.cond = 7; note(g, `${s.captain.name} rettet die ${s.design.name} mit einer Notlandung.`, 'gut'); }
  if (s.cond <= 0 || fire) { lose(g, s, fire, c.def === 'sturm' ? 'blitz' : 'kabel'); return { text: fire ? `Die ${s.design.name} ist verbrannt.` : `Die ${s.design.name} musste aufgegeben werden. Alle an Bord sind gerettet.`, damage: dmg, lost: true, fire }; }
  erfahrung(g, 6); const text = dmg < 2 ? `${s.design.name} kommt ohne Schaden davon.` : `${s.design.name} verliert ${Math.round(dmg)} Punkte Zustand.`; note(g, `${crisisDef(c).title}: ${text}`, dmg > 9 ? 'schlecht' : 'info'); return { text, damage: dmg, lost: false };
}
function lose(g: Game, s: Ship, fire: boolean, cause = 'blitz') {
  S.reisst(g);   g.ships = g.ships.filter(x => x !== s); g.crises = g.crises.filter(c => c.ship !== s.id); const ch = g.charters.find(c => c.ship === s.id); if (ch) { ch.ship = null; ch.step = 0; } g.stats.lost++; const sp = shipSpecs(s), people = sp.crew + s.load.pax; let saved = people;
  if (fire) { saved = Math.min(people - 1, Math.round(people * (.36 + rnd(g) * .3 + (D.mod(s, 'loesch') ? .22 : 0) + (D.mod(s, 'fallschirm') ? .18 : 0)))); const p = pos(s), y = nearest(p); g.x.film = { ...D.bauart(g, s), p: [p[0], p[1]], land: p[1] > 45.3 && p[1] < 48.3 && p[0] > 5.5 && p[0] < 16 ? 'berge' : 'huegel', people, saved, place: y, cause }; afterFire(g); }
  addRep(g, -(fire ? 14 : 8)); g.x.trust = Math.max(4, g.x.trust - (fire ? 26 : 9) * (D.mod(s, 'fallschirm') ? .5 : 1)); if (!fire || rnd(g) < .6) { s.captain.tired = 100; g.x.crew.push(s.captain); }
  const ins = sp.cost * (g.hour < (g.x.flags.police ?? 0) ? .85 : .35); pay(g, 'praemien', ins); note(g, fire ? `Die ${s.design.name} ist bei ${nearest(pos(s))} verbrannt. ${saved} von ${people} Menschen an Bord überleben. Die Versicherung zahlt ${Math.round(ins).toLocaleString('de-DE')} Mark.` : `Die ${s.design.name} musste aufgegeben werden. Alle an Bord sind gerettet. Die Versicherung zahlt ${Math.round(ins).toLocaleString('de-DE')} Mark.`, 'schlecht');
}
const nearest = (p: [number, number]) => CITIES.slice().sort((a, b) => kmBetween(p, [a.lon, a.lat]) - kmBetween(p, [b.lon, b.lat]))[0].name;
function raise(g: Game, s: Ship, def: string, storm?: number) { if (def === 'sturm') { const p = pos(s); D.zeigen(g, { art: 'gewitter', p: [p[0], p[1]], ...D.bauart(g, s), leise: s.auto !== 'fragen' }); } const c: Crisis = { id: g.nid++, def, ship: s.id, storm }; const own = s.captain.traits.includes('eigensinnig') && rnd(g) < .25; if (s.auto === 'fragen' && !own) { { const b = g.x.s.befehle[def]; if (b !== undefined) { g.crises.push(c); resolveCrisis(g, c.id, b); return; } } g.crises.push(c); return; } g.crises.push(c); const os = crisisDef(c).options; if (own) note(g, `${s.captain.name} fragt nicht und entscheidet selbst.`); const i = s.auto === 'vorsicht' && !own ? os.findIndex(o => o.safe) : os.findIndex(o => !o.fly && !o.safe); resolveCrisis(g, c.id, Math.max(0, i)); }
export const kmBetween = (a: [number, number], b: [number, number]) => geoDistance(a, b) * 6371;
export const stormVisible = (g: Game, st: Storm) => !!st.mess || has(g, 'weltwetter') || (has(g, 'wetter') && st.lat > 34 && st.lat < 66 && st.lon > -14 && st.lon < 42) || g.ships.some(s => kmBetween(pos(s), [st.lon, st.lat]) < st.r + 250) || Object.keys(g.x.build).some(c => D.built(g, c, 'warte') && kmBetween([city(c).lon, city(c).lat], [st.lon, st.lat]) < 500 + 400 * D.bauStufe(g, c, 'warte')) || kmBetween([9.48, 47.65], [st.lon, st.lat]) < st.r + 200;

// ---------- Takt ----------
export function tick(g: Game) {
  if (g.over) return; g.hour++; const hd = g.hour % 24;
  for (const s of g.ships.slice()) { W.gestrandet(g, s, H.beschaedigt(s)); moveShip(g, s, hd); }
  for (const s of g.storms) { s.lon += s.vx / 6; s.lat += s.vy / 6; if (s.lon > 180) s.lon -= 360; else if (s.lon < -180) s.lon += 360; }
  O.sonderStunde(g);
  if (g.hour % 6 === 0) weather(g);
  if (hd === 0) day(g);
}
function moveShip(g: Game, s: Ship, hd: number) {
  if (g.crises.some(c => c.ship === s.id) || s.status === 'werft' || g.x.s.rennen?.ship === s.id || Karte.haelt(g, s)) return; if (Exp.dabei(g, s)) { if (Exp.stunde(g, s)) { arrive(g, s); D.abloesen(g, s); } return; } if (s.wait > 0) { s.wait--; if (!s.wait) delete s.versorgung; return; } const sp = shipSpecs(s), day = hd >= 5 && hd < 21, fly = day || has(g, 'nacht');
  if (s.status === 'dock') {
    if (H.beschaedigt(s)) { if (s.repWartet) startService(g, s); return; }
    if (!fly || (!has(g, 'nacht') && hd > 13)) return;
    if (s.captain.traits.includes('aberglaube') && dateOf(g).getUTCDate() === 13) return;
    const hier = city(s.at).lat; if (D.built(g, s.at, 'warte') && g.storms.some(st => Math.abs(hier - st.lat) * 111 < st.r + 120 && kmBetween(pos(s), [st.lon, st.lat]) < st.r + 120)) { s.wait = 3; s.late += 1; return; }
    const ch = g.charters.find(c => c.id === s.charter);
    if (ch) { if (ch.sonder && ch.step >= ch.stops.length && !O.halt(g, s, ch)) return; const n = ch.stops[ch.step]; if (s.at === n) { ch.step++; if (ch.step >= ch.stops.length) finishCharter(g, s, ch); return; } depart(g, s, n, null); if (ch.kind === 'fracht' && ch.step) { s.load.freight = ch.minT; ch.start = s.cond; } if (ch.sonder) O.abfahrt(g, s, ch); return; }
    if (s.plan) { if (s.at === HOME) { if (startRefit(g, s)) return; } else if (canComeHome(s)) { depart(g, s, HOME, null); return; } }
    if (s.cond < s.overhaulAt) { if (s.at === HOME) { if (startService(g, s) === null) return; if (s.cond < 30) return; } else if (dist(s.at, HOME) <= sp.range) { depart(g, s, HOME, null); return; } }
    const r = g.routes.find(x => x.id === s.route); if (!r) return; let i = r.stops.indexOf(s.at); if (r.stops[s.leg] === s.at) i = s.leg; if (istRund(r.stops)) { s.dir = 1; i %= r.stops.length - 1; }
    if (i < 0) { const u = A.umweg(g, s.at, r.stops[0], sp.range); if (u.art === 'zu') return; depart(g, s, r.stops[0], null, u.art === 'umweg' ? u.bahn : undefined); s.leg = 0; return; }
    if (i + s.dir < 0 || i + s.dir >= r.stops.length) s.dir = -s.dir as 1 | -1; const n = i + s.dir;
    /* Asche am Himmel: außen herum oder am Boden bleiben */ const u = A.umweg(g, s.at, r.stops[n], sp.range); if (u.art === 'zu') return;
    // Auf Fahrgäste warten, statt fast leer zu fahren
    const w = r.wait[legKey(s.at, r.stops[n])] ?? { pax: 0, mail: 0, freight: 0 }, full = legIncome(g, s, s.at, r.stops[n], r.price, { pax: Math.min(W.inAussicht(s, r, i, s.dir), s.design.pax), mail: Math.min(w.mail, s.design.mail), freight: Math.min(w.freight, s.design.freight) }) / Math.max(1, legIncome(g, s, s.at, r.stops[n], r.price, s.design)); if (full < .35 && s.late < 48) { s.late++; return; }
    s.leg = n; depart(g, s, r.stops[n], r, u.art === 'umweg' ? u.bahn : undefined); return;
  }
  if (!fly) { return; }
  const p = pos(s); const wind = Karte.rueckenwind(g, s, p); const v = Math.max(12, sp.cruise * D.speedK(g, s) + wind) * (s.cond < 40 ? .8 : 1) * (has(g, 'peilung') ? 1.05 : 1); s.done += v; s.hoursTotal++; D.tire(g, s); wear(s, D.wearK(g, s) * (.016 + (s.cond < 50 ? .01 : 0)) / Math.sqrt(sp.strength)); if (A.inAsche(g, p)) wear(s, .5);
  if (Karte.unterwegs(g, s, p)) return; if (s.done >= s.km) { arrive(g, s); D.abloesen(g, s); return; }
  if (g.hour < s.calm) return;
  for (const st of g.storms) if (Math.abs(p[1] - st.lat) * 111 < st.r && kmBetween(p, [st.lon, st.lat]) < st.r * stormLife(st, g.hour)) { if (rnd(g) < 1 - (has(g, 'weltwetter') ? .25 : 1) * (D.mod(s, 'wetterfunk') ? .6 : 1)) { s.late += 2; s.wait = 2; s.calm = g.hour + 20; return; } raise(g, s, 'sturm', st.id); return; }
  if (rnd(g) < .0032 * (1.7 - s.cond / 100) * (1.3 - s.captain.skill / 200) * D.tiredFactor(s.captain) * K(g, 'zwischenfall') * modK(s.design, 'zwischenfall') * (1 - .3 * D.bauK(g, s.to, 'leuchtfeuer'))) { const y = yearOf(g), winter = [10, 11, 0, 1, 2].includes(dateOf(g).getUTCMonth()); const l = CRISES.filter(c => c.weight > 0 && (!c.from || y >= c.from) && (!c.until || y < c.until) && (c.id !== 'eis' || winter) && (!c.need || (c.need === 'H2' ? s.design.gas === 'H2' : s.load[c.need] > 0)) && (c.id !== 'nebel' || s.done / s.km > .6)); let t = rnd(g) * l.reduce((a, c) => a + c.weight, 0); for (const c of l) if ((t -= c.weight) <= 0) { raise(g, s, c.id); break; } }
}
/** Zug eines Gewitters in Grad je 6 Stunden aus km/h nach Osten und Norden */
export const sturmZug = (lat: number, ost: number, nord: number) => ({ vx: ost * 6 / 111.2 / Math.cos(lat * Math.PI / 180), vy: nord * 6 / 111.2 });
/** Ein Gewitter quillt in acht Stunden auf und fällt am Ende in zehn zusammen: 0 bis 1 */
export const stormLife = (s: Storm, hour: number) => { const x = clamp(Math.min(s.born === undefined ? 1 : (hour - s.born) / AUF, (s.until - hour) / AB), 0, 1); return x * x * (3 - 2 * x); };
const AUF = 8, AB = 10;
/** Gewitter entstehen dort, wo und wann es sie wirklich gibt (Klimatafel in klima.ts), leben ein bis zwei Tage und lösen sich an Ort und Stelle wieder auf. In Mitteleuropa kommen sie von Mai bis August, im Winter fast nie. Am häufigsten sind sie in den Tropen */
const STURM = { wuerfe: 72, dichte: .062, hoechstens: 80, /** unter 1: Gegenden mit sehr vielen Gewittern zählen etwas weniger, sonst wäre die Karte dort nur noch Wolke */ stufung: .8, /** unter so vielen Gewittertagen im Monat entsteht keines, und eines, das dorthin zieht, zerfällt */ karg: .35 };
function weather(g: Game) {
  g.storms = g.storms.filter(s => s.until > g.hour);
  for (const s of g.storms) if (!s.mess && s.until > g.hour + AB && g.hour - (s.born ?? 0) > AUF && gewittertage(s.lon, s.lat, g.hour) < STURM.karg) s.until = g.hour + AB;
  // Eigene Zahlenreihe: So hängt der Rest des Spiels nicht daran, wie oft hier gewürfelt wird
  let z = Math.floor(rnd(g) * 4294967296); const w = () => { z = (z + 0x6D2B79F5) | 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, k = STURM.dichte * S.schubK(g, 'gewitter');
  for (let i = 0; i < STURM.wuerfe && g.storms.length < STURM.hoechstens; i++) {
    const lat = -56 + w() * 124, lon = -180 + w() * 360, tage = gewittertage(lon, lat, g.hour), tropen = Math.abs(lat) < 23, dauer = 24 + w() * 24; if (tage < STURM.karg) continue;
    // Die Wärme des Tages treibt sie hoch: Am späten Nachmittag sind sie am stärksten
    if (w() > Math.pow(tage, STURM.stufung) * k * (1 + .7 * Math.cos((ortszeit(lon, g.hour) + dauer / 2 - 18) * Math.PI / 12))) continue;
    // In den Tropen treibt der Passat sie nach Westen, sonst ziehen sie nach Osten. Zur Mitte ihres Lebens sind sie am ausgewürfelten Ort
    const v = sturmZug(lat, tropen ? -20 - w() * 10 : 22 + w() * 23, (w() - .5) * 8), vor = dauer / 12, born = g.hour + Math.floor(w() * 6);
    g.storms.push({ id: g.nid++, lat: lat - v.vy * vor, lon: (lon - v.vx * vor + 540) % 360 - 180, r: 70 + w() * (tropen ? 160 : 130), power: .35 + w() * .65 * clamp(.7 + tage / 20, .7, 1), ...v, born, until: born + dauer });
  }
}
function day(g: Game) {
  const d = dateOf(g);
  for (const h of g.halls) {
    if (h.ready <= g.hour) delete h.bau; if (h.ready === g.hour) note(g, `${hallType(h).name} ist fertig.`, 'gut'); if (h.ready > g.hour) continue; const t = hallType(h);
    if (h.service != null) { const s = g.ships.find(x => x.id === h.service); if (!s) h.service = null; else if (refitDay(g, h, s, t.workers)) { /* Umbau läuft */ } else if (H.reparaturTag(g, s, t.workers * (hallenTeil(g, h, 'heizung') ? 1.35 : 1))) { /* Schäden zuerst */ } else { s.cond = Math.min(100, s.cond + STRAFF * (2 + t.workers * 3000 / Math.pow(shipSpecs(s).V, 1) * .25) * K(g, 'ueberholung') * (hallenTeil(g, h, 'heizung') ? 1.35 : 1)); if (s.cond >= 100) { h.service = null; s.status = 'dock'; note(g, `${s.design.name} ist überholt.`); } } }
    const j = h.job; if (j) { const sp = shipSpecs(j), step = (D.pol(g, 'werftwelt') ? 1.25 : 1) * K(g, 'bau') * (hallenTeil(g, h, 'licht') ? 1.1 : 1) * (hallenTeil(g, h, 'kranbahn') ? 1.18 : 1) * (g.hour - (g.x.flags.treue ?? -1e9) < 8766 ? 1.08 : 1) * t.workers * (j.rush ? 1.5 : 1) / j.work, part = Math.min(step, 1 - j.done), bill = g.cash > -20000 ? D.baurate(g, j, part) : 0; if (g.cash > -20000) { const rate = bill * hallenPreis(g, h) * (j.rush ? hallenTeil(g, h, 'kantine') ? 1.12 : 1.25 : 1); j.gezahlt = bauGezahlt(g, h, j) + rate; pay(g, 'schiffe', -rate); j.done = Math.min(1, j.done + step); if (j.done >= 1) launch(g, h, j); } }
  }
  for (const [id, p] of Object.entries(g.ports)) if (p.next && p.ready <= g.hour) { p.level = p.next; p.next = 0; delete p.gezahlt; note(g, `${PORTS[p.level].name} in ${city(id).name} ist bereit.`, 'gut'); D.zeigen(g, { art: 'bild', p: [city(id).lon, city(id).lat], titel: `${PORTS[p.level].name} fertig`, text: city(id).name, bild: 'hafen_' + p.level }); }
  const buero = I.tageskosten(g).summe; if (g.research) { const t = tech(g.research.id); g.research.kosten = (g.research.kosten ?? 0) + buero; g.research.pts += tempo(g, t.id); if (g.research.pts >= techCost(g, t.id)) { g.techs.push(t.id); g.research = null; erfahrung(g, Math.round(25 * Math.max(.4, anfang(t.year)))); note(g, `Durchbruch: ${t.name}. ${t.text}`, 'gut'); } }
  for (const r of g.routes) for (const [a, b] of strecken(r.stops)) { const n = linienNachfrage(g, r, a, b); n.pax += D.transfers(g, r, a, b); const k = Math.pow(r.price, -1.7), w = r.wait[legKey(a, b)] ??= { pax: n.pax * 2, mail: n.mail, freight: n.freight }; w.pax = Math.min(w.pax + n.pax * k, n.pax * k * 9); w.mail = Math.min(w.mail + n.mail * k, n.mail * k * 9); w.freight = Math.min(w.freight + n.freight * k, n.freight * k * 14); }
  for (const r of g.routes) W.anstellen(g, r);
  pay(g, 'loehne', -(18 + g.ships.reduce((a, s) => a + shipUpkeep(g, s), 0)) - D.pflege(g));
  pay(g, 'forschung', -buero);
  { const u = Object.values(g.ports).reduce((a, p) => a + PORTS[p.level].upkeep, 0) + g.halls.reduce((a, h) => a + (h.ready <= g.hour ? hallType(h).cost * .00009 : 0), 0); pay(g, 'unterhalt', -u - D.heizen(g, u)); }
  if (g.loan) pay(g, 'zinsen', -g.loan * .055 / 365);
  if (!D.pol(g, 'leise')) g.rep = Math.max(0, g.rep - g.rep * .0004); g.flow *= 1 - 1 / 365;
  D.depthDay(g); rivals(g); R.regionenTag(g); charters(g); goals(g); eventDay(g); S.spannungTag(g); H.handelTag(g); O.sonderTag(g); I.bueroTag(g); Karte.kartenTag(g); A.anlassTag(g); Exp.expTag(g);
  if (d.getUTCDate() === 1) { D.marktMonat(g); g.books.push({ m: d.toISOString().slice(0, 7), book: g.month, cash: g.cash }); if (g.books.length > 720) g.books.shift(); g.month = emptyBook(); }
  if (g.cash < 0) { g.broke++; if (g.broke === 30) note(g, 'Seit 30 Tagen im Minus. Die Bank gibt dir noch zwei Monate.', 'schlecht'); if (g.broke > 90) { g.over = true; note(g, 'Die Bank schließt die Reederei.', 'schlecht'); } } else g.broke = 0;
}
function launch(g: Game, h: Hall, j: Job) {
  h.job = null; const sp = shipSpecs(j); pay(g, 'gas', -D.use(g, j.design.gas === 'H2' ? 'gas' : 'helium', sp.V / 1000, hallenTeil(g, h, 'gasleitung') ? .67 : 1)); const res = D.freieReserve(g).sort((a, b) => b.skill - a.skill)[0]; g.x.crew = g.x.crew.filter(c => c !== res); const cap: Captain = res ?? D.newCaptain(g);
  const s: Ship = { id: g.nid++, design: j.design, techs: j.techs, built: g.hour, cond: 100, status: 'dock', at: HOME, route: null, leg: 0, dir: 1, from: HOME, to: HOME, km: 1, done: 0, wait: 0, captain: cap, auto: 'fragen', load: { pax: 0, mail: 0, freight: 0 }, late: 0, earned: 0, trips: 0, calm: 0, charter: null, overhaulAt: 55, hoursTotal: 0 };
  g.ships.push(s); g.stats.shipsBuilt++; erfahrung(g, 40); g.stats.maxV = Math.max(g.stats.maxV, sp.V); addRep(g, 2); note(g, `Leinen los! ${j.design.name} verlässt die Halle, das Kommando hat ${cap.name}.`, 'gut'); if (g.stats.shipsBuilt === 1) D.zeigen(g, { art: 'taufe', p: [city(HOME).lon, city(HOME).lat], name: j.design.name, text: `Die ${j.design.name} bekommt ihren Namen` }); D.zeigen(g, { art: 'start', p: [city(HOME).lon, city(HOME).lat], ...D.bauart(g, s) });
}
export function sellShip(g: Game, s: Ship) { if (s.status === 'fahrt' || s.charter != null) return 'Erst muss das Schiff am Boden und ohne Auftrag sein.'; W.absetzen(g, s); const v = shipSpecs(s).cost * .35 * s.cond / 100 * Math.max(.2, 1 - (g.hour - s.built) / 24 / 365 / 18) * (H.beschaedigt(s) ? Math.max(.3, 1 - s.schaden!.length * .2) : 1); pay(g, 'schiffe', v); g.ships = g.ships.filter(x => x !== s); g.x.crew.push(s.captain); for (const h of g.halls) if (h.service === s.id) h.service = null; note(g, `${s.design.name} verkauft für ${Math.round(v).toLocaleString('de-DE')} Mark.`); return null; }
// ---------- Forschung, Geld ----------
/** Die Anfänge gehen schnell: bis 1910 ein Fünftel der Arbeit, danach bis 1920 allmählich die ganze */
export const anfang = (jahr: number) => clamp(.2 + (jahr - 1910) * .08, .2, 1);
export function techCost(g: Game, id: string) { const t = tech(id); return Math.round(t.cost / STRAFF * anfang(t.year) * (1 + Math.max(0, t.year - yearOf(g)) * .22 * I.vorgriff(g))); }
export const techBranch = (id: string) => tech(id).branch, techName = (id: string) => tech(id).name;
/** Ingenieurtage je Tag */
export const tempo = (g: Game, id: string) => I.leistung(g, tech(id).branch) * (D.pol(g, 'ingenieur') ? 1.2 : 1) * (tech(id).branch === 'Antrieb' ? 1 + .1 * (g.x.works.motoren ?? 0) : 1) * K(g, 'forschung') * (1 + .08 * D.bauK(g, HOME, 'labor'));
export const techOpen = (g: Game, id: string) => !has(g, id) && tech(id).req.every(r => has(g, r));
export function research(g: Game, id: string) { if (!techOpen(g, id)) return 'Dafür fehlen Vorarbeiten.'; if (g.research?.id === id) return null; g.research = { id, pts: g.research ? g.research.pts * .5 : g.x.flags.vorarbeit ?? 0, kosten: 0 }; delete g.x.flags.vorarbeit; return null; }
export const maxEngineers = (g: Game) => 6 + g.halls.length * 4 + g.epoch * 8;
export function hire(g: Game, n: number) { g.engineers = clamp(g.engineers + n, 0, maxEngineers(g)); }
export const creditLimit = (g: Game) => Math.round((150e3 + g.rep * 12e3 + g.ships.reduce((a, s) => a + shipSpecs(s).cost * .4 * s.cond / 100, 0) + g.halls.reduce((a, h) => a + hallType(h).cost * .35, 0)) / 1e4) * 1e4;
export function borrow(g: Game, v: number) { v = clamp(v, -Math.min(g.loan, Math.max(0, g.cash)), Math.max(0, creditLimit(g) - g.loan)); g.loan += v; g.cash += v; }
export const rivalPrice = (g: Game, r: Rival) => (RIVALS.find(x => x.id === r.id)?.klein ? 60e3 + r.links.length * 45e3 : 700e3 + r.ships * 600e3 + r.links.length * 150e3) * (D.pol(g, 'diplomat') ? .75 : 1) * (r.cash < 0 ? .8 : 1);
/** So viel Ruf verlangen die Eigentümer vor einer Übernahme */
export const kaufRuf = (r: Rival) => RIVALS.find(x => x.id === r.id)?.klein ? 30 : 60;
export function buyRival(g: Game, id: string) { const r = g.rivals.find(x => x.id === id)!, p = rivalPrice(g, r); const ruf = kaufRuf(r); if (g.rep < ruf) return `Dafür brauchst du mindestens Ruf ${ruf}.`; if (g.cash < p) return 'Dafür reicht das Geld nicht.'; pay(g, 'bau', -p); r.owned = true; R.uebernommen(g, r); for (const c of new Set(r.links.flat())) if (!portLevel(g, c)) g.ports[c] = { level: 1, next: 0, ready: 0 }; note(g, `${RIVALS.find(x => x.id === id)!.name} gehört jetzt dir, mit allen Landeplätzen.`, 'gut'); return null; }
function rivals(g: Game) {
  const y = yearOf(g); for (const r of g.rivals) { const def = RIVALS.find(x => x.id === r.id)!; if (r.owned || y < def.from) continue; r.cash += (def.klein ? 40 + r.links.length * 55 : 260 + r.links.length * 130) * (1.35 - g.rep / 160); const cost = (def.klein ? 26e3 : 90e3) * (1 + r.links.length * .5);
    if (r.plan) { if (g.hour >= r.plan.ab) R.eroeffnen(g, r); continue; }
    if (r.cash > cost && r.links.length < (def.klein ? 4 : def.feld ? 7 : 14)) { r.cash -= cost; const reach = def.klein ? 260 : 500 + (y - 1905) * 170; const ziele = (von: string) => CITIES.filter(c => c.id !== von && c.id !== HOME && R.imFeld(def, c.id) && dist(von, c.id) < reach && !r.links.some(l => l.includes(von) && l.includes(c.id)) && D.rivalMay(g, r, von, c.id)), starts = [...new Set([def.home, ...r.links.flat()])].map(von => ({ von, l: ziele(von) })).filter(x => x.l.length); if (starts.length) { const { von, l } = pick(g, starts); R.ankuendigen(g, r, von, R.zielWaehlen(g, r, von, l).id); } } }
}
function charters(g: Game) {
  for (const c of g.charters.slice()) if (c.until < g.hour && c.ship == null) g.charters = g.charters.filter(x => x !== c);
  const y = yearOf(g), add = (c: Omit<Charter, 'id' | 'ship' | 'step'>) => g.charters.push({ ...c, id: g.nid++, ship: null, step: 0 }); const open = (k: Charter['kind']) => !g.stats.marks.includes(k) && !g.charters.some(c => c.kind === k);
  const fahrend = g.ships.filter(s => !H.frachter(s)); if (fahrend.length && rnd(g) < .05 && g.charters.filter(c => c.kind === 'auftrag' && !c.sonder).length < 4) {
    const best = Math.max(...fahrend.map(s => shipSpecs(s).range)), load = Math.max(...fahrend.map(s => s.design.mail + s.design.freight + s.design.pax * .1)); const l = CITIES.filter(c => { const d = dist(HOME, c.id); return d > 40 && d < best * .95; }); if (l.length) { const c = pick(g, l), d = dist(HOME, c.id), t = Math.max(.2, Math.floor(load * (.4 + rnd(g) * .5) * 10) / 10); const k = pick(g, [['Eilfracht nach', 'Eine Maschinenfabrik wartet auf Ersatzteile.'], ['Festzug über', 'Das Stadtfest wünscht sich ein Luftschiff.'], ['Ärztekisten für', 'Ein Krankenhaus braucht dringend Nachschub.'], ['Filmaufnahmen in', 'Ein Lichtspielhaus will die Stadt von oben zeigen.'], ['Hochzeitsfahrt nach', 'Ein Fabrikant spart an nichts.']]); add({ kind: 'auftrag', title: `${k[0]} ${c.name}`, text: k[1], stops: [HOME, c.id, HOME], needKm: d, pay: Math.round((2500 + d * 9 + t * d * 1.3) * (1 + rnd(g)) / 100) * 100, rep: 1 + Math.round(rnd(g) * 2), until: g.hour + 24 * 45, minT: t }); } }
  if (y >= 1919 && open('atlantik') && has(g, 'funk')) add({ kind: 'atlantik', title: 'Erste Atlantiküberquerung', text: 'Friedrichshafen, New York und zurück. Die ganze Welt schaut zu.', stops: [HOME, 'ney', HOME], needKm: dist(HOME, 'ney'), pay: 900e3, rep: 14, until: 1e12, minT: 1 });
  if (y >= 1926 && open('weltfahrt') && g.stats.marks.includes('atlantik')) add({ kind: 'weltfahrt', title: 'Rund um die Welt', text: 'Über Sibirien nach Tokio, über den Pazifik nach Los Angeles, über New York nach Hause.', stops: [HOME, 'tok', 'los', 'ney', HOME], needKm: dist(HOME, 'tok'), pay: 2.2e6, rep: 18, until: 1e12, minT: 2 });
  if (y >= 1924 && open('pol')) add({ kind: 'pol', title: 'Forschungsfahrt in die Arktis', text: 'Mit Messgeräten über Island ins Eis und zurück.', stops: [HOME, 'osl', 'rey', HOME], needKm: 2700, pay: 380e3, rep: 9, until: 1e12, minT: 1.5 });
}
export function goalValue(g: Game, k: typeof EPOCHS[number]['goals'][number]): number { switch (k.kind) { case 'schiffe': return g.epoch === 0 ? g.stats.shipsBuilt : g.ships.length; case 'fahrten': return g.stats.trips; case 'orte': return Object.values(g.ports).filter(p => p.level > 0).length; case 'ruf': return g.rep; case 'geld': return g.cash; case 'strecke': return g.stats.maxLeg; case 'tech': return has(g, k.key!) ? 1 : 0; case 'fahrgaeste': return g.stats.pax; case 'marke': return g.stats.marks.includes(k.key!) ? 1 : 0; case 'volumen': return g.stats.maxV; case 'anlagen': return Object.values(g.x.build).flat().filter(b => b.ready <= g.hour).length; case 'werke': return Object.values(g.x.works).reduce((a, b) => a + b, 0); case 'vertrauen': return g.x.trust; case 'umsteiger': return g.x.transfers * 30; case 'kapitaen': return Math.max(0, ...D.allCaptains(g).map(c => c.skill)); } }
function goals(g: Game) {
  Wege.zieleTag(g);
  const n = EPOCHS[g.epoch + 1]; if (n && yearOf(g) >= n.year) { Wege.epocheEndet(g); g.epoch++; note(g, `Eine neue Epoche: ${n.name}. ${n.text} Wähle deinen Weg.`, 'gut'); }
}
/** Schaufahrt oder Probefahrt, selbst geflogen: bringt Ruf und Eintrittsgeld */
export const trialReady = (g: Game) => g.hour - g.lastTrial >= 24 * 21;
export function finishTrial(g: Game, s: Ship, res: { ok: boolean; damage: number }) { g.lastTrial = g.hour; wear(s, Math.min(res.damage, s.cond - 5)); D.learn(g, s.captain, 2); if (res.ok) { const p = Math.round(6000 + g.rep * 320); pay(g, 'praemien', p); addRep(g, 3); erfahrung(g, 20); S.zaehle(g, 'selbst'); note(g, `Schaufahrt der ${s.design.name}: ${p.toLocaleString('de-DE')} Mark Eintritt und viel Beifall.`, 'gut'); } else note(g, `Die Schaufahrt der ${s.design.name} wurde abgebrochen.`); }
/** Was ein Schiff auf der Linie etwa im Monat einfährt. Durchreisende füllen freie Plätze und zählen auf jeder Teilstrecke mit ihrem Anteil am Fahrgeld. */
export const tripEstimate = (g: Game, s: Ship, r: Route) => {
  let inc = 0, h = 0; const rund = istRund(r.stops), m = r.stops.length - 1, sp = shipSpecs(s), dauer = (a: string, b: string) => dist(a, b) / Math.max(12, sp.cruise) * (has(g, 'nacht') ? 1 : 1.5) + PORTS[Math.max(1, portLevel(g, b))].turn, runde = rund ? r.stops.slice(1).reduce((a, c, i) => a + dauer(r.stops[i], c), 0) : 0, k = Math.pow(r.price, -1.7), durch = W.durchgaenge(r.stops).map(d => ({ ...d, dir: Math.sign(d.j - d.i), n: W.durchNachfrage(g, r, d) })).filter(d => d.n);
  for (const dir of rund ? [1] : [1, -1]) for (let i = dir > 0 ? 0 : r.stops.length - 1; r.stops[i + dir]; i += dir) {
    const a = r.stops[i], b = r.stops[i + dir], km = dist(a, b), hrs = dauer(a, b), n = linienNachfrage(g, r, a, b), days = Math.max(1, (rund ? runde : hrs * 2) / 24) * k;
    const mit = durch.filter(d => rund ? (i - d.i + m) % m < d.j - d.i : d.dir === dir && (i - d.i) * dir >= 0 && (d.j - i) * dir > 0);
    const kurz = Math.min(s.design.pax, n.pax * days), voll = Math.min(1, (s.design.pax - kurz) / Math.max(1e-9, mit.reduce((x, d) => x + d.n, 0) * days));
    inc += legIncome(g, s, a, b, r.price, { pax: kurz, mail: Math.min(s.design.mail, n.mail * days), freight: Math.min(s.design.freight, n.freight * days) }) + mit.reduce((x, d) => x + legIncome(g, s, d.a, d.b, r.price, { pax: d.n * days * voll, mail: 0, freight: 0 }) * km / d.weg, 0) - sp.burn * hrs * 210; h += hrs;
  }
  return inc / h * 24 * 30;
};
