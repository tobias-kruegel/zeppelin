// Eine Linie auf der Karte zeigen: Ausschnitt, in dem der ganze Weg frei liegt
import { geoDistance, geoInterpolate } from 'd3-geo';
import type { Route } from '../sim/game';
import { city } from '../sim/data';
/** Freizuhaltende Ränder in Bildpunkten */
export interface Rand { li: number; re: number; ob: number; un: number }
const RAD = Math.PI / 180, hoch = (lat: number) => Math.log(Math.tan(Math.PI / 4 + lat * RAD / 2));
/** Der geflogene Weg als Punktfolge. Die Länge läuft über die Datumsgrenze hinweg weiter, damit auch Weltrunden zusammenhängen */
export function linienWeg(r: Pick<Route, 'stops'>): [number, number][] {
  const l: [number, number][] = [];
  r.stops.forEach((id, i) => { const b = city(id), a = i ? city(r.stops[i - 1]) : b, f = geoInterpolate([a.lon, a.lat], [b.lon, b.lat]), n = i ? Math.max(1, Math.ceil(geoDistance([a.lon, a.lat], [b.lon, b.lat]) / .03)) : 1;
    for (let j = 1; j <= n; j++) { const p = i ? f(j / n) : [b.lon, b.lat], v = l.at(-1)?.[0] ?? p[0]; l.push([v + ((p[0] - v + 540) % 360 + 360) % 360 - 180, p[1]]); } });
  return l;
}
/** Mitte und Maßstab, mit denen alle Punkte zwischen den Rändern liegen. Näher als max geht die Karte nicht heran, weiter als min nicht weg */
export function ausschnitt(l: [number, number][], W: number, H: number, r: Rand, max = 6000): [number, number, number] {
  const x = l.map(p => p[0] * RAD), y = l.map(p => hoch(p[1])), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y), min = Math.max(W, 700) / 6.4;
  const k = Math.max(min, Math.min(max, (W - r.li - r.re) / Math.max(1e-4, x1 - x0), (H - r.ob - r.un) / Math.max(1e-4, y1 - y0)));
  return [((x0 + x1) / 2 - (r.li - r.re) / 2 / k) / RAD, (2 * Math.atan(Math.exp((y0 + y1) / 2 + (r.ob - r.un) / 2 / k)) - Math.PI / 2) / RAD, k];
}
/** Was über der Karte liegt, gemessen am Bildschirm. Dazu Platz für Stadtbild und Ortsnamen. Filmfenster und Meldungen oben links lassen sich rechts daneben oder darunter umgehen, deshalb gibt es mehrere Möglichkeiten */
export function raender(W: number, H: number): Rand[] {
  const k = (s: string) => { const b = document.querySelector(s)?.getBoundingClientRect(); return b && b.width && b.height ? b : null; }, ziele = k('#ui .kompass'), karte = k('#ui .karten'), oben = k('#ui .top'), unten = [k('#ui .dock'), k('#ui .steht')].filter(b => !!b).map(b => b!.top), breit = W > 860, luft = breit ? 75 : 45;
  const r = { li: luft + (breit && karte ? karte.right : 0), re: luft + (ziele ? W - ziele.left : 0), ob: luft + (oben?.bottom ?? 0), un: luft * .8 + H - Math.min(H, ...unten, ...(!breit && karte ? [Math.max(karte.top, H * .45)] : [])) };
  const ecke = [document.body.classList.contains('kino-an') ? k('#kino:not(.gross)') : null, k('#ui .notes')].filter(b => !!b); if (!ecke.length) return [r];
  return [{ ...r, li: Math.max(r.li, luft + Math.max(...ecke.map(b => b!.right))) }, { ...r, ob: Math.max(r.ob, luft + Math.max(...ecke.map(b => b!.bottom))) }];
}
/** Der Ausschnitt, der die Linie am größten zeigt */
export const besterAusschnitt = (l: [number, number][], W: number, H: number, r: Rand[]) => r.filter(o => W - o.li - o.re > 60 && H - o.ob - o.un > 60).concat(r.at(-1)!).map(o => ausschnitt(l, W, H, o)).reduce((a, b) => b[2] > a[2] ? b : a);
