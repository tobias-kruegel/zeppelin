import { expect, test } from 'vitest';
import * as G from '../src/sim/game';
import { kasseMerken, kasseTrend } from '../src/ui/kasse';
import { MERKE, auslastung } from '../src/sim/auslastung';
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
test('Auslastung: aktuell, Schnitt und Tendenz je Schiff', () => {
  const s = (pax: number[], mail: (number | null)[] = pax.map(() => null)) => ({ voll: pax.map((p, i) => ({ pax: p, mail: mail[i] })) }) as unknown as G.Ship;
  expect(auslastung(s([]), 'pax')).toBeNull(); expect(auslastung(s([.5]), 'mail')).toBeNull(); expect(auslastung(s([.5, .7, .9]), 'pax')).toMatchObject({ jetzt: .9, tendenz: null });
  expect(auslastung(s([.2, .2, .6, .6]), 'pax')).toMatchObject({ jetzt: .6, schnitt: .4, tendenz: 'mehr' }); expect(auslastung(s([.6, .6, .2, .2]), 'pax')!.tendenz).toBe('weniger');
  // Voll hin, leer zurück ist keine Tendenz
  for (let n = 4; n < 20; n++) expect(auslastung(s(Array.from({ length: n }, (_, i) => i % 2 ? .9 : .3)), 'pax')!.tendenz).toBe('gleich');
});
test('Linienfahrten werden beim Ablegen gezählt', () => {
  const g = G.newGame(3); g.cash = 5e6; G.buildPort(g, 'mue'); G.orderShip(g, 1, G.starterDesign(g)); const ruhe = () => { G.tick(g); g.x.event = null; g.crises = []; }; for (let i = 0; i < 2e4 && !g.ships.length; i++) ruhe(); const s = g.ships[0];
  for (let i = 0; i < 48; i++) ruhe(); expect(s.voll).toBeUndefined(); G.assign(g, s, (G.createRoute(g, ['fri', 'mue']) as G.Route).id); for (let i = 0; i < 9000 && (s.voll?.length ?? 0) < MERKE; i++) ruhe();
  const t = s.trips; for (let i = 0; i < 9000 && s.trips < t + 5; i++) ruhe(); expect(s.voll!.length).toBe(MERKE); const a = auslastung(s, 'pax')!; expect(a.schnitt).toBeGreaterThan(0); expect(a.schnitt).toBeLessThanOrEqual(1);
  for (let i = 0; i < 9000 && (s.status !== 'fahrt' || !s.load.pax); i++) ruhe(); expect(auslastung(s, 'pax')!.jetzt).toBeCloseTo(s.load.pax / s.design.pax, 2);
});
