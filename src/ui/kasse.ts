// Pfeil neben der Kasse: Vergleicht mit dem Stand vor drei Spieltagen
import type { Game } from '../sim/game';
import { mark } from './fmt';
/** Volle Tage, weil Löhne und Unterhalt einmal am Tag gebucht werden */ const FENSTER = 72;
const verlauf = new WeakMap<Game, { h: number; cash: number }[]>();
/** Nach jeder Spielstunde aufrufen */
export function kasseMerken(g: Game) { const l = verlauf.get(g); if (!l) { verlauf.set(g, [{ h: g.hour, cash: g.cash }]); return; } l.push({ h: g.hour, cash: g.cash }); while (l[0].h < g.hour - FENSTER) l.shift(); }
export type Trend = 'mehr' | 'weniger' | 'gleich';
export function kasseTrend(g: Game): { art: Trend; delta: number; tage: number } {
  if (!verlauf.has(g)) kasseMerken(g); const a = verlauf.get(g)![0], delta = g.cash - a.cash, tage = Math.max(1, Math.round((g.hour - a.h) / 24));
  // Unter 0,02 % der Kasse am Tag gilt das Geld als gleichbleibend
  return { art: Math.abs(delta) / tage < Math.max(25, Math.abs(g.cash) * .0002) ? 'gleich' : delta > 0 ? 'mehr' : 'weniger', delta, tage };
}
const BILD: Record<Trend, string> = { mehr: '<path d="M8 14V3M3 8l5-5 5 5"/>', weniger: '<path d="M8 2v11M3 8l5 5 5-5"/>', gleich: '<path d="M3 5.500h10M3 10.500h10"/>' }, WORT: Record<Trend, string> = { mehr: 'Das Geld wird mehr', weniger: 'Das Geld wird weniger', gleich: 'Das Geld bleibt etwa gleich' };
/** Pfeil oder Gleichheitszeichen, auch für andere Anzeigen */
export const trendZeichen = (art: Trend, t: string) => `<span class="trend ${art}" role="img" aria-label="${t}" title="${t}"><svg viewBox="0 0 16 16" aria-hidden="true">${BILD[art]}</svg></span>`;
export function kassePfeil(g: Game) { const { art, delta, tage } = kasseTrend(g), t = `${WORT[art]}: ${delta < 0 ? '−' : '+'}${mark(Math.abs(delta))} ${tage > 1 ? `in ${tage} Tagen` : 'seit gestern'}`; return trendZeichen(art, t); }
