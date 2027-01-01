import { expect, test } from 'vitest';
import * as G from '../src/sim/game';
import { LINIENFARBEN, freieFarbe, linienFarbe, schiffsFarbe, strecken } from '../src/sim/linienfarben';
import { umfaerben } from '../src/ui/schiffe';
const spiel = () => { const g = G.newGame(3); for (const c of ['stu', 'mue', 'zue', 'fra']) g.ports[c] = { level: 2, next: 0, ready: 0 }; return g; };
test('Jede Linie bekommt eine eigene Farbe und behält sie', () => {
  const g = spiel(), l = [['fri', 'stu'], ['fri', 'mue'], ['fri', 'zue']].map(s => G.createRoute(g, s) as G.Route), f = l.map(linienFarbe); expect(new Set(f).size).toBe(3);
  G.changeRoute(g, l[2].id, ['fri', 'fra']); expect(linienFarbe(l[2])).toBe(f[2]); g.routes = g.routes.filter(r => r !== l[0]); expect([linienFarbe(l[1]), linienFarbe(l[2])]).toEqual([f[1], f[2]]);
  expect(linienFarbe(G.createRoute(g, ['stu', 'mue']) as G.Route)).toBe(f[0]);
});
test('Erst wenn alle Farben vergeben sind, kommt eine zum zweiten Mal', () => {
  const l: { farbe?: number }[] = []; for (let i = 0; i < LINIENFARBEN.length; i++) l.push({ farbe: freieFarbe(l) }); expect(new Set(l.map(r => r.farbe)).size).toBe(LINIENFARBEN.length); expect(freieFarbe(l)).toBe(0); expect(new Set(LINIENFARBEN).size).toBe(LINIENFARBEN.length);
});
test('Alte Spielstände bekommen Farben dazu', () => {
  const g = spiel(); for (const s of [['fri', 'stu'], ['fri', 'mue']]) delete (G.createRoute(g, s) as G.Route).farbe; const n = G.migrate(JSON.parse(JSON.stringify(g))); expect(n.routes.map(r => r.farbe)).toEqual([0, 1]);
});
test('Ein Schiff trägt die Farbe seiner Linie, ohne Linie und im Auftrag nicht', () => {
  const g = spiel(), r = G.createRoute(g, ['fri', 'stu']) as G.Route; expect(schiffsFarbe(g, { route: r.id, charter: null })).toBe(linienFarbe(r)); expect(schiffsFarbe(g, { route: null, charter: null })).toBe(null); expect(schiffsFarbe(g, { route: r.id, charter: 4 })).toBe(null);
});
test('Linien auf derselben Strecke liegen zusammen, in beiden Richtungen und je Linie einmal', () => {
  const g = spiel(), a = G.createRoute(g, ['fri', 'stu', 'fri']) as G.Route, b = G.createRoute(g, ['fra', 'stu', 'fri']) as G.Route, l = strecken(g.routes); expect(l.length).toBe(2); expect(l.find(x => x.a === 'fri')!.linien).toEqual([a, b]);
});
test('Nur die Kennfarbe wird getauscht, die Hülle bleibt silbergrau', () => {
  const f = [22, 166, 63]; for (const grau of [[240, 238, 230], [168, 174, 180], [90, 96, 104]]) expect(umfaerben(grau[0], grau[1], grau[2], f)).toEqual(grau);
  expect(umfaerben(205, 40, 35, f)).toEqual(f); const dunkel = umfaerben(100, 15, 12, f); expect(dunkel[1]).toBeGreaterThan(dunkel[0] * 2); expect(dunkel[1]).toBeLessThan(110);
});
