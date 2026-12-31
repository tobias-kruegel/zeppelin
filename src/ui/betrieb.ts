// Was Schiffe im Monat kosten und was die Märkte daran sparen, für Flotte und Werft
import * as D from '../sim/depth';
import * as G from '../sim/game';
import { WERK_NACHLASS, WORKS } from '../sim/extras';
import type { Game, Ship } from '../sim/game';
import { de, mark as markText, t1 } from './fmt';
import { menge } from './markt';
import { z, type Zeichen } from './zeichen';
const mark = (v: number) => markText(v).replace(/ /g, '\u00a0');
/** Vorteil in Mark: plus ist gut für die Kasse */
const plus = (v: number) => Math.abs(v) < .5 ? '<span class="soft">0\u00a0M</span>' : `<span class="${v > 0 ? 'good' : 'bad'}">${v > 0 ? '+' : '−'}${mark(Math.abs(v))}</span>`;
const vorteil = (v: D.Vorteil) => v.ueblich - v.kosten;
const grund = (n: Zeichen, t: string, sub: string, v: number) => `<li>${z(n)}<span><b>${t}</b><small>${sub}</small></span>${plus(v)}</li>`;
const prozent = (v: number) => `${Math.round(v * 100)} %`;
/** Die drei Wege, auf denen die Märkte helfen: Preis, Lager, Werke */
function gruende(g: Game, l: D.Posten[]) {
  const s = D.summe(l), ids = l.filter(p => p.ueblich >= 1).map(p => p.id), da = ids.filter(id => g.x.stock[id] > .05), w = WORKS.filter(w => g.x.works[w.id] && w.goods.some(id => ids.includes(id))), kann = WORKS.filter(w => !g.x.works[w.id] && w.goods.some(id => ids.includes(id)) && (!w.req || G.has(g, w.req)));
  return grund('waage', 'Tagespreise', Math.abs(s.preis) < .5 ? 'Einkauf zum üblichen Preis' : s.preis > 0 ? 'Einkauf ist billiger als üblich' : 'Einkauf ist teurer als üblich', s.preis)
    + grund('buch', 'Dein Lager', da.length ? `Aus Vorrat: ${da.slice(0, 2).map(id => D.ware(id).name).join(', ')}${da.length > 2 ? ` und ${da.length - 2} mehr` : ''}` : 'Leer. Wer billig einlagert, spart hier', s.lager)
    + grund('werkzeug', 'Eigene Werke', w.length ? w.slice(0, 2).map(w => `${w.name} −${prozent(g.x.works[w.id] * WERK_NACHLASS)}`).join(', ') : kann.length ? `Noch keins. Hier hilft: ${kann[0].name}` : 'Noch keins für dieses Material', s.werk);
}
const zeile = (t: string, n: string, v: number, d?: number) => `<tr><th scope="row">${t}</th><td class="soft">${n}</td><td>${mark(v)}</td><td>${d === undefined ? '' : plus(d)}</td></tr>`, kopf = (t: string, v: number, d?: number) => `<tr class="gruppe"><th scope="row" colspan="2">${t}</th><td>${mark(v)}</td><td>${d === undefined ? '' : plus(d)}</td></tr>`;
/** Reiter „Kosten“: jede Ausgabe des Schiffs im Monat */
export function kostenTafel(g: Game, s: Ship) {
  const b = D.betrieb(g, s), p = b.personal, n = b.fahrten;
  return `<div class="card kosten"><table><thead><tr><th colspan="2">Im Monat${n >= .05 ? ` bei ${n < 9.5 ? t1(n) : de(n)} Fahrten` : ', zurzeit ohne Fahrten'}</th><th>Kosten</th><th title="Vorteil gegenüber üblichen Preisen ohne Lager und Werke">Vorteil</th></tr></thead><tbody>${kopf('Material', b.materialSumme, vorteil(b.vorteil))}${b.material.map(x => zeile(D.ware(x.id).name, menge(x.id, x.menge), x.kosten, vorteil(x))).join('')}${zeile('Ersatzteile', '', b.ersatz)}${kopf('Personal', b.personalSumme)}${zeile('Mannschaft', `${b.crew} Leute`, p.mannschaft)}${zeile('Kapitän', '', p.kapitaen)}${zeile('Bodenpersonal', '', p.boden)}${kopf('Zusammen', b.materialSumme + b.personalSumme, vorteil(b.vorteil))}</tbody></table></div>`;
}
/** Karte neben dem Schiff, solange der Reiter „Kosten“ offen ist */
export function vorteilKarte(g: Game, s: Ship) {
  const b = D.betrieb(g, s), gaeste = s.design.pax > 0, wein = g.x.stock.wein > .05, sum = vorteil(b.vorteil) + b.wein, alle = g.ships.map(x => D.betrieb(g, x)), zus = (f: (x: typeof b) => number) => alle.reduce((a, x) => a + f(x), 0);
  return `<div class="card auslastung vorteil"><h2>Vorteil durch die Märkte</h2><ul class="wirkung">${gruende(g, b.material)}${gaeste ? grund('gaeste', 'Wein an Bord', wein || b.wein > .5 ? 'Gäste zahlen 4 % mehr' : 'Keiner im Lager, er brächte 4 % mehr', b.wein) : ''}</ul><div class="row sb summe"><b>Im Monat</b><b>${plus(sum)}</b></div>${g.ships.length > 1 ? `<div class="flottensumme"><b>Alle ${g.ships.length} Schiffe im Monat</b><dl class="kv"><dt>Material</dt><dd>${mark(zus(x => x.materialSumme))}</dd><dt>Personal</dt><dd>${mark(zus(x => x.personalSumme))}</dd><dt>Vorteil</dt><dd>${plus(zus(x => vorteil(x.vorteil) + x.wein))}</dd></dl></div>` : ''}<button class="small" data-act="zu-markt" data-id="fahrt">Kraftstoff, Gas und Öl einkaufen</button></div>`;
}
/** Kurzfassung im Reiter „Einsatz“ */
export function kostenKnopf(g: Game, s: Ship) { const b = D.betrieb(g, s), v = vorteil(b.vorteil) + b.wein; return `<button class="small kostenknopf" data-act="teil" data-id="schiff:kosten">${z('muenzen')}<span>Kosten ${mark(b.materialSumme + b.personalSumme)} im Monat${Math.abs(v) < .5 ? '' : `, Märkte ${plus(v)}`}</span></button>`; }
export const monatskosten = (g: Game, s: Ship) => { const b = D.betrieb(g, s); return b.materialSumme + b.personalSumme; };

/** Werft: Material, das dem Schiff noch fehlt, und was die Märkte daran ändern */
export function bauMaterial(g: Game, h: G.Hall, j: G.Job) {
  const l = D.bauPosten(g, j, G.hallenPreis(g, h) * (j.rush ? G.hallenTeil(g, h, 'kantine') ? 1.12 : 1.25 : 1)); if (!l.length) return '';
  // Je mehr Hallen in der Liste stehen, desto kürzer wird die Aufstellung
  const s = D.summe(l), platz = innerHeight - 54 * (g.halls.length - 1), n = Math.max(0, Math.min(l.length, Math.floor((platz - 800) / 21))), rest = D.summe(l.slice(n));
  if (platz < 725) return `<button class="small" data-act="zu-markt" data-id="werft">Material ${mark(s.kosten)}, Märkte ${plus(vorteil(s))}</button>`;
  return `<div class="kosten bau ${platz < 800 ? 'knapp' : ''}"><table><tbody>${kopf('Noch nötiges Material', s.kosten, vorteil(s))}${l.slice(0, n).map(p => zeile(D.ware(p.id).name, menge(p.id, p.menge), p.kosten, vorteil(p))).join('')}${n && n < l.length ? zeile(n === l.length - 1 ? D.ware(l[n].id).name : `${l.length - n} weitere`, '', rest.kosten, vorteil(rest)) : ''}</tbody></table><ul class="wirkung">${gruende(g, l)}</ul><button class="small" data-act="zu-markt" data-id="werft">Material für die Werft einkaufen</button></div>`;
}
/** Ein Satz zum Vorteil bei Zement, Stahl und Holz */
export function baustoffSatz(g: Game, betrag: number, tag = 'p') { const v = vorteil(D.baustoffVorteil(g, betrag)); return Math.abs(v) < 1 ? '' : `<${tag} class="sm baustoffe">Baustoffe ${v > 0 ? `<span class="good">${mark(v)} billiger</span>` : `<span class="bad">${mark(-v)} teurer</span>`}${tag === 'p' ? ' als üblich' : ''}</${tag}>`; }
/** Dasselbe für alle Bauten in einem Satz */
export function baustoffLage(g: Game) { const s = D.baustoffVorteil(g, 1e5), p = Math.round(vorteil(s) / s.ueblich * 100); return `<p class="sm">Baustoffe zurzeit ${!p ? 'zum üblichen Preis' : `<span class="${p > 0 ? 'good' : 'bad'}">${Math.abs(p)} % ${p > 0 ? 'billiger' : 'teurer'}</span> als üblich`}</p>`; }
/** Zeile im Datenblatt des Konstruktionsbüros */
export function entwurfVorteil(g: Game, h: G.Hall, j: Pick<G.Job, 'design' | 'techs'>) { const v = vorteil(D.summe(D.bauPosten(g, { ...j, done: 0 } as G.Job, G.hallenPreis(g, h)))); return `<dt>Vorteil durch Märkte</dt><dd>${plus(v)}</dd>`; }
