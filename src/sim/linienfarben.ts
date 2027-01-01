// Jede Linie hat ihre eigene Farbe. Karte, Schiffe und Linienkarten fragen hier nach
import type { Game, Route, Ship } from './game';
/** Hell genug für die Nacht, mit dunklem Rand auch auf Schnee zu sehen. Gelb und helles Blau fehlen, so sehen Schiffe ohne Linie aus. Vorn stehen die Farben, die sich am stärksten unterscheiden */
export const LINIENFARBEN = ['#e62e25', '#2b5cff', '#b6f01c', '#f032c8', '#0fd0c4', '#ff7410', '#8a3df0', '#ffffff', '#16a63f', '#ffa3c0', '#b31b5a', '#0b7f8c', '#a8642e', '#cdb0ff'];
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
