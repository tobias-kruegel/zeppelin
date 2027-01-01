import { describe, expect, it } from 'vitest';
import * as W from '../src/sim/durchgang';
import * as G from '../src/sim/game';
import * as R from '../src/sim/rundkurs';
const RUND = ['wie', 'mue', 'mai', 'wie'];
const still = (g: G.Game) => { G.tick(g); g.crises = []; g.storms = []; g.x.event = null; }, ruhe = (g: G.Game, bis: () => boolean, max = 6000) => { let n = 0; while (!bis() && n++ < max) still(g); expect(bis()).toBe(true); };
function spiel(stops = RUND) {
  const g = G.newGame(5); g.cash = 5e6; for (const c of ['wie', 'mue', 'mai', 'stu', 'zue']) g.ports[c] = { level: 4, next: 0, ready: 0 };
  G.orderShip(g, 1, G.starterDesign(g)); ruhe(g, () => g.ships.length > 0, 24 * 900); const s = g.ships[0]; s.design = { ...s.design, pax: 20, cabin: 'kabine' }; G.shipSpecs(s).range = 3000;
  const r = G.createRoute(g, stops) as G.Route; expect(G.assign(g, s, r.id)).toBe(null); Object.assign(s, { at: stops[0], wait: 0, overhaulAt: 0, late: 0 }); return { g, s, r };
}
/** Die nächsten n Orte, an denen das Schiff ankommt */
function folge(g: G.Game, s: G.Ship, n: number) { const l: string[] = []; while (l.length < n) { const t = s.trips; ruhe(g, () => s.trips > t); s.overhaulAt = 0; s.cond = 95; l.push(s.at); } return l; }
const warten = (r: G.Route, w: Record<string, number>) => { r.wait = {}; for (const [k, pax] of Object.entries(w)) r.wait[k] = { pax, mail: 0, freight: 0 }; };
describe('Rundkurse', () => {
  it('ab drei Orten mit dem Start am Ende ist es ein Rundkurs', () => {
    expect(R.istRund(RUND)).toBe(true); for (const l of [['wie', 'mue'], ['wie', 'mue', 'wie'], ['wie', 'mue', 'mai'], []]) expect(R.istRund(l)).toBe(false);
    expect(R.strecken(RUND).map(x => x.join('>'))).toEqual(['wie>mue', 'mue>mai', 'mai>wie']); expect(R.strecken(['wie', 'mue', 'wie']).length).toBe(2);
  });
  it('das Schiff fährt im Kreis, eine gewöhnliche Linie kehrt um', () => {
    const a = spiel(); expect(folge(a.g, a.s, 7)).toEqual(['mue', 'mai', 'wie', 'mue', 'mai', 'wie', 'mue']); const b = spiel(['wie', 'mue', 'mai']); expect(folge(b.g, b.s, 5)).toEqual(['mue', 'mai', 'mue', 'wie', 'mue']);
  });
  it('Gäste fahren über den Start hinweg mit und zahlen den Direktpreis', () => {
    const { g, s, r } = spiel(['wie', 'mue', 'zue', 'mai', 'wie']); Object.assign(s, { at: 'mai', leg: 3 }); warten(r, { 'mai>mue': 8 }); ruhe(g, () => s.status === 'fahrt'); expect(s.to).toBe('wie'); expect(s.gaeste).toMatchObject([{ von: 'mai', nach: 'mue', n: 8 }]);
    ruhe(g, () => s.status === 'dock'); expect(s.at).toBe('wie'); expect(s.load.pax).toBe(8); r.wait = {}; const e = s.earned; s.late = 0; ruhe(g, () => { if (s.status === 'dock') { s.late = 48; r.wait = {}; } return s.at === 'mue'; });
    expect(s.gaeste!.some(x => x.von === 'mai')).toBe(false); const voll = G.legIncome(g, s, 'mai', 'mue', 1, { pax: 8, mail: 0, freight: 0 }); expect([1, .8].some(k => Math.abs(s.earned - e - voll * k) < 1)).toBe(true);
  });
  it('täglich warten nur Gäste in Fahrtrichtung, keiner will die lange Runde', () => {
    const { g, r } = spiel(); g.ships = []; r.wait = {}; still(g); while (g.hour % 24) still(g); for (const k of ['wie>mue', 'mue>mai', 'mai>wie', 'wie>mai']) expect(r.wait[k].pax).toBeGreaterThan(0); for (const k of ['mue>wie', 'mai>mue']) expect(r.wait[k]?.pax ?? 0).toBe(0);
  });
  it('doppelt genannte Strecken bringen keine doppelten Gäste', () => {
    const w = (l: string[]) => { const { g, r } = spiel(l); g.ships = []; while (g.hour % 24 !== 23) still(g); r.wait = {}; still(g); return r.wait['wie>mue'].pax; }; expect(w(['wie', 'mue', 'wie'])).toBeCloseTo(w(['wie', 'mue']), 6);
  });
  it('aus einer Linie wird ein Rundkurs und zurück, das Schiff bleibt dabei', () => {
    const { g, s, r } = spiel(['wie', 'mue', 'mai']); folge(g, s, 3); expect([s.at, s.dir]).toEqual(['mue', -1]); expect(G.changeRoute(g, r.id, RUND)).toEqual({ weg: [] }); expect(s.route).toBe(r.id); expect(folge(g, s, 3)).toEqual(['mai', 'wie', 'mue']);
    expect(r.name).toMatch(/^Wien.*Wien$/); folge(g, s, 2); expect(s.at).toBe('wie'); G.changeRoute(g, r.id, ['wie', 'mue', 'mai']); expect(folge(g, s, 3)).toEqual(['mue', 'mai', 'mue']);
  });
  it('alte Spielstände mit dem Start am Ende fahren ab dem nächsten Halt im Kreis', () => { const { g, s } = spiel(); Object.assign(s, { at: 'mai', leg: 2, dir: -1 }); expect(folge(G.migrate(g), s, 2)).toEqual(['wie', 'mue']); });
  it('auch die Rückfahrt zum Start muss das Schiff schaffen', () => { const { g, s, r } = spiel(['wie', 'mue', 'mai']); G.shipSpecs(s).range = 400; expect(G.routeProblem(g, s, r)).toBe(null); expect(G.routeProblem(g, s, { ...r, stops: RUND })).toMatch(/Mailand–Wien/); });
  it('die Schätzung liegt nahe an dem, was ein Schiff wirklich einfährt', () => { const { g, s, r } = spiel(), n = G.tripEstimate(g, s, r), p = G.tripEstimate(g, s, { ...r, stops: RUND.slice(0, 3) }); expect(n).toBeGreaterThan(0); expect(n / p).toBeGreaterThan(.5); expect(n / p).toBeLessThan(2.5); });
  it('Gäste an Bord und ihre Summe stimmen über viele Runden überein', () => { const { g, s } = spiel(); for (let i = 0; i < 24 * 60; i++) { still(g); expect(s.load.pax).toBe((s.gaeste ?? []).reduce((a, x) => a + x.n, 0)); } expect(W.anBord(g, s).every(x => x.n > 0)).toBe(true); });
  it('beim Bearbeiten bleibt der Kreis geschlossen', () => {
    expect(R.mitHalt(['wie', 'mue', 'mai'], 'wie')).toEqual(RUND); expect(R.mitHalt(RUND, 'zue')).toEqual(['wie', 'mue', 'mai', 'zue', 'wie']); expect(R.mitHalt(RUND, 'wie')).toEqual(RUND); expect(R.mitHalt(['wie'], 'wie')).toEqual(['wie']);
    expect(R.ohneHalt(RUND, 3)).toEqual(['wie', 'mue', 'mai']); expect(R.ohneHalt(['wie', 'mue', 'mai', 'zue', 'wie'], 0)).toEqual(['mue', 'mai', 'zue', 'mue']); expect(R.ohneHalt(RUND, 1)).toEqual(['wie', 'mai']);
    expect(R.nachVorn(RUND, 1)).toEqual(['mue', 'wie', 'mai', 'mue']); expect(R.nachVorn(RUND, 2)).toEqual(['wie', 'mai', 'mue', 'wie']); expect(R.nachVorn(RUND, 3)).toEqual(RUND);
  });
});
