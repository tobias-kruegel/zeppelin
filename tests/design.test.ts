import { describe, expect, it } from 'vitest';
import { specs, type Design } from '../src/sim/design';
const base: Design = { name: 'x', L: 128, D: 11.73, shape: 'zyl', frame: 'alu', gas: 'H2', engine: 'e15', engines: 2, cabin: 'offen', pax: 0, mail: 0, freight: 0, fuel: .2 };
const near = (v: number, soll: number, tol: number) => { expect(v).toBeGreaterThan(soll * (1 - tol)); expect(v).toBeLessThan(soll * (1 + tol)); };
describe('Rechnung gegen echte Luftschiffe', () => {
  it('LZ 1 (1900): 11.300 m³, 27 km/h', () => { const s = specs(base); near(s.V, 11300, .06); near(s.kmh, 27, .1); expect(s.useful).toBeGreaterThan(.5); });
  it('LZ 10 „Schwaben“ (1911): 17.800 m³, 76 km/h', () => { const s = specs({ ...base, L: 140, D: 14, shape: 'verkl', engine: 'e145', engines: 3 }, ['dreieck']); near(s.V, 17800, .1); near(s.kmh, 76, .08); expect(s.useful).toBeGreaterThan(3); });
  it('LZ 127 (1928): 105.000 m³, 128 km/h', () => { const s = specs({ ...base, L: 236.6, D: 30.5, shape: 'kanal', frame: 'hring', engine: 'e550', engines: 5, cabin: 'kabine', pax: 20, fuel: 26 }, ['dreieck', 'blaugas']); near(s.V, 105000, .05); near(s.kmh, 128, .06); near(s.range, 10000, .35); });
  it('LZ 129 (1936): 200.000 m³, 135 km/h', () => { const s = specs({ ...base, L: 245, D: 41.2, shape: 'kanal', frame: 'hring', engine: 'e1200', engines: 4, cabin: 'decks', pax: 50, fuel: 60 }, ['dreieck']); near(s.V, 200000, .05); near(s.kmh, 135, .06); near(s.range, 12000, .35); });
});
