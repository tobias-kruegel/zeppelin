import { describe, expect, it } from 'vitest';
import * as G from '../src/sim/game';
import * as D from '../src/sim/depth';
import { run } from './bot';
/** Drei Jahre Vorlauf einmal rechnen, jeder Test bekommt eine eigene Kopie */
const start = JSON.stringify((() => { const g = G.newGame(4); g.cash = 3e6; run(g, 3); return g; })());
const spiel = (reserve = 1, stops = ['mue', 'stu']) => {
  const g = G.migrate(JSON.parse(start)); g.notes = []; g.x.crew = []; for (let i = 0; i < reserve; i++) g.x.crew.push(D.newCaptain(g));
  const s = g.ships[0]; g.routes = [{ ...g.routes[0], id: 77, stops }]; Object.assign(s, { status: 'fahrt', route: 77, charter: null }); delete s.abloese; s.captain.tired = 64.99; delete s.captain.gemeldet; return { g, s, c: s.captain };
};
const hinweise = (g: G.Game) => g.notes.filter(n => n.kapitaen !== undefined);
describe('Hinweis bei müdem Kapitän', () => {
  it('kommt einmal bei müde und einmal bei erschöpft', () => {
    const { g, s, c } = spiel(); for (let i = 0; i < 20; i++) D.tire(g, s); expect(hinweise(g)).toHaveLength(1); expect(hinweise(g)[0]).toMatchObject({ kapitaen: s.id, tone: 'schlecht' }); expect(hinweise(g)[0].text).toContain(c.name); expect(hinweise(g)[0].text).toContain(s.design.name);
    c.tired = 84.99; for (let i = 0; i < 20; i++) D.tire(g, s); expect(hinweise(g)).toHaveLength(2); expect(hinweise(g)[0].text).toMatch(/erschöpft/);
  });
  it('kommt erst wieder, wenn sich der Kapitän erholt hat', () => { const { g, s, c } = spiel(); D.tire(g, s); c.tired = 58; D.tire(g, s); c.tired = 66; D.tire(g, s); expect(hinweise(g)).toHaveLength(1); c.tired = 40; D.tire(g, s); c.tired = 66; D.tire(g, s); expect(hinweise(g)).toHaveLength(2); });
  it('nennt den passenden Rat', () => {
    const rat = (n: number, stops?: string[]) => { const { g, s } = spiel(n, stops); D.tire(g, s); return [hinweise(g)[0].text, D.brauchtAbloesung(g, s)]; };
    expect(rat(1)).toEqual([expect.stringMatching(/Ablösung wählen/), true]); expect(rat(0)).toEqual([expect.stringMatching(/fehlt ein Kapitän/), true]); expect(rat(1, ['fri', 'mue'])).toEqual([expect.stringMatching(/steht Ablösung bereit/), false]);
  });
  it('schweigt, wenn der Wechsel schon vorgemerkt ist, und meldet sich nach dem Absagen', () => { const { g, s } = spiel(); D.swapCaptain(g, s, g.x.crew[0].name); D.tire(g, s); expect(hinweise(g)).toHaveLength(0); expect(D.brauchtAbloesung(g, s)).toBe(false); delete s.abloese; D.tire(g, s); expect(hinweise(g)).toHaveLength(1); });
  it('beginnt nach einer Ablösung von vorn', () => { const { g, s, c } = spiel(); D.tire(g, s); s.status = 'dock'; D.swapCaptain(g, s, g.x.crew[0].name); expect(c.gemeldet).toBeUndefined(); });
});
