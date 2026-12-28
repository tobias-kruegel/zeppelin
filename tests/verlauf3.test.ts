import { expect, it } from 'vitest';
import { verlauf } from './bot';
import * as G from '../src/sim/game';
it('ein besonnener Mitspieler kommt durch alle Epochen (Spiel 3)', () => { const g = verlauf(3); expect(g.over).toBe(false); expect(g.epoch).toBe(5); expect(g.techs.length).toBeGreaterThan(35); expect(G.stufe(g)).toBeGreaterThan(30); expect(G.stufe(g)).toBeLessThan(90); expect(Object.keys(g.x.skills).filter(k => k.startsWith('m_')).length).toBeGreaterThan(2); }, 120000);
