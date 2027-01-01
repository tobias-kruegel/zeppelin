import { describe, expect, it } from 'vitest';
import * as G from '../src/sim/game';
import * as O from '../src/sim/sonder';
import * as S from '../src/sim/spannung';
import { HOME } from '../src/sim/data';
import { schiffWahl } from '../src/ui/schiffwahl';
/** Ein Spiel mit zwei gleichen Schiffen und einer Linie nach Stuttgart, das erste fährt dort */
const spiel = () => {
  const g = G.newGame(5); g.cash = 9e5; G.orderShip(g, 1, G.starterDesign(g)); while (!g.ships.length) { G.tick(g); g.crises = []; g.x.event = null; } g.x.s.sonder.ab = 1e9; g.ports.stu = { level: 2, next: 0, ready: 0 };
  const r = G.createRoute(g, [HOME, 'stu']) as G.Route, a = g.ships[0], b: G.Ship = structuredClone(a); b.id = g.nid++; b.design.name = 'Zweite'; g.ships.push(b); for (const s of g.ships) { s.cond = 95; s.calm = 1e9; } expect(G.assign(g, a, r.id)).toBeNull(); return { g, r, a, b };
};
const auftrag = (g: G.Game, sonder = false) => { if (sonder) return O.sonderauftrag(g, 'film')!; const c: G.Charter = { id: g.nid++, kind: 'auftrag', title: 'Festzug', text: '', stops: [HOME, 'stu', HOME], needKm: 130, pay: 5000, rep: 1, until: 1e9, ship: null, step: 0, minT: .1 }; g.charters.push(c); return c; };
const wette = (g: G.Game) => { g.x.s.angebot = { art: 'uhr', name: 'die Uhr', titel: 'Probe', text: '', bild: 'ort_stu', from: HOME, to: 'stu', km: 130, bis: g.hour + 999, preis: 1, einsatz: 1, k: 1 }; return g.x.s.angebot; };
describe('Schiffe auf Linien und Aufträge', () => {
  it('ein Schiff auf einer Linie nimmt keinen Auftrag an, nach dem Abziehen schon', () => { for (const sonder of [false, true]) { const { g, r, a, b } = spiel(), c = auftrag(g, sonder); expect(G.takeCharter(g, a, c)).toBe(`Fährt auf der Linie ${r.name}.`); expect(a.charter ?? null).toBeNull(); expect(c.ship).toBeNull(); expect(G.charterProblem(g, b, c)).toBeNull(); G.assign(g, a, null); expect(G.takeCharter(g, a, c)).toBeNull(); } });
  it('passt ein Schiff ohnehin nicht, steht dieser Grund da und nicht die Linie', () => { const { g, a } = spiel(), c = auftrag(g); c.needKm = 9e4; expect(G.charterProblem(g, a, c)).toMatch(/Reichweite/); });
  it('die Auswahl nennt freie Schiffe zuerst und sperrt die auf Linien', () => { const { g, a, b } = spiel(), h = schiffWahl(g, auftrag(g)); expect(h).toMatch(new RegExp(`value="${a.id}" disabled`)); expect(h).toContain(`value="${b.id}">`); expect(h.indexOf(`value="${b.id}"`)).toBeLessThan(h.indexOf(`value="${a.id}"`)); });
  it('fahren alle passenden auf Linien, steht statt der Auswahl der Weg dorthin', () => { const { g, r, b } = spiel(), c = auftrag(g); G.assign(g, b, r.id); const h = schiffWahl(g, c); expect(h).not.toContain('<select'); expect(h).toContain('data-id="linien"'); c.needKm = 9e4; expect(schiffWahl(g, c)).toContain('<select'); });
  it('Wettfahrten nehmen nur Schiffe ohne Linie und beginnen, sobald eines frei wird', () => {
    const { g, r, a, b } = spiel(), w = wette(g); expect(S.startklar(g, w)).toEqual([b]); expect(S.alleAufLinien(g, w)).toBe(false); G.assign(g, b, r.id); expect(S.startklar(g, w)).toEqual([]); expect(S.alleAufLinien(g, w)).toBe(true);
    expect(S.rennenStarten(g)).toBeNull(); expect(g.x.s.rennen).toBeNull(); expect(w.bereit).toBe(true); G.assign(g, a, null); expect(S.rennenStarten(g)).toBeNull(); expect(g.x.s.rennen!.ship).toBe(a.id); });
  it('ein Schiff auf Expedition tritt zu keiner Wettfahrt an', () => { const { g, b } = spiel(), w = wette(g); expect(S.startklar(g, w)).toEqual([b]); g.x.exp.fahrt = { ship: b.id } as never; expect(S.startklar(g, w)).toEqual([]); });
  it('ein laufender Auftrag aus einem alten Spielstand geht zu Ende, danach fährt das Schiff wieder auf seiner Linie', () => {
    const { g: alt, r, a, b } = spiel(), c = auftrag(alt); alt.ships = [a]; void b; G.assign(alt, a, null); expect(G.takeCharter(alt, a, c)).toBeNull(); a.route = r.id; const g = G.migrate(JSON.parse(JSON.stringify(alt))), s = g.ships[0]; let n = 0; while (s.charter != null && n++ < 2000) { G.tick(g); g.crises = []; g.storms = []; g.x.event = null; s.cond = 95; }
    expect(s.charter).toBeNull(); expect(g.charters.some(x => x.id === c.id)).toBe(false); expect(s.route).toBe(r.id); const t = s.trips; for (let i = 0; i < 24 * 20; i++) { G.tick(g); g.crises = []; g.storms = []; g.x.event = null; s.cond = 95; } expect(s.trips).toBeGreaterThan(t); });
});
