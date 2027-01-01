// Jede Linie hat ihre eigene Farbe. Karte, Schiffe und Linienkarten fragen hier nach
import type { Game, Route, Ship } from './game';
/** Gedämpfte Töne, die sich in die Karte einfügen. Hell genug für die Nacht, mit dunklem Rand auch auf Schnee zu sehen. Gelb und helles Blau fehlen, so sehen Schiffe ohne Linie aus. Vorn stehen die Farben, die sich am stärksten unterscheiden */
export const LINIENFARBEN = ['#c4473d', '#3f70cf', '#a2c445', '#bf5fa6', '#4fb0a8', '#d08140', '#7a4cb8', '#ebe6d8', '#4a9158', '#e0a0a6', '#98355f', '#3b7f8a', '#96694a', '#c6a3e2'];
/** Die erste freie Farbe. Sind alle vergeben, kommt die seltenste noch einmal dran */
export function freieFarbe(routes: Pick<Route, 'farbe'>[]): number { const n = LINIENFARBEN.map((_, i) => routes.filter(r => r.farbe === i).length); return n.indexOf(Math.min(...n)); }
export const linienFarbe = (r: Pick<Route, 'farbe'>) => LINIENFARBEN[r.farbe ?? 0] ?? LINIENFARBEN[0];
/** Farbe der Linie, auf der ein Schiff fährt. Ohne Linie und während eines Auftrags null */
export function schiffsFarbe(g: Pick<Game, 'routes'>, s: Pick<Ship, 'route' | 'charter'>): string | null { const r = s.route == null || s.charter != null ? undefined : g.routes.find(x => x.id === s.route); return r ? linienFarbe(r) : null; }
/** Alle Teilstrecken mit den Linien darauf. Teilen sich mehrere eine Strecke, zeichnet die Karte sie nebeneinander */
export function strecken(routes: Route[]): { a: string; b: string; linien: Route[] }[] {
  const m = new Map<string, { a: string; b: string; linien: Route[] }>();
  for (const r of routes) for (let i = 1; i < r.stops.length; i++) { const [a, b] = [r.stops[i - 1], r.stops[i]].sort(), o = m.get(`${a}|${b}`) ?? { a, b, linien: [] }; if (!o.linien.includes(r)) o.linien.push(r); m.set(`${a}|${b}`, o); }
  return [...m.values()];
}
