import * as G from '../src/sim/game';
import { balance, hallFits, specs, type Design } from '../src/sim/design';
import { CITIES, CRISES, ENGINES, FRAMES, HALLS, SHAPES, CABINS, TECHS, PORTS, STRAFF } from '../src/sim/data';
import * as D from '../src/sim/depth';
import * as S from '../src/sim/spannung';
import { answer, eventCtx, eventDef } from '../src/sim/events';
import { BUILDINGS, HALLENTEILE, LINIENTEILE, MODULES, WERK_STUFEN, WORKS } from '../src/sim/extras';
import { WEGE, waehleWeg, wegOffen } from '../src/sim/wege';
import { MASTERS, MEISTER_STUFEN, MEISTER_TECHNIK, SKILLS } from '../src/sim/baum';
const has = (g: G.Game, x: { req?: string }) => !x.req || g.techs.includes(x.req);
const last = <T extends { req?: string }>(g: G.Game, a: T[]) => a.filter(x => has(g, x)).at(-1)!;
/** Nimmt ein Schiff für einen Auftrag von seiner Linie und teilt es gleich wieder ein. Nach dem Auftrag fährt es dort weiter */
const ausleihen = (s: G.Ship, f: () => unknown) => { const r = s.route; s.route = null; f(); s.route = r; };
/** Einfacher Mitspieler: baut, verbindet, forscht. Prüft, dass die Wirtschaft trägt. */
export function bot(g: G.Game) {
  for (const c of g.crises.slice()) G.resolveCrisis(g, c.id, CRISES.find(d => d.id === c.def)!.options.findIndex(o => o.safe));
  if (g.x.event) { const d = eventDef(g.x.event.id), c = eventCtx(g), i = d.options.findIndex(o => !o.can || o.can(g, c)); answer(g, i); }
  if (g.hour % 24) return;
  if (g.x.s.wahl) S.waehle(g, g.hour / 24 % g.x.s.wahl.length | 0); if (g.x.s.serie.n > 40 * Math.max(1, g.ships.length) || (S.einloesbar(g) && g.x.s.serie.lampen === 1)) S.einloesen(g); if (g.x.s.angebot) { const km = g.x.s.angebot.km, s = g.ships.find(s => s.status === 'dock' && s.charter == null && s.cond > 42 && !s.schaden?.length && !g.crises.some(c => c.ship === s.id) && G.shipSpecs(s).range >= km); if (s) ausleihen(s, () => S.rennenStarten(g)); S.kapitaenFaehrt(g); S.rennenEnde(g); }
  if (wegOffen(g)) waehleWeg(g, WEGE[g.epoch % 3].id);
  const po = D.openPolicies(g)[0]; if (po) D.choosePolicy(g, po.id); for (const c of D.allCaptains(g)) while (c.picks) D.pickTalent(g, c.name, D.talentChoice(c)[0].id);
  if (G.patente(g)) { const m = MASTERS.find(m => !G.skillProblem(g, m.id)), s = SKILLS.filter(s => !G.skillProblem(g, s.id)).sort((a, b) => G.rang(g, b.id) - G.rang(g, a.id))[0]; const reif = MASTERS.some(m => { const f = G.meisterStand(g, m.branch); return f.technik >= MEISTER_TECHNIK && f.stufen >= MEISTER_STUFEN && !MASTERS.some(o => o.branch === m.branch && G.rang(g, o.id)); }); if (m) G.lernen(g, m.id); else if (s && !reif) G.lernen(g, s.id); }
  if (g.ships.length && g.x.crew.length < Math.ceil(g.ships.length / 3) && g.x.applicants.length && g.cash > 60e3) D.hireCaptain(g, g.x.applicants[0].name);
  if (g.cash > 250e3 && g.hour % 720 === 0) { for (const c of new Set(g.routes.flatMap(r => r.stops))) { const b = BUILDINGS.find(b => (!b.req || g.techs.includes(b.req)) && !g.x.build[c]?.some(x => x.id === b.id)); if (b && !D.addBuilding(g, c, b.id)) break; } }
  if (g.cash > 2.5e6 && g.hour % 1440 === 0) for (const w of WORKS) if ((g.x.works[w.id] ?? 0) < WERK_STUFEN && !D.buildWork(g, w.id)) break;
  if (g.cash > 700e3 && g.hour % 720 === 0) { for (const r of g.routes) if (LINIENTEILE.some(t => !G.linieAusbauen(g, r.id, t.id))) break; for (const h of g.halls) if (HALLENTEILE.some(t => !G.halleEinrichten(g, h.id, t.id))) break; for (const [c, l] of Object.entries(g.x.build)) if (l.some(b => !D.anlageAusbauen(g, c, b.id))) break; }
  if (g.cash < 60e3) G.borrow(g, 100e3); else if (g.loan && g.cash > 900e3) G.borrow(g, -g.loan);
  if (g.cash < 100e3 && g.engineers > 4) G.hire(g, -1);
  if (!g.research) { const t = TECHS.filter(t => G.techOpen(g, t.id)).sort((a, b) => G.techCost(g, a.id) - G.techCost(g, b.id))[0]; if (t && G.techCost(g, t.id) < t.cost / STRAFF * 1.8) G.research(g, t.id); }
  if (g.cash > 200e3 && g.engineers < G.maxEngineers(g) && g.hour % 240 === 0) G.hire(g, 1);
  for (const s of g.ships) if ((g.hour - s.built) / 8766 > 13 && s.charter == null && g.cash > 300e3 && g.ships.length > 2) { if (s.status === 'dock' && g.ships.length > 2) { const r = s.route; if (!G.sellShip(g, s) && r) G.removeRoute(g, r); break; } }
  const hall = last(g, HALLS); if (!g.halls.some(h => h.type === hall.id) && g.halls.length < 6 && g.cash + Math.max(0, G.creditLimit(g) - g.loan) * .8 > hall.cost + 150e3) { if (g.cash < hall.cost + 100e3) G.borrow(g, hall.cost + 100e3 - g.cash); G.buildHall(g, hall.id); }
  const free = g.halls.filter(h => h.ready <= g.hour && !h.job && h.service == null).at(-1);
  if (free && g.ships.length < 14 && !(g.halls.length === 1 && g.ships.length > 1)) {
    const h = HALLS.find(x => x.id === free.type)!, base = G.starterDesign(g), sh = last(g, SHAPES), fr = last(g, FRAMES), en = last(g, ENGINES), can = g.cash * .8;
    const reach = Math.min(7000, 240 + Math.pow(G.yearOf(g) - 1900, 1.55) * 26), worth = (d: Design) => { const s = specs(d, g.techs); return s.kmh * (Math.min(d.pax, 90) + 5 + d.mail * 10 + d.freight) / Math.pow(s.cost, .75); };
    const list = [1, .85, .7].flatMap(k => [2, 3, 4, 5].map(n => { const D = Math.min(h.D - 2, (h.L - 5) / 6) * k; return balance({ ...base, L: Math.min(h.L - 5, D * (sh.cp > .7 ? 11 : 8)), D, shape: sh.id, frame: fr.id, engine: en.id, engines: n, cabin: last(g, CABINS).id, gas: g.techs.includes('helium') ? 'He' : 'H2', mods: MODULES.filter(m => (!m.req || g.techs.includes(m.req)) && ['erdung', 'loesch', 'kueche', 'werkstatt', 'wetterfunk'].includes(m.id)).slice(0, 2).map(m => m.id) }, g.techs, reach); }));
    const o = list.filter(d => !specs(d, g.techs).problems.length && hallFits(free.type, d) && specs(d, g.techs).cost * 1.2 < can).sort((a, b) => worth(b) - worth(a))[0];
    if (o) { const c = specs(o, g.techs).cost * 1.2; if (g.cash < c) G.borrow(g, c - g.cash); G.orderShip(g, free.id, o); }
  }
  for (const s of g.ships) if (s.route == null && s.charter == null) {
    const sp = G.shipSpecs(s), near = CITIES.filter(c => G.dist('fri', c.id) < sp.range * .95); let best: [string, string] | null = null, top = 0;
    for (const a of near) for (const b of near) { if (a.id >= b.id || g.routes.some(r => r.stops.includes(a.id) && r.stops.includes(b.id))) continue; const d = G.dist(a.id, b.id); if (d > sp.range * .95 || d < 60) continue; const n = G.demand(g, a.id, b.id), v = (Math.min(s.design.pax, n.pax * 3) * G.fare(g, d)) / (d / sp.cruise + 7); if (v > top) { top = v; best = [a.id, b.id]; } }
    if (!best) continue;
    for (const id of best) { const p = g.ports[id], l = p?.level ?? 0; if (sp.V > PORTS[l].maxV && !(p?.ready > g.hour)) G.buildPort(g, id); }
    if (!G.legProblem(g, s, ...best)) { const r = G.createRoute(g, best); if (typeof r !== 'string') G.assign(g, s, r.id); }
  }
  for (const c of g.charters) if (c.ship == null) { const s = g.ships.find(s => !G.eignung(g, s, c)); if (s) ausleihen(s, () => G.takeCharter(g, s, c)); }
}
export const run = (g: G.Game, years: number, f = bot) => { const end = g.hour + years * 8766; while (g.hour < end && !g.over) { G.tick(g); f(g); } };
/** Ein ganzes Spiel von 1900 bis 1955 */
export function verlauf(seed: number) {
  const g = G.newGame(seed);
  for (let y = 1900; y < 1955; y += 5) { run(g, 5); if (process.env.VERBOSE) process.stderr.write([seed, Math.round(G.yearOf(g)), 'Geld', Math.round(g.cash / 1e3) + 'k', 'Schiffe', g.ships.length, 'verloren', g.stats.lost, 'Ruf', Math.round(g.rep), 'Vertrauen', Math.round(g.x.trust), 'Technik', g.techs.length, 'Erfahrung', Math.round(g.x.xp), 'Stufe', G.stufe(g), 'frei', G.patente(g), 'Meister', Object.keys(g.x.skills).filter(k => k[0] === 'm').join(), 'Fahrten', g.stats.trips, 'Gäste', g.stats.pax, 'Ziele', g.goalsDone.length, 'Halbjahresziele', g.x.s.erfuellt, 'verfehlt', g.x.s.zaehl.verfehlt ?? 0, 'Rennen', g.x.s.zaehl.rennen ?? 0, 'Siege', g.x.s.siege, 'beste Serie', g.x.s.serie.best, 'Topf', Math.round(g.x.s.serie.topf)].join(' ') + '\n'); }
  return g;
}
