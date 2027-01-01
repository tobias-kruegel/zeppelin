// Umbau als Seite: ein fertiges Schiff verbessern und erweitern, mit Vorschau, Vergleich und Rechnung
import { FRAMES } from '../sim/data';
import { balance, specs, type Design } from '../sim/design';
import { einbauen, modStufe } from '../sim/extras';
import { shipSpecs, type Game } from '../sim/game';
import { maxLength, quote, refitTechs } from '../sim/refit';
import { bauteile, buero, gewichte, reiter, seite } from './entwurf';
import { blueprint } from './office';
import { offen, tabs } from './teile';
import { de, esc, mark, t1 } from './fmt';
export const refitState = { ship: null as number | null, d: null as Design | null, target: 300 };
export function openRefit(g: Game, id: number) { const s = g.ships.find(x => x.id === id); if (!s) return; const d = s.plan ?? s.design; Object.assign(refitState, { ship: id, d: { ...d, mods: [...(d.mods ?? [])] }, target: Math.max(100, Math.round(specs(d, refitTechs(g, s)).range / 50) * 50) }); }
export function refitHtml(g: Game) {
  const s = g.ships.find(x => x.id === refitState.ship)!, d = refitState.d!, o = s.design, T = refitTechs(g, s), a = shipSpecs(s), b = specs(d, T), q = quote(g, s, d), free = Math.max(1, b.useful), Lm = maxLength(g, s), B = bauteile(g, d, 'r', o);
  const cmp = (l: string, x: number, y: number, u: string, f = de, more = true) => { const same = f(x) === f(y); return `<dt>${l}</dt><dd>${same ? `${f(y)} ${u}` : `<span class="soft">${f(x)}</span> → <b class="${(y > x) === more ? 'good' : 'bad'}">${f(y)} ${u}</b>`}</dd>`; };
  const teil = { rumpf: () => `<div class="maße">${B.regler('L', 'Länge', o.L, Lm, 1, 'm')}<p class="soft sm">Der Durchmesser von ${t1(o.D)} m steht fest.${Lm <= o.L ? ' Zum Verlängern fehlt eine größere Halle.' : ''}</p></div>${B.formen()}`, gerippe: () => `${B.gas()}<p class="soft fest">Das Gerippe aus ${FRAMES.find(x => x.id === o.frame)!.name} bleibt beim Umbau erhalten.</p>`, antrieb: () => `<div class="maße">${B.regler('engines', 'Anzahl Motoren', 1, 8, 1, '')}</div>${B.motoren()}`, nutzlast: () => `<div class="maße breit">${B.last(free)}${B.ziel(refitState.target)}<button data-act="refit-fill">Tragkraft passend füllen</button></div>${B.raeume()}`, bord: () => B.bord(b.V, b.slots) }[buero.teil]();
  return seite({ key: 'umbau', klasse: 'refit', titel: `Umbau der ${esc(o.name)}`, sub: s.at === 'fri' && s.status !== 'fahrt' ? 'Beginnt, sobald eine Halle frei ist.' : 'Das Schiff kommt nach dieser Fahrt dafür heim.', zurueck: 'Zurück zur Flotte', act: 'refit-close', buehne: 'rstage', zeichnung: blueprint(d), reiter: reiter(d, b.slots), teil, blatt: `${tabs('umbau', [['vergleich', 'Vergleich'], ['rechnung', 'Rechnung', q.items.length]])}<div class="daten">${offen('umbau', ['vergleich', 'rechnung']) === 'vergleich' ? `<dl class="kv">${cmp('Inhalt', a.V, b.V, 'm³')}${cmp('Höchstfahrt', a.kmh, b.kmh, 'km/h')}${cmp('Reisefahrt', a.cruise, b.cruise, 'km/h')}${cmp('Reichweite', a.range, b.range, 'km')}${cmp('Fahrgäste', o.pax, d.pax, '')}${cmp('Festigkeit', a.strength * 100, b.strength * 100, '%')}<dt>Reserve</dt><dd class="${b.reserve < 0 ? 'bad' : ''}">${t1(b.reserve)} t</dd></dl>${gewichte({ ...b.parts, mail: d.mail, freight: d.freight, fuel: d.fuel }, b.lift)}` : `${q.items.length ? `<dl class="kv">${q.items.map(([n, v]) => `<dt>${n}</dt><dd>${mark(v)}</dd>`).join('')}<dt><b>Zusammen</b></dt><dd><b>${mark(q.cost)}</b></dd></dl><p class="soft sm">Etwa ${q.days} Tage in der Halle.</p>` : '<p class="soft sm">Ändere etwas, dann steht hier der Preis.</p>'}`}
${q.items.length ? q.problems.map(p => `<p class="bad">${p}</p>`).join('') : ''}${q.warnings.map(p => `<p class="soft sm">${p}</p>`).join('')}</div>
<div class="abschluss"><button class="main" data-act="refit-go" ${q.problems.length || g.cash < q.cost ? 'disabled' : ''}>${g.cash < q.cost && !q.problems.length ? 'Geld fehlt' : `Umbauen${q.cost ? ` für ${mark(q.cost)}` : ''}`}</button></div>` });
}
export function refitFill(g: Game) { const s = g.ships.find(x => x.id === refitState.ship); if (s) refitState.d = balance(refitState.d!, refitTechs(g, s), refitState.target); }
export function refitStufe(g: Game, id: string, stufe: number) { const d = refitState.d, s = g.ships.find(x => x.id === refitState.ship); if (!d) return; refitState.d = { ...d, mods: einbauen(d, id, stufe, specs(d, s ? refitTechs(g, s) : []).slots) }; if (s && specs(refitState.d, refitTechs(g, s)).reserve < 0) refitFill(g); }
export function refitInput(g: Game, el: HTMLInputElement | HTMLSelectElement) {
  const d = refitState.d!, k = el.dataset.r as keyof Design | undefined, m = el.dataset.rmod; if (el.hasAttribute('data-rtarget')) { refitState.target = +el.value; refitFill(g); return; }
  if (m) { const s = g.ships.find(x => x.id === refitState.ship); refitStufe(g, m, (el as HTMLInputElement).checked ? Math.max(1, s ? modStufe(s.design, m) : 1) : 0); return; }
  if (!k) return; refitState.d = { ...d, [k]: typeof d[k] === 'number' ? +el.value : el.value } as Design; if (['L', 'shape', 'engine', 'engines', 'cabin', 'gas'].includes(k)) refitFill(g);
}
