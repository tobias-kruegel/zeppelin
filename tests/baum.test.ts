import { describe, expect, it } from 'vitest';
import * as G from '../src/sim/game';
import * as D from '../src/sim/depth';
import { EFF, IM_SCHIFF, MASTERS, MEISTER_PREIS, SKILLS, STUFEN, faktor, marken, stufeVon, xpFuer, type Eff } from '../src/sim/baum';
import { TECHS, tech } from '../src/sim/data';
import { specs } from '../src/sim/design';
import { refitTechs, retrofits } from '../src/sim/refit';
import { FACTS } from '../src/ui/facts';
import { BRINGT, nutzenVon } from '../src/ui/nutzen';
import { KNOTEN, lageFehlt } from '../src/ui/baumlage';
const mit = (n: number) => { const g = G.newGame(3); g.x.xp = xpFuer(n); return g; };
const schiff = (g: G.Game) => { g.cash = 5e6; G.orderShip(g, 1, G.starterDesign(g)); while (!g.ships.length) { G.tick(g); g.x.event = null; } const s = g.ships[0]; g.ports.mue = { level: 1, next: 0, ready: 0 }; return s; };
describe('Fähigkeitenbaum', () => {
  it('alle Vorarbeiten gibt es, nichts hängt im Kreis, jede Technik hat Text und Erklärung', () => {
    expect(TECHS.length).toBe(71); expect(new Set([...TECHS, ...SKILLS, ...MASTERS].map(x => x.id)).size).toBe(71 + 28 + 14); const own = new Set<string>(); for (let i = 0; i < 20; i++) for (const t of TECHS) if (t.req.every(r => own.has(r))) own.add(t.id); expect(own.size).toBe(71);
    for (const t of TECHS) { expect(t.text.length).toBeGreaterThan(8); expect(FACTS[t.id]?.length, t.id).toBeGreaterThan(20); for (const r of t.req) expect(tech(r).year, t.id + ' vor ' + r).toBeLessThanOrEqual(t.year); } for (const s of SKILLS) expect(tech(s.at).branch).toBe(s.branch);
  });
  it('jede Wirkung verändert messbar das Spiel', () => {
    const an = (e: Eff) => { const t = TECHS.find(t => t.eff?.[e]), s = SKILLS.find(s => s.eff[e]), m = MASTERS.find(m => m.eff[e]); return (t || s || m)!; };
    // Jeder Messwert läuft einmal ohne und einmal mit der Fähigkeit durch dieselbe Regel
    const mess: Record<Exclude<Eff, 'zelle'>, (g: G.Game, s: G.Ship) => number> = {
      gerippe: (g, s) => specs(s.design, G.buildTechs(g)).parts.frame, widerstand: (g, s) => specs(s.design, G.buildTechs(g)).kmh, schraube: (g, s) => specs(s.design, G.buildTechs(g)).kmh, auftrieb: (g, s) => specs(s.design, G.buildTechs(g)).lift, festigkeit: (g, s) => specs(s.design, G.buildTechs(g)).strength, reichweite: (g, s) => specs(s.design, G.buildTechs(g)).range,
      preis: g => G.shipCostK(g), bau: g => { const h = g.halls[0]; g.cash = 5e6; G.orderShip(g, 1, G.starterDesign(g)); for (let i = 0; i < 72; i++) G.tick(g); return h.job!.done; }, verschleiss: (g, s) => D.wearK(g, s), schaden: (g, s) => D.damageK(g, s, 'motor'), sturm: (g, s) => D.damageK(g, s, 'sturm'), brand: (g, s) => D.fireRisk(g, s, 1), verbrauch: (g, s) => D.fuelK(g, s), fahrgeld: (g, s) => D.fareK(g, s), postgeld: (g, s) => D.mailK(g, s), fracht: (g, s) => D.freightK(g, s), abfertigung: (g, s) => D.turnK(g, s),
      heimat: (g, s) => { s.status = 'fahrt'; s.from = 'mue'; s.to = 'fri'; s.km = 100; s.done = 1e4; for (let i = 0; i < 24 && s.status === 'fahrt'; i++) G.tick(g); return s.wait; }, ermuedung: (g, s) => { s.captain.tired = 10; D.tire(g, s); return s.captain.tired; }, lernen: (g, s) => { s.captain.skill = 20; D.learn(g, s.captain, 5); return s.captain.skill; }, zwischenfall: g => G.K(g, 'zwischenfall'), tempo: (g, s) => D.speedK(g, s), nachfrage: g => D.demandK(g, 'fri', 'mue').pax, unterhalt: (g, s) => G.shipUpkeep(g, s),
      gas: (g, s) => fuellen(g, s, 'H2'), helium: (g, s) => fuellen(g, s, 'He'), hallen: g => G.hallCost(g, { cost: 1e5 }), hafen: g => G.portCost(g, { cost: 1e5 }) + D.buildCost(g, 'gasthalle'), ueberholung: (g, s) => { s.cond = 20; G.startService(g, s); for (let i = 0; i < 48; i++) G.tick(g); return s.cond; }, forschung: g => G.tempo(g, 'dreieck'), ruhm: (g, s) => { g.rep = 10; s.status = 'fahrt'; s.from = 'fri'; s.to = 'mue'; s.load.pax = 9; s.km = 100; s.done = 1e4; while (s.status === 'fahrt') G.tick(g); return g.rep; }, vertrauen: g => { g.x.trust = 30; D.depthDay(g); return g.x.trust; }, flugzeug: g => { g.hour = 24 * 365 * 50; return G.planeFactor(g, 1000, false); },
    };
    const fuellen = (g: G.Game, s: G.Ship, gas: 'H2' | 'He') => { s.design = { ...s.design, gas }; s.status = 'dock'; s.at = 'fri'; g.cash = 0; const r = G.createRoute(g, ['fri', 'mue']) as G.Route; r.wait = { 'fri>mue': { pax: 99, mail: 0, freight: 0 } }; s.route = r.id; s.leg = 0; s.wait = 0; const a = g.month.gas; for (let i = 0; i < 48 && s.status === 'dock'; i++) G.tick(g); return g.month.gas - a; };
    for (const e of Object.keys(mess) as (keyof typeof mess)[]) { const x = an(e), eff = 'eff' in x ? x.eff![e]! : 0; const lauf = (mitF: boolean) => { const g = G.newGame(9), s = schiff(g); g.crises = []; g.storms = []; if (mitF) { if (TECHS.some(t => t.id === x.id)) g.techs.push(x.id); else { g.x.skills[x.id] = 1; g.x.skillsN++; } } return mess[e](g, s); }; const a = lauf(false), b = lauf(true); expect(Number.isFinite(b), e).toBe(true); expect(Math.abs(b - a), `${e} über ${x.id} (${eff})`).toBeGreaterThan(1e-7); }
    for (const x of [...TECHS.map(t => t.eff ?? {}), ...SKILLS.map(s => s.eff), ...MASTERS.map(m => m.eff)]) for (const k of Object.keys(x)) expect(EFF[k as Eff]).toBeTruthy();
    expect([...IM_SCHIFF].length).toBe(7);
  }, 60000);
  it('Erfahrung bringt Stufen und Patente, Verfeinerungen haben drei Stufen', () => {
    for (let n = 0; n < 90; n++) expect(stufeVon(xpFuer(n))).toBe(n); const g = mit(2); g.x.xp--; expect(G.patente(g)).toBe(1); G.erfahrung(g, 5); expect(G.patente(g)).toBe(2); expect(g.notes[0].text).toContain('Stufe 2');
    expect(G.lernen(g, 'v_loch')).toBe('Erst: Dreiecksträger.'); g.techs.push('dreieck'); expect(G.lernen(g, 'v_loch')).toBeNull(); expect(G.lernen(g, 'v_loch')).toBeNull(); expect(G.lernen(g, 'v_loch')).toBe('Dafür fehlt ein Patent.'); g.x.xp = xpFuer(9); expect(G.lernen(g, 'v_loch')).toBeNull(); expect(G.rang(g, 'v_loch')).toBe(STUFEN); expect(G.lernen(g, 'v_loch')).toBe('Ganz ausgebaut.');
    expect(faktor(marken(g.x.skills), 'gerippe')).toBeCloseTo(.98 ** 3, 6);
  });
  it('von zwei Meisterschaften geht nur eine, und Umlernen gibt alles zurück', () => {
    const g = mit(40); expect(G.lernen(g, 'm_feder')).toContain('Nötig sind'); g.techs.push('dreieck', 'dural', 'kiel', 'niet', 'ringe'); for (const id of ['v_loch', 'v_loch', 'v_loch', 'v_spanten']) expect(G.lernen(g, id)).toBeNull(); const p = G.patente(g); expect(G.lernen(g, 'm_feder')).toBeNull(); expect(G.patente(g)).toBe(p - MEISTER_PREIS); expect(G.lernen(g, 'm_fels')).toContain('Federleicht');
    const c = g.cash, k = G.umlernPreis(g); expect(k).toBeGreaterThan(0); expect(G.umlernen(g)).toBeNull(); expect(g.cash).toBeCloseTo(c - k); expect(G.patente(g)).toBe(40); expect(G.lernen(g, 'm_fels')).toContain('Nötig sind');
  });
  it('Fähigkeiten im Schiff kommen mit Neubau oder Umbau, nicht von selbst', () => {
    const g = mit(30), s = schiff(g), v = G.shipSpecs(s).kmh; g.techs.push('gondeln', 'lack', 'dreieck'); for (const id of ['v_naht', 'v_naht', 'v_loch']) expect(G.lernen(g, id)).toBeNull(); expect(G.shipSpecs(s).kmh).toBe(v); const T = refitTechs(g, s); expect(T).toContain('v_naht#2'); expect(T).not.toContain('v_loch'); expect(specs(s.design, T).kmh).toBeGreaterThan(v); expect(retrofits(g, s)).toContain('Verfeinerungen der Werft');
  });
  it('alte Spielstände bekommen Erfahrung für ihre Leistungen', () => { const g: any = G.newGame(5); schiff(g); g.stats.trips = 3000; g.stats.pax = 20000; g.goalsDone = ['a', 'b']; delete g.x.xp; delete g.x.skills; delete g.x.skillsN; const h = G.migrate(JSON.parse(JSON.stringify(g))); expect(G.stufe(h)).toBeGreaterThan(2); expect(G.patente(h)).toBe(G.stufe(h)); G.tick(h); const x = h.x.xp; expect(G.migrate(JSON.parse(JSON.stringify(h))).x.xp).toBe(x); });
});
describe('Nutzen im Technikbaum', () => {
  it('jede Technik, Verfeinerung und Meisterschaft sagt, was sie bringt', () => {
    for (const x of [...TECHS, ...SKILLS, ...MASTERS]) { const n = nutzenVon(x.id); expect(n.text.length, x.id).toBeGreaterThan(30); expect(n.text, x.id).not.toMatch(/undefined/); }
    for (const t of TECHS) if (!t.eff) expect(BRINGT[t.id], t.id).toBeTruthy(); for (const id of Object.keys(BRINGT)) expect(tech(id), id).toBeTruthy();
  });
  it('was im Schiff steckt, nennt den Umbau, alles andere nicht', () => { expect(nutzenVon('v_naht').wann).toMatch(/Umbau/); expect(nutzenVon('blaugas').wann).toMatch(/Umbau/); for (const id of ['dreieck', 'kiel', 'schweiss', 'v_loch', 'v_spanten', 'm_feder']) expect(nutzenVon(id).wann, id).toMatch(/ilt nur für neue Schiffe/); expect(nutzenVon('v_wachplan').wann).toBe(''); expect(nutzenVon('v_wachplan').text).toMatch(/ermüden/); expect(nutzenVon('lack').wann).toMatch(/^Luftwiderstand:/); });
});
describe('Lage im Technikbaum', () => {
  it('jede Technik hat ein eigenes Feld, Vorarbeiten im selben Ast stehen links davon', () => {
    expect(lageFehlt()).toEqual([]); const voll = KNOTEN.filter(k => k.art !== 'fein').map(k => `${k.branch} ${k.spalte} ${k.reihe}`); expect(new Set(voll).size).toBe(voll.length);
    const k = new Map(KNOTEN.map(k => [k.id, k])); for (const t of TECHS) for (const r of t.req) if (tech(r).branch === t.branch) expect(k.get(r)!.spalte, `${r} vor ${t.id}`).toBeLessThan(k.get(t.id)!.spalte);
  });
});
