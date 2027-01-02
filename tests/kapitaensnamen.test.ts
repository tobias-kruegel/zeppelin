import { expect, it } from 'vitest';
import * as D from '../src/sim/depth';
import * as G from '../src/sim/game';
it('Kein Kapitän bekommt einen Namen, der schon vergeben ist', () => { const g = G.newGame(2); for (let i = 0; i < 250; i++) g.x.crew.push(D.newCaptain(g)); const n = [...g.x.crew, ...g.x.applicants].map(c => c.name); expect(new Set(n).size).toBe(n.length); });
