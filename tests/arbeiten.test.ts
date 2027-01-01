import { describe, expect, it } from 'vitest';
import * as G from '../src/sim/game';
import { orderRefit } from '../src/sim/refit';
import { arbeitAn } from '../src/ui/arbeiten';
const ruhe = (g: G.Game, bis: () => boolean) => { let n = 0; while (!bis() && n++ < 24 * 900) { G.tick(g); g.crises = []; g.storms = []; g.x.event = null; } expect(bis()).toBe(true); };
function spiel() {
  const g = G.newGame(5); g.cash = 5e6; for (const c of ['wie', 'mue']) g.ports[c] = { level: 4, next: 0, ready: 0 }; G.orderShip(g, 1, G.starterDesign(g)); ruhe(g, () => g.ships.length > 0);
  const s = g.ships[0]; s.overhaulAt = 0; return { g, s };
}
describe('Zeichen für Arbeiten am Boden', () => {
  it('nach der Landung läuft die Versorgung von 0 bis 1 und endet mit der Abfertigung', () => {
    const { g, s } = spiel(); expect(arbeitAn(g, s)).toBeNull(); const r = G.createRoute(g, ['fri', 'mue']) as G.Route; s.route = r.id; ruhe(g, () => s.status === 'fahrt'); expect(arbeitAn(g, s)).toBeNull();
    ruhe(g, () => s.status === 'dock'); expect(s.at).toBe('mue'); const l: number[] = []; for (let i = 0; i < 48 && s.wait > 0; i++) { const a = arbeitAn(g, s)!; expect(a.art).toBe('versorgung'); l.push(a.anteil); expect(arbeitAn(g, s, .5)!.anteil).toBeGreaterThan(a.anteil); G.tick(g); }
    expect(l[0]).toBe(0); expect(l.length).toBeGreaterThan(2); expect([...l].sort((a, b) => a - b)).toEqual(l); expect(arbeitAn(g, s)).toBeNull(); expect(s.versorgung).toBeUndefined();
  });
  it('Warten auf besseres Wetter ist keine Versorgung, auch nicht in alten Spielständen', () => { const { g, s } = spiel(); s.wait = 3; expect(arbeitAn(g, s)).toBeNull(); });
  it('Überholung zeigt den Fortschritt seit Beginn', () => { const { g, s } = spiel(); s.cond = 60; expect(G.startService(g, s)).toBeNull(); expect(arbeitAn(g, s)).toEqual({ art: 'ueberholung', anteil: 0 }); s.cond = 80; expect(arbeitAn(g, s)!.anteil).toBeCloseTo(.5); ruhe(g, () => s.status === 'dock'); expect(arbeitAn(g, s)).toBeNull(); });
  it('Umbau hat ein eigenes Zeichen', () => { const { g, s } = spiel(); expect(orderRefit(g, s, { ...s.design, L: s.design.L + 2 })).toBeNull(); expect(s.status).toBe('werft'); expect(arbeitAn(g, s)).toEqual({ art: 'umbau', anteil: 0 }); G.tick(g); ruhe(g, () => g.halls[0].refit!.done > 0 || s.status === 'dock'); if (s.status === 'werft') expect(arbeitAn(g, s)!.anteil).toBeGreaterThan(0); });
});
