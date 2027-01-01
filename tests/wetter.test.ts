import { expect, test } from 'vitest'; import * as G from '../src/sim/game'; import * as D from '../src/sim/depth'; import { GRAD_KM, lage, type Fahrt } from '../src/ui/fahrt';
test('Gewitter ziehen stetig, quellen auf und fallen zusammen', () => {
  const g = G.newGame(7); let old = new Map<number, { lon: number; lat: number; f: number }>(), seen = 0;
  for (let i = 0; i < 24 * 200; i++) { G.tick(g); g.x.event = null; g.crises = []; const now = new Map(g.storms.map(s => [s.id, { lon: s.lon, lat: s.lat, f: G.stormLife(s, g.hour) }]));
    for (const [id, s] of now) { const o = old.get(id); if (!o) { seen++; expect(s.f).toBeLessThan(.01); continue; } const d = Math.abs(s.lon - o.lon); const kmh = Math.hypot(Math.min(d, 360 - d) * Math.cos(s.lat * Math.PI / 180), s.lat - o.lat) * 111.2; expect(kmh).toBeGreaterThan(18); expect(kmh).toBeLessThan(52); expect(Math.abs(s.f - o.f)).toBeLessThan(.2); }
    for (const [id, o] of old) if (!now.has(id)) expect(o.f).toBeLessThan(.04); old = now; }
  expect(seen).toBeGreaterThan(20);
});
test('Gewitter aus alten Spielständen ziehen mit echter Geschwindigkeit weiter', () => {
  const g = G.newGame(3); g.storms = [{ id: 5, lat: 50, lon: 5, r: 100, power: .6, vx: .04, vy: 0, born: g.hour - 300, until: g.hour + 900 }]; const s = G.migrate(JSON.parse(JSON.stringify(g))).storms[0], kmh = s.vx / 6 * 111.2 * Math.cos(50 * Math.PI / 180);
  expect(kmh).toBeGreaterThan(20); expect(kmh).toBeLessThan(46); expect(s.until - g.hour).toBeLessThan(48); const v = s.vx; expect(G.migrate(JSON.parse(JSON.stringify({ ...g, storms: [s] }))).storms[0].vx).toBe(v);
});
test('Züge und Schiffe fahren mit Reisegeschwindigkeit in der Spielzeit und halten am Ziel', () => {
  const w = { p: [], s: [], len: 5, x0: 0, x1: 0, y0: 0, y1: 0 }, zug: Fahrt = { w, ph: 0, kmh: 60, halt: 2, art: 0 }, T = 5 * GRAD_KM / 60;
  expect((lage(zug, 3).u - lage(zug, 2).u) * GRAD_KM).toBeCloseTo(60); expect(lage(zug, T + 1)).toEqual({ u: 5, d: 1 }); expect((lage(zug, T + 4).u - lage(zug, T + 5).u) * GRAD_KM).toBeCloseTo(60); expect(lage(zug, T + 4).d).toBe(-1); expect(lage(zug, 2 * T + 3)).toEqual({ u: 0, d: -1 }); expect(lage(zug, 2 * T + 4 + 1).u).toBeCloseTo(lage(zug, 1).u);
});
test('Laufende Arbeiten alter Spielstände werden mit dem ruhigeren Tempo kürzer, aber nur einmal', () => {
  const g: any = G.newGame(4); g.v = 2; g.hour = 240; g.halls[0].job = { design: G.starterDesign(g), techs: [], done: .4, work: 900, rush: false, paid: .3 }; g.halls.push({ id: 9, type: 'holz', ready: 240 + 90 * 24, job: null, service: null }); g.ports.mue = { level: 0, next: 1, ready: 240 + 15 * 24 }; g.x.build.fri = [{ id: 'gasthalle', ready: 100 }]; g.research = { id: 'kiel', pts: 300 };
  const n = G.migrate(JSON.parse(JSON.stringify(g))), pruefe = (n: G.Game) => { expect(n.halls[0].job!.work).toBe(112.5); expect(n.halls[0].job!.done).toBe(.4); expect(n.halls[1].ready).toBe(240 + 90 * 3); expect(n.ports.mue.ready).toBe(240 + 15 * 3); expect(n.x.build.fri[0].ready).toBe(100); expect(n.research!.pts).toBe(37.5); };
  const drei: any = JSON.parse(JSON.stringify(g)); drei.v = 3; expect(G.migrate(drei).halls[0].job!.work).toBe(337.5);
  pruefe(n); pruefe(G.migrate(JSON.parse(JSON.stringify(n))));
});
test('Stände mit viermal ruhigerem Tempo: alles Laufende braucht nur noch die halbe Zeit, der Fortschritt bleibt', () => {
  const g: any = G.newGame(4), d = G.starterDesign(g); g.v = 4; g.hour = 241; G.research(g, 'dreieck'); g.research.pts = G.techCost(g, 'dreieck') * 2 * .6; g.x.flags.vorarbeit = 8;
  Object.assign(g.halls[0], { job: { design: d, techs: [], done: .4, work: 200, rush: false, paid: .3 }, teile: [{ id: 'licht', ready: 241 + 96 }, { id: 'heizung', ready: 50 }] }); g.halls.push({ id: 9, type: 'holz', ready: 0, job: null, service: 77, refit: { ship: 77, design: d, techs: [], done: .5, work: 60 } });
  g.ports.mue = { level: 0, next: 1, ready: 241 + 48 }; g.x.build.fri = [{ id: 'gasthalle', ready: 100, aus: 241 + 240 }]; g.ships.push({ id: 77, design: d, techs: [], status: 'werft', at: 'fri', arbeit: 90, captain: D.newCaptain(g), cond: 50, schaden: ['motor'] });
  const pruefe = (n: G.Game) => { expect(n.v).toBe(5); expect(n.halls[0].job).toMatchObject({ work: 100, done: .4 }); expect(n.halls[0].teile!.map(t => t.ready)).toEqual([241 + 48, 50]); expect(n.halls[1].refit).toMatchObject({ work: 30, done: .5 }); expect(n.ports.mue.ready).toBe(241 + 24); expect(n.x.build.fri[0]).toMatchObject({ ready: 100, aus: 241 + 120 }); expect(n.ships[0].arbeit).toBe(45); expect(n.research!.pts / G.techCost(n, 'dreieck')).toBeCloseTo(.6); expect(n.x.flags.vorarbeit).toBe(4); };
  const n = G.migrate(JSON.parse(JSON.stringify(g))); pruefe(n); pruefe(G.migrate(JSON.parse(JSON.stringify(n))));
});
test('Luftschiffe legen je Spielstunde ihre Reisefahrt zurück, auf der Karte gemessen', () => {
  const g = G.newGame(4); g.ports.mue = { level: 1, next: 0, ready: 0 }; G.orderShip(g, 1, G.starterDesign(g)); g.halls[0].job!.done = .9999; while (!g.ships.length) G.tick(g); const s = g.ships[0], r = G.createRoute(g, ['fri', 'mue']) as G.Route; G.assign(g, s, r.id);
  const v: number[] = []; for (let i = 0; i < 24 * 20; i++) { g.storms = []; g.crises = []; g.x.event = null; const a = G.pos(s), fuhr = s.status === 'fahrt'; G.tick(g); if (fuhr && s.status === 'fahrt') { const km = G.kmBetween(a, G.pos(s)); if (km > 1) v.push(km); } }
  const soll = G.shipSpecs(s).cruise; expect(v.length).toBeGreaterThan(5); expect(soll).toBeGreaterThan(20); expect(soll).toBeLessThan(140); for (const x of v) expect(Math.abs(x - soll)).toBeLessThan(30); expect(Math.abs(v.reduce((a, x) => a + x, 0) / v.length - soll)).toBeLessThan(12);
});
