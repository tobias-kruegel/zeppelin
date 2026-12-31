import { describe, expect, it } from 'vitest';
import * as D from '../src/sim/depth';
import * as G from '../src/sim/game';
import { HOME, TECHS } from '../src/sim/data';
import { abbrechen, abbruch, anteil, type Art } from '../src/sim/abbruch';
import { orderRefit } from '../src/sim/refit';
import { reparieren } from '../src/sim/gebraucht';
const tage = (g: G.Game, n: number) => { for (let i = 0; i < n * 24; i++) G.tick(g); };
const reich = (seed = 11) => { const g = G.newGame(seed); g.cash = 5e7; g.techs = TECHS.map(t => t.id); return g; };
const mitSchiff = () => { const g = reich(); G.orderShip(g, 1, G.starterDesign(g)); g.halls[0].job!.done = .9999; tage(g, 1); return { g, s: g.ships[0], h: g.halls[0] }; };
/** Bricht ab und prüft: Ein Teil kommt zurück, nie alles, und ein zweites Mal geht es nicht */
function pruefe(g: G.Game, art: Art, id: string, gezahlt?: number) {
  const x = abbruch(g, art, id)!, c = g.cash; expect(x).toBeTruthy(); if (gezahlt !== undefined) expect(x.gezahlt).toBeCloseTo(gezahlt, 0); expect(x.zurueck).toBeGreaterThan(0); expect(x.zurueck).toBeLessThan(x.gezahlt);
  expect(abbrechen(g, art, id)).toBeNull(); expect(g.cash - c).toBeCloseTo(x.zurueck, 2); expect(abbrechen(g, art, id)).toBeTruthy(); return x;
}
describe('Laufende Arbeiten abbrechen', () => {
  it('je weiter die Arbeit, desto weniger kommt zurück', () => { expect(anteil(0)).toBeCloseTo(.8); expect(anteil(.5)).toBeCloseTo(.55); expect(anteil(1)).toBeCloseTo(.3); });
  it('Schiff im Bau: Die Summe aller Raten zählt, Halle und Name werden frei', () => {
    const g = reich(), c = g.cash, d = G.starterDesign(g); G.orderShip(g, 1, d); let raten = -g.month.schiffe; for (let i = 0; i < 6 * 24; i++) { const v = g.month.schiffe; G.tick(g); if (g.month.schiffe < v) raten += v - g.month.schiffe; }
    expect(g.halls[0].job!.done).toBeGreaterThan(0); pruefe(g, 'arbeit', '1', raten); expect(g.halls[0].job).toBeNull(); expect(g.used).not.toContain(d.name); expect(g.cash).toBeLessThan(c); expect(G.orderShip(g, 1, d)).toBeNull();
  });
  it('neue Halle, Vergrößerung und Einrichtung', () => {
    const g = reich(); let c = g.cash; G.buildHall(g, 'stahl'); pruefe(g, 'halle', String(g.halls[1].id), c - g.cash); expect(g.halls.length).toBe(1);
    c = g.cash; G.halleVergroessern(g, 1); expect(g.halls[0].type).toBe('stahl'); tage(g, 3); pruefe(g, 'halle', '1'); expect(g.halls[0].type).toBe('holz'); expect(g.halls[0].ready).toBeLessThanOrEqual(g.hour); expect(G.orderShip(g, 1, G.starterDesign(g))).toBeNull();
    c = g.cash; G.halleEinrichten(g, 1, 'licht'); pruefe(g, 'hallenteil', '1:licht', c - g.cash); expect(g.halls[0].teile).toEqual([]);
  });
  it('Landeplatz, Ausbau und Anlagen', () => {
    const g = reich(); G.buildPort(g, 'mue'); pruefe(g, 'hafen', 'mue'); expect(g.ports.mue).toBeUndefined(); G.buildPort(g, HOME); pruefe(g, 'hafen', HOME); expect(g.ports[HOME].level).toBe(1); tage(g, 60); expect(g.ports[HOME].level).toBe(1); g.ports[HOME].level = 3;
    D.addBuilding(g, HOME, 'labor'); pruefe(g, 'anlage', HOME + ':labor'); expect(g.x.build[HOME]).toEqual([]); D.addBuilding(g, HOME, 'labor'); tage(g, 40); expect(D.bauStufe(g, HOME, 'labor')).toBe(1); D.anlageAusbauen(g, HOME, 'labor'); pruefe(g, 'anlage', HOME + ':labor'); tage(g, 40); expect(D.bauStufe(g, HOME, 'labor')).toBe(1);
  });
  it('Umbau lässt das Schiff, wie es war', () => {
    const { g, s, h } = mitSchiff(), alt = s.design; expect(orderRefit(g, s, { ...s.design, mods: ['erdung'] })).toBeNull(); expect(h.refit).toBeTruthy(); tage(g, 1); if (h.refit) pruefe(g, 'arbeit', '1'); expect(s.design).toBe(alt); expect(s.status).toBe('dock'); expect(h.service).toBeNull();
  });
  it('Überholung behält den Fortschritt und beginnt nicht sofort neu', () => {
    const { g, s, h } = mitSchiff(); s.cond = 20; s.overhaulAt = 55; const c = g.cash; expect(G.startService(g, s)).toBeNull(); const p = c - g.cash; tage(g, 1); const z = s.cond; expect(z).toBeGreaterThan(20); expect(z).toBeLessThan(100); pruefe(g, 'arbeit', '1', p); expect(s.cond).toBe(z); tage(g, 3); expect(h.service).toBeNull(); expect(s.status).toBe('dock');
  });
  it('Reparatur: Schäden bleiben, auch die Vormerkung lässt sich absagen', () => {
    const { g, s, h } = mitSchiff(); s.schaden = ['motor', 'gerippe']; s.cond = 50; expect(reparieren(g, s)).toBeNull(); tage(g, 1); pruefe(g, 'arbeit', '1'); expect(s.schaden.length).toBe(2); tage(g, 2); expect(h.service).toBeNull();
    G.orderShip(g, 1, G.starterDesign(g)); reparieren(g, s); expect(s.repWartet).toBe(true); expect(abbrechen(g, 'vormerkung', String(s.id))).toBeNull(); expect(s.repWartet).toBe(false);
  });
  it('Forschung: Die Hälfte der Arbeit zählt genau einmal weiter', () => {
    const g = G.newGame(2); G.research(g, 'dreieck'); g.research!.pts = 10; expect(abbrechen(g, 'forschung', 'dreieck')).toBeNull(); expect(g.research).toBeNull(); tage(g, 1); G.research(g, 'draht'); if (g.research) expect(g.research.pts).toBe(5); else G.research(g, 'dreieck'); expect(g.research!.pts).toBe(5); expect(g.x.flags.vorarbeit).toBeUndefined();
  });
  it('Auftrag: Schiff ist frei, die Ladung bringt nichts mehr, der Ruf sinkt', () => {
    const { g, s } = mitSchiff(); g.rep = 30; g.charters = [{ id: 77, kind: 'auftrag', title: 'Probe', text: '', stops: [HOME, 'mue', HOME], needKm: 10, pay: 5000, rep: 2, until: 1e9, ship: null, step: 0, minT: 0 }]; expect(G.takeCharter(g, s, g.charters[0])).toBeNull(); s.load.freight = 2; expect(abbrechen(g, 'auftrag', '77')).toBeNull(); expect(s.charter).toBeNull(); expect(s.load.freight).toBe(0); expect(g.rep).toBeCloseTo(28); expect(g.charters.length).toBe(0);
  });
  it('Bauten aus älteren Spielständen: Preis wird geschätzt, die alte Halle geht nie verloren', () => {
    const g = reich(); G.halleVergroessern(g, 1); G.buildHall(g, 'gross'); G.buildPort(g, 'mue'); for (const h of g.halls) delete h.bau; delete g.ports.mue.gezahlt; const m = G.migrate(JSON.parse(JSON.stringify(g)));
    pruefe(m, 'halle', '1'); expect(m.halls[0].type).toBe('holz'); pruefe(m, 'halle', String(m.halls[1].id)); expect(m.halls.length).toBe(1); pruefe(m, 'hafen', 'mue');
    const o = G.migrate(JSON.parse(JSON.stringify(g))); o.notes = []; expect(abbruch(o, 'halle', '1')).toBeNull();
  });
});
