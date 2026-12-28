import { describe, expect, it } from 'vitest';
import * as G from '../src/sim/game';
import { balance, hallFits, specs, type Design } from '../src/sim/design';
import { CITIES, CRISES, ENGINES, FRAMES, HALLS, SHAPES, CABINS, TECHS, PORTS } from '../src/sim/data';
const has = (g: G.Game, x: { req?: string }) => !x.req || g.techs.includes(x.req);
const last = <T extends { req?: string }>(g: G.Game, a: T[]) => a.filter(x => has(g, x)).at(-1)!;
/** Einfacher Mitspieler: baut, verbindet, forscht. Prüft, dass die Wirtschaft trägt. */
export function bot(g: G.Game) {
  for (const c of g.crises.slice()) G.resolveCrisis(g, c.id, CRISES.find(d => d.id === c.def)!.options.findIndex(o => o.safe));
  if (g.hour % 24) return;
  if (g.cash < 60e3) G.borrow(g, 100e3); else if (g.loan && g.cash > 900e3) G.borrow(g, -g.loan);
  if (g.cash < 100e3 && g.engineers > 4) G.hire(g, -1);
  if (!g.research) { const t = TECHS.filter(t => G.techOpen(g, t.id)).sort((a, b) => G.techCost(g, a.id) - G.techCost(g, b.id))[0]; if (t && G.techCost(g, t.id) < t.cost * 1.8) G.research(g, t.id); }
  if (g.cash > 200e3 && g.engineers < G.maxEngineers(g) && g.hour % 240 === 0) G.hire(g, 1);
  for (const s of g.ships) if ((g.hour - s.built) / 8766 > 13 && s.charter == null && g.cash > 300e3 && g.ships.length > 2) { if (s.status === 'dock' && g.ships.length > 2) { const r = s.route; if (!G.sellShip(g, s) && r) G.removeRoute(g, r); break; } }
  const hall = last(g, HALLS); if (!g.halls.some(h => h.type === hall.id) && g.halls.length < 6 && g.cash + Math.max(0, G.creditLimit(g) - g.loan) * .8 > hall.cost + 150e3) { if (g.cash < hall.cost + 100e3) G.borrow(g, hall.cost + 100e3 - g.cash); G.buildHall(g, hall.id); }
  const free = g.halls.filter(h => h.ready <= g.hour && !h.job && h.service == null).at(-1);
  if (free && g.ships.length < 14 && !(g.halls.length === 1 && g.ships.length > 1)) {
    const h = HALLS.find(x => x.id === free.type)!, base = G.starterDesign(g), sh = last(g, SHAPES), fr = last(g, FRAMES), en = last(g, ENGINES), can = g.cash * .8;
    const reach = Math.min(7000, 240 + Math.pow(G.yearOf(g) - 1900, 1.55) * 26), worth = (d: Design) => { const s = specs(d, g.techs); return s.kmh * (Math.min(d.pax, 90) + 5 + d.mail * 10 + d.freight) / Math.pow(s.cost, .75); };
    const list = [1, .85, .7].flatMap(k => [2, 3, 4, 5].map(n => { const D = Math.min(h.D - 2, (h.L - 5) / 6) * k; return balance({ ...base, L: Math.min(h.L - 5, D * (sh.cp > .7 ? 11 : 8)), D, shape: sh.id, frame: fr.id, engine: en.id, engines: n, cabin: last(g, CABINS).id }, g.techs, reach); }));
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
  for (const c of g.charters) if (c.ship == null) { const s = g.ships.find(s => s.charter == null && !G.charterProblem(g, s, c)); if (s) G.takeCharter(g, s, c); }
}
const run = (g: G.Game, years: number, f = bot) => { const end = g.hour + years * 8766; while (g.hour < end && !g.over) { G.tick(g); f(g); } };
describe('Spielverlauf', () => {
  it('Untätigkeit ruiniert erst nach Jahren', () => { const g = G.newGame(); run(g, 5, () => {}); expect(g.over).toBe(false); });
  it('das erste Schiff ist baubar und verdient', () => { const g = G.newGame(); const d = G.starterDesign(g); expect(specs(d).problems).toEqual([]); run(g, 3); expect(g.stats.shipsBuilt).toBeGreaterThan(0); expect(g.stats.pax).toBeGreaterThan(200); });
  it('ein besonnener Mitspieler kommt durch alle Epochen', () => { for (const seed of process.env.VERBOSE ? [1, 2] : [1, 2, 3]) { const g = G.newGame(seed); for (let y = 1900; y < 1955; y += 5) { run(g, 5); if (process.env.VERBOSE) process.stderr.write([seed, Math.round(G.yearOf(g)), 'Geld', Math.round(g.cash / 1e3) + 'k', 'Schiffe', g.ships.length, 'verloren', g.stats.lost, 'Ruf', Math.round(g.rep), 'Technik', g.techs.length, 'Fahrgäste', g.stats.pax, 'Ziele', g.goalsDone.length, 'Strecke', Math.round(g.stats.maxLeg), g.stats.marks.join(), JSON.stringify(g.books.slice(-60).reduce((a: any, b) => { for (const [k, v] of Object.entries(b.book)) a[k] = Math.round((a[k] ?? 0) + v / 1e3); return a; }, {}))].join(" ") + "\n"); } expect(g.over).toBe(false); expect(g.epoch).toBe(5); expect(g.techs.length).toBeGreaterThan(20); } }, 120000);
  it('Spielstand übersteht Speichern und Laden und bleibt gleich', () => { const g = G.newGame(7); run(g, 2); const h: G.Game = JSON.parse(JSON.stringify(g)); run(g, 1); run(h, 1); expect(h).toEqual(g); });
});
