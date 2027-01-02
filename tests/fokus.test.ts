import { beforeEach, describe, expect, it, vi } from 'vitest';
vi.hoisted(() => { (globalThis as { addEventListener?: unknown }).addEventListener ??= () => {}; });
import * as G from '../src/sim/game';
import { amRand, flottenliste, fokusHtml, gereiht, mitteX, unterwegs } from '../src/ui/fokus';
const spiel = (namen: string[]) => { const g = G.newGame(1); g.cash = 9e6; G.orderShip(g, 1, G.starterDesign(g)); while (!g.ships.length) { G.tick(g); g.x.event = null; } const s = g.ships[0]; g.ships = namen.map((n, i) => ({ ...structuredClone(s), id: 50 + i, route: null, design: { ...s.design, name: n } })); return g; };
describe('Schiff auf der Karte zeigen', () => {
  beforeEach(() => { flottenliste.offen = true; });
  it('fährt weich von Blick zu Blick', () => { expect(unterwegs([0, 50, 1000], [10, 40, 4000], 0)).toEqual([0, 50, 1000]); const m = unterwegs([0, 50, 1000], [10, 40, 4000], .5); expect(m[0]).toBeCloseTo(5); expect(m[2]).toBeCloseTo(2000); const e = unterwegs([0, 50, 1000], [10, 40, 4000], 3); expect(e[0]).toBeCloseTo(10); expect(e[2]).toBeCloseTo(4000); });
  it('nimmt über die Datumsgrenze den kurzen Weg', () => { expect(unterwegs([170, 0, 1000], [-170, 0, 1000], 1)[0]).toBeCloseTo(190); });
  it('rückt erst nahe am Rand nach', () => { expect(amRand([800, 450], 1600, 900)).toBe(false); expect(amRand([1500, 450], 1600, 900)).toBe(true); expect(amRand([800, 890], 1600, 900)).toBe(true); });
  it('hält das Schiff neben der offenen Liste frei', () => { expect(mitteX(1600, 0)).toBe(800); expect(mitteX(1280, 676)).toBeGreaterThan(780); expect(amRand([640, 360], 1280, 720, 676)).toBe(true); expect(amRand([mitteX(1280, 676), 360], 1280, 720, 676)).toBe(false); });
  it('sortiert nach Name oder Linie', () => { const g = spiel(['LZ 10', 'LZ 2', 'Alpha']); g.routes.push({ id: 7, name: 'A – B', stops: ['fri', 'mue'], price: 1, wait: {}, earned: 0, trips: 0, farbe: 0 }); g.ships[0].route = 7; expect(gereiht(g, 'name').map(s => s.design.name)).toEqual(['Alpha', 'LZ 2', 'LZ 10']); expect(gereiht(g, 'linie')[0].design.name).toBe('LZ 10'); });
  it('zeigt das gewählte Schiff und maskiert Namen', () => { const g = spiel(['A <b>', 'B']); const h = fokusHtml(g, 50); expect(h).toContain('A &lt;b&gt;'); expect(h).not.toContain('A <b>'); expect(h.match(/aria-pressed="true"/g)).toHaveLength(1); flottenliste.offen = false; expect(fokusHtml(g, null)).toContain('>Schiffe<'); });
  it('braucht ein Schiff', () => { expect(fokusHtml(G.newGame(1), null)).toBe(''); });
});
