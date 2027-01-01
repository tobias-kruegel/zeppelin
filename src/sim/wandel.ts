// Orte verändern sich: Wer gut angebunden ist, wächst und bekommt je nach Ladung ein eigenes Gesicht. Wo lange kein Schiff landet, geht es zurück.
import { CITIES, city } from './data';
import * as D from './depth';
import * as G from './game';
import { pop, zaehle } from './spannung';
import type { Game } from './game';
export type OrtArt = 'kur' | 'industrie' | 'post';
/** Umschlag klingt über zwei Monate ab, im Gleichgewicht steht hier also der von 60 Tagen */
export interface Wandel { /** Wachstum gegenüber dem Anfang: .3 heißt 30 % mehr Einwohner */ w: number; stufe: number; gaeste: number; post: number; fracht: number; /** Stunde der letzten Landung */ zuletzt: number; art: OrtArt | null; /** seit wann */ seit: number; /** Arten, die es hier schon gab: Den Lohn gibt es je Art nur einmal */ war?: OrtArt[] }
export const neuerWandel = (hour: number): Wandel => ({ w: 0, stufe: 0, gaeste: 0, post: 0, fracht: 0, zuletzt: hour, art: null, seit: hour });
const TAGE = 60, { clamp } = { clamp: (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)) };
/** Ab diesem Wachstum beginnt Stufe 1 bis 4. Zurück geht es erst etwas darunter, damit nichts hin und her springt */
export const SCHWELLEN = [.07, .22, .45, .7], HOECHST = .9, TIEF = -.15, LUFT = .025;
/** Ohne Landung in so vielen Tagen gilt ein Ort als vernachlässigt */
export const VERGESSEN = 120;
/** Eine Tonne Post oder Fracht zählt so viel wie so viele Gäste */
export const GEWICHT = { gaeste: 1, post: 30, fracht: 18 };
/** Lage und Geschichte geben jedem Ort eine Neigung. Entscheidend bleibt, was du bringst */
export const NEIGUNG: Record<OrtArt, string[]> = {
  kur: ['bad', 'luz', 'zue', 'fri', 'sev', 'rom', 'ath', 'mia', 'hav', 'hon', 'rio', 'los', 'rey', 'kap', 'nai', 'kai'],
  industrie: ['stu', 'due', 'lei', 'ber', 'mai', 'ham', 'chi', 'mos', 'kal', 'sha', 'bue', 'bud', 'osl', 'rec'],
  post: ['fra', 'mue', 'wie', 'par', 'lon', 'ams', 'kop', 'sto', 'mad', 'lis', 'ist', 'pet', 'kar', 'bom', 'sin', 'tok', 'syd', 'ney', 'sfr'],
};
const ANLAGE: Record<OrtArt, string[]> = { kur: ['hotel', 'garten'], industrie: ['schuppen', 'kuehlhaus'], post: ['postamt'] };
export const ARTEN: Record<OrtArt, { name: string; stufen: string[]; ladung: string; wirkung: (n: number) => string; text: string }> = {
  kur: { name: 'Kurort', stufen: ['Kurort', 'Bekannter Kurort', 'Weltbad'], ladung: 'Gäste', wirkung: n => `Reisende +${n * 4} %`, text: 'Die Gäste bleiben: Ein Kurhaus mit Park entsteht.' },
  industrie: { name: 'Industriestadt', stufen: ['Industriestadt', 'Große Industriestadt', 'Werkstatt der Welt'], ladung: 'Fracht', wirkung: n => `Fracht +${n * 12} %`, text: 'Deine Fracht bringt Arbeit: Am Stadtrand rauchen neue Schlote.' },
  post: { name: 'Postknoten', stufen: ['Postknoten', 'Großer Postknoten', 'Weltpostknoten'], ladung: 'Post', wirkung: n => `Post +${n * 12} %`, text: 'Briefe aus allen Richtungen treffen sich hier: Eine Hauptpost entsteht.' },
};
export const wandel = (g: Game, id: string): Wandel | undefined => g.x.orte[id];
export const wuchs = (g: Game, id: string) => g.x.orte[id]?.stufe ?? 0;
/** Ein Ort hat seine Art erst ab Stufe 2. Ausprägung 1 bis 3, ohne Art 0 */
export const kraft = (w: Wandel | undefined) => w?.art ? clamp(w.stufe - 1, 1, 3) : 0;
export const einwohner = (g: Game, id: string) => city(id).pop * 1000 * (1 + (g.x.orte[id]?.w ?? 0));
/** Kurzer Titel, leer solange nichts geschehen ist */
export const titel = (w: Wandel | undefined) => !w ? '' : w.stufe < 0 ? 'fällt zurück' : w.art ? ARTEN[w.art].stufen[kraft(w) - 1] : ['', 'im Aufschwung', 'aufgeblüht', 'stark gewachsen', 'glanzvoll'][w.stufe];

/** Ein Schiff bringt oder holt etwas. Gäste, die nur durchfahren, zählen nicht */
export function umschlag(g: Game, id: string, gaeste: number, post: number, fracht: number) { const w = g.x.orte[id] ??= neuerWandel(g.hour); w.gaeste += gaeste; w.post += post; w.fracht += fracht; w.zuletzt = g.hour; }
/** Umschlag im Monat, in Gästen gerechnet */
export const punkte = (w: Wandel) => (w.gaeste * GEWICHT.gaeste + w.post * GEWICHT.post + w.fracht * GEWICHT.fracht) / TAGE * 30;
/** So viel Umschlag im Monat braucht ein Ort für gutes Wachstum. Große Städte und spätere Zeiten wollen mehr */
export const bedarf = (g: Game, id: string) => 560 * Math.pow(city(id).pop / 200, .35) * (1 + g.epoch * 1.4);
/** Zahl der Orte, die von hier aus mit einer befahrenen Linie zu erreichen sind */
export const nachbarn = (g: Game, id: string) => new Set(g.routes.filter(r => r.stops.includes(id) && g.ships.some(s => s.route === r.id)).flatMap(r => r.stops)).size - 1;
export const vergessen = (g: Game, w: Wandel) => g.hour - w.zuletzt > VERGESSEN * 24;
/** Wohin sich ein Ort bei gleichbleibendem Verkehr entwickelt */
export function ziel(g: Game, id: string, w: Wandel) { if (vergessen(g, w)) return G.portLevel(g, id) ? TIEF : Math.min(0, w.w); return HOECHST * (1 - Math.exp(-punkte(w) * (1 + .08 * clamp(nachbarn(g, id) - 1, 0, 6)) / bedarf(g, id))); }
/** Anteile von Gästen, Fracht und Post am Umschlag, mit Neigung des Ortes und deinen Anlagen. Zusammen 1, ohne Verkehr 0 */
export function anteile(g: Game, id: string, w: Wandel): Record<OrtArt, number> {
  const k = (a: OrtArt) => (NEIGUNG[a].includes(id) ? 1.25 : 1) * (1 + .15 * ANLAGE[a].reduce((n, b) => n + D.bauK(g, id, b), 0)), v = { kur: w.gaeste * GEWICHT.gaeste * k('kur'), industrie: w.fracht * GEWICHT.fracht * k('industrie'), post: w.post * GEWICHT.post * k('post') }, s = v.kur + v.industrie + v.post;
  return s < 1 ? { kur: 0, industrie: 0, post: 0 } : { kur: v.kur / s, industrie: v.industrie / s, post: v.post / s };
}
const fuehrt = (a: Record<OrtArt, number>) => (Object.keys(a) as OrtArt[]).sort((x, y) => a[y] - a[x])[0];
/** Was Größe und Art zweier Orte an der Nachfrage zwischen ihnen ändern */
export function nachfrageK(g: Game, a: string, b: string) {
  const x = g.x.orte[a], y = g.x.orte[b], gr = (1 + (x?.w ?? 0)) * (1 + (y?.w ?? 0)), art = (o: OrtArt, k: number) => (1 + (x?.art === o ? k * kraft(x) : 0)) * (1 + (y?.art === o ? k * kraft(y) : 0));
  return { pax: Math.pow(gr, .2) * art('kur', .04), mail: Math.pow(gr, .225) * art('post', .12), freight: Math.pow(gr, .25) * art('industrie', .12) };
}
const stufeVon = (w: Wandel) => { let n = w.w <= TIEF + .07 ? -1 : 0; if (w.stufe < 0 && w.w < -.03) n = -1; SCHWELLEN.forEach((s, i) => { if (w.w >= s - (w.stufe > i ? LUFT : 0)) n = i + 1; }); return n; };

export function wandelTag(g: Game) {
  for (const id of Object.keys(g.ports)) if (G.portLevel(g, id)) g.x.orte[id] ??= neuerWandel(g.hour);
  for (const [id, w] of Object.entries(g.x.orte)) {
    const c = city(id), p: [number, number] = [c.lon, c.lat], z = ziel(g, id, w); w.w += (z - w.w) / (z > w.w ? 200 : 260); w.gaeste *= 1 - 1 / TAGE; w.post *= 1 - 1 / TAGE; w.fracht *= 1 - 1 / TAGE;
    // Ohne Landeplatz und Verkehr kehrt ein Ort langsam zu seiner alten Größe zurück
    if (z === w.w && w.w < 0) w.w = Math.min(0, w.w + .0004); if (vergessen(g, w) && !G.portLevel(g, id) && w.w > 0) w.w = Math.max(0, w.w - .0015);
    const alt = w.stufe, n = w.stufe = stufeVon(w);
    if (w.art && n < 1) { G.note(g, `${c.name} ist kein ${w.art === 'industrie' ? 'Ort der Industrie' : ARTEN[w.art].name} mehr. Es kommen zu wenige Schiffe.`, 'schlecht'); w.art = null; w.seit = g.hour; }
    if (n < 0 && alt >= 0) { G.note(g, `${c.name} fällt zurück: Seit Monaten landet dort kein Schiff.`, 'schlecht'); pop(g, p, `${c.name} fällt zurück`, 'schlecht'); }
    // Die Art folgt der Ladung. Ein Wechsel braucht einen klaren Vorsprung und ein halbes Jahr Abstand
    if (n >= 2) { const a = anteile(g, id, w), f = fuehrt(a); if (a[f] > 0 && f !== w.art && (!w.art || a[f] > a[w.art] * 1.25 && g.hour - w.seit > 24 * 182)) { w.art = f; w.seit = g.hour; const neu = !w.war?.includes(f); if (neu) { (w.war ??= []).push(f); G.addRep(g, .6); G.erfahrung(g, 15); zaehle(g, 'wandel'); } G.note(g, `${c.name} wird ${f === 'industrie' ? 'zur' : 'zum'} ${ARTEN[f].name}. ${ARTEN[f].text}`, 'gut'); pop(g, p, ARTEN[f].name, 'gold'); D.zeigen(g, { art: 'bild', p, titel: `${c.name}: ${ARTEN[f].name}`, text: ARTEN[f].text, bild: 'ort_' + id }); continue; } }
    if (n > alt && n > 0) { const t = titel(w); if (n > 2) G.note(g, w.art ? `${c.name} ist jetzt ${w.art === 'kur' ? n > 3 ? 'ein Weltbad' : 'ein bekannter Kurort' : w.art === 'post' ? n > 3 ? 'ein Weltpostknoten' : 'ein großer Postknoten' : n > 3 ? 'eine Werkstatt der Welt' : 'eine große Industriestadt'}.` : `${c.name} ist ${t}.`, 'gut'); pop(g, p, n === 1 ? `${c.name} wächst` : t, 'gut'); }
  }
}
/** Ändert sich dieser Schlüssel, muss die Karte neu gezeichnet werden */
export const ortsstand = (g: Game) => { let s = ''; for (const id in g.x.orte) { const w = g.x.orte[id]; if (w.stufe) s += id + w.stufe + (w.art ?? '')[0]; } return s; };
/** Nur für Prüfungen: Jeder Ort hat genau eine Neigung */
export const neigungFehler = CITIES.filter(c => Object.values(NEIGUNG).filter(l => l.includes(c.id)).length !== 1).map(c => c.id);
