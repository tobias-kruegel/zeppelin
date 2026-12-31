// Ausbau überall: Anlagen am Ort, Einrichtung der Hallen und Ausbau der Linien
import { abbruchKnopf } from './abbruch';
import { baustoffSatz } from './betrieb';
import { HOME, PORTS, TECHS } from '../sim/data';
import * as D from '../sim/depth';
import { BAU_STUFEN, BUILDINGS, HALLENTEILE, LINIENTEILE, SLOTS } from '../sim/extras';
import * as G from '../sim/game';
import type { Game, Route } from '../sim/game';
import { img } from './bilder';
import { de, esc, mark } from './fmt';
import { offen, raster, tabs } from './teile';
import { huelle, zeile } from './zuteilung';
import { z } from './zeichen';
const bau = (ready: number, g: Game) => `noch ${Math.max(1, Math.ceil((ready - g.hour) / 24))} Tage`;
const fehlt = (g: Game, req?: string) => req && !g.techs.includes(req) ? `Braucht: ${TECHS.find(t => t.id === req)!.name}` : '';
/** Drei Punkte für die Ausbaustufe */
const punkte = (n: number, von: number) => `<span class="stufen" role="img" aria-label="Stufe ${n} von ${von}">${Array.from({ length: von }, (_, i) => `<i class="${i < n ? 'an' : ''}"></i>`).join('')}</span>`;
export function anlagen(g: Game, id: string) {
  const l = G.portLevel(g, id), own = g.x.build[id] ?? [], voll = own.length >= SLOTS[l];
  return raster('hafen', BUILDINGS.filter(b => !b.heim || id === HOME), b => {
    const o = own.find(x => x.id === b.id), n = o?.stufe ?? 1, k = D.buildCost(g, b.id), zu = fehlt(g, b.req); let stand = '', knopf = '';
    if (!o) knopf = `<button class="small" data-act="building" data-id="${id}:${b.id}" ${zu || voll || g.cash < k ? 'disabled' : ''}>${zu || (voll ? 'Kein Bauplatz frei' : g.cash < k ? `${mark(k)}, Geld fehlt` : `Bauen, ${mark(k)}`)}</button>`;
    else if (o.ready > g.hour) stand = bau(o.ready, g); else if (o.aus) stand = `Stufe ${n + 1}: ${bau(o.aus, g)}`;
    else if (n >= BAU_STUFEN) stand = 'voll ausgebaut';
    else { const p = D.buildCost(g, b.id, n + 1); knopf = `<button class="small" data-act="anlage-aus" data-id="${id}:${b.id}" title="Danach: ${b.stufen[n]}" ${l <= n || g.cash < p ? 'disabled' : ''}>${l <= n ? `Stufe ${n + 1}: ${PORTS[n + 1].name} nötig` : g.cash < p ? `${mark(p)}, Geld fehlt` : `Stufe ${n + 1}, ${mark(p)}`}</button>`; }
    return `<div class="card pic ${o ? 'own' : ''}" data-key="b${b.id}" title="${b.text}">${img('bau_' + b.id)}<div class="row sb"><b>${b.name}</b>${o ? punkte(o.ready > g.hour ? 0 : n, BAU_STUFEN) : ''}</div>${stand ? `<span class="good sm stand">${stand}${abbruchKnopf(g, 'anlage', `${id}:${b.id}`)}</span>` : knopf}<p class="soft sm">${o && o.ready <= g.hour ? `<b>${b.stufen[n - 1]}</b>${n < BAU_STUFEN ? `. Stufe ${n + 1}: ${b.stufen[n]}` : ''}` : b.text}</p></div>`;
  }, { b: 300, h: 100, W: 374, H: innerHeight - 330, max: 128, klasse: 'builds' });
}
export function hallenAusbau(g: Game) {
  const h = g.halls.find(x => String(x.id) === offen('aushalle', g.halls.map(x => String(x.id))))!, t = G.hallType(h), n = G.groessereHalle(h), imBau = h.ready > g.hour, p = G.vergroessernPreis(g, h), zu = n ? fehlt(g, n.req) : '', belegt = !!h.job || h.service != null, da = (h.teile ?? []).filter(x => x.ready <= g.hour).length;
  const kopf = `<div class="card"><div class="row sb"><h2>${t.name}</h2><span class="soft sm">${da} von ${HALLENTEILE.length} eingerichtet</span></div>${imBau ? `<p class="soft sm">Im Bau, ${bau(h.ready, g)}</p>${abbruchKnopf(g, 'halle', h.id)}` : n ? `<p class="soft sm">Vergrößern zu: ${n.name}, bis ${n.L - 4} m Länge, ${n.workers} Leute.${innerHeight < 800 ? '' : ' Die Einrichtung zieht mit um.'}</p>${zu || belegt || innerHeight < 800 ? '' : baustoffSatz(g, G.vergroessernGrund(g, h))}<button data-act="halle-gross" data-id="${h.id}" ${zu || belegt || g.cash < p ? 'disabled' : ''}>${zu || (belegt ? 'Erst muss die Halle leer sein' : g.cash < p ? `${mark(p)}, Geld fehlt` : `Vergrößern, ${mark(p)}, ${n.days} Tage`)}</button>` : '<p class="soft sm">Größer baut niemand auf der Welt.</p>'}</div>`;
  return `${g.halls.length > 1 ? tabs('aushalle', g.halls.map((x, i) => [String(x.id), `Halle ${i + 1}`] as const)) : ''}${kopf}${raster('halle', HALLENTEILE, x => {
    const o = h.teile?.find(q => q.id === x.id), k = G.hallenTeilPreis(g, h, x.id), f = fehlt(g, x.req);
    return `<div class="card pic ${o ? 'own' : ''}" data-key="t${x.id}">${img('halle_' + x.id)}<div class="row sb"><b>${x.name}</b></div>${o ? `<span class="good sm stand">${o.ready > g.hour ? bau(o.ready, g) + abbruchKnopf(g, 'hallenteil', `${h.id}:${x.id}`) : 'in Betrieb'}</span>` : `<button class="small" data-act="halle-teil" data-id="${h.id}:${x.id}" ${f || imBau || g.cash < k ? 'disabled' : ''}>${f || (g.cash < k ? `${mark(k)}, Geld fehlt` : `Kaufen, ${mark(k)}`)}</button>`}<p class="soft sm">${x.text}</p></div>`;
  }, { b: 300, h: 100, W: 374, H: innerHeight - (g.halls.length > 1 ? 540 : 486) + (innerHeight < 800 ? 46 : 0), max: 128, klasse: 'builds' })}`;
}
/** Knopf auf der Linienkarte */
export const linienAusbauKnopf = (r: Route) => `<button class="small" data-act="linie-ausbau" data-id="${r.id}" title="Plakate, Wegmarken, Verträge und mehr">Ausbau ${r.teile?.length ?? 0}/${LINIENTEILE.length}</button>`;
export function linienAusbau(g: Game, r: Route) {
  return huelle('Linie ausbauen', `${esc(r.name)}, ${de(G.linienKm(r))} km. Der Ausbau gilt für alle Schiffe dieser Linie.`, LINIENTEILE.map(t => {
    const an = !!r.teile?.includes(t.id), p = G.linienTeilPreis(g, r, t.id), f = fehlt(g, t.req);
    return zeile({ act: an ? 'nichts' : 'linie-teil', id: `${r.id}:${t.id}`, bild: `<span class="punkt">${z(t.bild)}</span>`, titel: t.name, sub: t.text, wert: an ? '' : mark(p), knopf: an ? 'Vorhanden' : 'Kaufen', an, nein: an ? null : f || (g.cash < p ? `${t.text} Kostet ${mark(p)}, das Geld fehlt.` : null) });
  }).join(''));
}
