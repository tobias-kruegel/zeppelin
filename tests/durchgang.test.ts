import { describe, expect, it } from 'vitest';
import * as W from '../src/sim/durchgang';
import { fahrtwert } from '../src/sim/fliegen';
import * as G from '../src/sim/game';
const ruhe = (g: G.Game, bis: () => boolean, max = 6000) => { let n = 0; while (!bis() && n++ < max) { G.tick(g); g.crises = []; g.storms = []; g.x.event = null; } expect(bis()).toBe(true); };
const LINIE = ['wie', 'mue', 'mai'], bordzahl = (s: G.Ship) => (s.gaeste ?? []).reduce((a, x) => a + x.n, 0);
/** Ein Schiff mit 20 Plätzen liegt in Wien, die Reichweite genügt für jede Teilstrecke */
function spiel(stops = LINIE) {
  const g = G.newGame(5); g.cash = 5e6; for (const c of ['wie', 'mue', 'mai', 'stu', 'zue']) g.ports[c] = { level: 4, next: 0, ready: 0 };
  G.orderShip(g, 1, G.starterDesign(g)); ruhe(g, () => g.ships.length > 0, 24 * 900); const s = g.ships[0]; s.design = { ...s.design, pax: 20, cabin: 'kabine' }; G.shipSpecs(s).range = 3000;
  const r = G.createRoute(g, stops) as G.Route; expect(G.assign(g, s, r.id)).toBe(null); s.route = null; ruhe(g, () => g.hour % 24 === 6); s.route = r.id; Object.assign(s, { at: stops[0], wait: 0, overhaulAt: 0, late: 0 }); return { g, s, r };
}
const warten = (r: G.Route, w: Record<string, number>) => { r.wait = {}; for (const [k, pax] of Object.entries(w)) r.wait[k] = { pax, mail: 0, freight: 0 }; };
describe('Über mehrere Halte mitfahren', () => {
  it('Wien – München – Mailand hat Gäste, die durchfahren', () => {
    const { g, r } = spiel(), d = W.durchgaenge(LINIE); expect(d.map(x => x.a + x.b).sort()).toEqual(['maiwie', 'wiemai']); expect(d[0].weg).toBeCloseTo(G.dist('wie', 'mue') + G.dist('mue', 'mai')); expect(W.durchNachfrage(g, r, d[0])).toBeGreaterThan(0);
    r.wait = {}; G.tick(g); while (g.hour % 24) G.tick(g); expect(r.wait['wie>mai'].pax).toBeGreaterThan(0); expect(r.wait['mai>wie'].pax).toBeGreaterThan(0);
  });
  it('sie behalten ihren Platz bis zum Ziel und zahlen einmal den Direktpreis', () => {
    const { g, s, r } = spiel(); warten(r, { 'wie>mue': 6, 'wie>mai': 8, 'mue>mai': 30 }); ruhe(g, () => s.status === 'fahrt'); expect(s.load.pax).toBe(14); const da = g.stats.pax, e = s.earned; warten(r, { 'mue>mai': 30 });
    ruhe(g, () => s.at === 'mue' && s.status === 'dock'); expect(s.gaeste!.map(x => [x.von, x.nach, x.n])).toEqual([['wie', 'mai', 8]]); expect(s.load.pax).toBe(8); expect(g.stats.pax - da).toBe(6); expect(s.earned - e).toBeCloseTo(G.legIncome(g, s, 'wie', 'mue', 1, { pax: 6, mail: 0, freight: 0 }), 0);
    warten(r, { 'mue>mai': 30 }); const m = s.earned; ruhe(g, () => s.status === 'fahrt'); expect(s.load.pax).toBe(20); expect(r.wait['mue>mai'].pax).toBeGreaterThanOrEqual(18);
    ruhe(g, () => s.at === 'mai' && s.status === 'dock'); expect(s.load.pax).toBe(0); expect(g.stats.pax - da).toBe(26); const direkt = G.legIncome(g, s, 'wie', 'mai', 1, { pax: 8, mail: 0, freight: 0 }), kurz = G.legIncome(g, s, 'mue', 'mai', 1, { pax: 12, mail: 0, freight: 0 });
    expect(s.earned - m).toBeCloseTo(direkt + kurz, 0); expect(G.fare(g, G.dist('wie', 'mai'))).toBeLessThan(G.fare(g, G.dist('wie', 'mue')) + G.fare(g, G.dist('mue', 'mai')));
  });
  it('bei Platzmangel steigt zuerst ein, wer nur bis zum nächsten Halt will, Durchreisende füllen den Rest', () => {
    const { s, r } = spiel(); warten(r, { 'wie>mue': 14, 'wie>mai': 10 }); const n = W.einsteigen(s, r, 0, 1, () => 1e9); expect(n.map(x => [x.nach, x.n])).toEqual([['mue', 14], ['mai', 6]]); expect(s.load.pax).toBe(20); expect(r.wait['wie>mai'].pax).toBe(4); expect(W.einsteigen(s, r, 0, 1, () => 1e9)).toEqual([]);
  });
  it('große Umwege will niemand, und im Kreis fährt keiner die lange Runde', () => {
    expect(W.umwegK({ a: 'wie', b: 'bud', weg: 5000, i: 0, j: 2 })).toBe(0); expect(W.umwegK({ a: 'wie', b: 'mai', weg: G.dist('wie', 'mai'), i: 0, j: 2 })).toBe(1);
    const d = W.durchgaenge(['wie', 'mue', 'mai', 'wie']), k = (a: string, b: string) => W.umwegK(d.find(x => x.a === a && x.b === b)!); expect(k('mue', 'wie')).toBe(0); expect(k('mai', 'mue')).toBe(0); expect(k('wie', 'mai')).toBeGreaterThan(.9);
  });
  it('fährt das Schiff nicht weiter, steigen alle aus und zahlen bis dorthin', () => {
    for (const f of ['linie', 'auftrag', 'verkauf', 'werft', 'kurz'] as const) {
      const { g, s, r } = spiel(); warten(r, { 'wie>mai': 8 }); ruhe(g, () => s.status === 'fahrt'); ruhe(g, () => s.at === 'mue' && s.status === 'dock'); expect(bordzahl(s)).toBe(8); const c = g.month.fahrten, p = g.stats.pax;
      if (f === 'linie') G.removeRoute(g, r.id); if (f === 'auftrag') s.charter = 99; if (f === 'verkauf') G.sellShip(g, s); if (f === 'werft') s.status = 'werft'; if (f === 'kurz') expect(G.changeRoute(g, r.id, ['wie', 'mue'])).toEqual({ weg: [] });
      if (f === 'kurz') { warten(r, { 'mue>wie': 20 }); ruhe(g, () => s.status === 'fahrt'); } else if (f !== 'verkauf') G.tick(g); expect(g.month.fahrten - c).toBeCloseTo(G.legIncome(g, s, 'wie', 'mue', 1, { pax: 8, mail: 0, freight: 0 }), 0); expect(g.stats.pax - p).toBe(8); expect((s.gaeste ?? []).some(x => x.nach === 'mai')).toBe(false); expect(s.load.pax).toBe(bordzahl(s));
    }
  });
  it('eine Linie mit zwei Halten rechnet wie bisher', () => {
    const { g, s, r } = spiel(['wie', 'mue']); expect(W.durchreisende(g, r)).toBe(0); warten(r, { 'wie>mue': 9.7 }); ruhe(g, () => s.status === 'fahrt'); expect(s.load.pax).toBe(9); expect(fahrtwert(g, s)).toBeCloseTo(G.legIncome(g, s, 'wie', 'mue', 1, s.load), 4);
  });
  it('alte Spielstände: Wer schon unterwegs ist, steigt am nächsten Halt aus und zahlt wie bisher', () => {
    const { g, s, r } = spiel(); warten(r, { 'wie>mue': 9 }); ruhe(g, () => s.status === 'fahrt'); delete s.gaeste; for (const k of ['wie>mai', 'mai>wie']) delete r.wait[k]; const h = G.migrate(JSON.parse(JSON.stringify(g))), t = h.ships[0], e = t.earned;
    ruhe(h, () => t.status === 'dock'); expect(t.earned - e).toBeCloseTo(G.legIncome(h, t, 'wie', 'mue', 1, { pax: 9, mail: 0, freight: 0 }), 0); /* Wer nur bis München will, steigt zuerst ein. Ohne ihn hängt der Test nicht vom Würfel ab */ ruhe(h, () => { const w = h.routes[0].wait['wie>mue']; if (w) w.pax = 0; return t.gaeste!.some(x => x.nach === 'mai' && x.von === 'wie'); }); ruhe(h, () => t.at === 'mai');
  });
  it('Wein: Jeder Gast bekommt ihn einmal und zahlt einmal mehr', () => {
    const { g, s, r } = spiel(); g.x.stock.wein = 100; warten(r, { 'wie>mai': 8 }); ruhe(g, () => s.status === 'fahrt'); const w = g.x.stock.wein; expect(100 - w).toBeCloseTo(bordzahl(s) / 25); expect(s.gaeste!.every(x => x.wein)).toBe(true); ruhe(g, () => s.at === 'mue' && s.status === 'dock'); const neu = bordzahl(s); ruhe(g, () => s.status === 'fahrt'); expect(w - g.x.stock.wein).toBeCloseTo((bordzahl(s) - neu) / 25);
  });
  it('die Schätzung für eine Linie mit Durchreisenden bleibt endlich und zählt sie mit', () => { const { g, s, r } = spiel(); s.design.pax = 200; const mit = G.tripEstimate(g, s, r); expect(Number.isFinite(mit)).toBe(true); expect(mit).toBeGreaterThan(0); r.stops = ['wie', 'mue']; const a = G.tripEstimate(g, s, r); r.stops = ['mue', 'mai']; expect(mit).toBeGreaterThan((a + G.tripEstimate(g, s, r)) / 2); });
});
