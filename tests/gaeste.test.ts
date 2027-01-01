import { describe, expect, it } from 'vitest';
import * as G from '../src/sim/game';
import { absetzen } from '../src/sim/durchgang';
import { figuren, wechselText } from '../src/ui/gaeste';
const ruhe = (g: G.Game, bis: () => boolean) => { let n = 0; while (!bis() && n++ < 24 * 900) { G.tick(g); g.crises = []; g.storms = []; g.x.event = null; } expect(bis()).toBe(true); };
function spiel() {
  const g = G.newGame(5); g.cash = 5e6; for (const c of ['wie', 'mue', 'mai']) g.ports[c] = { level: 4, next: 0, ready: 0 }; G.orderShip(g, 1, G.starterDesign(g)); ruhe(g, () => g.ships.length > 0); const s = g.ships[0]; s.design = { ...s.design, pax: 20, cabin: 'kabine' }; G.shipSpecs(s).range = 3000;
  const r = G.createRoute(g, ['wie', 'mue', 'mai']) as G.Route; ruhe(g, () => g.hour % 24 === 6); s.route = r.id; Object.assign(s, { at: 'wie', wait: 0, overhaulAt: 0, late: 0 }); g.x.s.wechsel = []; r.wait = { 'wie>mue': { pax: 6, mail: 0, freight: 0 }, 'wie>mai': { pax: 8, mail: 0, freight: 0 } }; return { g, s, r };
}
describe('Gäste steigen ein und aus', () => {
  it('die Karte erfährt genau, wer ein- und aussteigt, ohne Durchreisende', () => {
    const { g, s } = spiel(); ruhe(g, () => s.status === 'fahrt'); expect(g.x.s.wechsel).toEqual([{ ship: s.id, ort: 'wie', art: 'ein', n: 14 }]); g.x.s.wechsel = [];
    ruhe(g, () => s.status === 'dock'); expect(g.x.s.wechsel).toEqual([{ ship: s.id, ort: 'mue', art: 'aus', n: 6 }]); g.x.s.wechsel = []; absetzen(g, s); expect(g.x.s.wechsel).toEqual([{ ship: s.id, ort: 'mue', art: 'aus', n: 8 }]);
  });
  it('alte Spielstände laden mit leerer Liste', () => { const { g } = spiel(), alt = JSON.parse(JSON.stringify(g)); delete alt.x.s.wechsel; expect(G.migrate(alt).x.s.wechsel).toEqual([]); });
  it('wenige Figuren, genaue Zahl im Text', () => { expect([1, 4, 5, 20, 90].map(figuren)).toEqual([1, 4, 5, 7, 8]); expect(wechselText({ art: 'ein', n: 1 })).toBe('1 steigt ein'); expect(wechselText({ art: 'aus', n: 14 })).toBe('14 steigen aus'); });
});
