// Umbau als Seite: ein fertiges Schiff verbessern und erweitern, mit Vorschau, Vergleich und Rechnung
import { FRAMES } from '../sim/data';
import { balance, specs, type Design } from '../sim/design';
import { modStufe } from '../sim/extras';
import { shipSpecs, type Game } from '../sim/game';
import { maxLength, quote, retrofits, umbauTechs, umladen } from '../sim/refit';
import { bauteile, buero, gewichte, reiter, seite, waehle } from './entwurf';
import { blueprint } from './office';
import { offen, tabs } from './teile';
import { de, esc, mark, t1 } from './fmt';
export const refitState = { ship: null as number | null, d: null as Design | null, target: 300, /** Stand, von dem aus Kraftstoff und Nutzlast gerechnet werden */ basis: null as Design | null, /** Zielreichweite des Ausgangsstands */ start: 300, /** neue Technik mit nachrüsten, kostet extra */ technik: false };
const techs = (g: Game) => { const s = g.ships.find(x => x.id === refitState.ship); return s ? umbauTechs(g, s, refitState.technik) : []; };
/** Neuer Ausgangsstand: beim Öffnen und immer, wenn der Spieler die Beladung selbst einstellt */
const setze = (d: Design, target: number) => Object.assign(refitState, { d, basis: d, target, start: target });
const weite = (d: Design, T: string[]) => Math.max(100, Math.round(specs(d, T).range / 50) * 50);
const anpassen = (g: Game, d: Design) => { const r = refitState; r.d = umladen(r.basis!, d, techs(g), r.target === r.start ? undefined : r.target); };
export function openRefit(g: Game, id: number) { const s = g.ships.find(x => x.id === id); if (!s) return; const d = s.plan ?? s.design; refitState.ship = id; refitState.technik = !!s.plan && !s.planOhneTechnik; setze({ ...d, mods: [...(d.mods ?? [])] }, weite(d, techs(g))); }
/** Nachrüsten an oder aus, die Beladung passt sich dem Gewicht an */
export function refitTechnik(g: Game) { refitState.technik = !refitState.technik; anpassen(g, refitState.d!); }
export function refitHtml(g: Game) {
  const s = g.ships.find(x => x.id === refitState.ship)!, d = refitState.d!, o = s.design, mit = refitState.technik, T = techs(g), a = shipSpecs(s), b = specs(d, T), q = quote(g, s, d, mit), free = Math.max(1, b.useful), Lm = maxLength(g, s), B = bauteile(g, d, 'r', o);
  const cmp = (l: string, x: number, y: number, u: string, f = de, more = true) => { const same = f(x) === f(y); return `<dt>${l}</dt><dd>${same ? `${f(y)} ${u}` : `<span class="soft">${f(x)}</span> → <b class="${(y > x) === more ? 'good' : 'bad'}">${f(y)} ${u}</b>`}</dd>`; };
  const menge = (l: string, x: number, y: number) => x || y ? `<dt>${l}</dt><dd>${t1(x) === t1(y) ? '' : `<span class="soft">${t1(x)}</span> → `}${t1(y)} t</dd>` : '';
  const ohne = quote(g, s, d, false), neu = retrofits(g, s), nurTechnik = mit && neu.length > 0 && !ohne.items.length, fehlt = Math.ceil(q.cost - g.cash), aufpreis = quote(g, s, d, true).cost - ohne.cost, durst = (d.engine !== o.engine || d.engines !== o.engines) && d.fuel > o.fuel && d.pax < o.pax;
  const teil = { rumpf: () => `<div class="maße">${B.regler('L', 'Länge', o.L, Lm, 1, 'm')}<p class="soft sm">Der Durchmesser von ${t1(o.D)} m steht fest.${Lm <= o.L ? ' Zum Verlängern fehlt eine größere Halle.' : ''}</p></div>${B.formen()}`, gerippe: () => `${B.gas()}<p class="soft fest">Das Gerippe aus ${FRAMES.find(x => x.id === o.frame)!.name} bleibt beim Umbau erhalten.</p>`, antrieb: () => `<div class="maße">${B.regler('engines', 'Anzahl Motoren', 1, 8, 1, '')}</div>${B.motoren()}`, nutzlast: () => `<div class="maße breit">${B.last(free)}${B.ziel(refitState.target)}<button data-act="refit-fill">Tragkraft passend füllen</button></div>${B.raeume()}`, bord: () => B.bord(b.V, b.slots) }[buero.teil]();
  return seite({ key: 'umbau', klasse: 'refit', titel: `Umbau der ${esc(o.name)}`, sub: s.at === 'fri' && s.status !== 'fahrt' ? 'Beginnt, sobald eine Halle frei ist.' : 'Das Schiff kommt nach dieser Fahrt dafür heim.', zurueck: 'Zurück zur Flotte', act: 'refit-close', buehne: 'rstage', zeichnung: blueprint(d), reiter: reiter(d, b.slots), teil, blatt: `${tabs('umbau', [['vergleich', 'Vergleich'], ['rechnung', 'Rechnung', q.items.length]])}<div class="daten">${offen('umbau', ['vergleich', 'rechnung']) === 'vergleich' ? `<dl class="kv">${cmp('Inhalt', a.V, b.V, 'm³')}${cmp('Höchstfahrt', a.kmh, b.kmh, 'km/h')}${cmp('Reisefahrt', a.cruise, b.cruise, 'km/h')}${cmp('Reichweite', a.range, b.range, 'km')}${cmp('Fahrgäste', o.pax, d.pax, '')}${menge('Post', o.mail, d.mail)}${menge('Fracht', o.freight, d.freight)}${menge('Kraftstoff', o.fuel, d.fuel)}${cmp('Festigkeit', a.strength * 100, b.strength * 100, '%')}<dt>Reserve</dt><dd class="${b.reserve < 0 ? 'bad' : ''}">${t1(b.reserve)} t</dd></dl>${gewichte({ ...b.parts, mail: d.mail, freight: d.freight, fuel: d.fuel }, b.lift)}${durst ? '<p class="soft sm">Dieser Antrieb braucht für dieselbe Reichweite mehr Kraftstoff. Dafür müssen Plätze weichen.</p>' : ''}` : `${q.items.length ? `<dl class="kv">${q.items.map(([n, v]) => `<dt>${n}</dt><dd>${mark(v)}</dd>`).join('')}<dt><b>Zusammen</b></dt><dd><b>${mark(q.cost)}</b></dd></dl><p class="soft sm">Etwa ${q.days} Tage in der Halle.</p>` : '<p class="soft sm">Ändere etwas, dann steht hier der Preis.</p>'}`}
${q.items.length ? q.problems.map(p => `<p class="bad">${p}</p>`).join('') : ''}${q.warnings.map(p => `<p class="soft sm">${p}</p>`).join('')}</div>
<div class="abschluss">${neu.length ? `<button class="nachruesten" data-act="refit-technik" aria-pressed="${mit}" title="${neu.join(', ')}"><i aria-hidden="true"></i><span>Neue Technik nachrüsten<small>${neu.length === 1 ? neu[0] : `${neu.length} Verbesserungen`}</small></span><b>+${mark(aufpreis)}</b></button>` : ''}${fehlt > 0 && !q.problems.length ? `<span class="bad sm">Umbau ${mark(q.cost)}, in der Kasse ${mark(g.cash)}</span>` : ''}<button class="main" data-act="refit-go" ${q.problems.length || g.cash < q.cost ? 'disabled' : ''}>${g.cash < q.cost && !q.problems.length ? `Es fehlen ${mark(fehlt)}` : `${nurTechnik ? 'Technik nachrüsten' : 'Umbauen'}${q.cost ? ` für ${mark(q.cost)}` : ''}`}</button></div>` });
}
export function refitFill(g: Game) { const s = g.ships.find(x => x.id === refitState.ship); if (s) setze(balance(refitState.d!, techs(g), refitState.target), refitState.target); }
export function refitStufe(g: Game, id: string, stufe: number) { const d = refitState.d; if (d) anpassen(g, { ...d, mods: waehle(d, id, stufe, specs(d, techs(g)).slots) }); }
export function refitInput(g: Game, el: HTMLInputElement | HTMLSelectElement) {
  const d = refitState.d!, k = el.dataset.r as keyof Design | undefined, m = el.dataset.rmod; if (el.hasAttribute('data-rtarget')) { refitState.target = +el.value; anpassen(g, d); return; }
  if (m) { const s = g.ships.find(x => x.id === refitState.ship); refitStufe(g, m, (el as HTMLInputElement).checked ? Math.max(1, s ? modStufe(s.design, m) : 1) : 0); return; }
  if (!k) return; const n = { ...d, [k]: typeof d[k] === 'number' ? +el.value : el.value } as Design; if (['L', 'shape', 'engine', 'engines', 'cabin', 'gas'].includes(k)) anpassen(g, n); else setze(n, k === 'fuel' ? weite(n, techs(g)) : refitState.target);
}
