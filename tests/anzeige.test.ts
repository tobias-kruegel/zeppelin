import { expect, test } from 'vitest';
import * as G from '../src/sim/game';
import { kasseMerken, kasseTrend } from '../src/ui/kasse';
import { nachbarn, schildPlatz } from '../src/ui/entfernung';
test('Der Geldpfeil folgt der Kasse über drei Tage', () => {
  const g = G.newGame(1); g.cash = 100000; expect(kasseTrend(g).art).toBe('gleich');
  g.cash -= 5000; expect(kasseTrend(g).art).toBe('weniger');
  for (let i = 0; i < 80; i++) { g.hour++; kasseMerken(g); } expect(kasseTrend(g).art).toBe('gleich');
  g.cash += 5000; expect(kasseTrend(g)).toMatchObject({ art: 'mehr', delta: 5000, tage: 3 });
});
test('Nur fertige Landeplätze zählen, die nächsten zuerst', () => {
  const g = G.newGame(1); g.ports = { fri: { level: 1, next: 0, ready: 0 }, ber: { level: 1, next: 0, ready: 0 }, mue: { level: 1, next: 0, ready: 0 }, par: { level: 0, next: 1, ready: 1e9 } };
  expect(nachbarn(g, 'zue').map(o => o.id)).toEqual(['fri', 'mue', 'ber']); expect(nachbarn(g, 'fri').map(o => o.id)).toEqual(['mue', 'ber']); expect(nachbarn(g, 'zue', 1).length).toBe(1);
});
test('Schilder weichen einander aus', () => { const f = (t: number) => [t * 400, 100]; expect(schildPlatz(f, 60, 24, () => true)).toEqual([200, 100]); expect(schildPlatz(f, 60, 24, b => b[0] > 190)![0]).toBeGreaterThan(200); expect(schildPlatz(f, 60, 24, () => false)).toBeNull(); });
