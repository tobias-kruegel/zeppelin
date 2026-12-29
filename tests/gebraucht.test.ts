import { describe, expect, it } from 'vitest';
import * as G from '../src/sim/game';
import { hallFits, specs } from '../src/sim/design';
import { beschaedigt, frachter, kaufen, reparaturPreis, reparieren } from '../src/sim/gebraucht';
const ruhig = (g: G.Game) => { G.tick(g); g.x.event = null; g.crises = []; g.storms = []; };
const kauf = (seed = 21) => { const g = G.newGame(seed); expect(kaufen(g, g.x.handel.angebote[0].id)).toBeNull(); return { g, s: g.ships[0] }; };
const heil = (seed = 21) => { const { g, s } = kauf(seed); expect(reparieren(g, s)).toBeNull(); let n = 0; while (s.status === 'werft' && n++ < 24 * 60) ruhig(g); return { g, s, tage: n / 24 }; };
describe('Gebrauchthandel', () => {
  it('zu Spielbeginn steht genau ein beschädigtes, bezahlbares Frachtschiff zum Verkauf', () => { for (let seed = 1; seed < 60; seed++) { const g = G.newGame(seed), a = g.x.handel.angebote; expect(a.length).toBe(1); expect(a[0].schaden.length).toBeGreaterThan(0); expect(frachter(a[0])).toBe(true); expect(a[0].preis + reparaturPreis(a[0])).toBeLessThan(g.cash * .3); } });
  it('der Markt ist oft leer, meist einzeln besetzt, und die Schiffe taugen in jeder Zeit', () => {
    const z = [0, 0, 0, 0]; let kaputt = 0, n = 0; for (const seed of [1, 2, 3]) { const g = G.newGame(seed), da = new Set<number>(); for (let h = 0; h < 24 * 365 * 50; h++) { g.cash = 1e6; g.over = false; ruhig(g); if (g.hour % 24) continue; const l = g.x.handel.angebote; z[l.length]++; for (const a of l) if (!da.has(a.id)) { da.add(a.id); n++; if (a.schaden.length) kaputt++; const sp = specs(a.design, a.techs); expect(sp.problems).toEqual([]); expect(sp.V).toBeLessThan(13000); expect(hallFits('holz', a.design)).toBe(true); expect(a.design.freight).toBeGreaterThan(.5); expect(a.preis).toBeGreaterThan(5000);
      const neu = sp.cost * .35 * Math.max(.2, 1 - (g.hour - a.built) / 8766 / 18); expect(a.preis + reparaturPreis(a)).toBeGreaterThan(neu); expect(a.preis).toBeGreaterThan(neu * a.cond / 100 * (a.schaden.length ? Math.max(.3, 1 - a.schaden.length * .2) : 1)); } } }
    const alle = z.reduce((a, b) => a + b); expect(z[3]).toBe(0); expect(z[0] / alle).toBeGreaterThan(.25); expect(z[1]).toBeGreaterThan(z[2] * 3); expect(kaputt / n).toBeGreaterThan(.55); expect(kaputt / n).toBeLessThan(.9); if (process.env.VERBOSE) console.log(z, kaputt, n);
  }, 60000);
  it('ohne Reparatur fährt es nicht, danach ist es überholt', () => {
    const { g, s } = kauf(); expect(beschaedigt(s)).toBe(true); expect(G.charterProblem(g, s, g.charters[0])).toBe('Erst reparieren lassen.'); const c = g.cash, p = reparaturPreis(s); expect(reparieren(g, s)).toBeNull(); expect(g.cash).toBeCloseTo(c - p, 0); expect(s.status).toBe('werft'); expect(G.orderShip(g, 1, G.starterDesign(g))).toBe('Die Halle ist belegt.');
    const r = heil(); expect(r.tage).toBeGreaterThan(2); expect(r.tage).toBeLessThan(20); expect(r.s.schaden).toEqual([]); expect(r.s.cond).toBe(100); expect(r.g.halls[0].service).toBeNull();
  });
  it('ist die Halle belegt, wartet die Reparatur', () => { const { g, s } = kauf(); g.cash = 2e6; expect(G.orderShip(g, 1, G.starterDesign(g))).toBeNull(); const c = g.cash; expect(reparieren(g, s)).toBeNull(); expect(s.repWartet).toBe(true); expect(g.cash).toBe(c); let n = 0; while (beschaedigt(s) && n++ < 24 * 200) ruhig(g); expect(beschaedigt(s)).toBe(false); expect(g.stats.shipsBuilt).toBe(1); });
  it('Frachtaufträge bringen den Kaufpreis in ein bis zwei Jahren herein, Linien brauchen erst die Technik', () => {
    const e: number[] = []; for (const seed of [21, 22, 23, 24]) { const { g, s } = heil(seed), waren = new Set<string>(); expect(g.charters.filter(c => c.kind === 'fracht').length).toBeGreaterThan(1); expect(G.demand(g, 'fri', 'stu').freight).toBe(0); g.ports.stu = { level: 1, next: 0, ready: 0 }; const r = G.createRoute(g, ['fri', 'stu']) as G.Route; expect(G.assign(g, s, r.id)).toMatch(/nur Fracht/);
      const c0 = s.earned; let kosten = 0; for (let h = 0; h < 8766; h++) { ruhig(g); if (g.hour % 24 === 0) { kosten += G.shipUpkeep(g, s); if (s.charter == null) for (const c of g.charters) if (c.kind === 'fracht' && c.ship == null && !G.takeCharter(g, s, c)) { waren.add(c.title.split(' ')[0]); break; } } } e.push((s.earned - c0 - kosten) / 12); expect(waren.size).toBeGreaterThan(4); expect(g.stats.marks).not.toContain('fracht'); expect(g.stats.freight).toBeGreaterThan(5); }
    if (process.env.VERBOSE) console.log(e); const m = e.reduce((a, b) => a + b) / e.length; expect(m).toBeGreaterThan(3000); expect(m).toBeLessThan(12000);
  }, 60000);
  it('zu späte Eilfracht und zerbrochene Ware bringen weniger', () => {
    for (const [feld, k] of [['bis', .6], ['start', .5], ['', 1]] as const) { const { g, s } = heil(), c = g.charters.find(c => c.kind === 'fracht')!; c.zart = feld === 'start'; delete c.frist; c.stops = ['fri', 'stu']; c.minT = .1; expect(G.takeCharter(g, s, c)).toBeNull(); let n = 0; while (!s.load.freight && n++ < 200) ruhig(g); expect(s.load.freight).toBe(.1); if (feld === 'bis') c.bis = g.hour - 1; if (feld === 'start') c.start = s.cond + 20; const e = s.earned; while (s.charter != null && n++ < 400) ruhig(g); expect(s.earned - e).toBeCloseTo(c.pay * k, 0); expect(s.at).toBe('stu'); }
  });
  it('alte Spielstände bekommen den Markt, gespeicherte bleiben gleich', () => { const g: any = JSON.parse(JSON.stringify(G.newGame(5))); delete g.x.handel; const h = G.migrate(g); for (let i = 0; i < 48; i++) ruhig(h); expect(h.x.handel.angebote.length).toBeGreaterThan(0); const a = heil().g, b = JSON.parse(JSON.stringify(a)); for (let i = 0; i < 24 * 200; i++) { G.tick(a); G.tick(b); } expect(b).toEqual(a); });
});
