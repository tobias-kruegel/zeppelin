import { describe, expect, it } from 'vitest';
import * as G from '../src/sim/game';
import * as A from '../src/sim/anlass';
import * as E from '../src/sim/expedition';
import { MODULES, modK } from '../src/sim/extras';
import { lenkbar, kursText } from '../src/sim/karte';
import { anflug } from '../src/sim/fliegen';
import { schritte } from '../src/sim/spannung';
import { existsSync } from 'node:fs';
const pic = (n: string) => existsSync(`src/assets/bilder/${n}.webp`);
/** Reederei im Mai mit einem Schiff und genug Fahrten */
const bereit = (seed = 5) => { const g = G.newGame(seed); G.orderShip(g, 1, G.starterDesign(g)); g.halls[0].job!.done = .9999; while (!g.ships.length) { G.tick(g); g.x.event = null; } g.stats.trips = 20; g.cash = 5e6; g.hour = Math.round((Date.UTC(1903, 4, 2) - G.START) / 3600e3); return g; };
const bis = (g: G.Game, f: () => boolean, n = 6000) => { while (!f() && n--) { G.tick(g); g.x.event = null; } expect(f()).toBe(true); };
const los = (g: G.Game, gear: E.GearId[] = [], kisten = 4) => { expect(E.aufbrechen(g, g.ships[0].id, g.ships[0].captain.name, gear, kisten)).toBeNull(); bis(g, () => E.wartet(g)); };
/** Spielt eine Expedition bis zur Heimkehr */
function spiele(g: G.Game, a: E.Antwort, tief: number) { for (let i = 0; i < 20 && E.laeuft(g); i++) { bis(g, () => !E.laeuft(g) || E.wartet(g)); const f = E.laeuft(g); if (!f) break; if (f.begegnung) { if (E.antworten(g, a)) E.antworten(g, 'ruhig'); } else if (E.tiefe(f) < tief && f.wahl.length) expect(E.weiter(g, 0)).toBeNull(); else expect(E.umkehren(g)).toBeNull(); } bis(g, () => !E.laeuft(g)); return g.x.exp.bericht!; }
describe('Expedition ausrüsten', () => {
  it('für alles ist nie Platz, auch im größten Schiff nicht', () => { const alles = E.belegt(E.GEAR.map(x => x.id), 1); for (const V of [5e3, 2e4, 2e5, 2e6]) { const L = Math.cbrt(V) * 4, d = { ...G.starterDesign(G.newGame(1)), L, D: L / 8 }; expect(E.plaetze({ design: d, techs: [] })).toBeLessThan(alles); } });
  it('nennt Gründe, wenn es nicht geht', () => {
    const g = bereit(), s = g.ships[0], n = s.captain.name; expect(E.startbar(g)).toBe(true); expect(schritte(g).some(x => x.act === 'exp')).toBe(true); expect(E.aufbrechen(g, s.id, n, ['funk'], 2)).toMatch(/Technik/); expect(E.aufbrechen(g, s.id, n, ['hunde', 'winde'], 9)).toMatch(/passt nicht/); expect(E.aufbrechen(g, s.id, n, [], 0)).toBeTruthy(); g.cash = 10; expect(E.aufbrechen(g, s.id, n, [], 2)).toMatch(/Geld/);
    g.cash = 1e6; s.cond = 50; expect(E.startbar(g)).toBe(false); s.cond = 100; g.hour += 24 * 200; expect(E.gesperrt(g)).toMatch(/Polarnacht/); expect(g.x.exp.fahrt).toBeNull();
  });
  it('ein anderer Kapitän übernimmt vor dem Aufbruch', () => { const g = bereit(), s = g.ships[0], alt = s.captain.name, c = { ...s.captain, name: 'Ida Sommer' }; g.x.crew = [c]; expect(E.aufbrechen(g, s.id, 'Ida Sommer', [], 3)).toBeNull(); expect(s.captain.name).toBe('Ida Sommer'); expect(g.x.crew.map(c => c.name)).toEqual([alt]); });
  it('alle Texte haben ein Bild, jeder Einbau ist ein Fund', () => { for (const n of [...E.GEAR.map(x => x.bild), ...E.FUNDE.map(x => x.bild), ...E.BEGEGNUNGEN.map(x => x.bild), ...MODULES.filter(m => m.fund).map(m => m.bild!)]) expect(pic(n), n).toBeTruthy(); expect(MODULES.filter(m => m.fund).map(m => m.id).sort()).toEqual(E.FUNDE.flatMap(f => f.teil ?? []).sort()); });
});
describe('Unterwegs', () => {
  it('im Lager wartet das Schiff, bis eine Entscheidung fällt', () => {
    const g = bereit(); los(g); const f = E.laeuft(g)!, s = g.ships[0]; expect(f.weg).toEqual(['basis']); expect(f.wahl.length).toBeGreaterThan(1); const p = G.pos(s); for (let i = 0; i < 200; i++) G.tick(g); expect(G.pos(s)).toEqual(p); expect(lenkbar(g, s)).toMatch(/Expedition/); expect(kursText(g, s)).toMatch(/Hammerfest/); expect(anflug(g)).toBeNull(); expect(G.charterProblem(g, s, { stops: ['fri'] } as any)).toMatch(/Expedition/);
    expect(E.antworten(g, 'kuehn')).toBeTruthy(); expect(E.weiter(g, 7)).toBeTruthy(); const v = f.vorrat, km = f.wahl[0].km; expect(E.weiter(g, 0)).toBeNull(); expect(f.vorrat).toBe(v - E.bedarf(km)); bis(g, () => E.wartet(g)); expect(f.begegnung).toBeTruthy(); expect(E.umkehren(g)).toBeTruthy(); expect(E.weiter(g, 0)).toBeTruthy();
  });
  it('von jedem Ort gibt es für das kleinste Schiff mindestens zwei Wege, bis es nicht tiefer geht', () => { for (let i = 1; i < 60; i++) { const g = bereit(i); los(g, [], 6); for (let t = 0; t < E.TIEFSTE; t++) { const f = E.laeuft(g)!; expect(f.wahl.length, f.weg.join()).toBeGreaterThan(1); expect(f.wahl.every(e => e.km <= E.etappenKm(g.ships[0]))).toBe(true); g.ships[0].cond = 100; f.vorrat = 20; E.weiter(g, f.wahl.length - 1); bis(g, () => E.wartet(g)); E.antworten(g, 'ruhig'); } expect(E.laeuft(g)!.wahl.length).toBe(0); } });
  it('passende Ausrüstung macht die Begegnung sicher, sonst ist dieser Weg zu', () => { const g = bereit(); los(g, ['winde'], 4); E.weiter(g, 0); bis(g, () => E.wartet(g)); const f = E.laeuft(g)!; f.begegnung = 'huette'; expect(E.antworten(g, 'sicher')).toMatch(/Schlittenhunde/); f.begegnung = 'spalte'; const c = g.ships[0].cond; expect(E.antworten(g, 'sicher')).toBeNull(); expect(g.ships[0].cond).toBe(c); expect(f.funde.length).toBe(1); expect(f.wahl.length).toBeGreaterThan(1); });
  it('fehlende Vorräte schaden dem Schiff, es geht aber nie verloren', () => { const g = bereit(); los(g, [], 1); const f = E.laeuft(g)!, s = g.ships[0]; f.vorrat = 0; s.cond = 80; const n = E.bedarf(f.wahl[0].km); E.weiter(g, 0); expect(s.cond).toBe(80 - n * E.MANGEL); bis(g, () => E.wartet(g)); f.funde = [{ id: 'mammut', tiefe: 1 }, { id: 'farn', tiefe: 1 }]; s.cond = 16; E.antworten(g, 'ruhig'); f.vorrat = 0; E.umkehren(g); expect(f.not).toBe(true); expect(f.phase).toBe('heim'); bis(g, () => !E.laeuft(g)); expect(g.ships.includes(s)).toBe(true); expect(s.at).toBe('fri'); expect(g.x.exp.bericht!.funde.length).toBe(1); });
});
describe('Heimkehr', () => {
  it('Funde bringen Geld, Ruf, Sammlung und neue Einbauten, danach ist Pause', () => {
    const g = bereit(); los(g); E.weiter(g, 0); bis(g, () => E.wartet(g)); E.antworten(g, 'ruhig'); const f = E.laeuft(g)!; f.funde = [{ id: 'kompass', tiefe: 3 }, { id: 'mammut', tiefe: 2 }]; const m = MODULES.find(m => m.id === 'nordkompass')!; expect(E.teilDa(g, m)).toBe(false); const praem = g.month.praemien; E.umkehren(g); bis(g, () => !E.laeuft(g)); const b = g.x.exp.bericht!; expect(b.geld).toBeGreaterThan(0); expect(g.month.praemien).toBeGreaterThanOrEqual(praem); expect(E.teilDa(g, m)).toBe(true); expect(modK({ mods: ['nordkompass'] }, 'tempo')).toBeCloseTo(1.06, 6); expect(g.x.exp.sammlung).toEqual({ kompass: 1, mammut: 1 }); expect(g.ships[0].status).toBe('dock'); expect(E.gesperrt(g)).toBeTruthy();
  });
  it('das Schiff fährt danach wieder auf seiner Linie', () => { const g = bereit(); g.ports.stu = { level: 1, next: 0, ready: 0 }; const r = G.createRoute(g, ['fri', 'stu']) as G.Route, s = g.ships[0]; G.assign(g, s, r.id); bis(g, () => s.status === 'dock'); los(g); spiele(g, 'ruhig', 1); const t = r.trips; bis(g, () => r.trips > t + 2); });
  it('kühn und tief bringt mehr als früh umkehren, kostet aber mehr Zustand', () => {
    const lauf = (a: E.Antwort, tief: number) => { let geld = 0, cond = 0, not = 0; for (let i = 1; i <= 40; i++) { const g = bereit(i), vor = g.cash; los(g, ['werkzeug'], 5); const k = E.kosten(g, ['werkzeug'], 5), b = spiele(g, a, tief); geld += (b.geld - k) / 40; cond += g.ships[0].cond / 40; if (b.titel.startsWith('Gerettet')) not++; void vor; } return { geld: Math.round(geld), cond: Math.round(cond), not }; };
    const flach = lauf('ruhig', 1), mittel = lauf('kuehn', 2), tief = lauf('kuehn', 4); if (process.env.ZEIGE) process.stderr.write(JSON.stringify({ flach, mittel, tief, mass: bereit().x ? 0 : 0 }) + '\n'); expect(tief.geld).toBeGreaterThan(flach.geld); expect(tief.cond).toBeLessThan(flach.cond);
  }, 60000);
});
describe('Spielstände', () => {
  it('ein alter Stand ohne Expeditionen lädt', () => { const o = JSON.parse(JSON.stringify(bereit())); delete o.x.exp; const g = G.migrate(o); expect(g.x.exp).toEqual(E.neueExpeditionen()); for (let i = 0; i < 72; i++) G.tick(g); expect(E.startbar(g)).toBe(true); });
  it('eine laufende Expedition übersteht Speichern und Laden', () => { let g = bereit(); los(g); E.weiter(g, 0); for (let i = 0; i < 3; i++) G.tick(g); g = G.migrate(JSON.parse(JSON.stringify(g))); expect(spiele(g, 'kuehn', 3)).toBeTruthy(); });
  it('ohne Schiff endet die Expedition', () => { const g = bereit(); los(g); g.ships = []; for (let i = 0; i < 30; i++) G.tick(g); expect(E.laeuft(g)).toBeNull(); });
});
describe('Zusammen mit großen Ereignissen', () => {
  const fest = (g: G.Game, tage: number) => { g.ports.stu = { level: 2, next: 0, ready: 0 }; A.festStarten(g, 'expo', 'stu', 1903, g.hour + tage * 24); return g.x.gross.fest!; };
  it('ein Schiff auf Expedition lässt sich nicht vormerken, danach schon', () => { const g = bereit(), f = fest(g, 200); los(g); expect(A.einplanen(g, g.ships[0].id)).toMatch(/Expedition/); expect(f.zusagen).toEqual([]); spiele(g, 'ruhig', 1); expect(A.einplanen(g, g.ships[0].id)).toBeNull(); });
  it('kurz vor dem Fest bleibt ein vorgemerktes Schiff da, lange vorher darf es los', () => { const g = bereit(), f = fest(g, 200), s = g.ships[0]; expect(A.einplanen(g, s.id)).toBeNull(); expect(E.schiffProblem(g, s)).toBeNull(); f.ab = g.hour + 30 * 24; expect(E.schiffProblem(g, s)).toMatch(/Fest/); });
  it('Fest und Ausbruch stören eine laufende Expedition nicht, auch nicht nach dem Laden', () => { let g = bereit(); fest(g, 14); los(g); const v = A.VULKANE[0]; A.stoerungStarten(g, { art: 'vulkan', name: v.name, seit: g.hour, bis: g.hour + 300, p: v.p, r: 700, dreh: 90, zug: 800 }); g = G.migrate(JSON.parse(JSON.stringify(g))); expect(spiele(g, 'kuehn', 3).titel).toBeTruthy(); for (let i = 0; i < 2400; i++) { G.tick(g); g.x.event = null; } expect(g.ships[0].cond).toBeGreaterThan(0); });
});
