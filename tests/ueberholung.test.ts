import { describe, expect, it } from 'vitest';
import * as G from '../src/sim/game';
import { HOME, TECHS } from '../src/sim/data';
import { anstehend, ueberholen, ueberholungAbsagen } from '../src/sim/ueberholung';
const stunde = (g: G.Game) => { G.tick(g); g.crises = []; g.storms = []; g.x.event = null; };
/** Ein Schiff auf der Linie nach München, gerade auf dem Hinweg */
function unterwegs() {
  const g = G.newGame(11); g.cash = 5e7; g.techs = TECHS.map(t => t.id); G.orderShip(g, 1, G.starterDesign(g)); g.halls[0].job!.done = .9999; while (!g.ships.length) stunde(g);
  const s = g.ships[0]; g.ports.mue = { level: 3, next: 0, ready: 0 }; const r = G.createRoute(g, [HOME, 'mue']) as G.Route; expect(G.assign(g, s, r.id)).toBeNull();
  for (let i = 0; i < 2000 && !(s.status === 'fahrt' && s.to === 'mue'); i++) stunde(g); expect(s.to).toBe('mue'); s.cond = 78; return { g, s, r, h: g.halls[0] };
}
const belegen = (g: G.Game) => { expect(G.orderShip(g, 1, G.starterDesign(g))).toBeNull(); g.halls[0].job!.work = 1e9; };
/** Läuft n Tage und zählt Fahrten nach Hause und die davon ohne Gäste */
function tage(g: G.Game, s: G.Ship, n: number) { let a = s.status, heim = 0, leer = 0; for (let i = 0; i < n * 24; i++) { stunde(g); if (s.status !== a) { a = s.status; if (a === 'fahrt' && s.to === HOME) { heim++; if (!s.load.pax) leer++; } } } return { heim, leer }; }
describe('Überholung vormerken', () => {
  it('freie Halle: nach der Landung heim, in die Halle und wieder auf die Linie', () => {
    const { g, s, r, h } = unterwegs(), schwelle = s.overhaulAt; expect(ueberholen(g, s)).toBeNull(); expect(s.overhaulAt).toBe(schwelle); expect(anstehend(g, s)).toMatchObject({ titel: 'Überholung vorgemerkt' }); expect(anstehend(g, s)!.text).toMatch(/Nach der Landung in München fährt das Schiff heim/);
    for (let i = 0; i < 24 * 6 && h.service == null; i++) stunde(g); expect(h.service).toBe(s.id); expect(anstehend(g, s)).toBeNull(); for (let i = 0; i < 24 * 60 && s.status === 'werft'; i++) stunde(g); expect(s.cond).toBe(100); expect(s.ueberholen).toBeUndefined(); expect(s.route).toBe(r.id);
  });
  it('belegte Halle: fährt mit Gästen weiter, sagt warum und kommt, sobald sie frei ist', () => {
    const { g, s, h } = unterwegs(); belegen(g); expect(ueberholen(g, s)).toBeNull(); expect(anstehend(g, s)!.text).toMatch(/Die Halle baut noch etwa .* Bis dahin fährt das Schiff weiter/);
    const f = tage(g, s, 20); expect(f.heim).toBeGreaterThan(3); expect(f.leer).toBe(0); expect(s.ueberholen).toBe(true);
    h.job = null; for (let i = 0; i < 24 * 6 && h.service == null; i++) stunde(g); expect(h.service).toBe(s.id);
  });
  it('auch unter der Schwelle fährt es bei belegter Halle nicht leer heim', () => { const { g, s } = unterwegs(); belegen(g); s.overhaulAt = 90; expect(anstehend(g, s)!.titel).toBe('Überholung fällig'); expect(tage(g, s, 20).leer).toBe(0); });
  it('daheim bei belegter Halle bleibt der Wunsch bestehen', () => { const { g, s, h } = unterwegs(); belegen(g); s.route = null; while (s.status === 'fahrt') stunde(g); s.at = HOME; s.wait = 0; expect(ueberholen(g, s)).toBeNull(); expect(s.status).toBe('dock'); expect(anstehend(g, s)!.text).toMatch(/Danach ist dieses Schiff dran/); h.job = null; for (let i = 0; i < 48 && h.service == null; i++) stunde(g); expect(h.service).toBe(s.id); });
  it('lässt sich absagen, auch wenn die Schwelle sie ausgelöst hat', () => { const { g, s } = unterwegs(); s.overhaulAt = 90; ueberholen(g, s); ueberholungAbsagen(s); expect(anstehend(g, s)).toBeNull(); expect(s.overhaulAt).toBeLessThan(s.cond); });
  it('zu weit weg und zu große Schiffe: Der Grund steht da', () => {
    const { g, s, h } = unterwegs(); s.to = 'chi'; ueberholen(g, s); expect(anstehend(g, s)!.text).toMatch(/das Schiff schafft/); delete s.ueberholen; s.design = { ...s.design, L: 900 }; expect(ueberholen(g, s)).toMatch(/groß genug/); expect(s.ueberholen).toBeUndefined(); expect(h.service).toBeNull();
  });
});
