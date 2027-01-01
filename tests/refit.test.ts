import { describe, expect, it, vi } from 'vitest';
vi.hoisted(() => { (globalThis as { addEventListener?: unknown }).addEventListener ??= () => {}; });
import * as G from '../src/sim/game';
import { balance, specs, type Design } from '../src/sim/design';
import { maxLength, motorPreis, orderRefit, quote, refitTechs, umladen } from '../src/sim/refit';
import { openRefit, refitInput, refitState } from '../src/ui/refit';
const quiet = (g: G.Game) => { G.tick(g); g.x.event = null; g.crises = []; g.storms = []; };
const start = () => { const g = G.newGame(11); g.cash = 5e6; G.orderShip(g, 1, G.starterDesign(g)); while (!g.ships.length) quiet(g); for (const c of ['stu', 'mue']) g.ports[c] = { level: 1, next: 0, ready: 0 }; return g; };
const better = (g: G.Game, s: G.Ship): Design => { g.techs.push('m85'); return balance({ ...s.design, engine: 'e85', engines: 3, mods: ['erdung'] }, refitTechs(g, s), 400); };
describe('Umbau in der Werft', () => {
  it('stärkere Motoren machen das Schiff schneller, kosten Geld und belegen die Halle', () => {
    const g = start(), s = g.ships[0], v = G.shipSpecs(s).kmh, d = better(g, s), q = quote(g, s, d), c = g.cash; expect(q.problems).toEqual([]); expect(q.cost).toBeGreaterThan(1000); expect(q.cost).toBeLessThan(specs(d, g.techs).cost);
    expect(orderRefit(g, s, d)).toBeNull(); expect(s.status).toBe('werft'); expect(g.cash).toBeCloseTo(c - q.cost, 0); expect(G.orderShip(g, 1, G.starterDesign(g))).toBe('Die Halle ist belegt.');
    let n = 0; while (s.status === 'werft' && n++ < 24 * 400) quiet(g); expect(s.design.engines).toBe(3); expect(s.design.mods).toContain('erdung'); expect(G.shipSpecs(s).kmh).toBeGreaterThan(v); expect(s.cond).toBe(100); expect(g.halls[0].service).toBeNull();
  });
  it('ein Schiff auf Linie kommt zum Umbau heim und fährt danach weiter', () => {
    const g = start(), s = g.ships[0], r = G.createRoute(g, ['stu', 'mue']) as G.Route; expect(G.assign(g, s, r.id)).toBeNull(); let n = 0; while ((s.status !== 'fahrt' || s.from === 'fri') && n++ < 24 * 200) quiet(g); expect(s.status).toBe('fahrt');
    expect(orderRefit(g, s, better(g, s))).toBeNull(); expect(s.plan).toBeTruthy(); n = 0; while (s.design.engines !== 3 && n++ < 24 * 500) quiet(g); expect(s.design.engines).toBe(3); expect(s.route).toBe(r.id); const t = s.trips; for (let i = 0; i < 24 * 40; i++) quiet(g); expect(s.trips).toBeGreaterThan(t);
  });
  it('Grenzen: nichts geändert, zu lang, zu teuer', () => {
    const g = start(), s = g.ships[0]; expect(quote(g, s, s.design).problems[0]).toBe('Noch nichts geändert.'); expect(quote(g, s, { ...s.design, L: maxLength(g, s) + 10 }).problems.length).toBeGreaterThan(0); expect(quote(g, s, { ...s.design, D: s.design.D + 1 }).problems.length).toBeGreaterThan(0); const d = better(g, s); g.cash = 10; expect(orderRefit(g, s, d)).toMatch(/Geld/); expect(s.status).toBe('dock');
  });
  it('neue Technik kommt nur auf Wunsch mit, sonst reicht das Geld für den gewählten Motor', () => {
    const g = start(), s = g.ships[0]; g.techs.push('m85', 'haut', 'gelatine', 'leitwerk', 'lack'); s.design = { ...s.design, engine: 'e85', pax: 6 }; const d = umladen(s.design, { ...s.design, engine: 'e30' }, s.techs), mit = quote(g, s, d), ohne = quote(g, s, d, false), alt = [...s.techs];
    expect(ohne.problems).toEqual([]); expect(mit.cost).toBeGreaterThan(ohne.cost + 10000); expect(ohne.items.some(i => i[0].startsWith('Neue Technik'))).toBe(false); expect(ohne.items[0][1]).toBe(motorPreis(g, s.design, d, specs(d).V)); expect(quote(g, s, s.design, false).items).toEqual([]);
    g.cash = ohne.cost + 1; expect(orderRefit(g, s, d)).toMatch(/Geld/); expect(orderRefit(g, s, d, false)).toBeNull(); expect(s.status).toBe('werft'); expect(g.cash).toBeCloseTo(1, 0); g.cash = 1e6; let n = 0; while (s.status === 'werft' && n++ < 24 * 400) quiet(g); expect(s.design.engine).toBe('e30'); expect(s.techs).toEqual(alt);
  });
  it('ein vorgemerkter Umbau behält die Wahl, alte Vormerkungen rüsten nach', () => {
    for (const mit of [false, true]) { const g = start(), s = g.ships[0]; g.techs.push('haut'); g.halls[0].service = 99; const d = { ...s.design, mods: ['erdung'], pax: 1 }; expect(orderRefit(g, s, d, mit)).toBeNull(); expect(s.plan).toBeTruthy(); expect(!!s.planOhneTechnik).toBe(!mit); g.halls[0].service = null; let n = 0; while ((s.plan || s.status === 'werft') && n++ < 24 * 400) quiet(g); expect(s.design.mods).toEqual(['erdung']); expect(s.techs.includes('haut')).toBe(mit); }
  });
  describe('Beladung beim Umwählen', () => {
    const feld = (k: string, v: string | number, o: object = {}) => ({ dataset: k === 'target' ? {} : { [k.startsWith('mod:') ? 'rmod' : 'r']: k.replace('mod:', '') }, value: String(v), hasAttribute: (a: string) => k === 'target' && a === 'data-rtarget', ...o }) as unknown as HTMLInputElement;
    const offen = (x: Partial<Design> = {}) => { const g = start(), s = g.ships[0]; g.techs.push('m85', 'm145', 'post', 'fracht', 'haut'); Object.assign(s.design, { engine: 'e30', pax: 11, mail: 0, freight: 0 }, x); openRefit(g, s.id); return { g, s, w: (k: string, v: string | number, o?: object) => refitInput(g, feld(k, v, o)) }; };
    it('zurück zum alten Motor bringt genau die alte Beladung und kostet nichts', () => {
      const { g, s, w } = offen({ mods: [] }), alt = { ...s.design }; for (const e of ['e85', 'e145', 'e15', 'e85', 'e30']) w('engine', e); expect(refitState.d).toEqual(alt); w('engines', 4); w('engines', alt.engines); expect(refitState.d).toEqual(alt);
      const ohne = quote(g, s, alt); expect(quote(g, s, refitState.d!)).toEqual(ohne);
    });
    it('der Weg spielt keine Rolle, auch nicht bei Länge, Gas, Raum, Ziel und Einbauten', () => {
      const { s, w } = offen({ mail: .3 }), alt = { ...s.design }, t = refitState.target; w('engine', 'e145'); w('engine', 'e85'); const ueber = { ...refitState.d! }; w('engine', 'e30'); w('engine', 'e85'); expect(refitState.d).toEqual(ueber); w('engine', 'e30');
      w('gas', 'He'); w('gas', alt.gas); w('cabin', 'salon'); w('cabin', alt.cabin); w('L', alt.L + 8); w('L', alt.L); w('target', t + 400); w('target', t); w('mod:erdung', '', { checked: true }); w('mod:erdung', '', { checked: false }); expect({ ...refitState.d!, mods: [] }).toEqual({ ...alt, mods: [] });
    });
    it('ein stärkerer Motor hält die Reichweite, lädt keine Post dazu und bleibt tragbar', () => {
      const { g, s, w } = offen(), T = refitTechs(g, s), a = specs(s.design, T); w('engine', 'e85'); const d = refitState.d!, b = specs(d, T); expect(b.kmh).toBeGreaterThan(a.kmh); expect(b.range).toBeGreaterThanOrEqual(a.range - 1); expect(b.reserve).toBeGreaterThanOrEqual(0); expect(d.mail + d.freight).toBe(0); expect(d.pax).toBeLessThanOrEqual(11); expect(d.pax).toBeGreaterThan(0);
    });
    it('selbst eingestellte Plätze gelten als neuer Ausgangsstand, Verlängern bringt Plätze', () => {
      const { g, s, w } = offen(), T = refitTechs(g, s); w('pax', 5); w('engine', 'e85'); w('engine', 'e30'); expect(refitState.d!.pax).toBe(5); const d = { ...s.design, L: s.design.L + 15 }; expect(umladen(s.design, d, T).pax).toBeGreaterThan(s.design.pax);
    });
    it('Zusatztanks erhöhen die Reichweite', () => { const { g, s, w } = offen(), T = refitTechs(g, s), r = specs(s.design, T).range; w('mod:tanks', '', { checked: true }); expect(specs(refitState.d!, T).range).toBeGreaterThan(r * 1.1); });
  });
  it('Verkauf während des Umbaus gibt die Halle frei, Spielstand bleibt ladbar', () => {
    const g = start(), s = g.ships[0]; orderRefit(g, s, better(g, s)); const h = G.migrate(JSON.parse(JSON.stringify(g))); quiet(h); expect(h.halls[0].refit!.ship).toBe(s.id); G.sellShip(g, s); expect(G.orderShip(g, 1, G.starterDesign(g))).toBeNull(); for (let i = 0; i < 48; i++) quiet(g); expect(g.halls[0].job!.done).toBeGreaterThan(0);
  });
});
