import { describe, expect, it, vi } from 'vitest';
vi.hoisted(() => { (globalThis as { addEventListener?: unknown }).addEventListener ??= () => {}; });
import * as A from '../src/sim/anlass';
import * as D from '../src/sim/depth';
import * as G from '../src/sim/game';
import { bahnKm } from '../src/sim/karte';
import { EVENTS } from '../src/sim/events';
import { anlassKarte } from '../src/ui/anlass';
import { run } from './bot';
const TAG = 24, stunde = (j: number, m: number, t: number) => (Date.UTC(j, m, t) - G.START) / 3600e3;
/** Ein Schiff, Landeplätze und eine Linie, zum gewünschten Tag */
function spiel(h: number, ...orte: string[]) {
  const g = G.newGame(5); for (const o of ['fri', ...orte]) g.ports[o] = { level: 2, next: 0, ready: 0 }; run(g, 0); g.cash = 1e7; const d = G.starterDesign(g); G.orderShip(g, g.halls[0].id, d); for (let i = 0; i < 400 * TAG && !g.ships.length; i++) G.tick(g); expect(g.ships.length).toBe(1); g.hour = h; g.cash = 1e7; g.stats.trips = 50; g.x.gross.an = true; g.x.gross.stoerAb = 1e9; return g;
}
const text = (s: string) => expect(s).not.toMatch(/undefined|NaN|null/);
describe('Große Ereignisse', () => {
  it('Olympia wird Monate vorher ausgerufen, in einer erreichbaren Stadt und nur einmal', () => {
    const g = spiel(stunde(1904, 2, 20), 'stu'); A.anlassTag(g); const f = g.x.gross.fest!; expect(f.art).toBe('olympia'); expect(f.jahr).toBe(1904); expect(f.ort).not.toBe('fri'); expect((f.ab - g.hour) / TAG).toBeGreaterThan(60); expect(A.gastgeber(g, 'olympia')).toContain(f.ort); text(anlassKarte(g, 'E:fest'));
    g.x.gross.fest = null; A.anlassTag(g); expect(g.x.gross.fest).toBeNull();
  });
  it('die alten Karten kommen nicht mehr von allein', () => { for (const id of ['olymp', 'ausstellung']) expect(EVENTS.find(e => e.id === id)!.w).toBe(0); });
  it('vorgemerkte Schiffe wechseln zur Anreise und kehren zurück, die Stadt behält etwas', () => {
    const g = spiel(stunde(1904, 3, 1), 'stu', 'mue'), s = g.ships[0], r = G.createRoute(g, ['fri', 'mue']) as G.Route; G.assign(g, s, r.id); const vor = D.demandK(g, 'fri', 'stu').pax, f = A.festStarten(g, 'olympia', 'stu', 1904, g.hour + 30 * TAG);
    expect(A.einplanen(g, s.id)).toBeNull(); expect(s.route).toBe(r.id); g.hour = A.anreise(f); A.anlassTag(g); expect(s.route).not.toBe(r.id); expect(f.eigene).toContain(s.route); expect(D.demandK(g, 'fri', 'stu').pax).toBeGreaterThan(vor * 2); text(anlassKarte(g, 'E:fest'));
    A.angekommen(g, [{ von: 'fri', nach: 'stu', n: 900 } as never, { von: 'stu', nach: 'fri', n: 50 } as never]); expect(f.gaeste.du).toBe(900); f.gaeste.midi = 20; const geld = g.cash; g.hour = f.bis; A.anlassTag(g);
    expect(g.x.gross.fest).toBeNull(); expect(s.route).toBe(r.id); expect(g.routes.length).toBe(1); expect(g.cash).toBeGreaterThan(geld); expect(g.x.gross.erbe.stu).toEqual({ art: 'olympia', jahr: 1904, du: true }); expect(A.erbeK(g, 'stu')).toBeCloseTo(1 + A.ERBE_DU); text(g.x.gross.fertig!.text);
  });
  it('ein vorgemerktes Schiff lässt sich wieder herausnehmen', () => { const g = spiel(stunde(1904, 3, 1), 'stu', 'mue'), s = g.ships[0], r = G.createRoute(g, ['fri', 'mue']) as G.Route; G.assign(g, s, r.id); const f = A.festStarten(g, 'olympia', 'stu', 1904, g.hour + 5 * TAG); A.anlassTag(g); A.einplanen(g, s.id); expect(s.route).not.toBe(r.id); A.einplanen(g, s.id); expect(s.route).toBe(r.id); expect(f.eigene).toEqual([]); expect(g.routes.length).toBe(1); });
  it('Linien weichen der Asche aus, Orte darunter ruhen', () => {
    const g = spiel(stunde(1904, 3, 1), 'stu', 'ber', 'mai', 'par'), st = (p: [number, number], r: number): A.Stoerung => ({ art: 'vulkan', name: 'Vesuv', seit: g.hour - 4 * TAG, bis: g.hour + 9 * TAG, p, r, dreh: 0, zug: 0 }); expect(A.umweg(g, 'fri', 'ber', 2000).art).toBe('frei');
    g.x.gross.stoer = st([11.2, 50.1], 130); const u = A.umweg(g, 'fri', 'ber', 2000); expect(u.art).toBe('umweg'); if (u.art === 'umweg') { expect(u.mehr).toBeGreaterThan(5); expect(bahnKm(u.bahn)).toBeLessThan(1200); } expect(A.umweg(g, 'fri', 'ber', 100).art).toBe('zu'); expect(A.umweg(g, 'fri', 'ber', 2000, 'warten').art).toBe('zu'); expect(A.umweg(g, 'fri', 'ber', 2000, 'hindurch').art).toBe('frei'); expect(A.umweg(g, 'fri', 'par', 2000).art).toBe('frei');
    g.x.gross.stoer = st([13.4, 52.5], 130); expect(A.umweg(g, 'fri', 'ber', 2000).art).toBe('zu'); expect(A.inAsche(g, [13.4, 52.4])).toBe(true); expect(A.inAsche(g, [2, 48])).toBe(false); text(anlassKarte(g, 'E:stoer')); g.hour = g.x.gross.stoer.bis; A.anlassTag(g); expect(g.x.gross.stoer).toBeNull(); expect(A.umweg(g, 'fri', 'ber', 2000).art).toBe('frei');
  });
  it('ein Schiff wartet am Boden und fährt nach der Asche weiter', () => { const g = spiel(stunde(1904, 4, 1), 'stu'), s = g.ships[0], r = G.createRoute(g, ['fri', 'stu']) as G.Route; G.assign(g, s, r.id); g.x.gross.stoer = { art: 'vulkan', name: 'Vesuv', seit: g.hour - 4 * TAG, bis: g.hour + 8 * TAG, p: [9.2, 48.8], r: 110, dreh: 0, zug: 0 }; const n = s.trips; for (let i = 0; i < 4 * TAG; i++) G.tick(g); expect(s.trips).toBe(n); expect(s.at).toBe('fri'); for (let i = 0; i < 24 * TAG; i++) G.tick(g); expect(s.trips).toBeGreaterThan(n); });
  it('Bahnstreik: mehr Gäste, langsame Abfertigung, eine Entscheidung', () => {
    const g = spiel(stunde(1904, 3, 1), 'stu'), vor = D.demandK(g, 'fri', 'stu'); g.x.gross.stoer = { art: 'streik', name: 'Alpen', seit: g.hour, bis: g.hour + 9 * TAG, region: 'alpen' }; text(anlassKarte(g, 'E:stoer')); expect(D.demandK(g, 'fri', 'stu').pax).toBeCloseTo(vor.pax * 1.7); expect(A.bodenK(g, 'fri')).toBe(1.4); expect(A.bodenK(g, 'stu')).toBe(1); expect(A.preisK(g, 'fri', 'stu')).toBe(1);
    expect(A.entscheiden(g, 'warten')).not.toBeNull(); expect(A.entscheiden(g, 'helfen')).toBeNull(); expect(A.preisK(g, 'fri', 'stu')).toBe(.8); expect(A.entscheiden(g, 'nutzen')).not.toBeNull(); expect(A.zugRuhe(g)!.da([9.5, 47.6])).toBe(true); expect(A.zugRuhe(g)!.da([13, 52])).toBe(false);
  });
  it('alte Spielstände laufen weiter, neue überstehen Speichern und Laden', () => { const g = spiel(stunde(1904, 2, 20), 'stu'), alt = JSON.parse(JSON.stringify(g)); delete alt.x.gross; const h = G.migrate(alt); for (let i = 0; i < 72; i++) G.tick(h); expect(h.x.gross.an).toBe(true); expect(h.x.gross.fest).not.toBeNull(); expect(G.migrate(JSON.parse(JSON.stringify(h))).x.gross).toEqual(h.x.gross); });
  it('über Jahrzehnte kommen Feste und Störungen in gutem Maß', () => {
    const g = G.newGame(7); let feste = 0, st = new Set<number>(), arten = new Set<string>(), siege = 0, zu = 0, f: A.Fest | null = null; const ende = 15 * 8766; while (g.hour < ende && !g.over) { run(g, 1 / 8766); const x = g.x.gross; if (x.fest && x.fest !== f) { feste++; if (!x.fest.zusagen.length) for (const s of g.ships.slice(0, 2)) A.einplanen(g, s.id); } f = x.fest; if (x.stoer) { st.add(x.stoer.seit); arten.add(x.stoer.art); } if (x.fertig) { if (x.fertig.ruf === 6) siege++; x.fertig = null; } zu++; }
    if (process.env.VERBOSE) process.stderr.write(JSON.stringify({ feste, stoer: st.size, arten: [...arten], siege, erbe: g.x.gross.erbe }) + '\n'); expect(g.over).toBe(false); expect(feste).toBeGreaterThan(5); expect(st.size).toBeGreaterThan(5); expect(st.size).toBeLessThan(18); expect(arten.size).toBe(2); expect(g.routes.every(r => !/\((Olympia|Weltausstellung)\)/.test(r.name) || g.x.gross.fest)).toBe(true);
  }, 90000);
});
