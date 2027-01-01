// Leben auf der Karte: Kurse von Hand, Wind, Funde und die Erkundung ferner Gegenden
import { geoDistance, geoInterpolate } from 'd3-geo';
import { HOME, city } from './data';
import * as D from './depth';
import * as G from './game';
import * as S from './spannung';
import * as H from './gebraucht';
import * as O from './sonder';
import { dabei, lageText } from './expedition';
import type { Effs } from './baum';
import type { Game, Ship } from './game';
export type P = [number, number];
export type FundArt = 'schiffbruch' | 'ballon' | 'fest' | 'bergdorf' | 'treibgut';
export interface Fund { id: number; art: FundArt; name: string; p: P; bis: number; geld: number; ruf: number }
export interface KartenStand { funde: Fund[]; fundAb: number; /** Ein Schiff steht über seinem Fund und wartet auf eine Entscheidung */ da: { ship: number; id: string; bis: number } | null; sicht: string; gegend: string[]; gefunden: number }
export function neueKarte(): KartenStand { return { funde: [], fundAb: 24 * 30, da: null, sicht: '', gegend: [], gefunden: 0 }; }
const stand = (g: Game) => g.x.s.karte, km = (a: P, b: P) => geoDistance(a, b) * 6371, grad = Math.PI / 180;

// ---------- Strecken ----------
export const bahnKm = (b: P[]) => { let l = 0; for (let i = 1; i < b.length; i++) l += km(b[i - 1], b[i]); return l; };
/** Der Weg eines Schiffs: von Hand gezogen oder geradeaus */
export const weg = (s: Ship): P[] => { if (s.bahn) return s.bahn; const a = city(s.from), b = city(s.to); return [[a.lon, a.lat], [b.lon, b.lat]]; };
export function punkt(b: P[], x: number): P { for (let i = 1; i < b.length; i++) { const l = km(b[i - 1], b[i]); if (x <= l || i === b.length - 1) return l < 1e-6 ? b[i] : geoInterpolate(b[i - 1], b[i])(G.clamp(x / l, 0, 1)) as P; x -= l; } return b[0]; }
/** Zwei Punkte kurz vor und hinter einer Stelle, für die Richtung des Schiffs */
export const richtungAuf = (b: P[], x: number): [P, P] => { const L = bahnKm(b); x = G.clamp(x, 6, Math.max(6, L - 6)); return [punkt(b, x - 5), punkt(b, x + 5)]; };
function bisher(b: P[], x: number): P[] { const o: P[] = [b[0]]; for (let i = 1; i < b.length; i++) { const l = km(b[i - 1], b[i]); if (x < l) { if (x > .5) o.push(punkt([b[i - 1], b[i]], x)); return o; } o.push(b[i]); x -= l; } return o; }
/** Weiche Kurve von a über v nach e, ohne a selbst */
export function kurve(a: P, v: P, e: P): P[] { const nah = (x: number) => a[0] + ((x - a[0] + 540) % 360 + 360) % 360 - 180, V = [nah(v[0]), v[1]], E = [nah(e[0]), e[1]], p = km(a, v), q = km(v, e), t = G.clamp(p / Math.max(1, p + q), .25, .75), c = [0, 1].map(i => (V[i] - (1 - t) ** 2 * a[i] - t * t * E[i]) / (2 * t * (1 - t))), o: P[] = []; for (let i = 1; i <= 16; i++) { const u = i / 16; o.push([(((1 - u) ** 2 * a[0] + 2 * u * (1 - u) * c[0] + u * u * E[0] + 540) % 360 + 360) % 360 - 180, G.clamp((1 - u) ** 2 * a[1] + 2 * u * (1 - u) * c[1] + u * u * E[1], -88, 89)]); } o[15] = e; return o; }

/** Weicher Weg von a durch alle Punkte nach e, ohne a selbst */
export function bogen(a: P, via: P[], e: P): P[] {
  if (!via.length) return [e]; if (via.length === 1) return kurve(a, via[0], e);
  const l: P[] = [a]; for (const p of [...via, e]) { const x = l[l.length - 1][0]; l.push([x + ((p[0] - x + 540) % 360 + 360) % 360 - 180, p[1]]); } const o: P[] = [], N = 12, rund = (x: number) => ((x + 540) % 360 + 360) % 360 - 180;
  for (let i = 1; i < l.length; i++) { const p0 = l[Math.max(0, i - 2)], p1 = l[i - 1], p2 = l[i], p3 = l[Math.min(l.length - 1, i + 1)]; for (let j = 1; j <= N; j++) { const t = j / N, f = (k: 0 | 1) => .5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t ** 3); o.push([rund(f(0)), G.clamp(f(1), -88, 89)]); } } o[o.length - 1] = e; return o;
}
/** Kilometer ab Start, an denen ein Weg einem Punkt am nächsten kommt */
function stelle(b: P[], v: P) { let x = 0, top = 1e9, o = 0; for (let i = 1; i < b.length; i++) { const l = km(b[i - 1], b[i]), n = Math.max(1, Math.ceil(l / 25)); for (let j = 0; j <= n; j++) { const d = km(punkt([b[i - 1], b[i]], l * j / n), v); if (d < top) { top = d; o = x + l * j / n; } } x += l; } return o; }
/** Gezogene Punkte, die noch vor dem Schiff liegen */
const offeneVia = (s: Ship) => (s.via ?? []).map(p => ({ p, x: stelle(weg(s), p) })).filter(o => o.x > s.done + 4);
/** Anfasser auf dem Weg. neu: Hier entsteht beim Ziehen ein weiterer Punkt vor dem i-ten, sonst wandert der i-te */
export interface Griff { i: number; neu: boolean; x: number }
export function griffe(s: Ship, max: number): Griff[] {
  const v = offeneVia(s), xs = [s.done, ...v.map(o => o.x), s.km], o: Griff[] = v.map((q, i) => ({ i, neu: false, x: q.x })); if (v.length < max) for (let i = 1; i < xs.length; i++) if (xs[i] - xs[i - 1] > 30) o.push({ i: i - 1, neu: true, x: (xs[i - 1] + xs[i]) / 2 }); return o;
}
/** Welcher Griff gemeint ist, wenn jemand den Weg an der Stelle x anfasst. Ist kein Platz für einen weiteren Punkt, wandert der nächste */
export function griffAn(s: Ship, max: number, x: number): Griff { const v = offeneVia(s); if (v.length < max) return { i: v.filter(o => o.x < x).length, neu: true, x }; const i = v.reduce((a, o, j) => Math.abs(o.x - x) < Math.abs(v[a].x - x) ? j : a, 0); return { i, neu: false, x }; }

// ---------- Wind ----------
/** Wind in km/h nach Osten und Norden. Die Felder ziehen langsam über die Karte, im Mittel hebt sich alles auf */
export function windAt(lon: number, lat: number, h: number): P { const a = lon * grad, b = lat * grad; return [7.5 * Math.sin(26 * b + h * .013 + 1.4 * Math.sin(6 * a - h * .021)) + 2.5 * Math.sin(17 * a + 9 * b + h * .03), 6 * Math.sin(17 * a - h * .024 + 1.2 * Math.sin(11 * b + h * .009)) + 2 * Math.sin(31 * b - 11 * a - h * .017)]; }
/** Was der Wind einem Schiff auf seinem Weg an der Stelle x schenkt oder nimmt, in km/h */
function schub(b: P[], x: number, h: number) { const p = punkt(b, Math.max(0, x - 4)), q = punkt(b, x + 4), o = (((q[0] - p[0] + 540) % 360 + 360) % 360 - 180) * Math.cos(p[1] * grad), n = q[1] - p[1], l = Math.hypot(o, n); if (l < 1e-9) return 0; const w = windAt(p[0], p[1], h); return (w[0] * o + w[1] * n) / l; }
export function rueckenwind(g: Game, s: Ship, p: P) {
  if (s.bahn) return schub(s.bahn, s.done, g.hour); // Geradeaus zeigt der Kurs vom Schiff zum Ziel, das spart viel Rechnung
  const e = city(s.to), d = (e.lon - p[0]) * grad, a = p[1] * grad, b = e.lat * grad, o = Math.sin(d) * Math.cos(b), n = Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(d), l = Math.hypot(o, n); if (l < 1e-6) return 0; const w = windAt(p[0], p[1], g.hour); return (w[0] * o + w[1] * n) / l;
}

// ---------- Kurs ziehen ----------
export interface Plan { bahn: P[]; km: number; ziel?: { id: string; km: number }; name?: string; /** Mehrweg in km */ mehr: number; /** Stunden bis zur Ankunft */ zeit: number; /** Unterschied zum bisherigen Kurs */ dz: number; sturm: number; sturmAlt: number; fehler?: string; ausflug: boolean; /** Was der Kurs für einen Sonderauftrag bringt */ auftrag?: O.Urteil | null; /** Punkte, durch die der Kurs führt */ via?: P[]; /** Nächster Halt eines Sonderauftrags statt eines Kurses */ halt?: string }
export const tempo = (g: Game, s: Ship) => G.shipSpecs(s).cruise * D.speedK(g, s) * (s.cond < 40 ? .8 : 1) * (G.has(g, 'peilung') ? 1.05 : 1);
/** Fährt einen Weg in Gedanken ab: Stunden bis zum Ende und wie viele sichtbare Gewitter ihn kreuzen */
function vorschau(g: Game, s: Ship, b: P[], ab: number, je?: (p: P, h: number, an: boolean) => void) {
  const L = bahnKm(b), v = tempo(g, s), nacht = G.has(g, 'nacht'), st = g.storms.filter(o => G.stormVisible(g, o)), tr = new Set<number>(); let x = ab, h = 0;
  while (x < L && h < 900) { h++; const u = (g.hour + h) % 24; if (nacht || (u >= 5 && u < 21)) x += Math.max(12, v + schub(b, x, g.hour + h)); const p = punkt(b, x); je?.(p, h, x >= L); for (const o of st) if (km(p, [o.lon + o.vx / 6 * h, o.lat + o.vy / 6 * h]) < o.r * G.stormLife(o, g.hour + h)) tr.add(o.id); }
  return { h, n: tr.size };
}
/** Stunden bis zum Ziel auf dem jetzigen Kurs */
export const fahrzeit = (g: Game, s: Ship) => vorschau(g, s, weg(s), s.done).h;
/** Was der jetzige Kurs für den Auftrag des Schiffs bringt. Gemerkt bis zur nächsten Stunde oder zum nächsten Kurs */
const gemerkt = new WeakMap<Ship, { h: number; b?: P[]; done: number; u: O.Urteil | null }>();
export function aussicht(g: Game, s: Ship): O.Urteil | null { const a = gemerkt.get(s); if (a && a.h === g.hour && a.b === s.bahn && a.done === s.done) return a.u; const pr = O.pruefer(g, s), u = pr ? pr.urteil(vorschau(g, s, weg(s), s.done, pr.je).h) : null; gemerkt.set(s, { h: g.hour, b: s.bahn, done: s.done, u }); return u; }
/** Ausflüge fahren mit Reserve und ohne Gäste, darum geht etwas mehr als auf Linie */
const weite = (s: Ship) => G.shipSpecs(s).range * 1.1 + 220;
export function lenkbar(g: Game, s: Ship): string | null {
  if (dabei(g, s)) return 'Das Schiff ist auf Expedition.'; if (s.status === 'werft') return 'Das Schiff liegt in der Halle.'; if (H.beschaedigt(s)) return 'Erst reparieren lassen.'; if (g.crises.some(c => c.ship === s.id)) return 'Erst den Zwischenfall klären.'; if (g.x.s.rennen?.ship === s.id) return 'Das Schiff fährt um die Wette.'; if (stand(g).da?.ship === s.id) return 'Das Schiff steht schon am Ziel.';
  if (s.status === 'dock') { if (s.charter != null) return 'Das Schiff hat einen Auftrag.'; if (s.plan) return 'Das Schiff wartet auf den Umbau.'; if (s.cond < 30) return 'Erst überholen: Zustand unter 30 %.'; } return null;
}
export const ziele = (g: Game): { id: string; name: string; p: P; fund?: Fund; gegend?: Gegend }[] => [...stand(g).funde.map(f => ({ id: 'f' + f.id, name: f.name, p: f.p, fund: f })), ...GEGENDEN.filter(o => !stand(g).gegend.includes(o.id)).map(o => ({ id: 'g' + o.id, name: o.name, p: o.p, gegend: o }))];
export const ziel = (g: Game, id: string) => ziele(g).find(z => z.id === id);
/** griff: Nur dieser Punkt des Kurses ändert sich, die übrigen bleiben. v = null: wieder geradeaus */
export function planen(g: Game, s: Ship, v: P | null, zid?: string | null, griff?: Griff | null): Plan {
  if (zid?.[0] === 's') v = O.markePunkt(g, zid) ?? v;
  const z = zid ? ziel(g, zid) : undefined, dock = s.status === 'dock', leer: Plan = { bahn: [], km: 0, mehr: 0, zeit: 0, dz: 0, sturm: 0, sturmAlt: 0, ausflug: dock, name: z?.name }, f = lenkbar(g, s); if (f) return { ...leer, fehler: f };
  if (dock) {
    if (!z) return { ...leer, fehler: 'Zieh das Schiff auf einen Fund oder eine ferne Gegend.' }; const a = city(s.at), A: P = [a.lon, a.lat], d = km(A, z.p), b: P[] = [A, z.p, A], w = vorschau(g, s, b, 0), p: Plan = { ...leer, bahn: b, km: d * 2, ziel: { id: z.id, km: d }, mehr: d * 2, zeit: w.h, dz: w.h, sturm: w.n };
    return { ...p, fehler: vergeben(g, s, z.id) ?? (p.km > weite(s) ? 'Hin und zurück ist zu weit für dieses Schiff.' : undefined) };
  }
  const alt = weg(s), hier = punkt(alt, s.done), vor = bisher(alt, s.done), e = alt[alt.length - 1], vorKm = bahnKm(vor), via = z || !v ? [] : griff ? offeneVia(s).map(o => o.p) : [v]; if (griff && v && !z) via.splice(griff.i, griff.neu ? 0 : 1, v); const b: P[] = z ? [...vor, z.p, e] : [...vor, ...bogen(hier, via, e)], L = bahnKm(b), pr = O.pruefer(g, s), neu = vorschau(g, s, b, vorKm, pr?.je), war = vorschau(g, s, alt, s.done), mehr = (L - vorKm) - (bahnKm(alt) - s.done), direkt = km(hier, e);
  return { ...leer, bahn: b, via, km: L, ziel: z && { id: z.id, km: vorKm + km(hier, z.p) }, mehr, zeit: neu.h, dz: neu.h - war.h, sturm: neu.n, sturmAlt: war.n, auftrag: pr?.urteil(neu.h), fehler: (z && vergeben(g, s, z.id)) ?? (L > Math.max(weite(s), bahnKm(alt)) ? 'So weit reicht der Kraftstoff nicht.' : !z && L - vorKm > direkt * 2.2 + 200 ? 'Der Umweg ist zu groß.' : undefined) };
}
const vergeben = (g: Game, s: Ship, id: string) => { const o = g.ships.find(x => x !== s && x.ziel?.id === id); return o ? `Die ${o.design.name} ist schon dorthin unterwegs.` : null; };
/** Setzt den gezogenen Kurs. Mehr Kilometer kosten mehr Kraftstoff, ein wieder verkürzter Umweg gibt ihn zurück */
export function kursSetzen(g: Game, s: Ship, p: Plan): string | null {
  if (p.fehler) return p.fehler; if (p.ausflug) G.ausflug(g, s, p.bahn);
  else {
    if (p.mehr > 0) { const geld = D.use(g, 'benzin', G.shipSpecs(s).burn * p.mehr / Math.max(15, G.shipSpecs(s).cruise) * D.fuelK(g, s)); G.pay(g, 'gas', -geld); s.mehr = { km: (s.mehr?.km ?? 0) + p.mehr, geld: (s.mehr?.geld ?? 0) + geld }; }
    else if (p.mehr < 0 && s.mehr) { const t = Math.min(1, -p.mehr / s.mehr.km), geld = s.mehr.geld * t; G.pay(g, 'gas', geld); s.mehr = t < .9999 ? { km: s.mehr.km * (1 - t), geld: s.mehr.geld - geld } : undefined; if (!s.mehr) delete s.mehr; }
    if (p.via?.length) s.via = p.via; else delete s.via; s.bahn = p.bahn; s.km = p.km; s.done = Math.min(s.done, s.km); }
  if (p.ziel) s.ziel = p.ziel; else delete s.ziel; S.zaehle(g, 'kurs'); if (p.ziel) G.note(g, `Die ${s.design.name} nimmt Kurs auf: ${p.name}.`); return null;
}
/** Kurs für die Anzeige: Wohin fährt ein Schiff, wenn es nicht einfach auf Linie ist? */
export const kursText = (g: Game, s: Ship) => s.status !== 'fahrt' ? null : dabei(g, s) ? `Expedition. ${lageText(g)}` : s.ziel ? `Kurs auf ${ziel(g, s.ziel.id)?.name ?? 'ein Ziel'}, noch ${Math.max(0, Math.round(s.ziel.km - s.done)).toLocaleString('de-DE')} km` : s.from === s.to ? `Auf dem Rückweg nach ${city(s.to).name}, noch ${Math.round(s.km - s.done).toLocaleString('de-DE')} km` : null;

// ---------- Unterwegs ----------
/** Nach jeder Stunde Fahrt: Nebel lichten, Ziele erreichen. p ist der Ort vor dieser Stunde. true: Das Schiff bleibt stehen */
const feld = new WeakMap<Ship, number>();
export function unterwegs(g: Game, s: Ship, p: P): boolean {
  const c = Math.floor((p[1] + 90) / RASTER) * BREIT + Math.floor((p[0] + 180) / RASTER); if (feld.get(s) !== c) { feld.set(s, c); aufdecken(g, p, 260); }
  if (stand(g).gegend.length < GEGENDEN.length) for (const o of GEGENDEN) if (Math.abs(o.p[1] - p[1]) < 4 && !stand(g).gegend.includes(o.id) && km(o.p, p) < 260) entdecken(g, s, o);
  const z = s.ziel; if (!z || s.done < z.km) return false; const f = ziel(g, z.id)?.fund; if (!f) { delete s.ziel; return false; }
  s.done = z.km; const k = stand(g); if (k.da) return true; k.da = { ship: s.id, id: z.id, bis: g.hour + 30 }; return true;
}
/** Hält ein Schiff über seinem Fund fest. Kommt keine Antwort, handelt der Kapitän */
export function haelt(g: Game, s: Ship) { const d = stand(g).da; if (d?.ship !== s.id) return false; if (g.hour > d.bis) fundFertig(g, null); return true; }
export interface FundLohn { titel: string; text: string; geld: number; ruf: number; bild: string }
export const ARTEN: Record<FundArt, { titel: string; bild: string; flug: 'rettung' | 'abwurf' | 'pass' | null; ruf: number; geld: number; text: string; tat: string; ohne: string }> = {
  schiffbruch: { titel: 'Schiffbruch', bild: 'mod_echolot', flug: 'rettung', ruf: 3, geld: .55, text: 'Ein Dampfer ist gesunken. Die Leute treiben in Rettungsbooten und schießen rote Leuchtkugeln.', tat: 'Alle sind an Bord und trinken heißen Tee.', ohne: 'Der Kapitän holt die Leute mit dem Beiboot herauf.' },
  ballon: { titel: 'Ballon in Not', bild: 'tech_korb', flug: 'rettung', ruf: 2.2, geld: .45, text: 'Vier Ballonfahrer sind in der Wildnis niedergegangen. Kein Weg führt zu ihnen.', tat: 'Die Ballonfahrer sitzen im Laufgang und erzählen.', ohne: 'Der Kapitän lässt eine Strickleiter hinunter.' },
  fest: { titel: 'Post zum Jahrmarkt', bild: 'mod_abwurf', flug: 'abwurf', ruf: 1.6, geld: .8, text: 'Drei Dörfer feiern und wünschen sich ihre Post aus der Luft, genau in den Kalkring.', tat: 'Die Kinder rennen den Postsäcken hinterher.', ohne: 'Der Kapitän wirft die Säcke im Vorbeiflug ab.' },
  bergdorf: { titel: 'Bergdorf in Not', bild: 'tech_hoehe', flug: 'pass', ruf: 3, geld: .75, text: 'Das Dorf braucht Arznei. Der Weg führt durch ein enges Tal im Nebel, nur Signalfeuer zeigen ihn.', tat: 'Die Arznei ist da. Im Dorf läuten die Glocken.', ohne: 'Der Kapitän fährt außen herum und kommt spät an.' },
  treibgut: { titel: 'Treibgut', bild: 'gebraucht', flug: null, ruf: .3, geld: .7, text: 'Ein verlassener Frachter treibt auf dem Wasser. Die Ladung gehört dem, der sie birgt.', tat: 'Die Mannschaft hievt Kisten an Bord.', ohne: 'Die Mannschaft hievt Kisten an Bord.' },
};
/** punkte: selbst geflogen mit 0 bis 100 Punkten. null: Der Kapitän hat es gemacht */
export function fundFertig(g: Game, punkte: number | null, belastung = 0): FundLohn | null {
  const k = stand(g), d = k.da, s = g.ships.find(x => x.id === d?.ship), f = d && ziel(g, d.id)?.fund; k.da = null; if (!s || !f) { if (s) delete s.ziel; return null; }
  delete s.ziel; k.funde = k.funde.filter(x => x !== f); const a = ARTEN[f.art], q = !a.flug ? 1 : punkte === null ? .4 : punkte > 0 ? .4 + punkte / 100 * .8 : 0, geld = Math.round(f.geld * q / 100) * 100, ruf = f.ruf * q; if (q) { k.gefunden++; S.zaehle(g, 'fund'); G.pay(g, 'praemien', geld); G.addRep(g, ruf); G.erfahrung(g, 8 + 14 * q); D.learn(g, s.captain, punkte ? 2 : 1); S.pop(g, f.p, `+${geld.toLocaleString('de-DE')} M`, 'gold'); }
  if (punkte) { const b = g.x.s.flug; S.zaehle(g, 'selbst'); if (a.flug === 'rettung') b.gerettet += f.art === 'schiffbruch' ? 9 : 4; if (a.flug === 'abwurf') b.post++; } s.cond = Math.max(5, s.cond - belastung * .15);
  const text = q ? punkte === null ? a.ohne : a.tat : 'Diesmal hat es nicht geklappt. Andere müssen helfen.'; G.note(g, `${f.name}: ${text}`, q ? 'gut' : 'schlecht'); return { titel: f.name, text, geld, ruf, bild: a.bild };
}

// ---------- Funde ----------
const ORTE: Record<FundArt, [string, number, number][]> = {
  schiffbruch: [['Schiffbruch auf der Nordsee', 5.2, 54.9], ['Schiffbruch vor Jütland', 7.2, 56.9], ['Schiffbruch auf der Ostsee', 17.6, 55.7], ['Schiffbruch im Kanal', -1.4, 50.1], ['Schiffbruch in der Biskaya', -4.6, 45.8], ['Schiffbruch in der Adria', 15.6, 43.2], ['Schiffbruch vor Korsika', 7.7, 43.2], ['Schiffbruch vor Sardinien', 11.3, 40.2], ['Schiffbruch in der Ägäis', 25.1, 38.6], ['Schiffbruch auf dem Schwarzen Meer', 32.4, 43.6], ['Schiffbruch vor Irland', -11.5, 51.6], ['Schiffbruch vor Neufundland', -49, 45.5], ['Schiffbruch vor den Azoren', -30, 40], ['Schiffbruch in der Karibik', -75, 15.5], ['Schiffbruch im Golf von Mexiko', -90, 25.5], ['Schiffbruch im Arabischen Meer', 63, 16], ['Schiffbruch vor Ceylon', 84, 8], ['Schiffbruch im Südchinesischen Meer', 114, 14], ['Schiffbruch vor Kapstadt', 15.5, -35.4], ['Schiffbruch vor Brasilien', -36, -16], ['Schiffbruch in der Tasmansee', 158, -36]],
  ballon: [['Ballon in Not im Böhmerwald', 13.4, 49], ['Ballon in Not in den Ardennen', 5.6, 50.1], ['Ballon in Not in den Vogesen', 7, 48.1], ['Ballon in Not im Harz', 10.7, 51.8], ['Ballon in Not in den Masuren', 21.6, 53.8], ['Ballon in Not in der Auvergne', 2.9, 45.4], ['Ballon in Not in der Puszta', 20.9, 47.5], ['Ballon in Not in der Heide', 9.9, 53.1], ['Ballon in Not in Småland', 15, 57.2], ['Ballon in Not in Kastilien', -4.5, 41.6], ['Ballon in Not in der Ukraine', 30.5, 49.2], ['Ballon in Not in Anatolien', 33.5, 39.3], ['Ballon in Not in der Prärie', -98, 41], ['Ballon in Not in der Pampa', -63, -34], ['Ballon in Not in der Savanne', 35, -3], ['Ballon in Not im Hochland von Dekkan', 77, 17]],
  fest: [['Kirchweih in der Rhön', 10, 50.4], ['Weinfest an der Mosel', 6.9, 49.9], ['Almfest im Allgäu', 10.4, 47.6], ['Jahrmarkt in der Pfalz', 8, 49.3], ['Jahrmarkt in Burgund', 4.6, 47.1], ['Hafenfest in Friesland', 6.8, 53.3], ['Erntefest in Mähren', 16.8, 49.3], ['Lavendelfest in der Provence', 5.6, 43.9], ['Pferdemarkt in Ungarn', 19.4, 46.8], ['Mittsommer in Dalarna', 14.6, 60.8], ['Weinlese in der Toskana', 11.3, 43.4], ['Fischerfest in Galicien', -8.2, 42.6], ['Jahrmarkt in Kansas', -97.6, 38.4], ['Kaffeefest in São Paulo', -47.4, -21.6], ['Lichterfest in Bengalen', 87.8, 24], ['Teefest in Kenia', 35.3, -.4]],
  bergdorf: [['Bergdorf in Not in Graubünden', 9.8, 46.6], ['Bergdorf in Not im Wallis', 7.7, 46.1], ['Bergdorf in Not in Tirol', 11, 46.9], ['Bergdorf in Not in den Dolomiten', 12, 46.5], ['Bergdorf in Not in Savoyen', 6.8, 45.7], ['Bergdorf in Not in der Tatra', 20, 49.2], ['Bergdorf in Not in den Pyrenäen', .7, 42.7], ['Bergdorf in Not in Jotunheimen', 8.4, 61.6], ['Bergdorf in Not in den Karpaten', 24.9, 45.6], ['Bergdorf in Not im Kaukasus', 43.5, 42.9], ['Bergdorf in Not in Colorado', -106.4, 38.9], ['Bergdorf in Not in den Anden', -70, -33], ['Bergdorf in Not in Kaschmir', 75.6, 34.3], ['Bergdorf in Not in den Japanischen Alpen', 137.7, 36.3]],
  treibgut: [['Treibgut auf der Nordsee', 3.4, 56], ['Treibgut auf der Ostsee', 19.6, 57.4], ['Treibgut vor Marseille', 5.2, 42.6], ['Treibgut im Tyrrhenischen Meer', 12.6, 39.4], ['Treibgut im Ionischen Meer', 18.6, 37.8], ['Treibgut vor Madeira', -14.5, 34.5], ['Treibgut vor Island', -16, 61.8], ['Treibgut im Atlantik', -42, 34], ['Treibgut vor Kalifornien', -126, 33], ['Treibgut vor Hawaii', -150, 25], ['Treibgut im Roten Meer', 38, 20.5], ['Treibgut vor Java', 106, -10.5]],
};
/** Wo gibt es ein Schiff oder einen Landeplatz, von dem aus sich ein Ort hin und zurück erreichen lässt? */
export const erreichbar = (g: Game, p: P) => { const b = Object.keys(g.ports).filter(c => G.portLevel(g, c) > 0 || c === HOME); return g.ships.some(s => { const r = weite(s) * .48; return [...(s.status === 'dock' ? [s.at] : [s.to]), ...b].some(c => km(p, [city(c).lon, city(c).lat]) < r); }); };
export function neuerFund(g: Game, art?: FundArt): Fund | null {
  const k = stand(g), l = (Object.keys(ORTE) as FundArt[]).filter(a => !art || a === art).map(a => [a, ORTE[a].filter(o => !k.funde.some(f => f.name === o[0]) && erreichbar(g, [o[1], o[2]]))] as const).filter(o => o[1].length); if (!l.length) return null;
  const [a, o] = l[Math.floor(G.rnd(g) * l.length)], [name, lon, lat] = o[Math.floor(G.rnd(g) * o.length)], f: Fund = { id: g.nid++, art: a, name, p: [lon, lat], bis: g.hour + 24 * (16 + G.rnd(g) * 10), geld: S.mass(g) * ARTEN[a].geld * (.8 + G.rnd(g) * .4), ruf: ARTEN[a].ruf }; k.funde.push(f); G.note(g, `Auf der Karte: ${name}. Zieh ein Schiff dorthin.`, 'gut'); return f;
}
export function kartenTag(g: Game) {
  const k = stand(g); if (k.da && !g.ships.some(s => s.id === k.da!.ship)) k.da = null; k.funde = k.funde.filter(f => f.bis > g.hour || g.ships.some(s => s.ziel?.id === 'f' + f.id));
  if (g.hour >= k.fundAb && g.stats.trips > 4 && g.ships.length) { k.fundAb = g.hour + 24 * (20 + G.rnd(g) * 25); if (k.funde.length < 3) neuerFund(g); }
}

// ---------- Erkundung ----------
export interface Gegend { id: string; name: string; p: P; text: string; bild: string; eff: Effs; wirkt: string }
const E = (id: string, name: string, lon: number, lat: number, bild: string, eff: Effs, wirkt: string, text: string): Gegend => ({ id, name, p: [lon, lat], text, bild, eff, wirkt });
export const GEGENDEN: Gegend[] = [
  E('hebriden', 'Die Hebriden', -7.2, 57.7, 'ort_lon', { fahrgeld: .06 }, 'Fahrgelder 6 % höher', 'Schafe, Steinkreise und Robben. Die Fischer rudern hinaus und winken mit ihren Mützen.'), E('lappland', 'Lappland', 23.5, 68.4, 'ort_sto', { nachfrage: .1 }, '10 % mehr Reisende', 'Rentierherden ziehen unter dem Schatten des Schiffs dahin. Um Mitternacht scheint die Sonne.'),
  E('spitzbergen', 'Spitzbergen', 16, 78.6, 'tech_hoehe', { forschung: .18 }, 'Forschung 18 % schneller', 'Eisberge treiben im Fjord. Die Gelehrten an Bord messen Tag und Nacht.'), E('groenland', 'Das Inlandeis Grönlands', -42, 69, 'ort_rey', { forschung: .15 }, 'Forschung 15 % schneller', 'Weißes Land bis zum Horizont. Niemand hat es je so gesehen.'),
  E('sahara', 'Das Hoggar-Gebirge', 5.7, 23.3, 'ort_kai', { ruhm: .5 }, '50 % mehr Ruf je Fahrt', 'Schwarze Felsnadeln ragen aus dem Sand. Tuareg reiten eine Stunde lang neben dem Schiff her.'), E('atlas', 'Der Hohe Atlas', -7.9, 31, 'ort_sev', { fahrgeld: .08 }, 'Fahrgelder 8 % höher', 'Lehmburgen kleben an den Hängen, dahinter leuchtet Schnee.'),
  E('nil', 'Die Nilquellen', 31.6, -1, 'ort_nai', { nachfrage: .15 }, '15 % mehr Reisende', 'Flusspferde tauchen ab, als der große Schatten über das Wasser zieht.'), E('kongo', 'Der Kongowald', 21.5, -.8, 'ort_los', { ruhm: .5 }, '50 % mehr Ruf je Fahrt', 'Tausend Kilometer grünes Dach und dazwischen ein Fluss, breit wie ein See.'),
  E('ararat', 'Der Ararat', 44.3, 39.7, 'ort_ist', { nachfrage: .1 }, '10 % mehr Reisende', 'Der Kapitän hält Ausschau nach der Arche. Gefunden hat er einen Hirten mit sehr gutem Käse.'), E('ural', 'Der Ural', 59.5, 60.5, 'ort_mos', { fracht: .15 }, 'Frachterlöse 15 % höher', 'Birken, Bergwerke und ein Bahnhof, an dem alle Leute zum Winken stehen.'),
  E('himalaya', 'Der Himalaya', 86.6, 28.3, 'ort_kal', { ruhm: 1 }, 'Doppelt so viel Ruf je Fahrt', 'Die Gipfel stehen höher als das Schiff. Aus einem Kloster klingen Hörner herüber.'), E('gobi', 'Die Wüste Gobi', 103.5, 43.2, 'ort_sha', { forschung: .15 }, 'Forschung 15 % schneller', 'In einer roten Felswand liegen Knochen, groß wie Balken.'),
  E('nordpol', 'Der Nordpol', 0, 87.5, 'tech_kreisel', { ruhm: 1 }, 'Doppelt so viel Ruf je Fahrt', 'Der Kompass dreht sich im Kreis. Alle Uhren stimmen hier zugleich.'), E('canyon', 'Der Grand Canyon', -112.3, 36.2, 'ort_sfr', { nachfrage: .15 }, '15 % mehr Reisende', 'Das Schiff schwebt am Rand, und unten passt der ganze Eiffelturm fünfmal hinein.'),
  E('amazonas', 'Der Amazonas', -62, -3.6, 'ort_rec', { fahrgeld: .1 }, 'Fahrgelder 10 % höher', 'Papageien begleiten das Schiff. Der Koch probiert elf neue Früchte.'), E('patagonien', 'Patagonien', -73, -50, 'ort_bue', { fahrgeld: .1 }, 'Fahrgelder 10 % höher', 'Blaue Gletscher brechen in stille Seen. Der Wind dreht viermal am Tag.'),
  E('suedsee', 'Tahiti', -149.5, -17.6, 'ort_hon', { nachfrage: .2 }, '20 % mehr Reisende', 'Die Kanus sind schneller am Landeplatz als die Haltemannschaft.'), E('uluru', 'Das rote Herz Australiens', 131, -25.3, 'ort_syd', { fracht: .2 }, 'Frachterlöse 20 % höher', 'Ein einziger Berg liegt in der Ebene wie ein schlafendes Tier.'),
];
/** Raster aus 3 Grad breiten Feldern, Zeile für Zeile vom Südpol an */
export const RASTER = 3, BREIT = 120, HOCH = 60;
export function sicht(g: Game): string {
  const k = stand(g); if (k.sicht.length === BREIT * HOCH) return k.sicht; k.sicht = '0'.repeat(BREIT * HOCH); const h = city(HOME); aufdecken(g, [h.lon, h.lat], 1050); for (const id of Object.keys(g.ports)) aufdecken(g, [city(id).lon, city(id).lat], 420);
  for (const r of g.routes) for (let i = 1; i < r.stops.length; i++) { const a = city(r.stops[i - 1]), b = city(r.stops[i]), w: P[] = [[a.lon, a.lat], [b.lon, b.lat]], L = bahnKm(w); for (let x = 0; x <= L; x += 200) aufdecken(g, punkt(w, x), 260); } return k.sicht;
}
export function aufdecken(g: Game, p: P, r: number) {
  const k = stand(g); if (k.sicht.length !== BREIT * HOCH) sicht(g); let a: string[] | null = null; const y0 = Math.floor((p[1] + 90) / RASTER), n = Math.ceil((r + 170) / 333) + 1;
  for (let y = Math.max(0, y0 - n); y <= Math.min(HOCH - 1, y0 + n); y++) { const lat = y * RASTER - 90 + RASTER / 2, m = Math.min(BREIT / 2, Math.ceil(n / Math.max(.03, Math.cos(lat * grad))) + 1), x0 = Math.floor((p[0] + 180) / RASTER); for (let i = -m; i <= m; i++) { const x = (x0 + i + BREIT * 2) % BREIT, j = y * BREIT + x; if ((a ?? k.sicht)[j] === '1') continue; if (km(p, [x * RASTER - 180 + RASTER / 2, lat]) < r + 170) (a ??= k.sicht.split(''))[j] = '1'; } }
  if (a) k.sicht = a.join('');
}
export function entdecken(g: Game, s: Ship, o: Gegend) {
  const k = stand(g); k.gegend.push(o.id); aufdecken(g, o.p, 520); if (s.ziel?.id === 'g' + o.id) { s.ziel = undefined; delete s.ziel; } const geld = Math.round(S.mass(g) * 1.3 / 500) * 500; G.pay(g, 'praemien', geld); G.addRep(g, 4); G.erfahrung(g, G.stufenMass(g) * .4); S.zaehle(g, 'gegend'); S.lohnSchub(g, o.name, `${o.wirkt}.`, o.eff); S.pop(g, o.p, o.name, 'gold');
  G.note(g, `Entdeckt: ${o.name}. ${o.text} Zeitungen zahlen ${geld.toLocaleString('de-DE')} Mark für den Bericht.`, 'gut'); D.zeigen(g, { art: 'bild', p: o.p, titel: o.name, text: o.text, bild: o.bild });
}
