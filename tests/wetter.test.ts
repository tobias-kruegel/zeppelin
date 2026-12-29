import { expect, test } from 'vitest'; import * as G from '../src/sim/game'; import { GRAD_KM, lage, type Fahrt } from '../src/ui/fahrt';
test('Gewitter ziehen stetig, quellen auf und fallen zusammen', () => {
  const g = G.newGame(7); let old = new Map<number, { lon: number; lat: number; f: number }>(), seen = 0;
  for (let i = 0; i < 24 * 200; i++) { G.tick(g); g.x.event = null; g.crises = []; const now = new Map(g.storms.map(s => [s.id, { lon: s.lon, lat: s.lat, f: G.stormLife(s, g.hour) }]));
    for (const [id, s] of now) { const o = old.get(id); if (!o) { seen++; expect(s.f).toBeLessThan(.01); continue; } const d = Math.abs(s.lon - o.lon); const kmh = Math.hypot(Math.min(d, 360 - d) * Math.cos(s.lat * Math.PI / 180), s.lat - o.lat) * 111.2; expect(kmh).toBeGreaterThan(18); expect(kmh).toBeLessThan(52); expect(Math.abs(s.f - o.f)).toBeLessThan(.07); }
    for (const [id, o] of old) if (!now.has(id)) expect(o.f).toBeLessThan(.01); old = now; }
  expect(seen).toBeGreaterThan(20);
});
test('Gewitter aus alten Spielständen ziehen mit echter Geschwindigkeit weiter', () => {
  const g = G.newGame(3); g.storms = [{ id: 5, lat: 50, lon: 5, r: 100, power: .6, vx: .04, vy: 0, born: g.hour - 300, until: g.hour + 900 }]; const s = G.migrate(JSON.parse(JSON.stringify(g))).storms[0], kmh = s.vx / 6 * 111.2 * Math.cos(50 * Math.PI / 180);
  expect(kmh).toBeGreaterThan(20); expect(kmh).toBeLessThan(46); expect(s.until - g.hour).toBeLessThan(200); const v = s.vx; expect(G.migrate(JSON.parse(JSON.stringify({ ...g, storms: [s] }))).storms[0].vx).toBe(v);
});
test('Züge und Schiffe fahren mit Reisegeschwindigkeit in der Spielzeit und halten am Ziel', () => {
  const w = { p: [], s: [], len: 5, x0: 0, x1: 0, y0: 0, y1: 0 }, zug: Fahrt = { w, ph: 0, kmh: 60, halt: 2, art: 0 }, T = 5 * GRAD_KM / 60;
  expect((lage(zug, 3).u - lage(zug, 2).u) * GRAD_KM).toBeCloseTo(60); expect(lage(zug, T + 1)).toEqual({ u: 5, d: 1 }); expect((lage(zug, T + 4).u - lage(zug, T + 5).u) * GRAD_KM).toBeCloseTo(60); expect(lage(zug, T + 4).d).toBe(-1); expect(lage(zug, 2 * T + 3)).toEqual({ u: 0, d: -1 }); expect(lage(zug, 2 * T + 4 + 1).u).toBeCloseTo(lage(zug, 1).u);
});
