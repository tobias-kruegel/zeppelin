import { describe, expect, it } from 'vitest';
import * as G from '../src/sim/game';
import { balance, specs, type Design } from '../src/sim/design';
import { maxLength, orderRefit, quote, refitTechs } from '../src/sim/refit';
const quiet = (g: G.Game) => { G.tick(g); g.x.event = null; g.crises = []; g.storms = []; };
const start = () => { const g = G.newGame(11); g.cash = 5e6; G.orderShip(g, 1, G.starterDesign(g)); while (!g.ships.length) quiet(g); for (const c of ['stu', 'mue']) g.ports[c] = { level: 1, next: 0, ready: 0 }; return g; };
const better = (g: G.Game, s: G.Ship): Design => { g.techs.push('m85'); return balance({ ...s.design, engine: 'e85', engines: 3, mods: ['erdung'] }, refitTechs(g, s), 400); };
describe('Umbau in der Werft', () => {
  it('stärkere Motoren machen das Schiff schneller, kosten Geld und belegen die Halle', () => {
    const g = start(), s = g.ships[0], v = G.shipSpecs(s).kmh, d = better(g, s), q = quote(g, s, d), c = g.cash; expect(q.problems).toEqual([]); expect(q.cost).toBeGreaterThan(1000); expect(q.cost).toBeLessThan(specs(d, g.techs).cost);
    expect(orderRefit(g, s, d)).toBeNull(); expect(s.status).toBe('werft'); expect(g.cash).toBeCloseTo(c - q.cost, 0); expect(G.orderShip(g, 1, G.starterDesign(g))).toBe('Die Halle ist belegt.');
    let n = 0; while (s.status === 'werft' && n++ < 24 * 400) quiet(g); expect(s.design.engines).toBe(3); expect(s.design.mods).toContain('erdung'); expect(G.shipSpecs(s).kmh).toBeGreaterThan(v); expect(s.cond).toBe(100); expect(g.halls[0].service).toBeNull();
  });
  it('ein Schiff auf Linie kommt zum Umbau heim und fährt danach weiter', () => {
    const g = start(), s = g.ships[0], r = G.createRoute(g, ['stu', 'mue']) as G.Route; expect(G.assign(g, s, r.id)).toBeNull(); let n = 0; while ((s.status !== 'fahrt' || s.from === 'fri') && n++ < 24 * 200) quiet(g); expect(s.status).toBe('fahrt');
    expect(orderRefit(g, s, better(g, s))).toBeNull(); expect(s.plan).toBeTruthy(); n = 0; while (s.design.engines !== 3 && n++ < 24 * 500) quiet(g); expect(s.design.engines).toBe(3); expect(s.route).toBe(r.id); const t = s.trips; for (let i = 0; i < 24 * 40; i++) quiet(g); expect(s.trips).toBeGreaterThan(t);
  });
  it('Grenzen: nichts geändert, zu lang, zu teuer', () => {
    const g = start(), s = g.ships[0]; expect(quote(g, s, s.design).problems[0]).toBe('Noch nichts geändert.'); expect(quote(g, s, { ...s.design, L: maxLength(g, s) + 10 }).problems.length).toBeGreaterThan(0); expect(quote(g, s, { ...s.design, D: s.design.D + 1 }).problems.length).toBeGreaterThan(0); const d = better(g, s); g.cash = 10; expect(orderRefit(g, s, d)).toMatch(/Geld/); expect(s.status).toBe('dock');
  });
  it('Verkauf während des Umbaus gibt die Halle frei, Spielstand bleibt ladbar', () => {
    const g = start(), s = g.ships[0]; orderRefit(g, s, better(g, s)); const h = G.migrate(JSON.parse(JSON.stringify(g))); quiet(h); expect(h.halls[0].refit!.ship).toBe(s.id); G.sellShip(g, s); expect(G.orderShip(g, 1, G.starterDesign(g))).toBeNull(); for (let i = 0; i < 48; i++) quiet(g); expect(g.halls[0].job!.done).toBeGreaterThan(0);
  });
});
