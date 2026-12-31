import { describe, expect, it } from 'vitest';
import * as G from '../src/sim/game';
import * as I from '../src/sim/ingenieure';
import { TECHS } from '../src/sim/data';
import { EFF, IM_SCHIFF } from '../src/sim/baum';
const tage = (g: G.Game, n: number) => { for (let i = 0; i < n * 24; i++) G.tick(g); };
const person = (g: G.Game, gaben: string[], fach: I.Ingenieur['fach'] = 'Gas', koennen = 40): I.Ingenieur => ({ id: 900 + g.x.buero.leute.length, name: 'Probe', fach, koennen, gaben, gehalt: 24, born: 1870 });
describe('Zeichenbüro', () => {
  it('jedes Fach hat Fähigkeiten, und alle Wirkungen gelten sofort', () => {
    for (const f of Object.keys(I.FACH)) expect(I.GABEN.filter(x => x.fach === f).length).toBeGreaterThan(1);
    for (const x of I.GABEN) for (const e of Object.keys(x.eff ?? {})) { expect(EFF).toHaveProperty(e); expect(IM_SCHIFF).not.toContain(e); }
    expect(new Set(I.GABEN.map(x => x.id)).size).toBe(I.GABEN.length);
  });
  it('drei Bewerbungen aus drei Fächern, anheuern kostet Geld und einen Platz', () => {
    const g = G.newGame(3), b = g.x.buero; expect(new Set(b.bewerber.map(i => i.fach)).size).toBe(3);
    const c = g.cash, i = b.bewerber[0], p = I.handgeld(g, i); expect(I.anheuern(g, i.id)).toBeNull(); expect(g.cash).toBe(c - p); expect(I.anheuern(g, b.bewerber[0].id)).toBeNull(); expect(I.anheuern(g, b.bewerber[0].id)).toContain('Platz');
    expect(I.entlassen(g, i.id)).toBeNull(); expect(b.bewerber).toContain(i);
  });
  it('Fachleute forschen im eigenen Gebiet schneller, Fähigkeiten wirken im Betrieb', () => {
    const g = G.newGame(4), t = TECHS.find(t => t.branch === 'Gas')!, u = TECHS.find(t => t.branch === 'Form')!, a = G.tempo(g, t.id), gas = G.K(g, 'gas'); g.x.buero.leute.push(person(g, ['dichtkunst']));
    expect(G.tempo(g, t.id)).toBeCloseTo(a + 4.5); expect(G.tempo(g, u.id)).toBeCloseTo(a + 3); expect(G.K(g, 'gas')).toBeCloseTo(gas * .88); g.x.buero.leute = []; expect(G.K(g, 'gas')).toBeCloseTo(gas);
  });
  it('gebucht wird genau, was angezeigt wird, und die Forschung zählt mit', () => {
    const g = G.newGame(5); g.x.buero.leute.push(person(g, [])); const t = TECHS.filter(t => G.techOpen(g, t.id)).sort((x, y) => y.cost - x.cost)[0]; G.research(g, t.id); const k = I.tageskosten(g).summe, m = g.month.forschung; expect(k).toBeCloseTo((3 * 9 + 24) * G.wages(g));
    tage(g, 1); expect(m - g.month.forschung).toBeCloseTo(k, 0); expect(g.research!.kosten).toBeCloseTo(k, 0);
  });
  it('Können wächst nur mit Forschung, nach zwei Monaten kommen neue Bewerbungen', () => {
    const g = G.newGame(6), i = person(g, []); g.x.buero.leute.push(i); const n = g.x.buero.bewerber[0].id; tage(g, 61); expect(i.koennen).toBe(40); expect(g.x.buero.bewerber[0].id).toBeGreaterThan(n); G.research(g, 'dreieck'); tage(g, 5); expect(i.koennen).toBeGreaterThan(40);
  });
  it('ein Spielstand ohne Zeichenbüro behält seine Leute und bekommt Bewerbungen', () => {
    const g = JSON.parse(JSON.stringify(G.newGame(7))); delete g.x.buero; g.engineers = 9; const m = G.migrate(g); expect(m.engineers).toBe(9); expect(m.x.buero.leute).toEqual([]); expect(m.x.buero.bewerber.length).toBe(3); expect(I.tageskosten(m).summe).toBeCloseTo(81 * G.wages(m));
  });
});
