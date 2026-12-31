import { describe, expect, it } from 'vitest';
import * as D from '../src/sim/depth';
import * as G from '../src/sim/game';
import { HOME, PORTS, TECHS } from '../src/sim/data';
import { GOODS, WORKS, type Good } from '../src/sim/extras';
import { run } from './bot';
const still = (g: G.Game) => { g.crises = []; g.x.event = null; };
/** Friert alle Preise beim Üblichen ein */
const fest = (g: G.Game, x = 1) => { for (const o of GOODS) g.x.price[o.id] = x; };
const linie = (seed = 21) => { const g = G.newGame(seed); g.cash = 5e6; G.orderShip(g, 1, G.starterDesign(g)); G.buildPort(g, 'stu'); while (!g.ships.length) { G.tick(g); still(g); } const r = G.createRoute(g, [HOME, 'stu']) as G.Route; G.assign(g, g.ships[0], r.id); return g; };
describe('Rohstoffe und Märkte', () => {
  it('18 Rohstoffe, jeder wird irgendwo verbraucht, jedes Werk hat gültige Waren', () => {
    expect(GOODS.length).toBe(18); expect(new Set(GOODS.map(o => o.id)).size).toBe(18); for (const w of WORKS) for (const id of w.goods) expect(GOODS.some(o => o.id === id)).toBe(true);
    const g = linie(); g.cash = 5e7; g.techs = TECHS.map(t => t.id).filter(t => t !== 'gelatine'); G.orderShip(g, 1, { ...G.starterDesign(g), name: 'Probe', frame: 'holz' }); D.trade(g, 'wein', 200); D.addBuilding(g, HOME, 'bahn'); g.ships[0].cond = 100; const he = { ...g.ships[0], id: 900, design: { ...g.ships[0].design, gas: 'He' as const, frame: 'alu' } }; g.ships.push(he);
    run(g, .2, still); g.halls[0].job = { design: { ...G.starterDesign(g), name: 'Zwei', frame: 'alu' }, techs: g.techs, done: 0, work: 9999, rush: false, paid: .3 }; run(g, .05, still); for (const o of GOODS) expect(g.x.markt.verbrauch[o.id], o.id).toBeGreaterThan(0);
  });
  it('bei üblichen Preisen kosten Schiff, Bau, Pflege und Heizung so viel wie ohne Markt', () => {
    const g = linie(); fest(g); const d = G.starterDesign(g), j = { design: d, techs: g.techs, done: 0, work: 1, rush: false, paid: .3 }; expect(D.baurate(g, j, 1)).toBeCloseTo(G.shipSpecs(j).cost * G.shipCostK(g) * .7, 4); expect(D.pflege(g)).toBeCloseTo(0, 6); expect(D.heizen(g, 500)).toBeCloseTo(0, 6); expect(G.portCost(g, PORTS[1])).toBe(PORTS[1].cost);
    fest(g, 1.5); expect(D.baurate(g, j, 1)).toBeGreaterThan(G.shipSpecs(j).cost * .75); expect(D.pflege(g)).toBeGreaterThan(0); expect(G.portCost(g, PORTS[1])).toBeGreaterThan(PORTS[1].cost);
  });
  it('das Lager wird zuerst verbraucht und die Ersparnis gezählt', () => {
    const g = linie(); fest(g, .6); g.cash = 1e6; D.trade(g, 'zement', 60); D.trade(g, 'stahl', 10); expect(g.x.markt.ein.zement).toBeCloseTo(34 * .6); fest(g, 1.4); const p = G.portCost(g, PORTS[1]), z = g.x.stock.zement, c = g.cash; expect(p).toBeLessThan(PORTS[1].cost); G.buildPort(g, 'mue'); expect(c - g.cash).toBeCloseTo(p, 0); expect(g.x.stock.zement).toBeLessThan(z); expect(g.x.markt.monat.lager).toBeGreaterThan(0);
  });
  it('Wein hebt das Fahrgeld nur, wenn er im Lager liegt', () => { const g = linie(); run(g, .2, still); expect(D.wirkung(g).wein).toBe(0); fest(g); D.trade(g, 'wein', 50); run(g, .1, still); expect(g.x.stock.wein).toBeLessThan(50); expect(D.wirkung(g).wein).toBeGreaterThan(0); });
  it('Werke machen alle ihre Waren billiger', () => { const g = linie(); g.cash = 1e7; fest(g); const a = D.goodPrice(g, 'lack'); expect(D.buildWork(g, 'weberei')).toBe(null); expect(D.goodPrice(g, 'lack') / a).toBeCloseTo(.89); expect(D.workIncome(g)).toBeCloseTo(D.stufenGewinn(g, 'weberei')); });
  it('Tipps nennen Billiges zum Kaufen und Teures zum Verkaufen', () => { const g = linie(); run(g, .3, still); g.cash = 1e6; fest(g); g.x.price.benzin = .6; expect(D.tipps(g).find(t => t.id === 'benzin')?.art).toBe('kaufen'); const t = D.tipps(g).find(t => t.id === 'benzin')!; expect(D.trade(g, 'benzin', t.menge)).toBe(null); g.x.price.benzin = 1.6; expect(D.tipps(g).find(t => t.id === 'benzin')?.art).toBe('verkaufen'); });
  it('Spielstände mit fünf Rohstoffen laufen mit Vorrat, Preisen und Werken weiter', () => {
    const g = linie(); run(g, .5, still); g.cash = 5e6; g.x.works = { weberei: 3 }; const o: any = JSON.parse(JSON.stringify(g)), alt: Good[] = ['alu', 'stoff', 'benzin', 'gas', 'helium']; delete o.x.markt; o.x.price = Object.fromEntries(alt.map(k => [k, .9])); o.x.stock = { alu: 7, stoff: 20, benzin: 30, gas: 0, helium: 0 };
    const h = G.migrate(o); expect(h.cash).toBe(g.cash); expect(h.x.stock.alu).toBe(7); expect(h.x.price.benzin).toBe(.9); expect(h.x.works.weberei).toBe(3); expect(h.x.stock.kupfer).toBe(0); expect(h.x.markt.ein.stoff).toBeCloseTo(D.goodPrice(h, 'stoff'));
    run(h, 1, still); expect(Number.isFinite(h.cash)).toBe(true); for (const k of GOODS) { expect(Number.isFinite(h.x.price[k.id])).toBe(true); expect(Number.isFinite(h.x.stock[k.id])).toBe(true); } expect(h.x.markt.jahr.length).toBe(12);
    const zwei = G.migrate(JSON.parse(JSON.stringify(h))); expect(zwei.x.markt).toEqual(h.x.markt);
  });
  it('die Kostentafel eines Schiffs stimmt mit der Buchhaltung überein, auch ohne Fahrtbuch aus älteren Ständen', () => {
    const g = linie(), s = g.ships[0]; for (let i = 0; i < 24 * 120; i++) { G.tick(g); still(g); fest(g, 1.2); } const buch0 = g.books.length; let tafel = 0, n = 0;
    while (g.books.length < buch0 + 7) { const m = g.books.length; G.tick(g); still(g); fest(g, 1.2); if (g.books.length > m) { const b = D.betrieb(g, s); tafel += b.materialSumme + b.personalSumme; n++; } }
    const wahr = -g.books.slice(-6).reduce((a, b) => a + b.book.gas + b.book.loehne, 0) / 6 - 18 * 30.4; expect(tafel / n / wahr).toBeGreaterThan(.88); expect(tafel / n / wahr).toBeLessThan(1.12);
    const jetzt = D.betrieb(g, s), alt = JSON.parse(JSON.stringify(g)); delete alt.ships[0].verbrauch; G.migrate(alt); const q = D.betrieb(alt, alt.ships[0]); expect(q.fahrten).toBeGreaterThan(jetzt.fahrten * .5); expect(q.fahrten).toBeLessThan(jetzt.fahrten * 2);
  });
  it('Vorteil: null bei üblichen Preisen, dann durch Preis, Werk und Lager', () => {
    const g = linie(), s = g.ships[0]; run(g, .2, still); fest(g); g.x.stock.oel = 0; const v = (x: D.Vorteil) => x.ueblich - x.kosten; for (const o of GOODS) g.x.stock[o.id] = 0; expect(v(D.betrieb(g, s).vorteil)).toBeCloseTo(0, 6);
    fest(g, 1.4); expect(v(D.betrieb(g, s).vorteil)).toBeLessThan(0); fest(g, .8); const b = D.betrieb(g, s).vorteil; expect(b.preis).toBeGreaterThan(0); expect(b.preis + b.lager + b.werk).toBeCloseTo(v(b), 6);
    fest(g); g.x.works.raffinerie = 2; expect(D.betrieb(g, s).vorteil.werk).toBeGreaterThan(0); D.einlagern(g, 'benzin', 500, 500 * D.ware('benzin').price * .5); expect(D.betrieb(g, s).vorteil.lager).toBeGreaterThan(0);
  });
  it('Werft: Die Materialliste kostet, was der Bau wirklich mehr oder weniger kostet', () => {
    const g = linie(); for (const o of GOODS) g.x.stock[o.id] = 0; const j = { design: G.starterDesign(g), techs: g.techs, done: .5, work: 1, rush: false, paid: .3 }; fest(g); const u = D.baurate(g, j, .5); fest(g, 1.3); const t = D.baurate(g, j, .5), l = D.summe(D.bauPosten(g, j)); expect((t - u) / (l.kosten - l.ueblich)).toBeCloseTo(1, 2);
    fest(g, .7); const grund = 1e5, b = D.baustoffVorteil(g, grund); expect(grund - D.bauPreis(g, grund)).toBeCloseTo(b.ueblich - b.kosten, 4);
  });
  it('Lagerliste: nur Vorhandenes, zum heutigen Preis und zum Einkaufspreis, das Wertvollste zuerst', () => {
    const g = linie(); for (const o of GOODS) g.x.stock[o.id] = 0; expect(D.lagerliste(g)).toEqual([]); fest(g); D.trade(g, 'kohle', 20); D.trade(g, 'alu', 5); fest(g, 1.5); const l = D.lagerliste(g);
    expect(l.map(p => p.id)).toEqual(['alu', 'kohle']); expect(l[0].menge).toBe(5); expect(l[0].wert / l[0].ein).toBeCloseTo(1.5, 6);
  });
});
