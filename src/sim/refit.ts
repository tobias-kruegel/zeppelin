// Umbau fertiger Schiffe in der Werft: was geht, was es kostet, wie lange die Halle belegt ist
import { MODULES, MOD_PREIS, ROEMISCH, modStufe } from './extras';
import { HALLS, HOME, SHAPES, TECHS } from './data';
import { cabinOf, engineOf, frameOf, hallFits, specs, type Design } from './design';
import { buildTechs, dist, hallenTeil, legProblem, note, pay, shipCostK, shipSpecs, type Game, type Hall, type Ship } from './game';
/** Technik, die im Gerippe steckt und sich nicht nachrüsten lässt */
const FIXED = ['dreieck', 'kiel', 'schweiss', 'v_loch', 'v_spanten', 'm_feder'], RETRO = ['haut', 'gelatine', 'blaugas', 'leitwerk', 'lack', 'heck', 'schraube', 'lader', 'reinigung'];
export const fest = (t: string) => FIXED.includes(t.split('#')[0]);
/** Technik des Schiffs nach dem Umbau. Ohne Nachrüstung behält es seine alte. */
export const umbauTechs = (g: Game, s: Ship, mit: boolean) => mit ? refitTechs(g, s) : s.techs;
/** Preis für andere Motoren samt Einbau, die alten nimmt die Werft in Zahlung */
export const motorPreis = (g: Game, o: Design, d: Design, V: number) => { const e = engineOf(d).cost * d.engines; return Math.round(Math.max(e * .3, e * 1.1 - o.engines * engineOf(o).cost * .3) * Math.max(1, Math.pow(V / 20000, .35)) * shipCostK(g)); };
export const refitTechs = (g: Game, s: Ship) => [...new Set([...s.techs, ...buildTechs(g).filter(t => !fest(t))])];
/** Neue Technik, die ein Umbau nebenbei mitbringt */
export const retrofits = (g: Game, s: Ship) => RETRO.filter(t => g.techs.includes(t) && !s.techs.includes(t)).map(t => TECHS.find(x => x.id === t)!.name).concat(buildTechs(g).some(t => /^[vm]_/.test(t) && !fest(t) && !s.techs.includes(t)) ? ['Verfeinerungen der Werft'] : []);
export const maxLength = (g: Game, s: Ship) => Math.floor(Math.max(s.design.L, Math.min(s.design.L * 1.25, s.design.D * 13, ...[Math.max(...g.halls.filter(h => h.ready <= g.hour && hallFits(h.type, s.design)).map(h => HALLS.find(t => t.id === h.type)!.L - 4), 0)])));
/** Passt Kraftstoff und Nutzlast an neue Bauteile an. Gerechnet wird immer vom Ausgangsstand b aus, nie vom letzten Zwischenstand:
 *  Wer ein Teil wählt und wieder zurücknimmt, hat genau die alte Beladung. Die Reichweite bleibt, oder sie folgt dem Ziel in km. */
export function umladen(b: Design, d: Design, T: readonly string[], ziel?: number): Design {
  const s = specs(b, T), n = { ...d, pax: b.pax, mail: b.mail, freight: b.freight, fuel: b.fuel }, kg = cabinOf(d).kg / 1000;
  // Zusatztanks sollen die Reichweite erhöhen und nicht Kraftstoff sparen, deshalb zählen neue Einbauten hier nicht mit
  const km = specs({ ...n, mods: b.mods }, T).range, k = km > 0 ? (ziel ?? s.range) / km : 1, r = specs(n, T);
  if (Math.abs(k - 1) > 1e-9) n.fuel = Math.max(.05, Math.min(Math.ceil(b.fuel * k * 20 - 1e-6) / 20, Math.floor(r.useful * .7 * 20) / 20));
  const last = b.pax * kg + b.mail + b.freight, frei = r.useful - n.fuel, knapp = frei - Math.min(Math.max(0, s.reserve), r.lift * .02); if (last <= 0) return n;
  const mehr = ziel != null || d.L !== b.L || d.shape !== b.shape || d.gas !== b.gas || d.cabin !== b.cabin, voll = frei - Math.max(s.reserve, r.lift * .035), zuViel = last > knapp + 1e-9;
  if (!zuViel && !(mehr && voll > last)) return n; const soll = Math.max(0, zuViel ? knapp : voll), f = soll / last;
  n.mail = Math.floor(b.mail * f * 10 + 1e-6) / 10; n.freight = Math.floor(b.freight * f * 2 + 1e-6) / 2; if (b.pax) { const p = Math.max(0, Math.floor((soll - n.mail - n.freight) / kg + 1e-6)); n.pax = zuViel ? Math.min(b.pax, p) : p; } return n;
}
export interface Quote { items: [string, number][]; cost: number; work: number; days: number; problems: string[]; warnings: string[] }
/** mit: auch neue Technik nachrüsten, die der Umbau nicht braucht */
export function quote(g: Game, s: Ship, d: Design, mit = true): Quote {
  const o = s.design, T = umbauTechs(g, s, mit), neu = mit ? retrofits(g, s) : [], a = specs(o, T), b = specs(d, T), e = engineOf(d), size = Math.sqrt(Math.max(.35, b.V / 20000)), scale = Math.max(1, Math.pow(b.V / 20000, .35)), K = shipCostK(g), items: [string, number][] = [], area = (x: typeof a) => x.parts.hull / .00048;
  let w = .03; const add = (n: string, v: number, work: number) => { items.push([n, Math.round(v * K)]); w += work; }, frame = b.parts.frame * frameOf(d).cost;
  if (d.L > o.L) add(`Rumpf ${Math.round(d.L - o.L)} m länger`, scale * 1.4 * (Math.max(0, b.parts.frame - a.parts.frame) * frameOf(d).cost + Math.max(0, area(b) - area(a)) * 21) + frame * .06, .12 + (d.L / o.L - 1) * 1.2);
  if (d.shape !== o.shape) add(`Rumpfform ${SHAPES.find(x => x.id === d.shape)!.name}`, scale * (.45 * frame + area(b) * 21), .38);
  if (d.engine !== o.engine) { items.push([`${d.engines} × ${e.name}`, motorPreis(g, o, d, b.V)]); w += .05 + .02 * d.engines; } else if (d.engines > o.engines) add(`${d.engines - o.engines} × ${e.name} mehr`, (d.engines - o.engines) * e.cost * 1.1 * scale, .04 + .02 * (d.engines - o.engines)); else if (d.engines < o.engines) add('Motoren ausbauen', 500, .02);
  if (d.cabin !== o.cabin && d.pax) add(cabinOf(d).name, d.pax * cabinOf(d).cost * 1.1 * scale, .14); else if (d.pax > o.pax) add(`${d.pax - o.pax} Plätze mehr`, (d.pax - o.pax) * cabinOf(d).cost * 1.1 * scale, .05); else if (d.pax < o.pax) add('Plätze ausbauen', 200, .01);
  const hold = Math.max(0, d.mail - o.mail) + Math.max(0, d.freight - o.freight); if (hold > .05) add('Post- und Laderäume', hold * 1650 * scale, .03);
  if (Math.abs(d.fuel - o.fuel) > .04) add('Tanks anpassen', 200 + Math.max(0, d.fuel - o.fuel) * 150, .01);
  for (const m of MODULES) { const n = modStufe(d, m.id), v = modStufe(o, m.id); if (n > v) add(n > 1 ? `${m.name}, Stufe ${ROEMISCH[n]}` : m.name, m.cost * (MOD_PREIS[n] - MOD_PREIS[v]) * size * 1.1, .02 + .005 * (n - v)); else if (n && v > n) add(`${m.name} auf Stufe ${ROEMISCH[n]} zurückbauen`, 150, .005); else if (v && !n) add(`${m.name} ausbauen`, 150, .005); }
  const changed = items.length > 0 || neu.length > 0;
  for (const t of neu) add(`Neue Technik: ${t}`, b.cost * .03, .03);
  if (changed) add('Überholung', b.cost * .01 + a.cost * .0009 * (100 - s.cond), .02);
  const gas = d.gas !== o.gas ? b.gasCost : Math.max(0, b.gasCost - a.gasCost); if (gas > 1) items.push([d.gas !== o.gas ? 'Neue Gasfüllung' : 'Gas nachfüllen', Math.round(gas)]);
  const problems = [...b.problems], warnings = [...b.warnings], fit = g.halls.filter(h => h.ready <= g.hour && hallFits(h.type, d)); if (!changed) problems.unshift('Noch nichts geändert.'); if (s.schaden?.length) problems.unshift('Erst müssen die Schäden repariert werden.'); if (!fit.length) problems.push('Keine deiner Hallen ist groß genug für dieses Schiff.');
  if (d.L < o.L || d.L > maxLength(g, s) || d.D !== o.D || d.frame !== o.frame) problems.push('Durchmesser und Gerippe stehen fest, die Länge kann höchstens um ein Viertel wachsen.');
  const r = g.routes.find(x => x.id === s.route); if (r) for (let i = 1; i < r.stops.length; i++) { const p = legProblem(g, { design: d, techs: T } as Ship, r.stops[i - 1], r.stops[i]); if (p) { warnings.unshift(`Danach fällt die Linie weg. ${p}`); break; } }
  if (changed && fit.some(h => hallenTeil(g, h, 'dreherei'))) items.push(['Eigene Dreherei', -Math.round(items.reduce((x, i) => x + i[1], 0) * .08)]);
  const work = b.work * Math.min(.85, w), workers = Math.max(1, ...fit.map(h => umbauKraft(g, h, HALLS.find(t => t.id === h.type)!.workers))); return { items, cost: items.reduce((x, i) => x + i[1], 0), work, days: Math.max(1, Math.ceil(work / workers)), problems, warnings };
}
const umbauKraft = (g: Game, h: Hall, workers: number) => workers * (hallenTeil(g, h, 'dreherei') ? 1.3 : 1) * (hallenTeil(g, h, 'kranbahn') ? 1.15 : 1);
/** Eine freie Halle, am liebsten eine mit eigener Dreherei */
const freeHall = (g: Game, d: Design) => { const l = g.halls.filter(h => h.ready <= g.hour && !h.job && h.service == null && hallFits(h.type, d)); return l.find(h => hallenTeil(g, h, 'dreherei')) ?? l[0]; };
/** Bucht den Umbau. Ist das Schiff unterwegs oder die Halle voll, wird er vorgemerkt. */
export function orderRefit(g: Game, s: Ship, d: Design, mit = true): string | null {
  const q = quote(g, s, d, mit); if (q.problems.length) return q.problems[0]; if (g.cash < q.cost) return 'Für den Umbau reicht das Geld nicht.';
  s.plan = { ...d }; if (mit) delete s.planOhneTechnik; else s.planOhneTechnik = true; if (s.status === 'dock' && s.at === HOME && s.charter == null && startRefit(g, s)) return null;
  note(g, `Umbau der ${d.name} vorgemerkt. ${s.at === HOME && s.status !== 'fahrt' ? 'Er beginnt, sobald eine Halle frei ist.' : 'Sie kommt dafür nach Friedrichshafen.'}`); return null;
}
/** Holt ein vorgemerktes Schiff in die Halle. Wahr, wenn der Umbau beginnt. */
export function startRefit(g: Game, s: Ship): boolean {
  const d = s.plan; if (!d) return false; const h = freeHall(g, d); if (!h) return false; const mit = !s.planOhneTechnik, q = quote(g, s, d, mit); if (q.problems.length || g.cash < q.cost) { s.plan = null; note(g, `Umbau der ${d.name} abgesagt: ${q.problems[0] ?? 'Das Geld reicht nicht.'}`, 'schlecht'); return false; }
  pay(g, 'schiffe', -q.cost); s.plan = null; s.status = 'werft'; h.service = s.id; h.refit = { ship: s.id, design: { ...d }, techs: [...umbauTechs(g, s, mit)], done: 0, work: q.work, gezahlt: q.cost }; note(g, `${d.name} liegt zum Umbau in der Halle, etwa ${q.days} Tage.`); return true;
}
/** Ein Tag Arbeit. Falsch, wenn in der Halle kein Umbau läuft. */
export function refitDay(g: Game, h: Hall, s: Ship, workers: number): boolean {
  const r = h.refit; if (!r || r.ship !== s.id) { h.refit = null; return false; } r.done = Math.min(1, r.done + umbauKraft(g, h, workers) / r.work); if (r.done < 1) return true;
  s.design = r.design; s.techs = r.techs; s.cond = 100; delete s.ueberholen; s.status = 'dock'; h.service = null; h.refit = null; const sp = shipSpecs(s), route = g.routes.find(x => x.id === s.route); let p: string | null = null; if (route) for (let i = 1; i < route.stops.length && !p; i++) p = legProblem(g, s, route.stops[i - 1], route.stops[i]);
  if (p) s.route = null; note(g, `${s.design.name} verlässt die Werft: ${Math.round(sp.cruise)} km/h, ${Math.round(sp.range).toLocaleString('de-DE')} km Reichweite.${p ? ` Die Linie ist gelöst. ${p}` : ''}`, 'gut'); return true;
}
export const canComeHome = (s: Ship) => dist(s.at, HOME) <= shipSpecs(s).range;
