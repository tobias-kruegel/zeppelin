import { beforeEach, describe, expect, it } from 'vitest';
import { geoMercator } from 'd3-geo';
import * as G from '../src/sim/game';
import { allesZeigen, alleLinien, ebenen, ebenenHtml, linieUmschalten, linienZurueck, nurLinie, zurueckMoeglich } from '../src/ui/ebenen';
import { ausschnitt, linienWeg } from '../src/ui/linienblick';
const spiel = (n = 3) => { const g = G.newGame(1); for (let i = 0; i < n; i++) g.routes.push({ id: 90 + i, name: 'L' + i, stops: ['fri', 'mue'], price: 1, wait: {}, earned: 0, trips: 0, farbe: i }); return g; }, weg = (g: G.Game) => g.routes.filter(r => r.versteckt).map(r => r.id);
describe('Nur eine Linie zeigen', () => {
  beforeEach(() => { ebenen.aus.clear(); ebenen.offen = false; });
  it('blendet alle anderen aus und holt die alte Auswahl zurück', () => { const g = spiel(); linieUmschalten(g.routes[0]); nurLinie(g, 90); expect(weg(g)).toEqual([91, 92]); expect(ebenenHtml(g)).toContain('linien-zurueck'); linienZurueck(g); expect(weg(g)).toEqual([90]); expect(zurueckMoeglich(g)).toBe(false); });
  it('merkt sich die erste Auswahl, auch wenn man mehrere Linien nacheinander ansieht', () => { const g = spiel(); linieUmschalten(g.routes[2]); nurLinie(g, 90); nurLinie(g, 91); expect(weg(g)).toEqual([90, 92]); linienZurueck(g); expect(weg(g)).toEqual([92]); });
  it('bietet nichts an, wenn sich nichts geändert hat', () => { const g = spiel(1); nurLinie(g, 90); expect(zurueckMoeglich(g)).toBe(false); const h = spiel(2); linieUmschalten(h.routes[1]); nurLinie(h, 90); expect(zurueckMoeglich(h)).toBe(false); });
  it('vergisst die alte Auswahl, sobald alle Linien geschaltet werden', () => { for (const f of [allesZeigen, alleLinien]) { const g = spiel(); nurLinie(g, 90); f(g); expect(g.linienVorher).toBeUndefined(); expect(weg(g)).toEqual([]); } });
  it('übersteht Speichern und Laden', () => { const g = spiel(); linieUmschalten(g.routes[1]); nurLinie(g, 90); const h = G.migrate(JSON.parse(JSON.stringify(g))); linienZurueck(h); expect(weg(h)).toEqual([91]); });
});
describe('Ausschnitt für eine Linie', () => {
  const r = { li: 80, re: 400, ob: 140, un: 160 };
  for (const [n, stops] of Object.entries({ kurz: ['fri', 'zue'], mittel: ['fri', 'ber', 'ham'], atlantik: ['fri', 'ney'], pazifik: ['tok', 'sfr'] })) for (const [W, H] of [[1600, 900], [1280, 720]]) it(`${n} liegt ganz im Bild bei ${W} mal ${H}`, () => {
    const l = linienWeg({ stops }), [x, y, k] = ausschnitt(l, W, H, r), pr = geoMercator().scale(k).rotate([-x, 0]).center([0, y]).translate([W / 2, H / 2]);
    for (const p of l) { const q = pr(p)!; expect(q[0]).toBeGreaterThan(r.li - 1); expect(q[0]).toBeLessThan(W - r.re + 1); expect(q[1]).toBeGreaterThan(r.ob - 1); expect(q[1]).toBeLessThan(H - r.un + 1); }
  });
});
