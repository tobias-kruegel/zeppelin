// Wettstreit um Regionen: Wer in einer Region die meisten Gäste fährt, führt dort und hat einen Vorteil davon. Dazu die angekündigten Linien der Rivalen
import type { Eff, Effs } from './baum';
import { RIVALS, city } from './data';
import type { Gruppe } from './durchgang';
import * as D from './depth';
import * as G from './game';
import type { Game, Rival, Ship } from './game';
import { strecken } from './rundkurs';
import { pop, zaehle } from './spannung';
export interface Region { id: string; name: string; /** mit Artikel: „Die Führung …“ */ in: string; mitte: [number, number]; orte: string[]; eff: Effs; wirkt: string }
/** Jeder Ort gehört zu höchstens einer Region, jede Wirkung kommt nur einmal vor. Vorerst nur Europa */
export const REGIONEN: Region[] = [
  { id: 'alpen', name: 'Alpen', in: 'in den Alpen', mitte: [9.9, 46.6], orte: ['fri', 'zue', 'luz', 'mue', 'mai'], eff: { schaden: -.12 }, wirkt: 'Bergerfahrung: Schäden bei Zwischenfällen minus 12 %' },
  { id: 'rhein', name: 'Rhein und Ruhr', in: 'an Rhein und Ruhr', mitte: [7.4, 50.2], orte: ['stu', 'bad', 'fra', 'due'], eff: { preis: -.06 }, wirkt: 'Stahl aus erster Hand: neue Schiffe 6 % billiger' },
  { id: 'nordsee', name: 'Nordsee', in: 'an der Nordsee', mitte: [4.6, 54.2], orte: ['ham', 'ams', 'lon'], eff: { sturm: -.15 }, wirkt: 'Seewetterwarten: Sturmschäden minus 15 %' },
  { id: 'donau', name: 'Elbe und Donau', in: 'an Elbe und Donau', mitte: [15.3, 50.1], orte: ['ber', 'lei', 'wie', 'bud'], eff: { forschung: .08 }, wirkt: 'Technische Hochschulen: Forschung 8 % schneller' },
  { id: 'atlantik', name: 'Atlantikküste', in: 'an der Atlantikküste', mitte: [-3.2, 44.6], orte: ['par', 'mad', 'sev', 'lis'], eff: { verbrauch: -.06 }, wirkt: 'Günstige Hafenpreise: Kraftstoff minus 6 %' },
  { id: 'mittelmeer', name: 'Mittelmeer', in: 'am Mittelmeer', mitte: [18.6, 38.6], orte: ['rom', 'ath', 'ist'], eff: { fahrgeld: .05 }, wirkt: 'Sonnenreisen: Fahrgelder plus 5 %' },
  { id: 'ostsee', name: 'Ostsee und Russland', in: 'im Ostseeraum', mitte: [21.5, 58.4], orte: ['kop', 'sto', 'osl', 'pet', 'mos'], eff: { gas: -.15 }, wirkt: 'Kalte Luft trägt besser: Nachfüllgas minus 15 %' },
];
/** So heißt du in den Ranglisten */ export const DU = 'du';
export const DU_FARBE = '#e2604a', FARBE_LEER = '#8b9ba3';
/** Tage, über die Gäste gezählt werden. Ältere zählen immer weniger */ const FENSTER = 90;
/** Mit weniger Gästen führt niemand */ export const MINDEST = 40;
/** Um so viel muss ein Herausforderer vorn liegen, damit die Führung nicht täglich wechselt */ export const VORSPRUNG = 1.1;
/** Wo ein Rivale führt, fahren so viele Gäste weniger mit dir */ export const TREUE = .08;
const VON = new Map(REGIONEN.flatMap(r => r.orte.map(o => [o, r] as const))), EFFS = new Map(REGIONEN.flatMap(r => Object.entries(r.eff).map(([e, v]) => [e, { id: r.id, k: 1 + v }] as const)));
export const regionVon = (ort: string) => VON.get(ort), region = (id: string) => REGIONEN.find(r => r.id === id);
/** gaeste: je Region die Ein- und Aussteiger der letzten drei Monate nach Reederei. fuehrt: wer vorn liegt. war: wo du schon einmal geführt hast */
export interface RegionStand { an: boolean; gaeste: Record<string, Record<string, number>>; fuehrt: Record<string, string>; war: string[] }
export const neueRegionen = (): RegionStand => ({ an: false, gaeste: {}, fuehrt: {}, war: [] });
export interface LinienPlan { a: string; b: string; seit: number; ab: number; /** Du fährst die Strecke schon bei der Ankündigung */ eigen?: boolean }

// ---------- Zählen ----------
const dazu = (g: Game, ort: string, wer: string, n: number) => { const r = VON.get(ort); if (!r || !(n > 0)) return; const t = g.x.reg.gaeste[r.id] ??= {}; t[wer] = (t[wer] ?? 0) + n; };
export const rivale = (id: string) => RIVALS.find(r => r.id === id);
export const nameVon = (id: string) => id === DU ? 'Du' : rivale(id)?.name ?? '';
export const farbeVon = (id: string | undefined) => id === DU ? DU_FARBE : rivale(id ?? '')?.color ?? FARBE_LEER;
/** Gäste, die ein Rivale auf einer Linie am Tag fährt, beide Richtungen zusammen */
export function rivalGaeste(g: Game, r: Rival, a: string, b: string) {
  const d = G.dist(a, b), y = G.yearOf(g); return (rivale(r.id)?.klein ? 2.6 : 3.4 * Math.pow(G.market(g) / 4000, .62)) * Math.pow(Math.sqrt(city(a).pop * city(b).pop) / 160, .4) * G.clamp(.8 + (y - 1900) * .034, .8, 1.8) * G.clamp((d - 25) / 90, .15, 1);
}
/** Deine Gäste steigen aus. Gezählt wird am Start und am Ziel ihrer Reise */
export function gefahren(g: Game, aus: Gruppe[]) { for (const x of aus) { dazu(g, x.von, DU, x.n); dazu(g, x.nach, DU, x.n); } }
/** Älterer Spielstand: So stünde es, wenn schon immer gezählt worden wäre */
function beginnen(g: Game) {
  const reg = g.x.reg; reg.an = true; for (const r of g.rivals) if (!r.owned) for (const [a, b] of r.links) for (const o of [a, b]) dazu(g, o, r.id, rivalGaeste(g, r, a, b) * FENSTER);
  const l = g.routes.filter(r => g.ships.some(s => s.route === r.id)), alle = l.reduce((a, r) => a + r.trips, 0); if (alle) for (const r of l) { const s = new Set(r.stops), n = g.flow * FENSTER / 365 * r.trips / alle; for (const o of s) dazu(g, o, DU, n * 2 / s.size); }
  for (const r of REGIONEN) { const v = rangliste(g, r.id)[0]; if (v && v.n >= MINDEST) { reg.fuehrt[r.id] = v.wer; if (v.wer === DU) reg.war.push(r.id); } }
}
export const rangliste = (g: Game, id: string) => Object.entries(g.x.reg.gaeste[id] ?? {}).map(([wer, n]) => ({ wer, n })).filter(x => x.n >= 1).sort((a, b) => b.n - a.n);
export const fuehrt = (g: Game, id: string): string | undefined => g.x.reg.fuehrt[id];
export const gefuehrt = (g: Game, wer = DU) => REGIONEN.filter(r => g.x.reg.fuehrt[r.id] === wer).length;
/** Wie viele Gäste dir bis zur Führung fehlen, in drei Monaten. 0, wenn du führst */
export function fehlen(g: Game, id: string) { const t = g.x.reg.gaeste[id] ?? {}, f = g.x.reg.fuehrt[id]; return f === DU ? 0 : Math.max(0, Math.ceil(Math.max(MINDEST, f ? (t[f] ?? 0) * VORSPRUNG : 0) - (t[DU] ?? 0))); }

// ---------- Wirkung ----------
/** Faktor auf eine Wirkung durch die Regionen, in denen du führst */
export function vorteilK(g: Game, e: Eff) { const x = EFFS.get(e); return x && g.x.reg.fuehrt[x.id] === DU ? x.k : 1; }
/** Wo ein Rivale führt, bleiben ihm manche Gäste treu. Eine Absprache hebt das auf */
export function treueK(g: Game, a: string, b: string) { const fremd = (o: string) => { const r = VON.get(o), f = r && g.x.reg.fuehrt[r.id]; if (!f || f === DU) return false; const v = g.rivals.find(x => x.id === f); return !!v && !v.owned && v.pact <= g.hour; }; return fremd(a) || fremd(b) ? 1 - TREUE : 1; }

// ---------- Ein Tag ----------
export function regionenTag(g: Game) {
  const reg = g.x.reg; if (!reg.an) { beginnen(g); return; } for (const t of Object.values(reg.gaeste)) for (const k of Object.keys(t)) { t[k] *= 1 - 1 / FENSTER; if (t[k] < .5) delete t[k]; }
  for (const r of g.rivals) if (!r.owned) for (const [a, b] of r.links) { const n = rivalGaeste(g, r, a, b); dazu(g, a, r.id, n); dazu(g, b, r.id, n); }
  for (const r of REGIONEN) {
    const alt = reg.fuehrt[r.id], t = reg.gaeste[r.id] ?? {}, v = rangliste(g, r.id)[0]; if (alt && (t[alt] ?? 0) < MINDEST * .6) delete reg.fuehrt[r.id];
    if (!v || v.n < MINDEST || v.wer === alt || v.n < (t[alt] ?? 0) * VORSPRUNG) { if (alt === DU && !reg.fuehrt[r.id]) G.note(g, `Du führst nicht mehr ${r.in}. Dort fahren kaum noch Gäste mit dir.`, 'schlecht'); continue; } reg.fuehrt[r.id] = v.wer;
    if (v.wer === DU) { G.note(g, `Du führst jetzt ${r.in}. ${r.wirkt}.`, 'gut'); pop(g, r.mitte, `${r.name}: Du führst`, 'gold'); if (!reg.war.includes(r.id)) { reg.war.push(r.id); G.addRep(g, 2); G.erfahrung(g, 25); } }
    else if (alt === DU) G.note(g, `${nameVon(v.wer)} überholt dich ${r.in}. Der Vorteil ist verloren, bis du wieder vorn liegst.`, 'schlecht'); else G.note(g, `${nameVon(v.wer)} führt jetzt ${r.in}.`);
  }
}

// ---------- Angekündigte Linien ----------
export const planVon = (g: Game, id: string) => { const r = g.rivals.find(x => x.id === id); return r && !r.owned && r.plan ? { r, p: r.plan } : null; };
export const plaene = (g: Game) => g.rivals.filter(r => !r.owned && r.plan).map(r => ({ r, p: r.plan! }));
const faehrt = (g: Game, a: string, b: string) => g.routes.some(r => g.ships.some(s => s.route === r.id) && strecken(r.stops).some(([x, y]) => x === a && y === b || x === b && y === a));
/** Wohin ein Rivale als Nächstes will: gern dorthin, wo du führst, sonst irgendwohin */
export function zielWaehlen<T extends { id: string }>(g: Game, r: Rival, von: string, l: T[]): T {
  const frei = l.filter(c => !faehrt(g, von, c.id)), a = frei.length && r.rel > -20 ? frei : l, angriff = a.filter(c => { const q = VON.get(c.id) ?? VON.get(von); return q && g.x.reg.fuehrt[q.id] === DU; }), m = angriff.length && G.rnd(g) < .5 ? angriff : a; return m[Math.floor(G.rnd(g) * m.length)];
}
export function ankuendigen(g: Game, r: Rival, a: string, b: string) {
  r.plan = { a, b, seit: g.hour, ab: g.hour + 24 * Math.round(50 + G.rnd(g) * 30), eigen: faehrt(g, a, b) || undefined }; G.note(g, `${nameVon(r.id)} kündigt ${city(a).name} – ${city(b).name} an, in ${Math.round((r.plan.ab - g.hour) / 24)} Tagen.`);
}
/** Der Tag der Eröffnung ist da */
export function eroeffnen(g: Game, r: Rival) {
  const p = r.plan!; delete r.plan; if (!D.rivalMay(g, r, p.a, p.b)) { G.note(g, `${nameVon(r.id)} verzichtet auf ${city(p.a).name} – ${city(p.b).name}.`, 'gut'); return; }
  if (g.routes.some(q => q.stops.includes(p.a) && q.stops.includes(p.b))) r.rel -= 6; r.links.push([p.a, p.b]); r.ships = Math.ceil(r.links.length / 2); G.note(g, `${nameVon(r.id)} eröffnet ${city(p.a).name} – ${city(p.b).name}.`);
}
/** Dein Linienschiff kommt an. War die Strecke nur angekündigt, bist du der Erste, und der Rivale gibt auf */
export function zuvorgekommen(g: Game, s: Ship) {
  if (s.route == null || s.charter != null) return; for (const { r, p } of plaene(g)) if (!p.eigen && (p.a === s.from && p.b === s.to || p.a === s.to && p.b === s.from)) {
    delete r.plan; r.rel = Math.max(-100, r.rel - 6); G.addRep(g, 1.5); G.erfahrung(g, 20); zaehle(g, 'zuvor'); const c = city(s.to); pop(g, [c.lon, c.lat], 'Als Erster da!', 'gold'); G.note(g, `Zuvorgekommen: Die ${s.design.name} fährt ${city(s.from).name} – ${city(s.to).name} als Erste. ${nameVon(r.id)} gibt den Plan auf.`, 'gut');
  }
}
export const absprachePreis = (g: Game, r: Rival) => Math.round((5000 + r.links.length * 2500) * (1.3 - r.rel / 150) * G.wages(g) / 500) * 500;
/** Warum sich ein Rivale auf keine Absprache zu dieser Linie einlässt, sonst null */
export const abspracheProblem = (g: Game, r: Rival) => r.war > g.hour ? 'Mitten im Preiskampf wird nicht verhandelt.' : r.rel < -20 ? `${nameVon(r.id)} ist zu schlecht auf dich zu sprechen.` : g.cash < absprachePreis(g, r) ? 'Dafür reicht das Geld nicht.' : null;
export function absprechen(g: Game, id: string): string | null {
  const x = planVon(g, id); if (!x) return 'Dieser Plan hat sich erledigt.'; const e = abspracheProblem(g, x.r); if (e) return e; G.pay(g, 'praemien', -absprachePreis(g, x.r)); delete x.r.plan; x.r.cash += 15000; x.r.rel = Math.min(100, x.r.rel + 4);
  G.note(g, `Abgesprochen: ${nameVon(id)} lässt ${city(x.p.a).name} – ${city(x.p.b).name} dir.`, 'gut'); return null;
}
/** Nach einer Übernahme fahren die Gäste bei dir weiter */
export function uebernommen(g: Game, r: Rival) { delete r.plan; for (const t of Object.values(g.x.reg.gaeste)) if (t[r.id]) { t[DU] = (t[DU] ?? 0) + t[r.id]; delete t[r.id]; } for (const [k, v] of Object.entries(g.x.reg.fuehrt)) if (v === r.id) { g.x.reg.fuehrt[k] = DU; if (!g.x.reg.war.includes(k)) g.x.reg.war.push(k); } }

// ---------- Schiffe der Rivalen ----------
export interface RivalSchiff { rival: string; a: string; b: string; /** Anteil der Strecke von a nach b */ t: number; /** fährt gerade zurück */ rueck: boolean; faehrt: boolean }
/** Auf jeder Linie pendelt ein Schiff. Sein Ort folgt allein aus der Spielzeit, er steht deshalb nicht im Spielstand */
export function rivalSchiffe(g: Game, stunde: number): RivalSchiff[] {
  return g.rivals.flatMap(r => { const d = rivale(r.id); return r.owned || !d ? [] : r.links.map(([a, b], i) => {
    const h = G.dist(a, b) / d.kmh, halt = 10, n = 2 * (h + halt), t = (stunde + i * 37 + d.from * 5) % n, rueck = t >= h + halt, u = rueck ? t - h - halt : t, x = Math.min(1, u / h); return { rival: r.id, a, b, t: rueck ? 1 - x : x, rueck, faehrt: u < h };
  }); });
}
