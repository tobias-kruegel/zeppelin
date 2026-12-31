// Selbst geflogene Landungen: Angebot, Wertung und Lohn. Ohne Zutun der Spielerin oder des Spielers landet immer der Kapitän.
import * as D from './depth';
import * as G from './game';
import type { Game, Ship } from './game';
import * as S from './spannung';
import { etappenwert } from './durchgang';
import { city } from './data';
export interface Flugbuch { landungen: number; best: number; summe: number; gerettet: number; post: number }
export const neuesFlugbuch = (): Flugbuch => ({ landungen: 0, best: 0, summe: 0, gerettet: 0, post: 0 });
/** Ein Schiff mit Gästen oder Fracht, das seinem Ziel nahe ist */
export function anflug(g: Game, w = Math.random): Ship | null { const l = g.ships.filter(s => s.status === 'fahrt' && s.charter == null && s.load.pax + s.load.mail + s.load.freight > 0 && s.done / s.km > .35 && !g.crises.some(c => c.ship === s.id)); return l.length ? l[Math.floor(w() * l.length)] : null; }
/** Wert der Fahrt, an dem sich der Lohn bemisst */
export const fahrtwert = (g: Game, s: Ship) => etappenwert(g, s) + G.legIncome(g, s, s.from, s.to, g.routes.find(r => r.id === s.route)?.price ?? 1, { ...s.load, pax: 0 });
export interface Lohn { geld: number; ruf: number; rekord: boolean; schaden: number }
/** Schreibt eine Landung ins Flugbuch und zahlt aus. punkte: 0 bis 100 */
export function landungFertig(g: Game, s: Ship, wert: number, punkte: number, belastung: number): Lohn {
  const b = g.x.s.flug, geld = Math.round(wert * 10 * punkte / 100), ruf = punkte / 100 * 1.4 - (punkte ? 0 : .3), rekord = punkte > b.best && b.landungen > 0, schaden = belastung * .15;
  if (punkte) { b.landungen++; b.summe += punkte; b.best = Math.max(b.best, punkte); S.zaehle(g, 'selbst'); D.learn(g, s.captain, 1 + punkte / 60); G.erfahrung(g, 4 + punkte / 10); }
  if (geld) G.pay(g, 'praemien', geld); G.addRep(g, ruf); s.cond = Math.max(5, s.cond - schaden);
  G.note(g, punkte ? `Du landest die ${s.design.name} selbst in ${city(s.to || s.at).name}: ${punkte} von 100 Punkten.` : `Die Landung der ${s.design.name} übernimmt der Kapitän.`, punkte > 59 ? 'gut' : 'info'); return { geld, ruf, rekord, schaden };
}
