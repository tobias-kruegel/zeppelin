import { expect, test } from 'vitest'; import * as G from '../src/sim/game';
test('Gewitter ziehen stetig, quellen auf und fallen zusammen', () => {
  const g = G.newGame(7); let old = new Map<number, { lon: number; lat: number; f: number }>(), seen = 0;
  for (let i = 0; i < 24 * 200; i++) { G.tick(g); g.x.event = null; g.crises = []; const now = new Map(g.storms.map(s => [s.id, { lon: s.lon, lat: s.lat, f: G.stormLife(s, g.hour) }]));
    for (const [id, s] of now) { const o = old.get(id); if (!o) { seen++; expect(s.f).toBeLessThan(.01); continue; } const d = Math.abs(s.lon - o.lon); expect(Math.min(d, 360 - d)).toBeLessThan(.2); expect(Math.abs(s.lat - o.lat)).toBeLessThan(.05); expect(Math.abs(s.f - o.f)).toBeLessThan(.04); }
    for (const [id, o] of old) if (!now.has(id)) expect(o.f).toBeLessThan(.01); old = now; }
  expect(seen).toBeGreaterThan(20);
});
