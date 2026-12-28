import { describe, expect, it } from 'vitest';
import { CITIES } from '../src/sim/data';
import { BAHN, FLUESSE, NAMEN, ORTE, SEEWEGE } from '../src/ui/orte';
import { WAHR, wahrzeichen } from '../src/ui/wahrzeichen.js';
describe('Landschaft', () => {
  it('jede Stadt hat ein eigenes Wahrzeichen', () => { const n = CITIES.map(c => wahrzeichen(c.id)); expect(n.every(x => x && x.length > 3)).toBe(true); expect(new Set(n).size).toBe(CITIES.length); expect(Object.keys(WAHR).length).toBe(CITIES.length); });
  it('jeder Bahnhof ist ein bekannter Ort', () => { const da = new Set([...ORTE.map(o => o.name), ...CITIES.map(c => c.name)]); expect(BAHN.flat().filter(n => !da.has(n))).toEqual([]); expect(BAHN.every(l => l.length > 1)).toBe(true); });
  it('Kleinstädte sind einmalig und liegen auf der Erde', () => { const n = ORTE.map(o => o.name); expect(n.filter((x, i) => n.indexOf(x) !== i)).toEqual([]); expect(ORTE.filter(o => CITIES.some(c => c.name === o.name)).map(o => o.name)).toEqual([]); expect(ORTE.filter(o => !(Math.abs(o.lat) < 78 && Math.abs(o.lon) <= 180 && [1, 2, 3].includes(o.rang)))).toEqual([]); });
  it('Flüsse, Seewege und Namen haben gültige Punkte', () => { for (const l of [...FLUESSE, ...SEEWEGE]) { expect(l.length).toBeGreaterThan(1); expect(l.every(p => Math.abs(p[0]) <= 181 && Math.abs(p[1]) < 85)).toBe(true); } expect(NAMEN.length).toBeGreaterThan(20); });
});
