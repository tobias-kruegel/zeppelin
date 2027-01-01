// Gebrauchthandel: wenige kleine Frachtschiffe aus zweiter Hand, ihre Schäden und die Frachtaufträge dafür.
// Alles würfelt mit eigenem Vorrat, damit der übrige Spielverlauf davon unberührt bleibt.
import { CITIES, ENGINES, FRAMES, HOME, SHAPES, STRAFF, TECHS, city } from './data';
import { balance, specs, type Design } from './design';
import * as D from './depth';
import { K, addRep, dist, erfahrung, note, pay, shipSpecs, startService, yearOf, type Captain, type Charter, type Game, type Ship } from './game';

export interface Schaden { id: string; name: string; text: string; /** Anteil am Neupreis */ k: number; /** Tage in der Holzhalle */ tage: number }
export const SCHAEDEN: Schaden[] = [
  { id: 'gerippe', name: 'Gerippe verbogen', text: 'Drei Ringe sind nach einer harten Landung krumm.', k: .07, tage: 12 },
  { id: 'zelle', name: 'Gaszelle undicht', text: 'Der Segelmacher hört es pfeifen.', k: .04, tage: 6 },
  { id: 'huelle', name: 'Hülle eingerissen', text: 'Eine Bahn Stoff flattert im Wind.', k: .035, tage: 8 },
  { id: 'motor', name: 'Motor festgefressen', text: 'Hier hat jemand am Öl gespart.', k: .045, tage: 8 },
  { id: 'ruder', name: 'Ruder klemmt', text: 'Nach links geht es, nach rechts nur mit zwei Mann.', k: .025, tage: 4 },
  { id: 'gondel', name: 'Gondel morsch', text: 'Der Boden gibt unter dem Stiefel nach.', k: .02, tage: 4 },
];
export const schadenDef = (id: string) => SCHAEDEN.find(s => s.id === id)!;
export interface Gebraucht { id: number; design: Design; techs: string[]; /** Spielstunde der ersten Fahrt */ built: number; cond: number; schaden: string[]; preis: number; grund: string; bis: number }
export interface Handel { seed: number; nr: number; angebote: Gebraucht[]; /** frühestens dann kommt ein neues Angebot */ ab: number }
export const neuerHandel = (): Handel => ({ seed: 1897, nr: 1, angebote: [], ab: 0 });

const NAMEN = ['Lastesel', 'Packan', 'Hummel', 'Marabu', 'Dachs', 'Pelikan', 'Ameise', 'Kolkrabe', 'Hamster', 'Biene Berta', 'Storch', 'Murmeltier', 'Seekuh', 'Maikäfer', 'Haubentaucher', 'Dromedar'];
const GRUENDE = ['Der Erfinder ist pleite und will nur noch Fahrräder bauen.', 'Eine Spedition trennt sich davon. Die Bahn sei billiger.', 'Stand zwei Winter lang in einer Scheune.', 'Der Vorbesitzer hat geheiratet und musste etwas versprechen.', 'Aus dem Nachlass eines Barons, der nie Zeit zum Fahren fand.', 'Eine Brauerei verkauft ihr Werbeschiff. Es riecht noch nach Hopfen.', 'Ein Zirkus braucht Geld für einen neuen Elefanten.'];
interface Ware { name: string; text: string; k: number; /** muss bald da sein */ eilig?: boolean; /** verträgt keine Stöße */ zart?: boolean; /** Anteil am Laderaum */ last: [number, number]; rep: number }
const WAREN: Ware[] = [
  { name: 'Ersatzteile', text: 'Eine Weberei steht still, bis das neue Zahnrad da ist.', k: 1.3, eilig: true, last: [.4, .8], rep: 1 },
  { name: 'Bergkäse', text: 'Achtzig Laibe, denen es in der Bahn zu warm wird.', k: .95, last: [.6, .95], rep: 0 },
  { name: 'Taschenuhren', text: 'Leicht, teuer und empfindlich. Der Uhrmacher fährt in Gedanken mit.', k: 1.7, zart: true, last: [.2, .35], rep: 1 },
  { name: 'Arznei', text: 'Ein Krankenhaus wartet dringend auf Nachschub.', k: 1.25, eilig: true, last: [.25, .6], rep: 2 },
  { name: 'Kirchenfenster', text: 'Bleiglas in Stroh verpackt. Der Pfarrer betet vorsorglich.', k: 1.5, zart: true, last: [.4, .8], rep: 2 },
  { name: 'Druckmaschine', text: 'In Kisten zerlegt und schwerer, als der Verleger zugibt.', k: 1.15, last: [.8, .98], rep: 0 },
  { name: 'Saatgut', text: 'Säcke voller Roggen für die Felder im Tal.', k: .95, last: [.6, .95], rep: 0 },
  { name: 'Theaterkulissen', text: 'Ein gemalter Wald und ein halbes Schloss. Bald ist Premiere.', k: 1.25, eilig: true, last: [.4, .8], rep: 2 },
  { name: 'Bienenvölker', text: 'Vierzig Körbe. Der Imker bittet um eine ruhige Fahrt.', k: 1.45, zart: true, last: [.3, .6], rep: 1 },
  { name: 'Weinfässer', text: 'Ein Gastwirt hat zu viele Gäste und zu wenig Wein.', k: 1.05, last: [.6, .95], rep: 0 },
];

function wurf(h: Handel) { h.seed = h.seed + 0x6D2B79F5 | 0; let t = Math.imul(h.seed ^ h.seed >>> 15, 1 | h.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const greif = <T>(h: Handel, a: readonly T[]) => a[Math.floor(wurf(h) * a.length)];
const zwischen = (h: Handel, a: number, b: number) => a + wurf(h) * (b - a), hundert = (v: number) => Math.round(v / 100) * 100;
const TAG = 24, JAHR = 8766;

// ---------- Schäden ----------
export const beschaedigt = (s: { schaden?: string[] }) => !!s.schaden?.length;
/** Alle Schäden beheben und das Schiff gründlich überholen */
export const reparaturPreis = (s: { design: Design; techs: string[]; cond: number; schaden?: string[] }) => hundert(shipSpecs(s).cost * ((s.schaden ?? []).reduce((a, x) => a + schadenDef(x).k, 0) + .0009 * (100 - s.cond)));
/** Arbeit in Manntagen, ohne die Überholung danach */
export const reparaturArbeit = (s: { schaden?: string[] }) => (s.schaden ?? []).reduce((a, x) => a + schadenDef(x).tage, 0) / STRAFF * 35;
/** Schickt das Schiff in die Halle oder merkt es vor, bis eine frei ist */
export function reparieren(g: Game, s: Ship): string | null {
  if (!beschaedigt(s)) return 'Dieses Schiff ist in Ordnung.'; if (s.status === 'werft') return 'Daran wird schon gearbeitet.'; if (g.cash < reparaturPreis(s)) return 'Für die Reparatur reicht das Geld nicht.';
  if (startService(g, s) === null) return null; s.repWartet = true; note(g, `Reparatur der ${s.design.name} vorgemerkt. Sie beginnt, sobald eine Halle frei ist.`); return null;
}
/** Ein Tag Arbeit an den Schäden. Wahr, solange noch welche da sind. */
export function reparaturTag(g: Game, s: Ship, workers: number): boolean {
  if (!beschaedigt(s)) return false; s.arbeit = (s.arbeit ?? reparaturArbeit(s)) - workers * K(g, 'ueberholung'); if (s.arbeit > 0) return true;
  s.schaden = []; delete s.arbeit; note(g, `Alle Schäden der ${s.design.name} sind behoben. Jetzt wird sie noch überholt.`, 'gut'); return true;
}

// ---------- Angebote ----------
/** Wert auf dem Markt, wenn das Schiff in bestem Zustand wäre */
const wert = (g: Game, d: Design, techs: string[], built: number) => specs(d, techs).cost * .35 * Math.max(.2, 1 - (g.hour - built) / JAHR / 18);
/** Kleines Frachtschiff nach dem Stand der Technik seines Baujahrs */
function bauart(g: Game, baujahr: number): { design: Design; techs: string[] } {
  const h = g.x.handel, techs = TECHS.filter(t => t.year <= baujahr && ['Gerippe', 'Form', 'Antrieb', 'Gas'].includes(t.branch) && !['ringe', 'leicht', 'helium', 'wasser', 'rueck'].includes(t.id)).map(t => t.id), geht = (x: { req?: string }) => !x.req || techs.includes(x.req);
  const alle = [...NAMEN, ...NAMEN.map(n => n + ' II')], frei = alle.filter(n => !g.used.includes(n) && !h.angebote.some(a => a.design.name === n)), name = greif(h, frei.length > NAMEN.length ? frei.slice(0, frei.length - NAMEN.length) : frei.length ? frei : NAMEN), motoren = ENGINES.filter(e => e.kw < 200 && e.id !== 'e15' && geht(e)).slice(-2), gerippe = FRAMES.filter(f => ['holz', 'alu', 'dural'].includes(f.id) && geht(f)).slice(-2), form = SHAPES.filter(geht).slice(-2);
  for (let i = 0; i < 60; i++) {
    const roh: Design = { name, L: Math.round(zwischen(h, 92, 127)), D: Math.round(zwischen(h, 11, 12.4) * 10) / 10, shape: greif(h, form).id, frame: greif(h, gerippe).id, gas: 'H2', engine: greif(h, motoren).id, engines: 1 + Math.floor(wurf(h) * 1.4), cabin: 'offen', pax: 0, mail: 0, freight: 0, fuel: 0 };
    const design = laden(roh, techs, zwischen(h, 380, 520)); const sp = specs(design, techs); if (!sp.problems.length && design.freight >= .6 && sp.range >= 300) return { design, techs };
  }
  return { design: laden({ name, L: 126, D: 12.4, shape: 'zyl', frame: 'alu', gas: 'H2', engine: 'e30', engines: 1, cabin: 'offen', pax: 0, mail: 0, freight: 0, fuel: 0 }, techs, 400), techs };
}
/** Tank für die Strecke, der Rest der Tragkraft wird Laderaum */
function laden(d: Design, techs: string[], km: number): Design { const n = { ...balance(d, techs, km), pax: 0, mail: 0, freight: 0 }, sp = specs(n, techs); n.freight = Math.max(0, Math.floor((sp.reserve - sp.lift * .03) * 10) / 10); return n; }
function anbieten(g: Game, erstes = false) {
  const h = g.x.handel, y = yearOf(g), alter = erstes ? 2.5 : zwischen(h, 1, Math.min(12, 3 + (y - 1900))), b = bauart(g, y - alter), built = Math.round(g.hour - alter * JAHR);
  const n = erstes ? 2 : wurf(h) < .28 ? 0 : 1 + Math.floor(wurf(h) * 2.4), schaden: string[] = []; while (schaden.length < n) { const s = greif(h, SCHAEDEN).id; if (!schaden.includes(s)) schaden.push(s); }
  const cond = Math.round(n ? zwischen(h, 38, 72) : zwischen(h, 68, 90)), R = wert(g, b.design, b.techs, built), rep = reparaturPreis({ ...b, cond, schaden });
  const a: Gebraucht = { id: h.nr++, ...b, built, cond, schaden, preis: hundert(Math.max(R * .35, R * zwischen(h, 1.25, 1.6) - rep * .9)), grund: greif(h, GRUENDE), bis: g.hour + TAG * Math.round(erstes ? 150 : zwischen(h, 40, 100)) };
  h.angebote.push(a); if (!erstes) note(g, `Gebrauchtmarkt: Die ${b.design.name} steht für ${a.preis.toLocaleString('de-DE')} Mark zum Verkauf.`);
}
/** Ist der letzte Platz geräumt, bleibt der Markt eine Weile leer */
const pause = (g: Game) => { const h = g.x.handel; if (!h.angebote.length) h.ab = g.hour + TAG * Math.round(zwischen(h, 20, 95)); };
export function handelEroeffnen(g: Game) { g.x.handel.seed ^= Math.imul(g.seed, 7919); anbieten(g, true); }
export function kaufen(g: Game, id: number): string | null {
  const h = g.x.handel, a = h.angebote.find(x => x.id === id); if (!a) return 'Dieses Schiff ist schon verkauft.'; if (g.cash < a.preis) return 'Dafür reicht das Geld nicht.';
  pay(g, 'schiffe', -a.preis); h.angebote = h.angebote.filter(x => x !== a); pause(g); g.used.push(a.design.name);
  const res = D.freieReserve(g).sort((x, y) => y.skill - x.skill)[0]; g.x.crew = g.x.crew.filter(c => c !== res); const cap: Captain = res ?? D.newCaptain(g);
  const s: Ship = { id: g.nid++, design: a.design, techs: a.techs, built: a.built, cond: a.cond, status: 'dock', at: HOME, route: null, leg: 0, dir: 1, from: HOME, to: HOME, km: 1, done: 0, wait: 0, captain: cap, auto: 'fragen', load: { pax: 0, mail: 0, freight: 0 }, late: 0, earned: 0, trips: 0, calm: 0, charter: null, overhaulAt: 55, hoursTotal: 0, gebraucht: true, schaden: a.schaden };
  g.ships.push(s); erfahrung(g, 10); note(g, `Die ${a.design.name} gehört jetzt dir, das Kommando hat ${cap.name}.${a.schaden.length ? ' Vor der ersten Fahrt muss sie in die Halle.' : ''}`, 'gut');
  while (offene(g).length < 2 && frachtauftrag(g)); return null;
}

// ---------- Frachtaufträge ----------
/** Fährt nur Fracht, keine Fahrgäste und keine Post */
export const frachter = (s: { design: Design }) => s.design.freight > 0 && !s.design.pax && !s.design.mail;
const offene = (g: Game) => g.charters.filter(c => c.kind === 'fracht' && c.ship == null);
function frachtauftrag(g: Game): boolean {
  const h = g.x.handel, l = g.ships.filter(frachter); if (!l.length) return false; const s = greif(h, l), reich = Math.min(shipSpecs(s).range * .9, 900), orte = CITIES.filter(c => { const d = dist(HOME, c.id); return d > 60 && d < reich; }); if (!orte.length) return false;
  const a = greif(h, orte).id, k = wurf(h), nah = orte.filter(c => { const d = dist(a, c.id); return d > 80 && d < reich; }), [von, nach] = k < .55 || !nah.length ? [HOME, a] : k < .8 ? [a, HOME] : [a, greif(h, nah).id];
  const frei = WAREN.filter(w => !g.charters.some(c => c.kind === 'fracht' && c.title.startsWith(w.name))), w = greif(h, frei.length ? frei : WAREN), km = dist(von, nach), t = Math.max(.1, Math.floor(Math.min(12, s.design.freight) * zwischen(h, ...w.last) * 10) / 10);
  g.charters.push({ id: g.nid++, kind: 'fracht', title: `${w.name} ${nach === HOME ? `aus ${city(von).name}` : `nach ${city(nach).name}`}`, text: w.text, stops: [von, nach], needKm: km, pay: hundert((900 + km * 4 + Math.pow(t, .7) * km * 2.4) * w.k * zwischen(h, .85, 1.2)), rep: w.rep, until: g.hour + TAG * Math.round(zwischen(h, 25, 50)), ship: null, step: 0, minT: t, zart: w.zart, frist: w.eilig ? 4 + Math.ceil(km / 200) : undefined }); return true;
}
/** Was von der Prämie bleibt: verspätete Eilfracht und zerbrochene Ware kosten */
export function frachtLohn(g: Game, s: Ship, c: Charter): { k: number; text: string } {
  if (c.bis !== undefined && g.hour > c.bis) return { k: .6, text: 'Leider zu spät, der Kunde zahlt weniger.' }; if (c.zart && (c.start ?? s.cond) - s.cond > 5) return { k: .5, text: 'Unterwegs ging einiges zu Bruch, der Kunde zahlt die Hälfte.' }; return { k: 1, text: '' };
}
export function frachtFertig(g: Game, s: Ship, c: Charter): number { const { k, text } = frachtLohn(g, s, c), v = c.pay * k * D.freightK(g, s); pay(g, 'fahrten', v); if (k === 1) addRep(g, c.rep); g.stats.freight += c.minT; note(g, `${s.design.name} meldet: „${c.title}“ abgeliefert. ${Math.round(v).toLocaleString('de-DE')} Mark.${text ? ' ' + text : ''}`, k === 1 ? 'gut' : 'schlecht'); return v; }

// ---------- Tagesablauf ----------
export function handelTag(g: Game) {
  const h = g.x.handel, weg = h.angebote.filter(a => a.bis <= g.hour); if (weg.length) { h.angebote = h.angebote.filter(a => a.bis > g.hour); for (const a of weg) note(g, `Gebrauchtmarkt: Die ${a.design.name} hat einen anderen Käufer gefunden.`); pause(g); }
  if (!h.angebote.length && g.hour >= h.ab) { anbieten(g); if (wurf(h) < .18) anbieten(g); }
  const n = g.ships.filter(frachter).length; if (n && offene(g).length < 2 + Math.min(n, 2) && wurf(h) < .08 + .03 * n) frachtauftrag(g);
}
