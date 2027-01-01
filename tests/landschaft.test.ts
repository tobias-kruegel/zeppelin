import { describe, expect, it } from 'vitest';
import { CITIES } from '../src/sim/data';
import { BAHN, NAMEN, ORTE, SEELINIEN } from '../src/ui/orte';
import { FLUESSE, ufer } from '../src/ui/fluesse';
import WEGE from '../src/ui/wege.json';
// @ts-ignore Rechenhilfe ohne Typen
import { abst, istLand } from '../scripts/kueste.mjs';
import { WAHR, wahrzeichen } from '../src/ui/wahrzeichen.js';
// @ts-ignore Modelle ohne Typen
import { MEHR } from '../src/ui/wahrzeichen-mehr.js';
/** Länge in Grad, auf der ein Weg falsch liegt */
const anteil = (p: number[][], s: number, f: (x: number, y: number) => boolean) => { let n = 0; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], N = Math.ceil(abst(a, b) / s); for (let t = 0; t < N; t++) if (f(a[0] + (b[0] - a[0]) * t / N, a[1] + (b[1] - a[1]) * t / N)) n += abst(a, b) / N; } return n; };
describe('Landschaft', () => {
  it('jede Stadt hat ein eigenes Wahrzeichen', () => { const n = CITIES.map(c => wahrzeichen(c.id)); expect(n.every(x => x && x.length > 3)).toBe(true); expect(new Set(n).size).toBe(CITIES.length); expect(Object.keys(WAHR).length).toBe(CITIES.length); });
  it('jedes Wahrzeichen hat eigene Feinheiten', () => { expect(Object.keys(MEHR).sort()).toEqual(CITIES.map(c => c.id).sort()); });
  it('jeder Bahnhof ist ein bekannter Ort', () => { const da = new Set([...ORTE.map(o => o.name), ...CITIES.map(c => c.name)]); expect(BAHN.flat().filter(n => !da.has(n))).toEqual([]); expect(BAHN.every(l => l.length > 1)).toBe(true); });
  it('Kleinstädte sind einmalig und liegen auf der Erde', () => { const n = ORTE.map(o => o.name); expect(n.filter((x, i) => n.indexOf(x) !== i)).toEqual([]); expect(ORTE.filter(o => CITIES.some(c => c.name === o.name)).map(o => o.name)).toEqual([]); expect(ORTE.filter(o => !(Math.abs(o.lat) < 78 && Math.abs(o.lon) <= 180 && [1, 2, 3].includes(o.rang)))).toEqual([]); });
  it('Flüsse und Namen haben gültige Punkte', () => { for (const { p: l } of FLUESSE) { expect(l.length).toBeGreaterThan(1); expect(l.every(p => Math.abs(p[0]) <= 181 && Math.abs(p[1]) < 85)).toBe(true); } expect(NAMEN.length).toBeGreaterThan(20); });
  it('bekannte Flüsse laufen durch ihre Städte', () => {
    const an = (id: string) => { const c = CITIES.find(x => x.id === id)!; return ufer(c.lon, c.lat)?.l.n; };
    expect(Object.fromEntries(['bud', 'wie', 'fra', 'due', 'ham', 'par', 'lon', 'rom', 'mue', 'ber', 'stu', 'mos', 'kai', 'pet', 'sev'].map(i => [i, an(i)]))).toEqual({ bud: 'Donau', wie: 'Donau', fra: 'Main', due: 'Rhein', ham: 'Elbe', par: 'Seine', lon: 'Themse', rom: 'Tiber', mue: 'Isar', ber: 'Spree', stu: 'Neckar', mos: 'Moskwa', kai: 'Nil', pet: 'Newa', sev: 'Guadalquivir' });
    expect(ufer(-3.7, 40.42)).toBeNull();
  });
  it('Schiffe fahren nur auf dem Wasser und bis an die Häfen', () => {
    expect(WEGE.see.map(o => `${o.von}-${o.nach}`)).toEqual(SEELINIEN.map(l => `${l[0]}-${l[1]}`)); const ort = new Map([...ORTE, ...CITIES].map(o => [o.name, [o.lon, o.lat]])), falsch: string[] = [];
    for (const o of WEGE.see) { if (anteil(o.p, .02, (x, y) => istLand(x, y)) > .12) falsch.push(`${o.von}-${o.nach} über Land`); for (const [n, p] of [[o.von, o.p[0]], [o.nach, o.p.at(-1)!]] as const) { const h = ort.get(n)!; if (abst([((p[0] + 540) % 360) - 180, p[1]], h) > .25) falsch.push(`${n} nicht erreicht`); } } expect(falsch).toEqual([]);
  }, 60000);
  it('Züge fahren nicht durch Meere und Seen', () => {
    const falsch = WEGE.bahn.filter(p => anteil(p, .02, (x, y) => !istLand(x, y, false)) > .25).map(p => `${p[0]} bis ${p.at(-1)}`); expect(falsch).toEqual([]);
  }, 60000);
});
