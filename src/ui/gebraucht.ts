// Gebrauchtmarkt in der Werft: Angebote, gekaufte Schiffe mit Schäden und die Marken an Frachtaufträgen
import { engineOf, frameOf } from '../sim/design';
import { beschaedigt, reparaturArbeit, reparaturPreis, schadenDef, type Gebraucht } from '../sim/gebraucht';
import { shipSpecs, type Charter, type Game, type Ship } from '../sim/game';
import { abbruchKnopf } from './abbruch';
import { img } from './bilder';
import { de, esc, mark, t1 } from './fmt';
import { teil } from './teile';
import { z } from './zeichen';
export const handelState = { id: null as number | null };
/** Das Angebot, das gerade zur Besichtigung in der Halle steht */
export const besichtigt = (g: Game): Gebraucht | null => teil.werft === 'gebraucht' ? g.x.handel.angebote.find(a => a.id === handelState.id) ?? g.x.handel.angebote[0] ?? null : null;
const tage = (n: number) => n === 1 ? '1 Tag' : `${n} Tage`, arbeitstage = (s: { schaden?: string[] }) => Math.max(1, Math.ceil(reparaturArbeit(s) / 35));
export const schadenListe = (s: { schaden?: string[] }) => `<ul class="schaeden">${(s.schaden ?? []).map(id => { const d = schadenDef(id); return `<li title="${d.text}">${z('achtung')}<span><b>${d.name}</b> ${d.text}</span></li>`; }).join('')}</ul>`;
/** Knopf und Stand der Reparatur, für Werft und Flotte gleich */
export function reparatur(g: Game, s: Ship) {
  if (!beschaedigt(s)) return ''; const p = reparaturPreis(s);
  if (s.status === 'werft') return `<p class="soft sm">Wird repariert, noch etwa ${tage(Math.max(1, Math.ceil((s.arbeit ?? 0) / 35)))}, danach überholt.</p>${abbruchKnopf(g, 'arbeit', g.halls.find(h => h.service === s.id)?.id ?? 0, 'Reparatur abbrechen')}`;
  if (s.repWartet) return `<p class="soft sm">Reparatur für ${mark(p)} vorgemerkt. Sie beginnt, sobald eine Halle frei ist.</p>${abbruchKnopf(g, 'vormerkung', s.id, 'Absagen')}`;
  return `<button class="main" data-act="repair" data-id="${s.id}" ${g.cash < p ? 'disabled' : ''}>${z('werkzeug')}${g.cash < p ? `Reparatur ${mark(p)}, Geld fehlt` : `Reparieren für ${mark(p)}`}</button>`;
}
function angebot(g: Game, a: Gebraucht, mehr: boolean) {
  const p = shipSpecs(a), alter = (g.hour - a.built) / 8766, rep = reparaturPreis(a);
  return `<div class="card gebraucht${mehr ? ' mehr' : ''}" data-key="g${a.id}"><div class="row sb"><h2>${esc(a.design.name)}</h2><b>${mark(a.preis)}</b></div><p class="soft sm grund">${a.grund}</p><dl class="kv sm"><dt>Alter</dt><dd>${t1(alter)} Jahre</dd><dt>Bauart</dt><dd>${de(a.design.L)} m, ${frameOf(a.design).name}</dd><dt>Motoren</dt><dd>${a.design.engines} × ${engineOf(a.design).name}</dd><dt>Laderaum</dt><dd>${t1(a.design.freight)} t</dd><dt>Reichweite</dt><dd>${de(p.range)} km bei ${de(p.cruise)} km/h</dd><dt>Zustand</dt><dd class="${a.cond < 45 ? 'bad' : a.cond > 75 ? 'good' : ''}">${a.cond} %</dd></dl>${a.schaden.length ? `${schadenListe(a)}<p class="sm">Reparatur ${mark(rep)}, etwa ${tage(arbeitstage(a))} in der Halle</p>` : `<p class="good sm">Keine Schäden, kann sofort fahren.</p>`}<button class="main" data-act="kaufen" data-id="${a.id}" ${g.cash < a.preis ? 'disabled' : ''}>${g.cash < a.preis ? 'Geld fehlt' : `Kaufen für ${mark(a.preis)}`}</button><p class="soft sm">Noch ${tage(Math.max(1, Math.ceil((a.bis - g.hour) / 24)))} im Angebot</p></div>`;
}
export function gebrauchtmarkt(g: Game) {
  const l = g.x.handel.angebote, an = besichtigt(g), eigene = g.ships.filter(s => beschaedigt(s));
  return `${eigene.map(s => `<div class="card hot" data-key="e${s.id}"><div class="row sb"><h2>${esc(s.design.name)}</h2><span class="tag r">beschädigt</span></div>${s.status === 'werft' ? '' : `<p class="soft sm">${(s.schaden ?? []).map(x => schadenDef(x).name).join(', ')}</p>`}${reparatur(g, s)}</div>`).join('')}${l.length ? l.map(a => a === an ? angebot(g, a, l.length + eigene.length > 1) : `<button class="card halle" data-key="g${a.id}" data-act="besichtigen" data-id="${a.id}"><b>${esc(a.design.name)}</b><span class="soft sm">${mark(a.preis)}${a.schaden.length ? ', beschädigt' : ''}</span></button>`).join('') : `<div class="card pic">${img('gebraucht')}<h2>Zurzeit nichts im Angebot</h2><p class="soft sm">Gebrauchte Luftschiffe sind selten. Sobald wieder eines zum Verkauf steht, bekommst du eine Meldung.</p></div>`}${g.ships.some(s => s.gebraucht) || l.length > 1 ? '' : '<p class="soft sm markt-hinweis">Kleine Frachtschiffe fahren keine Gäste. Ihre Frachtaufträge stehen in der Reederei unter „Aufträge“.</p>'}`;
}
/** Kleine Marken am Auftrag: eilig, zerbrechlich */
export const frachtMarken = (g: Game, c: Charter) => c.kind !== 'fracht' ? '' : `<span class="tag">Fracht</span>${c.frist ? ` <span class="tag r">${c.bis === undefined ? `Eilig: ${c.frist} Tage ab Zusage` : c.bis > g.hour ? `Eilig: noch ${tage(Math.ceil((c.bis - g.hour) / 24))}` : 'Verspätet'}</span>` : ''}${c.zart ? ' <span class="tag r">Zerbrechlich</span>' : ''}`;
