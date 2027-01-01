// Große Ereignisse an einem Ort: Olympia und Weltausstellung mit langer Ankündigung, Vulkanausbruch und Bahnstreik ohne jede
import { geoDistance, geoInterpolate } from 'd3-geo';
import { CITIES, HOME, RIVALS, city } from './data';
import * as D from './depth';
import type { Gruppe } from './durchgang';
import * as G from './game';
import type { Game, Rival, Route, Ship } from './game';
import { dabei } from './expedition';
import { beschaedigt } from './gebraucht';
import { bahnKm, kurve, type P } from './karte';
import { DU, imDunst, imFeld, nameVon, offene, region, rivalGaeste, type Region } from './regionen';
import { strecken } from './rundkurs';
import { mass, pop, zaehle } from './spannung';

export type FestArt = 'olympia' | 'expo';
/** los: Die Anreise läuft, Sonderlinien fahren. offen: Das Fest ist eröffnet */
export interface Fest { art: FestArt; ort: string; jahr: number; seit: number; ab: number; bis: number; gaeste: Record<string, number>; /** Sonderlinien der Rivalen: wer, von wo */ linien: [string, string][]; /** Vorgemerkte Schiffe und ihre Linie davor */ zusagen: { ship: number; alt: number | null; da?: boolean }[]; /** Eigene Sonderlinien */ eigene: number[]; los?: boolean; offen?: boolean }
export type Haltung = 'umfahren' | 'warten' | 'hindurch' | 'helfen' | 'nutzen';
export interface Stoerung { art: 'vulkan' | 'streik'; name: string; seit: number; bis: number; /** Vulkan */ p?: P; /** größter Halbmesser der Wolke, km */ r?: number; /** Richtung in Grad und Weg des Windes in km */ dreh?: number; zug?: number; /** Streik */ region?: string; haltung?: Haltung }
export interface Erbe { art: FestArt; jahr: number; /** Du warst offizielle Reederei */ du?: boolean }
export interface AnlassStand { an?: boolean; fest: Fest | null; stoer: Stoerung | null; stoerAb: number; letzte?: Stoerung['art']; erbe: Record<string, Erbe>; /** Jahre, die schon an der Reihe waren */ war: string[]; /** Schaulustige nach einem Ausbruch */ nach: { ort: string; bis: number } | null; /** Ergebnis, das die Oberfläche noch zeigen soll */ fertig: FestErgebnis | null }
export interface FestErgebnis { titel: string; text: string; geld: number; ruf: number; bild: string }
export const neuerAnlass = (): AnlassStand => ({ fest: null, stoer: null, stoerAb: 0, erbe: {}, war: [], nach: null, fertig: null });

const TAG = 24, stand = (g: Game) => g.x.gross, km = (a: P, b: P) => geoDistance(a, b) * 6371, ort = (id: string): P => [city(id).lon, city(id).lat], de = (v: number) => Math.round(v).toLocaleString('de-DE');
export const FESTE: Record<FestArt, { name: string; kurz: string; bau: string; /** ausgerufen so viele Tage vor der Eröffnung, spätestens 60 */ vor: number; monat: number; tag: number; tage: number; /** Andrang während des Festes */ k: number; pop: number; im: (jahr: number) => boolean; auftakt: string }> = {
  olympia: { name: 'Olympische Spiele', kurz: 'Olympia', bau: 'Olympiastadion', vor: 131, monat: 6, tag: 10, tage: 24, k: 2.8, pop: 180, im: j => j % 4 === 0, auftakt: 'Das Feuer brennt, und die Ränge sind voll.' },
  expo: { name: 'Weltausstellung', kurz: 'Weltausstellung', bau: 'Ausstellungspalast', vor: 182, monat: 3, tag: 1, tage: 90, k: 2.1, pop: 200, im: j => j % 2 === 1, auftakt: 'Unter der großen Kuppel gehen zehntausend Lampen an.' },
};
/** Tage vor der Eröffnung, an denen die ersten Gäste anreisen */ export const ANREISE = 12;
/** Mit weniger Gästen wird niemand offizielle Reederei */ export const MINDEST = 40;
export const ERBE = .08, ERBE_DU = .12;
/** Wo es wirklich war. Gilt nur, wenn die Stadt erreichbar ist */
const ECHT: Record<string, string> = { olympia1908: 'lon', olympia1912: 'sto', olympia1924: 'par', olympia1928: 'ams', olympia1932: 'los', olympia1948: 'lon', olympia1960: 'rom', olympia1964: 'tok', expo1915: 'sfr', expo1933: 'chi', expo1937: 'par', expo1939: 'ney' };
/** Eigener Würfel: Der Rest des Spiels hängt nicht daran, was hier ausgelost wird */
const wurf = (g: Game, n: number) => { let h = Math.imul(g.seed ^ Math.imul(g.hour + 1, 374761393), 668265263) ^ Math.imul(n + 1, 1274126177); h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function lose<T>(g: Game, l: { x: T; w: number }[], n: number): T | undefined { let t = wurf(g, n) * l.reduce((a, o) => a + o.w, 0); return l.find(o => (t -= o.w) <= 0)?.x ?? l.at(-1)?.x; }
const haefen = (g: Game) => Object.keys(g.ports).filter(c => G.portLevel(g, c) > 0);

// ---------- Feste: ausrufen ----------
/** Das Fest, das jetzt ausgerufen werden müsste */
function faellig(g: Game) {
  const J = G.dateOf(g).getUTCFullYear(); for (const jahr of [J, J + 1]) for (const art of Object.keys(FESTE) as FestArt[]) { const f = FESTE[art], ab = (Date.UTC(jahr, f.monat, f.tag) - G.START) / 3600e3, rest = (ab - g.hour) / TAG; if (f.im(jahr) && rest <= f.vor && rest >= 60 && !stand(g).war.includes(art + jahr)) return { art, jahr, ab }; } return null;
}
/** Städte, die ein Schiff mit Gästen von einem deiner Häfen aus erreicht */
export function gastgeber(g: Game, art: FestArt) {
  const weit = Math.max(0, ...g.ships.filter(s => s.design.pax > 0).map(s => G.shipSpecs(s).range)) * .95, von = haefen(g);
  return CITIES.filter(c => c.id !== HOME && c.pop >= FESTE[art].pop && !stand(g).erbe[c.id] && !imDunst(g, c.id) && von.some(a => a !== c.id && G.dist(a, c.id) < weit)).map(c => c.id);
}
function ausrufen(g: Game) {
  const f = faellig(g); if (!f || g.stats.trips < 8) return; const l = gastgeber(g, f.art), echt = ECHT[f.art + f.jahr], wo = l.includes(echt) ? echt : lose(g, l.map(x => ({ x, w: (G.portLevel(g, x) ? 1 : 1.6) * Math.pow(city(x).pop, .3) })), 1); if (!wo) return;
  festStarten(g, f.art, wo, f.jahr, f.ab);
}
export function festStarten(g: Game, art: FestArt, wo: string, jahr: number, ab: number) {
  const x = stand(g), d = FESTE[art], F: Fest = x.fest = { art, ort: wo, jahr, seit: g.hour, ab, bis: ab + d.tage * TAG, gaeste: {}, linien: [], zusagen: [], eigene: [] }; x.war.push(art + jahr); F.linien = bewerber(g, F);
  const c = city(wo), l = [...new Set([...F.linien.map(o => o[0]), ...g.rivals.filter(r => faehrtHin(r, wo)).map(r => r.id)])].map(nameVon), t = `${d.name} ${jahr} in ${c.name}, Eröffnung in ${Math.round((ab - g.hour) / TAG)} Tagen.`;
  G.note(g, `${t} ${l.length ? `Auch ${l.join(', ')} ${l.length > 1 ? 'wollen' : 'will'} die Gäste hinbringen.` : 'Noch will keine andere Reederei hinfahren.'}`, 'gut'); pop(g, [c.lon, c.lat], `${d.kurz} in ${c.name}!`, 'gold'); D.zeigen(g, { art: 'bild', p: [c.lon, c.lat], titel: `${d.kurz} ${jahr}`, text: `${c.name} ist Gastgeber`, bild: 'ort_' + wo });
  if (art === 'expo' && G.portLevel(g, wo)) g.x.later.push({ h: g.hour + 30 * TAG, id: 'ausstellung', city: wo }); return F;
}
const faehrtHin = (r: Rival, wo: string) => !r.owned && r.links.some(l => l.includes(wo));
/** Rivalen ohne Linie dorthin richten eine ein, wenn sie den Ort von einem ihrer Orte aus erreichen */
function bewerber(g: Game, f: Fest): [string, string][] {
  const y = G.yearOf(g); return g.rivals.flatMap(r => { const d = RIVALS.find(x => x.id === r.id)!; if (r.owned || y < d.from || faehrtHin(r, f.ort) || !imFeld(d, f.ort)) return []; if (d.home === f.ort) return [];
    const von = [...new Set([d.home, ...r.links.flat()])].filter(o => o !== f.ort).sort((a, b) => G.dist(a, f.ort) - G.dist(b, f.ort))[0]; return von && G.dist(von, f.ort) < (d.klein ? 420 : 900 + (y - 1905) * 170) ? [[r.id, von] as [string, string]] : []; });
}

// ---------- Feste: Gäste ----------
export const anreise = (f: Fest) => f.ab - ANREISE * TAG;
/** Wie viel mehr Gäste hin und zurück wollen */
export const festK = (g: Game, f: Fest) => g.hour < anreise(f) || g.hour >= f.bis ? 1 : g.hour < f.ab ? 2.4 : FESTE[f.art].k;
/** Sonderlinien eines Rivalen, solange sie fahren */
export const sonderlinien = (g: Game, wer: string): [string, string][] => { const f = stand(g).fest; return f?.los ? f.linien.filter(l => l[0] === wer).map(l => [l[1], f.ort]) : []; };
/** Wer wie viele Gäste gebracht hat. Übernommene Reedereien zählen für dich */
export const festRang = (g: Game, f: Fest) => { const t: Record<string, number> = {}; for (const [w, n] of Object.entries(f.gaeste)) { const wer = g.rivals.some(r => r.id === w && r.owned) ? DU : w; t[wer] = (t[wer] ?? 0) + n; } return Object.entries(t).map(([wer, n]) => ({ wer, n })).filter(x => x.n >= 1).sort((a, b) => b.n - a.n); };
/** Gäste steigen aus. Nur wer zum Fest will, zählt */
export function angekommen(g: Game, aus: Gruppe[]) { const f = stand(g).fest; if (!f?.los) return; const n = aus.reduce((a, x) => a + (x.nach === f.ort ? x.n : 0), 0); if (n) f.gaeste[DU] = (f.gaeste[DU] ?? 0) + n; }
function rivalenTag(g: Game, f: Fest) {
  for (const r of g.rivals) if (!r.owned) for (const [a, b] of [...r.links.filter(l => l.includes(f.ort)), ...sonderlinien(g, r.id)]) if (!gesperrt(g, a, b)) f.gaeste[r.id] = (f.gaeste[r.id] ?? 0) + rivalGaeste(g, r, a, b) * .5 * festK(g, f);
}

// ---------- Feste: eigene Schiffe ----------
/** Von wo ein Schiff die meisten Gäste hinbringen könnte, oder warum es nicht geht */
export function festPlan(g: Game, s: Ship): { von: string; km: number } | string {
  const f = stand(g).fest; if (!f) return 'Das Fest ist vorbei.'; if (s.design.pax < 1) return 'Trägt keine Gäste.'; if (dabei(g, s)) return 'Ist auf Expedition.'; if (s.charter != null) return 'Hat einen Auftrag.'; if (beschaedigt(s)) return 'Erst reparieren lassen.'; if (!G.portLevel(g, f.ort)) return `In ${city(f.ort).name} fehlt noch dein Landeplatz.`;
  const sp = G.shipSpecs(s), mit = (von: string) => g.ships.filter(x => x !== s && g.routes.some(r => r.id === x.route && f.eigene.includes(r.id) && r.stops.includes(von))).length; let best: string | null = null, top = 0;
  for (const a of haefen(g)) { if (a === f.ort || G.legProblem(g, s, a, f.ort)) continue; const d = G.dist(a, f.ort), h = d / Math.max(12, sp.cruise) + 7, v = Math.min(s.design.pax, G.demand(g, a, f.ort).pax * Math.max(1, h / 12) * (f.los ? 1 : 2.4) / (1 + mit(a))) / h; if (v > top) { top = v; best = a; } }
  return best ? { von: best, km: G.dist(best, f.ort) } : 'Kommt von keinem deiner Häfen aus hin.';
}
export const zugesagt = (g: Game, s: Ship) => stand(g).fest?.zusagen.find(z => z.ship === s.id);
/** Merkt ein Schiff vor oder nimmt es wieder heraus. Läuft die Anreise schon, wechselt es sofort */
export function einplanen(g: Game, id: number): string | null {
  const f = stand(g).fest, s = g.ships.find(x => x.id === id); if (!f || !s) return 'Das Fest ist vorbei.'; const da = zugesagt(g, s);
  if (da) { f.zusagen = f.zusagen.filter(z => z !== da); heim(g, f, da); aufraeumen(g, f); return null; }
  const p = festPlan(g, s); if (typeof p === 'string' && G.portLevel(g, f.ort)) return p; f.zusagen.push({ ship: id, alt: s.route }); if (f.los) losfahren(g, f); return null;
}
function losfahren(g: Game, f: Fest) {
  for (const z of f.zusagen) { const s = g.ships.find(x => x.id === z.ship); if (z.da || !s) continue; const p = festPlan(g, s); if (typeof p === 'string') continue;
    let r = g.routes.find(r => f.eigene.includes(r.id) && r.stops.length === 2 && r.stops.includes(p.von)); if (!r) { const n = G.createRoute(g, [p.von, f.ort]); if (typeof n === 'string') continue; n.name = `${n.name} (${FESTE[f.art].kurz})`; f.eigene.push(n.id); r = n; }
    const alt = s.route; if (G.assign(g, s, r.id)) continue; z.alt = alt; z.da = true; G.note(g, `${s.design.name} fährt jetzt ${r.name}.`, 'gut'); }
  aufraeumen(g, f);
}
/** Zurück auf die alte Linie. Wer inzwischen von Hand versetzt wurde, bleibt, wo er ist */
function heim(g: Game, f: Fest, z: Fest['zusagen'][number]) { const s = g.ships.find(x => x.id === z.ship); if (!z.da || !s || s.route == null || !f.eigene.includes(s.route)) return; if (z.alt == null || !g.routes.some(r => r.id === z.alt) || G.assign(g, s, z.alt)) s.route = null; }
/** Sonderlinien ohne Schiff verschwinden */
function aufraeumen(g: Game, f: Fest) { for (const id of f.eigene.slice()) if (!g.ships.some(s => s.route === id)) { G.removeRoute(g, id); f.eigene = f.eigene.filter(x => x !== id); } }

/** Prämie für die offizielle Luftreederei. Wer nur mitmacht, bekommt ein Viertel */ export const festPreis = (g: Game) => Math.round(mass(g) * 1.6 / 500) * 500;

// ---------- Feste: Ablauf ----------
function festTag(g: Game) {
  const x = stand(g), f = x.fest; if (!f) { ausrufen(g); return; } const c = city(f.ort), d = FESTE[f.art]; f.zusagen = f.zusagen.filter(z => g.ships.some(s => s.id === z.ship));
  if (!f.los && g.hour >= anreise(f)) { f.los = true; f.linien = bewerber(g, f); G.note(g, `Die Anreise nach ${c.name} beginnt. ${G.portLevel(g, f.ort) ? 'Jeder Gast, der dort aussteigt, zählt.' : 'Dir fehlt dort noch ein Landeplatz.'}`, G.portLevel(g, f.ort) ? 'gut' : 'schlecht'); }
  if (f.los && f.zusagen.some(z => !z.da)) losfahren(g, f);
  if (!f.offen && g.hour >= f.ab) { f.offen = true; G.note(g, `${d.kurz} in ${c.name} ist eröffnet. ${d.auftakt}`, 'gut'); pop(g, ort(f.ort), 'Eröffnet!', 'gold'); D.zeigen(g, { art: 'bild', p: ort(f.ort), titel: `${d.kurz} ${f.jahr}`, text: d.auftakt, bild: 'ort_' + f.ort }); if (f.art === 'olympia' && G.portLevel(g, f.ort) && !g.x.event) g.x.later.push({ h: g.hour, id: 'olymp', city: f.ort }); }
  if (g.hour >= f.bis) festEnde(g, f); else if (f.los) rivalenTag(g, f);
}
function festEnde(g: Game, f: Fest) {
  const x = stand(g), d = FESTE[f.art], c = city(f.ort), l = festRang(g, f), n = l.find(o => o.wer === DU)?.n ?? 0, platz = l.findIndex(o => o.wer === DU) + 1, sieg = platz === 1 && n >= MINDEST, dabei = n >= MINDEST, v = l[0];
  for (const z of f.zusagen) heim(g, f, z); for (const id of f.eigene) if (!g.ships.some(s => s.route === id)) G.removeRoute(g, id); x.fest = null; x.erbe[f.ort] = { art: f.art, jahr: f.jahr, ...(sieg ? { du: true } : {}) };
  const geld = sieg ? festPreis(g) : dabei ? Math.round(festPreis(g) / 2000) * 500 : 0, ruf = sieg ? 6 : dabei ? 2 : 0; if (dabei) { G.pay(g, 'praemien', geld); G.addRep(g, ruf); G.erfahrung(g, sieg ? 40 + G.stufenMass(g) * .25 : 20); D.addFavor(g, f.ort, sieg ? 25 : 10); if (sieg) zaehle(g, 'fest'); } if (v && v.wer !== DU) { const r = g.rivals.find(r => r.id === v.wer); if (r) r.cash += 40000; }
  const w = g.x.orte[f.ort]; if (w) w.w = Math.min(.9, w.w + .08);
  const text = `${sieg ? `Du hast ${de(n)} Gäste gebracht, mehr als alle anderen, und bist offizielle Luftreederei.` : dabei ? `Du hast ${de(n)} Gäste gebracht, Platz ${platz}. Vorn liegt ${nameVon(v.wer)} mit ${de(v.n)}.` : v && v.wer !== DU ? `${nameVon(v.wer)} hat die meisten Gäste gebracht.` : 'Die meisten Gäste kamen mit der Bahn.'} ${d.bau} und Gäste bleiben: ${Math.round((sieg ? ERBE_DU : ERBE) * 100)} % mehr Reisende nach ${c.name}, für immer.`;
  const titel = `${d.kurz} in ${c.name}: ${sieg ? 'Du liegst vorn!' : dabei ? `Platz ${platz}` : 'vorbei'}`; G.note(g, `${d.kurz} in ${c.name} ist zu Ende. ${text}`, sieg || dabei ? 'gut' : 'info'); pop(g, ort(f.ort), d.bau, 'gold'); x.fertig = { titel, text, geld, ruf, bild: 'ort_' + f.ort };
}

// ---------- Vulkanausbruch ----------
export const VULKANE: { name: string; in: string; p: P }[] = [
  { name: 'Vesuv', in: 'Der Vesuv', p: [14.43, 40.82] }, { name: 'Ätna', in: 'Der Ätna', p: [15, 37.75] }, { name: 'Santorin', in: 'Der Vulkan von Santorin', p: [25.4, 36.4] }, { name: 'Hekla', in: 'Die Hekla auf Island', p: [-19.67, 63.98] }, { name: 'Teide', in: 'Der Teide auf Teneriffa', p: [-16.64, 28.27] }, { name: 'Montagne Pelée', in: 'Die Montagne Pelée auf Martinique', p: [-61.17, 14.81] }, { name: 'Popocatépetl', in: 'Der Popocatépetl', p: [-98.62, 19.02] },
  { name: 'Lassen Peak', in: 'Der Lassen Peak in Kalifornien', p: [-121.5, 40.49] }, { name: 'Mauna Loa', in: 'Der Mauna Loa auf Hawaii', p: [-155.6, 19.48] }, { name: 'Villarrica', in: 'Der Villarrica in Chile', p: [-71.93, -39.42] }, { name: 'Krakatau', in: 'Der Krakatau', p: [105.42, -6.1] }, { name: 'Sakurajima', in: 'Der Sakurajima in Japan', p: [130.66, 31.59] }, { name: 'Ol Doinyo Lengai', in: 'Der Ol Doinyo Lengai in Ostafrika', p: [35.91, -2.76] }, { name: 'Ruapehu', in: 'Der Ruapehu in Neuseeland', p: [175.57, -39.28] },
];
/** Punkt in d km Entfernung, Richtung in Grad von Norden */
export function versetzt(p: P, grad: number, d: number): P { const q = Math.PI / 180, a = p[1] * q, w = grad * q, x = d / 6371, b = Math.asin(Math.sin(a) * Math.cos(x) + Math.cos(a) * Math.sin(x) * Math.cos(w)), l = p[0] * q + Math.atan2(Math.sin(w) * Math.sin(x) * Math.cos(a), Math.cos(x) - Math.sin(a) * Math.sin(b)); return [(l / q + 540) % 360 - 180, b / q]; }
const weich = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
/** Mitte und Halbmesser der Asche. Sie quillt zwei Tage auf, zieht drei Tage mit dem Wind und verweht am Ende */
export function wolke(s: Stoerung, h: number): { p: P; r: number } { const a = (h - s.seit) / TAG, rest = (s.bis - h) / TAG; return { p: versetzt(s.p!, s.dreh!, s.zug! * weich(a / 3)), r: s.r! * (.25 + .75 * weich(a / 2)) * weich(rest / 2.5) }; }
const ausbruch = (g: Game) => { const s = stand(g).stoer; return s?.art === 'vulkan' && g.hour < s.bis ? s : null; };
/** Die Wolke von jetzt bis morgen: So wird geplant */
const sperrgebiet = (g: Game, s: Stoerung) => { const a = wolke(s, g.hour), b = wolke(s, g.hour + 12); return { p: b.p, r: Math.max(a.r, b.r) + km(a.p, b.p) / 2 }; };
const naechster = (b: P[], p: P) => { let d = Infinity, q = b[0]; for (let i = 1; i < b.length; i++) { const f = geoInterpolate(b[i - 1], b[i]), n = Math.max(2, Math.ceil(km(b[i - 1], b[i]) / 60)); for (let j = 0; j <= n; j++) { const x = f(j / n) as P, e = km(x, p); if (e < d) { d = e; q = x; } } } return { d, q }; };
export const inAsche = (g: Game, p: P) => { const s = ausbruch(g); if (!s) return false; const w = wolke(s, g.hour); return Math.abs(p[1] - w.p[1]) * 111 < w.r && km(p, w.p) < w.r; };
/** Liegt ein Ort unter der Wolke oder führt der gerade Weg hindurch? */
export const gesperrt = (g: Game, a: string, b: string) => { const s = ausbruch(g); if (!s) return false; const w = sperrgebiet(g, s); return naechster([ort(a), ort(b)], w.p).d < w.r; };
export type Umweg = { art: 'frei' } | { art: 'zu'; grund: string } | { art: 'umweg'; bahn: P[]; mehr: number };
const FREI: Umweg = { art: 'frei' };
/** Wie eine Linie von a nach b an der Asche vorbeikommt */
export function umweg(g: Game, a: string, b: string, reichweite: number, haltung = stand(g).stoer?.haltung): Umweg {
  const s = ausbruch(g); if (!s || haltung === 'hindurch') return FREI; const { p, r } = sperrgebiet(g, s), A = ort(a), B = ort(b), n = naechster([A, B], p); if (n.d >= r) return FREI;
  for (const o of [a, b]) if (km(ort(o), p) < r) return { art: 'zu', grund: `${city(o).name} unter der Asche` }; if (haltung === 'warten') return { art: 'zu', grund: 'wartet am Boden' };
  const q = Math.PI / 180, dl = (x: P, y: P) => ((y[0] - x[0] + 540) % 360 - 180) * Math.cos(p[1] * q), quer = Math.atan2(dl(A, B), B[1] - A[1]) / q + 90; let best: P[] | null = null, L = Infinity;
  for (const w of [quer, quer + 180]) for (let f = 1.1; f < 3; f += .15) { const bahn = [A, ...kurve(A, versetzt(p, w, r * f), B)], l = bahnKm(bahn); if (l >= L) break; if (naechster(bahn, p).d > r) { best = bahn; L = l; break; } }
  return !best || L > reichweite * 1.1 + 220 ? { art: 'zu', grund: 'der Umweg ist zu weit' } : { art: 'umweg', bahn: best, mehr: L - km(A, B) };
}
/** Was der Ausbruch für jede befahrene Linie bedeutet, die es trifft */
export function betroffen(g: Game): { r: Route; ruht: boolean; text: string }[] {
  return ausbruch(g) ? g.routes.flatMap(r => { const ss = g.ships.filter(s => s.route === r.id); if (!ss.length || !strecken(r.stops).some(([a, b]) => gesperrt(g, a, b))) return []; const weit = Math.min(...ss.map(s => G.shipSpecs(s).range)), l = strecken(r.stops).map(([a, b]) => umweg(g, a, b, weit)), zu = l.find(u => u.art === 'zu'), m = Math.max(0, ...l.map(u => u.art === 'umweg' ? u.mehr : 0)); return [{ r, ruht: !!zu, text: zu?.art === 'zu' ? zu.grund : m ? `Umweg, ${de(m)} km mehr` : 'fährt durch die Asche' }]; }) : [];
}
function vulkanSuchen(g: Game): Stoerung | null {
  const l = g.routes.filter(r => g.ships.some(s => s.route === r.id)).flatMap(r => strecken(r.stops)).filter(([a, b]) => a < b), o: { x: Stoerung; w: number }[] = [], heim = ort(HOME);
  VULKANE.forEach((v, i) => { if (!l.some(([a, b]) => naechster([ort(a), ort(b)], v.p).d < 1500)) return; for (let j = 0; j < 5; j++) { const n = i * 20 + j * 4 + 100, r = 300 + wurf(g, n) * 220, x: Stoerung = { art: 'vulkan', name: v.name, seit: g.hour, bis: g.hour + Math.round(9 + wurf(g, n + 1) * 6) * TAG, p: v.p, r, dreh: wurf(g, n + 2) * 360, zug: wurf(g, n + 3) * 850 }, w = wolke(x, g.hour + 5 * TAG); if (km(heim, w.p) < w.r + 40) continue; const t = l.filter(([a, b]) => naechster([ort(a), ort(b)], w.p).d < w.r).length; if (t) o.push({ x, w: Math.min(4, t) }); } });
  return lose(g, o, 2) ?? null;
}

// ---------- Bahnstreik ----------
const streik = (g: Game) => { const s = stand(g).stoer; return s?.art === 'streik' && g.hour < s.bis ? s : null; };
export const bestreikt = (g: Game, o: string) => { const s = streik(g); return !!s && !!region(s.region!)?.orte.includes(o); };
function streikSuchen(g: Game): Stoerung | null {
  const halte = new Set(g.routes.filter(r => g.ships.some(s => s.route === r.id)).flatMap(r => r.stops)), r = lose<Region>(g, offene(g).map(x => ({ x, w: x.orte.filter(o => halte.has(o)).length })).filter(o => o.w), 3); return r ? { art: 'streik', name: r.name, seit: g.hour, bis: g.hour + Math.round(12 + wurf(g, 4) * 8) * TAG, region: r.id } : null;
}
/** Abfertigung ohne Kohle und Gas von der Bahn dauert länger */
export const bodenK = (g: Game, o: string) => bestreikt(g, o) ? 1.4 : 1;
/** Fahrgeld während des Streiks: Notfahrplan oder Aufschlag */
export const preisK = (g: Game, a: string, b: string) => { const s = streik(g); return s?.haltung && (bestreikt(g, a) || bestreikt(g, b)) ? s.haltung === 'helfen' ? .8 : 1.25 : 1; };

// ---------- Plötzliche Ereignisse: Ablauf ----------
export function stoerungStarten(g: Game, s: Stoerung) {
  const x = stand(g); x.stoer = s; x.letzte = s.art; if (s.art === 'vulkan') { const v = VULKANE.find(v => v.name === s.name)!, n = betroffen({ ...g, hour: g.hour + 3 * TAG }).length; G.note(g, `${v.in} ist ausgebrochen. Eine Aschewolke zieht über die Karte${n ? ` und trifft ${n === 1 ? 'eine deiner Linien' : `${n} deiner Linien`}` : ''}.`, 'schlecht'); pop(g, s.p!, `${s.name} bricht aus!`, 'schlecht'); D.zeigen(g, { art: 'bild', p: s.p!, titel: `${s.name} bricht aus`, text: 'Asche bis in große Höhen', bild: 'tech_hoehe' }); }
  else { const r = region(s.region!)!; G.note(g, `Bahnstreik ${r.in}: Kein Zug fährt. Gäste, Post und Fracht drängen zu dir, aber Kohle und Gas kommen nur langsam.`, 'schlecht'); pop(g, r.mitte, 'Bahnstreik!', 'schlecht'); D.zeigen(g, { art: 'bild', p: r.mitte, titel: `Bahnstreik: ${r.name}`, text: 'Die Signale stehen auf Halt', bild: 'bau_bahn' }); }
}
function stoerungEnde(g: Game, s: Stoerung) {
  const x = stand(g); x.stoer = null; x.stoerAb = g.hour + Math.round(270 + wurf(g, 5) * 240) * TAG; if (s.art === 'streik') { G.note(g, `Der Bahnstreik ${region(s.region!)!.in} ist vorbei. Die Züge rollen wieder.`); return; }
  const o = CITIES.filter(c => c.id !== HOME && !imDunst(g, c.id)).map(c => ({ id: c.id, d: km([c.lon, c.lat], s.p!) })).sort((a, b) => a.d - b.d)[0]; const da = o && o.d < 1000; if (da) x.nach = { ort: o.id, bis: g.hour + 60 * TAG }; G.note(g, `Die Asche vom ${s.name} hat sich gelegt, alle Strecken sind frei.${da ? ` Nun wollen alle den Berg sehen: 60 Tage lang die Hälfte mehr Reisende nach ${city(o.id).name}.` : ''}`, 'gut');
}
/** Beim Streik gilt die Wahl einmal für die ganze Zeit, beim Vulkan lässt sie sich jederzeit ändern */
export function entscheiden(g: Game, h: Haltung): string | null {
  const s = stand(g).stoer; if (!s) return 'Das hat sich erledigt.'; const erlaubt: Haltung[] = s.art === 'vulkan' ? ['umfahren', 'warten', 'hindurch'] : ['helfen', 'nutzen']; if (!erlaubt.includes(h)) return 'Das geht hier nicht.'; if (s.art === 'streik' && s.haltung) return 'Das ist schon entschieden.'; s.haltung = h;
  if (s.art === 'streik') { const gut = h === 'helfen'; if (gut) G.addRep(g, 2.5); else g.rep = Math.max(0, g.rep - 1.5); for (const o of region(s.region!)!.orte) if (G.portLevel(g, o)) D.addFavor(g, o, gut ? 8 : -5); G.note(g, gut ? 'Dein Notfahrplan hilft vielen nach Hause. Die Städte merken sich das.' : 'Du nimmst ein Viertel Aufschlag. In den Zeitungen steht es auch.', gut ? 'gut' : 'info'); } return null;
}
export function anlassTag(g: Game) {
  const x = stand(g); if (!x.an) { x.an = true; x.stoerAb = g.hour + (g.hour > 60 * TAG ? 45 : 400) * TAG; } festTag(g); if (x.nach && x.nach.bis <= g.hour) x.nach = null;
  if (x.stoer) { if (g.hour >= x.stoer.bis) stoerungEnde(g, x.stoer); return; } if (g.hour < x.stoerAb || x.fest?.los || g.stats.trips < 12) return;
  const erst = x.letzte === 'vulkan' ? streikSuchen : x.letzte === 'streik' || wurf(g, 6) < .5 ? vulkanSuchen : streikSuchen, s = erst(g) ?? (erst === streikSuchen ? vulkanSuchen(g) : streikSuchen(g)); if (s) stoerungStarten(g, s); else x.stoerAb = g.hour + 30 * TAG;
}

// ---------- Wirkung ----------
export const erbeK = (g: Game, o: string) => { const e = stand(g).erbe[o]; return e ? 1 + (e.du ? ERBE_DU : ERBE) : 1; };
/** Was große Ereignisse an der Nachfrage zwischen zwei Orten ändern */
export function andrang(g: Game, a: string, b: string) {
  const { fest: f, nach: n } = stand(g), k = { pax: erbeK(g, a) * erbeK(g, b), mail: 1, freight: 1 }; if (f && (a === f.ort || b === f.ort)) { k.pax *= festK(g, f); if (g.hour < f.ab) k.freight *= 1.5; }
  if (n && g.hour < n.bis && (a === n.ort || b === n.ort)) k.pax *= 1.5; if (bestreikt(g, a) || bestreikt(g, b)) { k.pax *= 1.7; k.mail *= 1.8; k.freight *= 1.8; } return k;
}
/** Wie weit die Bauten eines Festes sind, 0 bis 1 */
export const baustand = (f: Fest, hour: number) => Math.max(0, Math.min(1, (hour - f.seit) / Math.max(1, f.ab - f.seit)));
/** Stadien und Ausstellungspaläste auf der Karte: fertige und der im Bau, in Fünfteln, damit die Karte selten neu gezeichnet wird */
export function festBauten(g: Game): Record<string, { art: FestArt; teil: number; offen: boolean }> { const { fest: f, erbe } = stand(g), o = Object.fromEntries(Object.entries(erbe).map(([id, e]) => [id, { art: e.art, teil: 5, offen: false }])); if (f) o[f.ort] = { art: f.art, teil: Math.floor(baustand(f, g.hour) * 5), offen: !!f.offen }; return o; }
/** Während eines Bahnstreiks stehen die Züge der Region dort, wo sie bei seinem Beginn waren */
export function zugRuhe(g: Game): { h: number; da: (p: P) => boolean } | null { const s = streik(g); if (!s) return null; const l = region(s.region!)!.orte.map(ort); return { h: s.seit, da: p => l.some(o => Math.abs(o[1] - p[1]) < 2.3 && km(o, p) < 250) }; }
/** Was gerade zu tun ist, für die Liste der nächsten Schritte */
export function anlassSchritte(g: Game): { text: string; act: string; id: string }[] {
  const { fest: f, stoer: s } = stand(g), a: { text: string; act: string; id: string }[] = []; if (s && !s.haltung && g.hour < s.bis) { const n = s.art === 'vulkan' ? betroffen(g).length : 1; if (n) a.push({ text: s.art === 'streik' ? `Bahnstreik ${region(s.region!)!.in}: Was tust du?` : `Asche vom ${s.name}: ${n === 1 ? 'eine Linie' : `${n} Linien`} betroffen`, act: 'wett', id: 'E:stoer' }); }
  if (f && !f.zusagen.length && g.ships.some(x => x.design.pax > 0)) a.push({ text: `${FESTE[f.art].kurz} in ${city(f.ort).name}: ${G.portLevel(g, f.ort) ? 'Schiffe vormerken' : 'Landeplatz fehlt'}`, act: 'wett', id: 'E:fest' }); return a;
}
