import { describe, expect, it } from 'vitest';
import * as G from '../src/sim/game';
import * as D from '../src/sim/depth';
import { run } from './bot';
/** Ein Schiff im Linienverkehr, gerade in der Luft, und zwei Kapitäne an Land */
const spiel = () => {
  const g = G.newGame(4); g.cash = 3e6; run(g, 3); g.crises = []; g.storms = []; g.x.event = null; g.x.crew = [D.newCaptain(g)]; g.x.crew.push(D.newCaptain(g)); const s = g.ships[0];
  Object.assign(s, { status: 'fahrt', from: 'fri', to: 'mue', km: 170, done: 10, cond: 100, charter: null, schaden: undefined, bahn: undefined, ziel: undefined }); delete s.abloese; s.captain.tired = 0; return { g, s, alt: s.captain, neu: g.x.crew[0], rest: g.x.crew[1] };
};
const lande = (g: G.Game, s: G.Ship) => { for (let i = 0; i < 72 && s.status === 'fahrt'; i++) { G.tick(g); g.crises = []; g.x.event = null; } expect(s.status).not.toBe('fahrt'); };
describe('Kapitänswechsel', () => {
  it('am Boden wechselt der Kapitän sofort', () => { const { g, s, alt, neu } = spiel(); s.status = 'dock'; expect(D.swapCaptain(g, s, neu.name)).toBeNull(); expect(s.captain).toBe(neu); expect(g.x.crew).toContain(alt); expect(s.abloese).toBeUndefined(); });
  it('in der Luft wird er vorgemerkt und erst nach der Landung vollzogen', () => {
    const { g, s, alt, neu } = spiel(); expect(D.swapCaptain(g, s, neu.name)).toBeNull(); expect(s.captain).toBe(alt); G.tick(g); expect(s.status).toBe('fahrt'); expect(s.captain).toBe(alt); expect(g.x.crew).toContain(neu);
    lande(g, s); expect(s.at).toBe('mue'); expect(s.captain).toBe(neu); expect(s.abloese).toBeUndefined(); expect(g.x.crew).toContain(alt); expect(g.x.crew).not.toContain(neu);
  });
  it('die Vormerkung übersteht Speichern und Laden', () => { const { g, s, neu } = spiel(); D.swapCaptain(g, s, neu.name); const h = G.migrate(JSON.parse(JSON.stringify(g))); lande(h, h.ships[0]); expect(h.ships[0].captain.name).toBe(neu.name); });
  it('ein Kapitän ist nur einem Schiff versprochen', () => { const { g, s, neu, rest } = spiel(); const t: G.Ship = { ...structuredClone(s), id: 999, status: 'dock', captain: D.newCaptain(g) }; g.ships.push(t); D.swapCaptain(g, s, neu.name); expect(D.swapCaptain(g, t, neu.name)).toMatch(/vorgemerkt/); expect(D.freieReserve(g)).toEqual([rest]); D.nachruecken(g, t); expect(t.captain).toBe(rest); });
  it('wer entlassen wird, übernimmt nicht mehr', () => { const { g, s, alt, neu } = spiel(); D.swapCaptain(g, s, neu.name); D.fireCaptain(g, neu.name); expect(s.abloese).toBeUndefined(); lande(g, s); expect(s.captain).toBe(alt); });
  it('die Wahl des Spielers geht der Ablösung bei Müdigkeit vor', () => { const { g, s, alt, neu, rest } = spiel(); s.from = 'mue'; s.to = 'fri'; alt.tired = 90; neu.skill = 10; rest.skill = 90; D.swapCaptain(g, s, neu.name); lande(g, s); expect(s.captain).toBe(neu); });
});
