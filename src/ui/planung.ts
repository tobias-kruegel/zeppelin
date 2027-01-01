// Fenster „Neue Linie“ und „Linie bearbeiten“: Streckenbild, Halte, Kennzahlen und Ziele zum Anklicken
import { city } from '../sim/data';
import { durchreisende } from '../sim/durchgang';
import * as G from '../sim/game';
import { frachter } from '../sim/gebraucht';
import type { Game, Route, Ship } from '../sim/game';
import { istRund, kern } from '../sim/rundkurs';
import { img, pic } from './bilder';
import { de, esc, mark, t1 } from './fmt';
import { offen, raster, tabs } from './teile';
import { z, type Zeichen } from './zeichen';

const W = 400, H = 128;
const LUFTSCHIFF = '<path d="M-19 0C-13-8 11-8 19 0 11 8-13 8-19 0z" fill="#f4efe2" stroke="#4a3420" stroke-width="1.300"/><path d="M-14-3.500C-5-5.500 6-5.500 15-2.500M-14 3.500C-5 5.500 6 5.500 15 2.500M-18.500 0H18.500" fill="none" stroke="#4a342066" stroke-width=".8"/><path d="M-12-4l-9-6v7zM-12 4l-9 6v-7z" fill="#b5382a" stroke="#4a3420" stroke-width="1"/><path d="M0 7h9l-1.500 3.500h-6z" fill="#4a3420"/>';
const ROSE = '<g transform="translate(366 32)" fill="none" stroke="#6b4a2a" stroke-width="1" opacity=".6"><circle r="17"/><circle r="13" stroke-dasharray="1 3"/><path d="M0-21L4 0 0 21-4 0z" fill="#6b4a2a55"/><path d="M-21 0L0-4 21 0 0 4z"/></g>';

/** Die Halte maßstäblich auf Papier. Das Luftschiff fährt die zuletzt gewählte Strecke ab. */
function streckenbild(stops: string[]) {
  let innen = '';
  if (!stops.length) innen = `<path d="M34 96C110 30 230 34 300 82" class="weg"/><g transform="translate(176 48)"><g class="schwebt">${LUFTSCHIFF}</g></g><circle cx="34" cy="96" r="5" class="nadel"/><circle cx="300" cy="82" r="5" class="nadel offen"/>`;
  else {
    const mitte = stops.reduce((a, c) => a + city(c).lat, 0) / stops.length * Math.PI / 180; let lon = city(stops[0]).lon;
    const roh = stops.map(c => { lon += ((city(c).lon - lon + 540) % 360 + 360) % 360 - 180; return [lon * Math.cos(mitte), -city(c).lat]; });
    const xs = roh.map(p => p[0]), ys = roh.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), bx = Math.max(...xs) - x0, by = Math.max(...ys) - y0, k = Math.min(270 / (bx || 1e-9), 52 / (by || 1e-9), 1e4);
    const P = roh.map(p => stops.length < 2 ? [W / 2, 74] : [W / 2 - 8 + (p[0] - x0 - bx / 2) * k, 74 + (p[1] - y0 - by / 2) * k]), f = (n: number) => n.toFixed(1);
    const bogen = (a: number[], b: number[]) => `M${f(a[0])} ${f(a[1])}Q${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2 - Math.min(26, Math.hypot(b[0] - a[0], b[1] - a[1]) * .22))} ${f(b[0])} ${f(b[1])}`;
    innen = P.slice(1).map((p, i) => `<path d="${bogen(P[i], p)}" class="weg"/>`).join('');
    // Beschriften, wo Platz ist: Start und Ziel zuerst, darunter oder darüber
    const belegt: number[][] = P.map(p => [p[0] - 6, p[1] - 6, p[0] + 6, p[1] + 6]), namen = new Set<string>();
    for (const i of [0, P.length - 1, ...P.keys()]) {
      const n = city(stops[i]).name, b = n.length * 3.9; if (namen.has(n)) continue; const x = Math.min(W - 8 - b, Math.max(8 + b, P[i][0]));
      for (const y of [P[i][1] + 20, P[i][1] - 11]) { const r = [x - b, y - 11, x + b, y + 3]; if (belegt.some(q => q[0] < r[2] && q[2] > r[0] && q[1] < r[3] && q[3] > r[1])) continue; belegt.push(r); namen.add(n); innen += `<text x="${f(x)}" y="${f(y)}" text-anchor="middle">${n}</text>`; break; }
    }
    innen += P.map((p, i) => stops.indexOf(stops[i]) < i ? '' : `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="5" class="nadel${i ? '' : ' erster'}"/>`).join('');
    if (P.length > 1) { const [a, b] = P.slice(-2); innen += `<g class="faehrt" data-key="${stops.at(-2)}-${stops.at(-1)}" style="offset-path:path('${bogen(a, b)}')"><g transform="scale(${b[0] < a[0] ? -.72 : .72} .72)">${LUFTSCHIFF}</g></g>`; }
    else innen += `<g transform="translate(${W / 2} 44)"><g class="schwebt">${LUFTSCHIFF}</g></g>`;
  }
  return `<div class="strecke" style="background-image:url(${pic('flaeche_papier')})"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="M-200 32H600M-200 64H600M-200 96H600M-50 0V128M0 0V128M400 0V128M450 0V128M50 0V128M100 0V128M150 0V128M200 0V128M250 0V128M300 0V128M350 0V128" stroke="#6b4a2a" stroke-opacity=".16"/>${ROSE}${innen}</svg></div>`;
}
const wert = (n: Zeichen, w: string, t: string) => `<div>${z(n)}<b>${w}</b><small>${t}</small></div>`;

type Ziel = { c: string; km: number; pax: number; da: number; nr: number; grund: string | null };
const SORTEN = { gaeste: (a: Ziel, b: Ziel) => b.pax - a.pax, naehe: (a: Ziel, b: Ziel) => a.km - b.km, groesse: (a: Ziel, b: Ziel) => b.da - a.da || city(b.c).pop - city(a.c).pop, name: (a: Ziel, b: Ziel) => city(a.c).name.localeCompare(city(b.c).name, 'de') };
/** Ab dieser Fensterbreite stehen Linie und Städte nebeneinander, darunter untereinander */
const BREIT = 1100;

/** Ohne „r“ entsteht eine neue Linie, sonst bekommt „r“ die Halte des Entwurfs */
export function planung(g: Game, draft: string[], r?: Route) {
  const rund = istRund(draft), orte = kern(draft), n = orte.length, letzter = orte[n - 1], legs = draft.slice(1).map((c, i) => [draft[i], c] as const), km = legs.reduce((a, [x, y]) => a + G.dist(x, y), 0), fehlt = [...new Set(draft.filter(c => !G.portLevel(g, c)))];
  const problem = (s: Ship) => { for (const [a, b] of legs) { const p = G.legProblem(g, s, a, b); if (p) return p; } return null; }, linie = g.ships.filter(s => !frachter(s) || G.has(g, 'fracht')), eigen = r ? g.ships.filter(s => s.route === r.id).sort((a, b) => +!!problem(b) - +!!problem(a)) : [], frei = linie.filter(s => s.route == null && s.charter == null), wahl = eigen.length ? eigen : frei.length ? frei : linie, taugt = wahl.filter(s => !problem(s));
  const std = taugt.length ? km / Math.max(12, ...taugt.map(s => G.shipSpecs(s).cruise)) : 0;
  const zwei = n > 2, schliessbar = zwei && !rund && letzter !== orte[0], gleich = !!r && r.stops.join() === draft.join(), fertig = n > 1 && !fehlt.length, preis = r && fertig ? G.aendernPreis(g, r, draft) : 0, arm = preis > 0 && g.cash < preis, weg = eigen.filter(problem).length;
  // Alle Städte mit Landeplatz. Was schon dabei ist oder kein Schiff erreicht, steht am Ende, außer in der Liste nach Namen
  const zuWeit = (c: string) => { if (!n || !wahl.length) return null; let p: string | null = null; for (const s of wahl) if (!(p = G.legProblem(g, s, letzter, c))) return null; return p; };
  const sorten = n ? [['gaeste', 'Gäste'], ['naehe', 'Nähe'], ['name', 'A–Z']] as const : [['groesse', 'Größe'], ['name', 'A–Z']] as const, sorte = offen('ziel', sorten.map(x => x[0]));
  const ziele = Object.keys(g.ports).filter(c => G.portLevel(g, c)).map((c): Ziel => { const nr = orte.indexOf(c) + 1; return { c, nr, km: n ? G.dist(letzter, c) : 0, pax: n && !nr ? G.demand(g, letzter, c).pax : 0, da: n ? 0 : g.ships.filter(s => s.status !== 'fahrt' && s.at === c).length, grund: nr ? null : zuWeit(c) }; }).sort((a, b) => (sorte === 'name' ? 0 : +!!a.nr - +!!b.nr || +!!a.grund - +!!b.grund) || SORTEN[sorte](a, b));
  const gaeste = (x: string, y: string) => r ? G.linienNachfrage(g, r, x, y).pax * Math.pow(r.price, -1.7) : G.demand(g, x, y).pax;
  const durch = zwei && !fehlt.length ? durchreisende(g, { stops: draft, teile: r?.teile }) / (rund ? 1 : 2) * (r ? Math.pow(r.price, -1.7) : 1) : 0, kreis = rund || draft[0] === draft[draft.length - 1];
  const hinweis = !gleich && fertig && (weg || preis) ? [weg ? `${weg === 1 ? 'Ein Schiff verlässt' : `${weg} Schiffe verlassen`} die Linie` : '', preis ? `${weg ? 'der' : 'Der'} Ausbau wird ergänzt` : ''].filter(Boolean).join(', ') + '.' : '';
  // Platz im Fenster: Kopf, Fuß und Überschrift abziehen. Schmale Fenster zeigen alle Städte untereinander und rollen
  const neben = innerWidth >= BREIT, flach = innerHeight <= 800, innen = innerHeight - 186 - (flach ? 52 : 66) - (flach ? 59 : 73) - (hinweis ? 28 : 0) - 24, hoch = flach ? 34 : 38, viele = innerWidth >= 1280 && ziele.length > 2 * Math.floor((innen - 40) / (hoch + 6)), eng = zwei && (n + 1) * (flach ? 40 : 46) > innen - (flach ? 96 : 128) - 150;
  const zeile = (c: string, i: number) => `<li class="${G.portLevel(g, c) ? '' : 'fehlt'}"><i>${i + 1}</i>${img('ort_' + c, 'mini')}<span><b>${city(c).name}</b><small>${G.portLevel(g, c) ? i ? `${de(G.dist(orte[i - 1], c))} km${eng ? '' : ' ab ' + city(orte[i - 1]).name}` : eng ? 'Start' : 'Start der Linie' : 'Landeplatz fehlt'}</small></span>${i ? `<button class="kreuz klein" data-act="line-up" data-id="${i}" aria-label="${city(c).name} einen Platz nach vorn" title="Einen Platz nach vorn">${z('hoch')}</button>` : ''}<button class="kreuz klein" data-act="line-cut" data-id="${i}" aria-label="${city(c).name} entfernen" title="Halt entfernen">${z('zu')}</button></li>`;
  const start = n ? city(orte[0]).name : '', heim = rund ? `<li class="rueck"><i>${z('kreis')}</i>${img('ort_' + orte[0], 'mini')}<span><b>${start}</b><small>${de(G.dist(letzter, orte[0]))} km${eng ? '' : ', dann im Kreis'}</small></span><button class="kreuz klein" data-act="line-cut" data-id="${n}" aria-label="Rundkurs wieder öffnen" title="Rundkurs öffnen, das Schiff kehrt dann am letzten Halt um">${z('zu')}</button></li>` : schliessbar ? `<li class="rueck offen"><button data-act="line-add" data-id="${orte[0]}" title="Das Schiff fährt von ${city(letzter).name} direkt nach ${start} und dann weiter im Kreis, statt umzukehren">${z('kreis')}<span><b>Zurück nach ${start}</b><small>${eng ? 'Rundkurs' : `Rundkurs, ${de(G.dist(letzter, orte[0]))} km`}</small></span></button></li>` : '';
  const karte = (o: Ziel) => { const zu = o.nr === 1 && schliessbar, name = city(o.c).name; return `<button class="card ort${o.nr ? ' dabei' : o.grund ? ' weit' : ''}" data-key="z${o.c}" data-act="line-add" data-id="${o.c}"${o.nr && !zu ? ' disabled' : ''} title="${esc(zu ? `${name}: Rundkurs schließen` : o.nr ? `${name} ist schon dabei` : o.grund ?? name)}">${img('ort_' + o.c, 'mini')}<span><b>${name}</b><small>${zu ? 'Rundkurs' : o.nr ? 'schon dabei' : n ? `${de(o.km)} km<em>${z('gaeste')}${t1(o.pax)}</em>` : o.da ? o.da === 1 ? '1 Schiff vor Ort' : o.da + ' Schiffe vor Ort' : `${de(city(o.c).pop * 1000)} Einw.`}</small></span>${o.nr ? `<i>${zu ? z('kreis') : o.nr}</i>` : ''}</button>`; };
  return `<header><h1 class="mz">${z(r ? 'stift' : 'linie')}${r ? 'Linie bearbeiten' : 'Neue Linie'}</h1><button class="kreuz" data-act="close" aria-label="Fenster schließen" title="Schließen">${z('zu')}</button></header><div class="body planung${viele ? ' viele' : ''}"><div class="linienplan">${streckenbild(draft)}
${n ? `<ol class="halte${eng ? ' zwei' : ''}">${orte.map(zeile).join('')}${heim}</ol>` : ''}
${n > 1 ? `<div class="werte">${wert('strecke', `${de(km)} km`, rund ? 'Runde' : 'Strecke')}${wert('uhr', std ? `${t1(std)} Std.` : '–', 'Fahrzeit')}${wert('gaeste', fehlt.length ? '–' : t1(legs.reduce((a, [x, y]) => a + gaeste(x, y), 0) + durch), 'Gäste am Tag')}${wert('karte', mark((zwei && !kreis ? G.fare(g, G.dist(draft[0], letzter)) : legs.reduce((a, [x, y]) => a + G.fare(g, G.dist(x, y)), 0)) * (r?.price ?? 1)), kreis ? 'Ganze Runde' : 'Fahrpreis')}</div>
<div class="schiffe">${wahl.length ? wahl.slice(0, 3).map(s => { const p = problem(s); return `<span class="${p ? 'nein' : 'ja'}" title="${esc(p ?? (eigen.length ? 'Fährt auf dieser Linie' : frei.length ? 'Frei und geeignet' : 'Geeignet, fährt schon eine Linie'))}">${z(p ? 'achtung' : 'zeppelin')}${esc(s.design.name)}${p ? ' schafft das nicht' : eigen.length ? ' fährt weiter' : frei.length ? ' ist frei' : ' passt'}</span>`; }).join('') + (wahl.length > 3 ? `<span>und ${wahl.length - 3} weitere</span>` : '') : `<span class="nein">${z('zeppelin')}Noch kein Schiff im Dienst</span>`}${durch >= .05 ? `<span title="Diese Gäste wollen über mehrere Halte mitfahren">${z('gaeste')}${t1(durch)} am Tag fahren durch</span>` : ''}</div>` : ''}
${zwei ? '' : `<p class="soft sm tipp">${n > 1 ? 'Ab drei Orten kannst du die Linie zum Rundkurs schließen.' : 'Du kannst die Orte auch auf der Karte anklicken.'}</p>`}</div>
<div class="auswahl"><div class="kopfzeile"><h2>${n ? n > 1 ? rund ? 'Noch ein Halt' : 'Noch einen Halt anhängen' : 'Wohin soll die Linie gehen?' : 'Wo beginnt die Linie?'}</h2>${tabs('ziel', sorten)}</div>${raster('ziel', ziele, karte, { b: 130, h: hoch, W: neben ? (viele ? 3 : 2) * 136 : innerWidth < 480 ? 272 : 392, H: neben ? innen - 46 : 1e5, max: 46, luft: 6, klasse: 'orte' })}${ziele.length < 2 ? '<p class="soft sm">Dafür brauchst du einen zweiten Landeplatz. Wähle auf der Karte eine Stadt und baue dort.</p>' : ''}</div></div>
<footer class="fuss">${hinweis ? `<p class="sm ${weg ? 'bad' : 'soft'}">${hinweis}</p>` : ''}<button class="main" data-act="line-save" ${!fertig || gleich || arm ? 'disabled' : ''}>${z(fehlt.length || arm ? 'achtung' : r ? 'haken' : 'start')}${!n ? 'Erst den Start wählen' : fehlt.length ? `Landeplatz fehlt: ${fehlt.map(c => city(c).name).join(', ')}` : n < 2 ? 'Noch ein Ziel wählen' : !r ? rund ? 'Rundkurs eröffnen' : 'Linie eröffnen' : gleich ? 'Noch nichts geändert' : arm ? `${mark(preis)}, Geld fehlt` : `Änderung übernehmen${preis ? `, ${mark(preis)}` : ''}`}</button><div>${r ? `<button data-act="line-reset" ${gleich ? 'disabled' : ''}>${z('zurueck')}Zurücksetzen</button>` : `<button data-act="line-back" ${n ? '' : 'disabled'}>${z('zurueck')}Letzten Halt zurück</button>`}<button data-act="line-stop">${z('zu')}Abbrechen</button></div></footer>`;
}
