import { describe, expect, it } from 'vitest';
import * as G from '../src/sim/game';
import * as D from '../src/sim/depth';
import { EPOCHS } from '../src/sim/data';
import { EFF } from '../src/sim/baum';
import * as W from '../src/sim/wege';
const tage = (g: G.Game, n: number) => { for (let i = 0; i < n * 24; i++) { G.tick(g); g.crises = []; g.x.event = null; } };
const alt = (g: G.Game) => { const o = JSON.parse(JSON.stringify(g)); delete o.x.wege; return G.migrate(o); };
/** Erfüllt alle Ziele des Reisewegs der Pionierzeit und die Grundziele */
const reiseGeschafft = (g: G.Game) => { g.stats.shipsBuilt = 1; for (const c of ['stu', 'mue']) g.ports[c] = { level: 1, next: 0, ready: 0 }; g.stats.pax += 15000; g.rep = 40; g.x.s.zaehl.wunsch = (g.x.s.zaehl.wunsch ?? 0) + 4; };
describe('Eigener Weg je Epoche', () => {
  it('jede Epoche hat drei Wege mit drei Zielen und eigener Belohnung', () => {
    const l = W.wegDefs(); expect(l.length).toBe(EPOCHS.length * 3); for (const e of EPOCHS) for (const w of W.WEGE) { const d = W.wegDef(e.id, w.id); expect(d.ziele.length).toBe(3); expect(Object.keys(d.eff).every(k => k in EFF)).toBe(true); }
    const ids = [...EPOCHS.flatMap(e => e.goals.map(k => k.id)), ...l.flatMap(d => d.ziele.map(k => k.id))]; expect(new Set(ids).size).toBe(ids.length); expect(new Set(l.map(d => d.lohn)).size).toBe(l.length); for (const id of W.WEICHEN) expect(ids).toContain(id);
    for (const e of EPOCHS) expect(e.goals.filter(k => !W.WEICHEN.has(k.id)).length).toBe(2);
  });
  it('die Wahl gilt für die ganze Epoche und zählt ab jetzt', () => {
    const g = G.newGame(5); g.stats.pax = 5000; expect(W.waehleWeg(g, 'quatsch')).toBeTruthy(); expect(W.waehleWeg(g, 'reise')).toBeNull(); expect(W.waehleWeg(g, 'fracht')).toBeTruthy(); expect(W.wegziele(g)[0].wert).toBe(0); g.stats.pax = 5600; expect(W.wegziele(g)[0].wert).toBe(600);
  });
  it('ohne Wahl gibt es keine Förderung, mit allen Zielen Förderung und Belohnung, beides einmal', () => {
    const g = G.newGame(5); g.stats.shipsBuilt = 1; for (const c of ['stu', 'mue']) g.ports[c] = { level: 1, next: 0, ready: 0 }; tage(g, 2); expect(g.goalsDone).toEqual(['p1', 'p3']); expect(g.month.praemien).toBe(EPOCHS[0].prize / 5 * 2);
    const k = G.K(g, 'nachfrage'); W.waehleWeg(g, 'reise'); g.month.praemien = 0; reiseGeschafft(g); tage(g, 1); expect(W.weg(g)!.fertig).toBe(true); expect(g.month.praemien).toBe(EPOCHS[0].prize / 5 * 3 + EPOCHS[0].prize); expect(G.K(g, 'nachfrage')).toBeCloseTo(k * 1.06, 6);
    g.month.praemien = 0; tage(g, 3); expect(g.month.praemien).toBe(0); expect(W.belohnungen(g).length).toBe(1); expect(G.K(G.migrate(JSON.parse(JSON.stringify(g))), 'nachfrage')).toBeCloseTo(k * 1.06, 6);
  });
  it('eine neue Epoche öffnet die nächste Wahl, die Belohnung bleibt', () => {
    const g = G.newGame(5); W.waehleWeg(g, 'reise'); reiseGeschafft(g); tage(g, 1); g.hour = Math.round((Date.UTC(1909, 0, 20) - G.START) / 3600e3 / 24) * 24; tage(g, 2); expect(g.epoch).toBe(1); expect(W.wegOffen(g)).toBe(true); expect(W.belohnungK(g, 'nachfrage')).toBeCloseTo(1.06, 6); expect(W.waehleWeg(g, 'entdeckung')).toBeNull(); expect(W.belohnungK(g, 'sturm')).toBe(1);
  });
  it('ein abgelieferter Frachtauftrag zählt auf dem Frachtweg', () => {
    const g = G.newGame(5); W.waehleWeg(g, 'fracht'); G.orderShip(g, 1, G.starterDesign(g)); while (!g.ships.length) tage(g, 1); const s = g.ships[0]; s.design = { ...s.design, freight: 1 }; g.charters = [{ id: 900, kind: 'fracht', title: 'Bergkäse nach Stuttgart', text: '', stops: ['fri', 'stu'], needKm: 120, pay: 1000, rep: 0, until: 1e9, ship: null, step: 0, minT: .5 }]; expect(G.takeCharter(g, s, g.charters[0])).toBeNull(); tage(g, 6); expect(W.wegziele(g).find(k => k.id === 'w0f2')!.wert).toBe(1);
  });
});
describe('Alte Spielstände', () => {
  it('behalten ihre Ziele, bis ein Weg gewählt ist', () => {
    const n = G.newGame(5); n.goalsDone = ['p1', 'p2']; const g = alt(n); expect(W.grundziele(g).map(k => k.id)).toEqual(['p1', 'p2', 'p3', 'p4']); expect(G.migrate(JSON.parse(JSON.stringify(g))).x.flags.altziele).toBe(0); W.waehleWeg(g, 'fracht'); expect(W.grundziele(g).map(k => k.id)).toEqual(['p1', 'p3']);
  });
  it('bekommen die Förderung für die alten Ziele, aber nicht zweimal', () => {
    const n = G.newGame(5); n.goalsDone = ['p1', 'p2', 'p3']; const g = alt(n); g.rep = 40; tage(g, 1); expect(g.month.praemien).toBe(EPOCHS[0].prize * 1.2); g.month.praemien = 0; W.waehleWeg(g, 'reise'); reiseGeschafft(g); tage(g, 1); expect(W.weg(g)!.fertig).toBe(true); expect(g.month.praemien).toBe(EPOCHS[0].prize / 5 * 3);
  });
  it('ein ganz alter Stand ohne tiefere Ebenen lädt', () => { const o = JSON.parse(JSON.stringify(G.newGame(5))); delete o.x; const g = G.migrate(o); tage(g, 2); expect(W.wegOffen(g)).toBe(true); expect(D.openPolicies(g).length).toBe(3); });
});
