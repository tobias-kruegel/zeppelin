// Schiffe und Linien zusammenbringen: Leiste der freien Schiffe, Besatzung einer Linie, Auswahlfenster und Ziehen mit der Maus
import { city } from '../sim/data';
import * as G from '../sim/game';
import { beschaedigt, frachter } from '../sim/gebraucht';
import type { Game, Route, Ship } from '../sim/game';
import { istRund } from '../sim/rundkurs';
import { face, img } from './bilder';
import { de, esc, mark } from './fmt';
import { breite } from './teile';
import { linienAusbau } from './ausbau';
import { z } from './zeichen';

/** Offenes Auswahlfenster: Schiffe für eine Linie oder Linien für ein Schiff. „hand“ ist das Schiff, das gerade gezogen wird. */
export const zuteilung = { offen: null as { art: 'linie' | 'schiff' | 'ausbau'; id: number } | null, hand: null as number | null };
export const LEISTE = 84;
/** Das zweite Bild einer Linie: ihr Ende, bei einem Rundkurs der Ort auf halber Runde */
const ende = (r: Route) => istRund(r.stops) ? r.stops[r.stops.length >> 1] : r.stops[r.stops.length - 1];
const auf = (g: Game, r: Route) => g.ships.filter(s => s.route === r.id), kmVon = (r: Route) => r.stops.slice(1).reduce((a, c, i) => a + G.dist(r.stops[i], c), 0);
/** Was die Schiffe einer Linie zusammen etwa im Monat einfahren. Mehrere teilen sich die Reisenden. */
export const ertrag = (g: Game, r: Route, ss: Ship[]) => ss.reduce((a, s) => a + G.tripEstimate(g, s, r), 0) / Math.max(1, ss.length * .6);
const mehr = (g: Game, r: Route, s: Ship) => { const ss = auf(g, r).filter(x => x !== s); return ertrag(g, r, [...ss, s]) - ertrag(g, r, ss); };
const geld = (v: number) => v < 100 ? 'bringt hier kaum mehr ein' : `etwa +${mark(v)} im Monat`;
const wo = (g: Game, s: Ship) => { const r = g.routes.find(x => x.id === s.route); return s.charter != null ? 'fährt gerade einen Auftrag' : beschaedigt(s) ? `beschädigt in ${city(s.at).name}` : r ? `fährt ${r.name}` : s.status === 'werft' ? 'liegt in der Werft' : s.status === 'fahrt' ? `unterwegs nach ${city(s.to).name}` : `in ${city(s.at).name}`; };
const plakette = (g: Game, s: Ship, weg: boolean) => `<span class="schiffchen" draggable="true" data-key="s${s.id}" data-schiff="${s.id}"><button class="card" data-act="zu-schiff" data-id="${s.id}" title="Linie für ${esc(s.design.name)} wählen">${face(s.captain.name)}<span><b>${esc(s.design.name)}</b><small>${weg ? `${Math.round(s.cond)} % Zustand` : wo(g, s)}</small></span></button>${weg ? `<button class="kreuz klein" data-act="zu-ab" data-id="${s.id}" aria-label="${esc(s.design.name)} von der Linie nehmen" title="Von der Linie nehmen">${z('zu')}</button>` : ''}</span>`;

export function leiste(g: Game) {
  if (!g.ships.length || !g.routes.length) return ''; const frei = g.ships.filter(s => s.route == null && (!frachter(s) || G.has(g, 'fracht'))), n = Math.max(1, Math.floor((breite() - 330) / 242)), hand = g.ships.find(s => s.id === zuteilung.hand);
  return `<div class="card leinen ${hand && hand.route != null ? 'ziel-an' : ''}" data-key="leiste" data-linie="0"><div class="wort"><b>${frei.length ? `${frei.length} ${frei.length === 1 ? 'Schiff' : 'Schiffe'} ohne Linie` : 'Alle Schiffe sind eingeteilt'}</b><small>${hand && hand.route != null ? 'Hier ablegen, um es von der Linie zu nehmen' : frei.length ? 'Auf eine Linie ziehen oder anklicken' : 'Zum Umsetzen ein Schiff ziehen oder anklicken'}</small></div>${frei.slice(0, n).map(s => plakette(g, s, false)).join('')}${frei.length > n ? `<small class="soft">und ${frei.length - n} weitere</small>` : ''}</div>`;
}
/** Hinweis auf der Linienkarte, während ein Schiff gezogen wird */
export function ablage(g: Game, r: Route) {
  const s = g.ships.find(x => x.id === zuteilung.hand); if (!s) return ''; if (s.route === r.id) return '<div class="ablage"><span>Fährt schon hier</span></div>';
  const p = G.routeProblem(g, s, r); return `<div class="ablage ${p ? 'nein' : 'ja'}">${z(p ? 'achtung' : 'zeppelin')}<b>${p ? 'Passt nicht' : 'Hier ablegen'}</b><span>${p ? esc(p) : geld(mehr(g, r, s))}</span></div>`;
}
export function besatzung(g: Game, r: Route) {
  const ss = auf(g, r); return `<div class="crew">${ss.slice(0, ss.length > 2 ? 1 : 2).map(s => plakette(g, s, true)).join('')}${ss.length > 2 ? `<button class="small" data-act="zu-linie" data-id="${r.id}">und ${ss.length - 1} weitere</button>` : ''}${ss.length ? '' : `<p class="bad sm mz">${z('achtung')}Noch kein Schiff, die Linie ruht</p>`}</div>`;
}

export const zeile = (o: { act: string; id: string; bild: string; titel: string; sub: string; wert: string; knopf: string; an: boolean; nein: string | null }) => `<button class="card zeil ${o.an ? 'an' : ''} ${o.nein ? 'geht-nicht' : ''}" data-key="${o.id}" data-act="${o.act}" data-id="${o.id}" ${o.nein ? 'disabled' : ''}>${o.bild}<span class="wer"><b>${o.titel}</b><small>${o.nein ? esc(o.nein) : o.sub}</small></span>${o.nein ? '' : `<span class="wert"><b>${o.wert}</b></span><span class="tat">${z(o.an ? 'haken' : 'plus')}${o.knopf}</span>`}</button>`;
export const huelle = (titel: string, sub: string, inhalt: string, fuss = '') => `<div class="veil" data-key="zuteilung"><section class="dialog zuteilen" role="dialog" aria-label="${titel}"><header><div><h1 class="mz">${z('zeppelin')}${titel}</h1><p class="soft">${sub}</p></div><button class="kreuz" data-act="zu-zu" aria-label="Fenster schließen" title="Schließen">${z('zu')}</button></header><div class="zeilen">${inhalt}</div><div class="row">${fuss}<span class="sp"></span><button class="main" data-act="zu-zu">${z('haken')}Fertig</button></div></section></div>`;
export function zuteilungHtml(g: Game) {
  const o = zuteilung.offen; if (!o) return '';
  if (o.art === 'ausbau') { const r = g.routes.find(x => x.id === o.id); return r ? linienAusbau(g, r) : ''; }
  // Die Reihenfolge bleibt beim Klicken gleich, nur Unpassendes steht unten
  if (o.art === 'linie') {
    const r = g.routes.find(x => x.id === o.id); if (!r) return ''; const l = g.ships.map(s => ({ s, an: s.route === r.id, p: G.routeProblem(g, s, r), m: mehr(g, r, s) }));
    return huelle('Schiffe zuteilen', `${esc(r.name)}, ${de(kmVon(r))} km. Ein Klick teilt zu, ein zweiter nimmt das Schiff wieder ab.`, l.sort((a, b) => +(!!a.p && !a.an) - +(!!b.p && !b.an)).map(x => zeile({ act: 'zu-setz', id: `${x.s.id}:${r.id}`, bild: face(x.s.captain.name), titel: esc(x.s.design.name), sub: x.an ? 'fährt auf dieser Linie' : esc(wo(g, x.s)), wert: geld(x.m), knopf: x.an ? 'Zugeteilt' : x.s.route != null ? 'Umsetzen' : 'Zuteilen', an: x.an, nein: x.an ? null : x.p })).join('') || '<p class="soft">Du hast noch kein Schiff. In der Werft beginnt alles.</p>');
  }
  const s = g.ships.find(x => x.id === o.id); if (!s) return ''; const l = g.routes.map(r => ({ r, an: s.route === r.id, p: G.routeProblem(g, s, r), m: mehr(g, r, s), n: auf(g, r).filter(x => x !== s).length }));
  return huelle(`Linie für ${esc(s.design.name)}`, `${esc(s.design.name)} schafft ${de(G.shipSpecs(s).range)} km am Stück und trägt ${frachter(s) ? `${s.design.freight.toLocaleString('de-DE')} t Fracht` : `${de(s.design.pax)} Gäste`}.`, l.sort((a, b) => +(!!a.p && !a.an) - +(!!b.p && !b.an)).map(x => zeile({ act: 'zu-setz', id: `${s.id}:${x.r.id}`, bild: `<span class="paar">${img('ort_' + x.r.stops[0])}${img('ort_' + ende(x.r))}</span>`, titel: esc(x.r.name), sub: `${de(kmVon(x.r))} km, ${x.n ? `${x.n} ${x.n === 1 ? 'anderes Schiff' : 'andere Schiffe'}` : 'sonst kein Schiff'}`, wert: geld(x.m), knopf: x.an ? 'Zugeteilt' : 'Zuteilen', an: x.an, nein: x.an ? null : x.p })).join('') || '<p class="soft">Es gibt noch keine Linie.</p>', `<button data-act="line-new">${z('plus')}Neue Linie planen</button>`);
}
/** Knopf auf der Seite Flotte: zeigt die jetzige Linie und öffnet die Auswahl */
export function linienKnopf(g: Game, s: Ship) {
  const r = g.routes.find(x => x.id === s.route); return `<button class="card zeil ${r ? '' : 'leerlauf'}" data-act="zu-schiff" data-id="${s.id}">${r ? `<span class="paar">${img('ort_' + r.stops[0])}${img('ort_' + ende(r))}</span>` : `<span class="punkt">${z('linie')}</span>`}<span class="wer"><b>${r ? esc(r.name) : 'Noch keine Linie'}</b><small>${r ? `${de(kmVon(r))} km, etwa ${mark(mehr(g, r, s))} im Monat` : 'Anklicken und eine Linie wählen'}</small></span><span class="tat">${r ? 'Ändern' : 'Wählen'}</span></button>`;
}
/** Ziehen mit der Maus. „setze“ bekommt Schiff und Linie, Linie 0 nimmt das Schiff ab. */
export function zieheEingaben(ui: HTMLElement, render: () => void, setze: (schiff: number, linie: number) => void) {
  const ziel = (e: DragEvent) => zuteilung.hand == null ? null : (e.target as Element).closest?.<HTMLElement>('[data-linie]') ?? null, ende = () => { if (zuteilung.hand != null) { zuteilung.hand = null; render(); } };
  ui.addEventListener('dragstart', e => { const s = (e.target as Element).closest?.<HTMLElement>('[data-schiff]'); if (!s) return; e.dataTransfer!.setData('text/plain', s.dataset.schiff!); e.dataTransfer!.effectAllowed = 'move'; setTimeout(() => { zuteilung.hand = +s.dataset.schiff!; render(); }); });
  ui.addEventListener('dragover', e => { if (ziel(e)) { e.preventDefault(); e.dataTransfer!.dropEffect = 'move'; } });
  ui.addEventListener('drop', e => { const z = ziel(e); if (!z) return; e.preventDefault(); const s = zuteilung.hand!; zuteilung.hand = null; setze(s, +z.dataset.linie!); render(); });
  ui.addEventListener('dragend', ende);
}
