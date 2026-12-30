import { describe, expect, it } from 'vitest';
import * as D from '../src/sim/depth';
import * as G from '../src/sim/game';
const ruhe = (g: G.Game, bis: () => boolean, max = 6000) => { let n = 0; while (!bis() && n++ < max) { G.tick(g); g.crises = []; g.storms = []; g.x.event = null; } expect(bis()).toBe(true); };
function spiel(orte = ['stu', 'mue', 'zue']) {
  const g = G.newGame(5); g.cash = 5e6; for (const c of orte) g.ports[c] = { level: 2, next: 0, ready: 0 };
  G.orderShip(g, 1, G.starterDesign(g)); ruhe(g, () => g.ships.length > 0, 24 * 900); const s = g.ships[0], r = G.createRoute(g, ['fri', 'stu']) as G.Route; expect(G.assign(g, s, r.id)).toBe(null); return { g, s, r };
}
describe('Linien bearbeiten', () => {
  it('behält Preis, Ausbau, Einnahmen und Schiff und fährt die neuen Halte an', () => {
    const { g, s, r } = spiel(); r.price = 1.3; r.earned = 700; G.linieAusbauen(g, r.id, 'plakate'); expect(G.changeRoute(g, r.id, ['fri', 'stu', 'mue'])).toEqual({ weg: [] });
    expect(r).toMatchObject({ price: 1.3, earned: 700, teile: ['plakate'], stops: ['fri', 'stu', 'mue'] }); expect(r.name).toMatch(/München$/); expect(s.route).toBe(r.id); ruhe(g, () => s.at === 'mue');
  });
  it('eine laufende Fahrt geht zu Ende, auch wenn ihr Ziel wegfällt', () => {
    const { g, s, r } = spiel(); ruhe(g, () => s.status === 'fahrt' && s.to === 'stu'); G.changeRoute(g, r.id, ['fri', 'mue']); expect(s.to).toBe('stu'); ruhe(g, () => s.status === 'dock'); expect(s.at).toBe('stu'); ruhe(g, () => s.at === 'fri'); ruhe(g, () => s.at === 'mue'); expect(s.route).toBe(r.id);
  });
  it('umgedrehte Halte ändern die Fahrtrichtung nicht', () => {
    const { g, s, r } = spiel(); r.stops = ['fri', 'stu', 'mue']; Object.assign(s, { status: 'dock', at: 'stu', leg: 1, dir: 1 }); G.changeRoute(g, r.id, ['mue', 'stu', 'fri']); expect([s.leg, s.dir]).toEqual([1, -1]);
  });
  it('Schiffe, die es nicht schaffen, verlassen die Linie', () => {
    const { g, s, r } = spiel(['stu', 'tok']); expect(G.aendernVerlierer(g, r, ['fri', 'tok']).map(x => x.s)).toEqual([s]); expect(G.changeRoute(g, r.id, ['fri', 'tok'])).toEqual({ weg: [s] }); expect(s.route).toBe(null);
  });
  it('unmögliche Halte ändern nichts', () => {
    const { g, r } = spiel(); for (const h of [['fri'], ['fri', 'fri'], ['fri', 'par']]) expect(typeof G.changeRoute(g, r.id, h)).toBe('string'); expect(r.stops).toEqual(['fri', 'stu']); expect(typeof G.changeRoute(g, -1, ['fri', 'stu'])).toBe('string');
  });
  it('mehr Kilometer kosten beim Ausbau den Unterschied, weniger nichts', () => {
    const { g, r } = spiel(), lang = ['fri', 'stu', 'mue']; expect(G.aendernPreis(g, r, lang)).toBe(0); G.linieAusbauen(g, r.id, 'wegmarken'); const p = G.aendernPreis(g, r, lang), c = g.cash; expect(p).toBeGreaterThan(0);
    g.cash = p - 1; expect(G.changeRoute(g, r.id, lang)).toMatch(/Geld/); expect(r.stops.length).toBe(2); g.cash = c; G.changeRoute(g, r.id, lang); expect(g.cash).toBe(c - p); G.changeRoute(g, r.id, ['fri', 'stu']); expect(g.cash).toBe(c - p);
  });
  it('nur neue Strecken verärgern eine Reederei', () => {
    const { g, r } = spiel(), v = g.rivals[0]; v.owned = false; v.links = [['stu', 'fri'], ['stu', 'mue']]; v.rel = 0; G.changeRoute(g, r.id, ['stu', 'fri']); expect(v.rel).toBe(0); G.changeRoute(g, r.id, ['fri', 'stu', 'mue']); expect(v.rel).toBe(-9);
  });
  it('der Wunsch nach einer Linie braucht nach der Änderung erst eine Fahrt', () => {
    const { g, r } = spiel(); r.trips = 9; g.x.wishes = [{ id: 1, city: 'fri', kind: 'linie', to: 'mue', need: 1, got: 0, until: g.hour + 9e4, favor: 5, pay: 100 }]; G.changeRoute(g, r.id, ['fri', 'mue']); g.ships[0].route = null; D.depthDay(g); expect(g.x.wishes.some(w => w.id === 1)).toBe(true); r.trips++; D.depthDay(g); expect(g.x.wishes.some(w => w.id === 1)).toBe(false);
  });
});
