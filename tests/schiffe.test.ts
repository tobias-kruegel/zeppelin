import { expect, test } from 'vitest';
import type { Game, Ship } from '../src/sim/game';
import { einsatz, ladung, schildLage } from '../src/ui/schiffe';
const s = (d: object, load: object = {}, o: object = {}) => ({ design: { pax: 0, mail: 0, freight: 0, ...d }, load: { pax: 0, mail: 0, freight: 0, ...load }, status: 'fahrt', charter: null, ...o }) as unknown as Ship;
const g = { charters: [{ id: 1, kind: 'pol' }, { id: 2, kind: 'fracht' }] } as unknown as Game;
test('Nur Schiffe ohne Plätze für Gäste gelten als Frachtschiffe', () => {
  expect(einsatz(s({ pax: 20, freight: 5 }))).toBe('gast'); expect(einsatz(s({ freight: 5 }))).toBe('fracht'); expect(einsatz(s({ mail: 2 }))).toBe('fracht');
});
test('Das Schild nennt Gäste und Tonnen', () => {
  expect(ladung(g, s({ pax: 20 }, { pax: 18 }))).toEqual([{ art: 'gast', text: '18' }]);
  expect(ladung(g, s({ pax: 20, mail: 2 }, { pax: 9, mail: 1.24, freight: 1 }))).toEqual([{ art: 'gast', text: '9' }, { art: 'fracht', text: '2,2 t' }]);
  expect(ladung(g, s({ freight: 8 }, { freight: 6.5 }))).toEqual([{ art: 'fracht', text: '6,5 t' }]); expect(ladung(g, s({ freight: 8 }))).toEqual([{ art: 'fracht', text: '0 t' }]);
});
test('Aufträge ohne gezählte Ladung heißen Auftrag, Frachtaufträge zeigen Tonnen', () => {
  expect(ladung(g, s({ pax: 20 }, {}, { charter: 1 }))[0].text).toBe('Auftrag'); expect(ladung(g, s({ pax: 20 }, {}, { charter: 1, status: 'dock' }))[0].text).toBe('0');
  expect(ladung(g, s({ freight: 8 }, { freight: 3 }, { charter: 2 }))[0].text).toBe('3 t'); expect(ladung(g, s({ freight: 8 }, {}, { charter: 2 }))[0].text).toBe('0 t');
});
test('Schilder weichen aus und bleiben, wo sie sind, solange dort Platz ist', () => {
  const u = [100, 100, 140, 120]; expect(schildLage(u, 40, 20, []).lage).toBe(0); expect(schildLage(u, 40, 20, [[90, 121, 150, 150]]).lage).toBe(1); expect(schildLage(u, 40, 20, [], 1).lage).toBe(1);
});
