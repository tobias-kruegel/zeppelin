import { beforeEach, describe, expect, it } from 'vitest';
import * as G from '../src/sim/game';
import { alleLinien, allesZeigen, ebenen, ebenenHtml, ebenenLaden, linieUmschalten, sichtbar, umschalten, verborgen } from '../src/ui/ebenen';
const spiel = () => { const g = G.newGame(1); for (const [i, n] of ['A – B', 'C <D>'].entries()) g.routes.push({ id: 90 + i, name: n, stops: ['fri', 'mue'], price: 1, wait: {}, earned: 0, trips: 0, farbe: i }); return g; };
describe('Markierungen auf der Karte', () => {
  beforeEach(() => { ebenen.aus.clear(); ebenen.offen = true; });
  it('schaltet Arten einzeln', () => { umschalten('platz'); expect(sichtbar('platz')).toBe(false); expect(sichtbar('region')).toBe(true); umschalten('platz'); expect(sichtbar('platz')).toBe(true); });
  it('übersteht fehlende und fremde Einstellungen', () => { ebenenLaden(undefined); expect(ebenen.aus.size).toBe(0); ebenenLaden(['ort', 'quatsch']); expect([...ebenen.aus]).toEqual(['ort']); });
  it('schaltet Linien einzeln und zusammen', () => { const g = spiel(); linieUmschalten(g.routes[0]); expect(verborgen(g)).toBe(1); alleLinien(g); expect(verborgen(g)).toBe(0); alleLinien(g); expect(verborgen(g)).toBe(2); umschalten('fund'); allesZeigen(g); expect(verborgen(g)).toBe(0); });
  it('behält ausgeblendete Linien im Spielstand', () => { const g = spiel(); linieUmschalten(g.routes[1]); const h = G.migrate(JSON.parse(JSON.stringify(g))); expect(h.routes.map(r => !!r.versteckt)).toEqual([false, true]); });
  it('nennt die Anzahl und maskiert Namen', () => { const g = spiel(); umschalten('ort'); const h = ebenenHtml(g); expect(h).toContain('1 ausgeblendet'); expect(h).toContain('C &lt;D&gt;'); });
});
