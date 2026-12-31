import { describe, expect, it } from 'vitest';
import * as G from '../src/sim/game';
import * as K from '../src/sim/klima';
import { CITIES, city } from '../src/sim/data';
const um = (m: number, d: number, h: number, j = 1905) => (Date.UTC(j, m, d, h) - G.START) / 3600e3, hoch = (id: string, h: number) => K.sonnenhoehe(city(id).lon, city(id).lat, h);
describe('Tag und Nacht', () => {
  it('morgens in Europa ist es in Amerika noch dunkel, abends umgekehrt', () => { const frueh = um(2, 21, 9), spaet = um(2, 21, 21); expect(hoch('ber', frueh)).toBeGreaterThan(10); expect(hoch('ney', frueh)).toBeLessThan(-20); expect(hoch('ber', spaet)).toBeLessThan(-20); expect(hoch('ney', spaet)).toBeGreaterThan(20); expect(hoch('tok', frueh)).toBeGreaterThan(0); });
  it('Höchststände stimmen: 90 Grad minus Breite plus Neigung der Sonne', () => { const max = (id: string, m: number) => Math.max(...Array.from({ length: 240 }, (_, i) => hoch(id, um(m, 21, 0) + i / 10))); expect(max('ber', 5)).toBeCloseTo(90 - 52.52 + 23.44, 0); expect(max('ber', 11)).toBeCloseTo(90 - 52.52 - 23.44, 0); expect(max('syd', 11)).toBeGreaterThan(max('syd', 5) + 40); });
  it('Sonnenaufgang in Berlin liegt auf wenige Minuten richtig', () => { const auf = (m: number) => { let h = um(m, 21, 0); while (hoch('ber', h) < -.83) h += 1 / 60; return h - um(m, 21, 0); }; expect(auf(5)).toBeCloseTo(3.72, 0); expect(auf(11)).toBeCloseTo(8.25, 0); });
  it('im Norden scheint im Juni die Mitternachtssonne, im Dezember nie', () => { for (let h = 0; h < 24; h++) { expect(K.sonnenhoehe(19, 70, um(5, 21, h))).toBeGreaterThan(0); expect(K.sonnenhoehe(19, 70, um(11, 21, h))).toBeLessThan(0); } });
  it('Ortszeit', () => { const h = um(0, 5, 12); expect(['fri', 'lon', 'ney', 'sfr', 'tok'].map(c => K.ortszeit(city(c).lon, h))).toEqual([12, 11, 6, 3, 20]); });
});
describe('Jahreszeiten', () => {
  const anteil = (id: string, m: number) => { let n = 0; for (let j = 0; j < 12; j++) for (let d = 1; d < 28; d += 3) n += +/Schnee/.test(K.ortswetter(id, um(m, d, 12, 1901 + j)).schnee); return n / 108; };
  it('Schnee liegt, wo er hingehört', () => { expect(anteil('mue', 0)).toBeGreaterThan(.7); expect(anteil('ber', 0)).toBeGreaterThan(.4); expect(anteil('mos', 1)).toBeGreaterThan(.95); expect(anteil('lon', 0)).toBeLessThan(.3); for (const c of ['kai', 'sin', 'mia', 'rom', 'syd', 'rio', 'bom']) for (const m of [0, 6]) expect(anteil(c, m)).toBe(0); for (const c of CITIES) if (c.lat > 0) expect(anteil(c.id, 6)).toBe(0); });
  it('südlich des Äquators ist es umgekehrt', () => { expect(K.jahreszeit(48, um(0, 15, 12))).toBe('Winter'); expect(K.jahreszeit(-34, um(0, 15, 12))).toBe('Sommer'); expect(K.temperatur(151.2, -33.9, um(0, 15, 12))).toBeGreaterThan(K.temperatur(151.2, -33.9, um(6, 15, 12)) + 5); });
  it('das Klimabild ist an der Datumsgrenze und von Stunde zu Stunde stetig', () => { const a = K.klimabild(um(0, 10, 0)), b = K.klimabild(um(0, 10, 6)); let m = 0; for (let i = 0; i < a.length; i += 4) m = Math.max(m, Math.abs(a[i] - b[i])); expect(m).toBeLessThan(12); expect(Math.abs(K.niederschlag(179.99, 50, 5000) - K.niederschlag(-179.99, 50, 5000))).toBeLessThan(.02); });
});
describe('Gewitter', () => {
  it('sind in Europa im Sommer häufig und im Winter selten, in den Tropen am häufigsten', () => {
    const t = (id: string, m: number) => K.gewittertage(city(id).lon, city(id).lat, um(m, 15, 12)); expect(t('fri', 6)).toBeGreaterThan(5); expect(t('fri', 0)).toBeLessThan(.2); expect(t('sin', 3)).toBeGreaterThan(t('fri', 6)); expect(t('mia', 7)).toBeGreaterThan(12); expect(t('kai', 6)).toBeLessThan(.2);
    const n = { eu: Array(12).fill(0), trop: 0, polar: 0 }; for (let s = 1; s < 5; s++) { const g = G.newGame(s); const da = new Set<number>(); for (let i = 0; i < 24 * 365; i++) { G.tick(g); g.x.event = null; g.crises = []; expect(g.storms.length).toBeLessThanOrEqual(80); for (const o of g.storms) if (!da.has(o.id) && g.hour - o.born! > 24) { da.add(o.id); if (Math.abs(o.lat) < 20) n.trop++; if (Math.abs(o.lat) > 72) n.polar++; if (o.lat > 43 && o.lat < 58 && o.lon > -5 && o.lon < 30) n.eu[G.dateOf(g).getUTCMonth()]++; } } }
    expect(n.eu[5] + n.eu[6] + n.eu[7]).toBeGreaterThan(8 * (n.eu[11] + n.eu[0] + n.eu[1] + 1)); expect(n.trop).toBeGreaterThan(n.eu.reduce((a, b) => a + b, 0) * 3); expect(n.polar).toBeLessThan(n.trop * .02);
  }, 60000);
});
