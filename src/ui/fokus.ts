// Ein eigenes Schiff auf der Karte auswählen: Knopf unten links, darüber die Liste. Dazu die Fahrt der Karte zum Schiff
import type { Game, Ship } from '../sim/game';
import { schiffsFarbe } from '../sim/linienfarben';
import { esc } from './fmt';
import { shipState } from './panels';
import { FARBE, einsatz } from './schiffe';
import { offen, tabs } from './teile';
import { z } from './zeichen';
/** schiff: das auf der Karte gewählte Schiff */ export const flottenliste = { offen: false, schiff: null as number | null };
/** Blick auf die Karte: Länge, Breite, Maßstab */
export type Blick = [number, number, number];
/** Dauer der Fahrt in Millisekunden */ export const FAHRT = 900;
/** So nah kommt die Karte mindestens heran, damit das Schiff in voller Größe zu sehen ist */ export const NAH = 2400;
/** Blick nach dem Anteil t der Fahrt von a nach b: weich angefahren, auf dem kurzen Weg um die Erde */
export function unterwegs(a: Blick, b: Blick, t: number): Blick {
  const e = t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t), dx = ((b[0] - a[0] + 540) % 360 + 360) % 360 - 180; return [a[0] + dx * e, a[1] + (b[1] - a[1]) * e, a[2] * Math.pow(b[2] / a[2], e)];
}
/** Dort steht das Schiff nach der Fahrt: in der Mitte, neben einer breiten offenen Liste weiter rechts. li: rechter Rand der Liste */
export const mitteX = (W: number, li: number) => W > 860 && li ? Math.max(W / 2, (li + W - (W > 1100 ? 330 : 0)) / 2) : W / 2;
/** Das Schiff darf sich in der Mitte frei bewegen. Erst nahe am Rand oder hinter der Liste rückt die Karte nach */
export const amRand = (q: number[], W: number, H: number, li = 0) => q[0] < (W > 860 ? Math.max(W * .3, li + 50) : W * .2) || q[0] > W * .7 || q[1] < H * .25 || q[1] > H * .7;
const SORTEN = [['name', 'A–Z'], ['linie', 'Linie']] as const;
/** Schiffe in der Reihenfolge der Liste. Nach Linie stehen Schiffe ohne Linie am Ende */
export function gereiht(g: Pick<Game, 'ships' | 'routes'>, nach: 'name' | 'linie'): Ship[] {
  const n = (s: Ship) => g.routes.find(r => r.id === s.route)?.name ?? '￿'; return [...g.ships].sort((a, b) => (nach === 'linie' ? n(a).localeCompare(n(b), 'de') || (a.route ?? 0) - (b.route ?? 0) : 0) || a.design.name.localeCompare(b.design.name, 'de', { numeric: true }));
}
/** wahl: das gewählte Schiff. Ohne Schiffe gibt es keinen Knopf */
export function fokusHtml(g: Game, wahl: number | null) {
  if (!g.ships.length) return ''; const s = g.ships.find(x => x.id === wahl), viele = g.ships.length > 9;
  const zeile = (s: Ship) => { const an = s.id === wahl, n = esc(s.design.name), st = esc(shipState(g, s)); return `<div class="flzeile${an ? ' an' : ''}" data-key="fl${s.id}"><button data-act="schiff-zeigen" data-id="${s.id}" aria-pressed="${an}" title="${n}: ${st}"><i style="background:${schiffsFarbe(g, s) ?? FARBE[einsatz(s)].schild}"></i><span><b>${n}</b><small>${st}</small></span></button>${an ? `<button class="flmehr" data-act="ship" data-id="${s.id}" title="${n} in der Flotte öffnen">Flotte</button>` : ''}</div>`; };
  const liste = flottenliste.offen ? `<section class="ebenen flotten ${viele ? 'viele' : ''}" data-key="flotten" aria-label="Schiff auf der Karte zeigen"><header><h2>Schiff zeigen</h2>${g.ships.length > 5 ? tabs('flotten', SORTEN) : ''}<button class="rund-x" data-act="flottenliste" aria-label="Schließen" title="Schließen">×</button></header><div class="ebliste">${gereiht(g, offen('flotten', SORTEN.map(x => x[0]))).map(zeile).join('')}</div></section>` : '';
  return `${liste}<button class="ebknopf flknopf" data-key="flknopf" data-act="flottenliste" aria-expanded="${flottenliste.offen}" title="Ein Schiff auf der Karte zeigen">${z('zeppelin')}<span>${s ? `<b>${esc(s.design.name)}</b><small>${esc(shipState(g, s))}</small>` : 'Schiffe'}</span></button>`;
}
