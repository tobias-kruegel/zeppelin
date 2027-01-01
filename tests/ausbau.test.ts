import { describe, expect, it } from 'vitest';
import * as D from '../src/sim/depth';
import * as G from '../src/sim/game';
import { HOME, PORTS, TECHS } from '../src/sim/data';
import { specs } from '../src/sim/design';
import { AUSSCHLUSS, einbauen, weichen, BUILDINGS, HALLENTEILE, LINIENTEILE, MODULES, MOD_ARTEN, SLOTS, WERK_STUFEN, einbauten, mitStufe, modK, modStufe } from '../src/sim/extras';
import { quote } from '../src/sim/refit';
import { run } from './bot';
const reich = (seed = 11) => { const g = G.newGame(seed); g.cash = 5e7; g.techs = TECHS.map(t => t.id); return g; };
const schiff = (g: G.Game) => { G.orderShip(g, 1, G.starterDesign(g)); g.halls[0].job!.done = .9999; run(g, .02, () => {}); return g.ships[0]; };
describe('Ausbau der Schiffe', () => {
  it('jeder Einbau gehört in eine Gruppe, hat Texte und bringt je Stufe mehr', () => {
    expect(MODULES.length).toBe(33); expect(new Set(MODULES.map(m => m.id)).size).toBe(33); expect(MODULES.filter(m => m.fund).length).toBe(4);
    for (const m of MODULES) { expect(MOD_ARTEN.some(a => a[0] === m.art)).toBe(true); expect(m.kurz && m.text).toBeTruthy(); expect(Object.keys(m.plus).length).toBeGreaterThan(0); if (m.req) expect(TECHS.some(t => t.id === m.req)).toBe(true); for (const [e, v] of Object.entries(m.plus)) { const k = (n: number) => modK({ mods: mitStufe([], m.id, n) }, e as any); expect(Math.sign(k(3) - k(2))).toBe(Math.sign(v)); expect(Math.sign(k(2) - k(1))).toBe(Math.sign(v)); } }
  });
  it('Stufen belegen nur einen Platz, wiegen und kosten aber mehr', () => { const g = G.newGame(), d = G.starterDesign(g), a = specs({ ...d, mods: mitStufe([], 'tanks', 1) }), b = specs({ ...d, mods: mitStufe([], 'tanks', 3) }); expect(modStufe({ mods: mitStufe(['erdung'], 'tanks', 3) }, 'tanks')).toBe(3); expect(einbauten({ mods: mitStufe(['erdung'], 'tanks', 3) }).length).toBe(2); expect(b.parts.mods).toBeGreaterThan(a.parts.mods); expect(b.cost).toBeGreaterThan(a.cost); expect(b.range).toBeGreaterThan(a.range); expect(mitStufe(['erdung', 'tanks', 'tanks#2'], 'tanks', 0)).toEqual(['erdung']); });
  it('bei vollem Schiff ersetzt ein neuer Einbau den zuletzt gewählten', () => {
    expect(einbauen({ mods: ['erdung'] }, 'abtrift', 1, 2)).toEqual(['erdung', 'abtrift']);
    expect(einbauen({ mods: ['erdung', 'abtrift', 'abtrift#2'] }, 'tanks', 1, 2)).toEqual(['erdung', 'tanks']);
    expect(einbauen({ mods: ['erdung', 'abtrift'] }, 'erdung', 2, 2)).toEqual(['erdung', 'erdung#2', 'abtrift']);
    expect(einbauen({ mods: ['erdung', 'abtrift'] }, 'abtrift', 0, 2)).toEqual(['erdung']);
  });
  it('mehrere Einbauten lassen sich zusammen wählen, nur was sich ausschließt, weicht', () => {
    const g = G.newGame(), slots = specs(G.starterDesign(g)).slots; expect(slots).toBeGreaterThanOrEqual(4); let mods: string[] = []; for (const id of ['erdung', 'tanks', 'sessel', 'kojen']) mods = einbauen({ mods }, id, 1, slots); expect(mods).toEqual(['erdung', 'tanks', 'sessel', 'kojen']);
    for (const [a, b] of AUSSCHLUSS.filter(p => p.every(x => MODULES.some(m => m.id === x)))) { expect(einbauen({ mods: ['erdung', ...mitStufe([], a, 2), 'tanks'] }, b, 1, 5)).toEqual(['erdung', 'tanks', b]); expect(einbauen({ mods: [b, 'erdung'] }, a, 1, 2)).toEqual(['erdung', a]); expect(einbauen({ mods: [a, b] }, a, 2, 5)).toEqual([a, a + '#2', b]); expect(weichen({ mods: [a, b] }, a, 5)).toEqual([]); }
  });
  it('der Umbau rechnet nur den Unterschied der Stufen ab', () => { const g = reich(), s = schiff(g), leer = { ...s.design, mods: [] as string[], pax: 0 }; s.design = leer; const eins = quote(g, s, { ...leer, mods: mitStufe([], 'nase', 1) }).items.find(i => i[0].startsWith('Versteifter'))![1]; s.design = { ...leer, mods: mitStufe([], 'nase', 1) }; const zwei = quote(g, s, { ...leer, mods: mitStufe([], 'nase', 2) }).items.find(i => i[0].startsWith('Versteifter'))!; expect(zwei[0]).toContain('Stufe II'); expect(zwei[1]).toBeGreaterThan(0); expect(zwei[1]).toBeLessThan(eins); });
  it('Einbauten wirken auf das Schiff im Betrieb', () => { const g = G.newGame(12), s = schiff(g), mit = (id: string, f: () => number) => { s.design = { ...s.design, mods: [] }; const a = f(); s.design = { ...s.design, mods: [id] }; return f() / a; }; expect(mit('sessel', () => D.fareK(g, s))).toBeCloseTo(1.04); expect(mit('landeanker', () => D.turnK(g, s))).toBeCloseTo(.85); expect(mit('abtrift', () => D.speedK(g, s))).toBeCloseTo(1.03); expect(mit('tresor', () => D.mailK(g, s))).toBeCloseTo(1.1); });
});
describe('Ausbau der Orte', () => {
  it('Anlagen wachsen in drei Stufen, je nach Größe des Hafens', () => {
    const g = reich(); g.ports[HOME].level = 1; expect(D.addBuilding(g, HOME, 'bahn')).toBe(null); expect(D.anlageAusbauen(g, HOME, 'bahn')).toMatch(/schon gebaut/); const a = g.x.build[HOME][0]; a.ready = 0; expect(D.anlageAusbauen(g, HOME, 'bahn')).toMatch(/Ankermast/); const eins = G.demand(g, HOME, 'stu').pax;
    g.ports[HOME].level = 2; expect(D.anlageAusbauen(g, HOME, 'bahn')).toBe(null); expect(D.bauStufe(g, HOME, 'bahn')).toBe(1); run(g, .1, h => { h.crises = []; h.x.event = null; }); expect(D.bauStufe(g, HOME, 'bahn')).toBe(2); expect(a.aus).toBeUndefined(); expect(G.demand(g, HOME, 'stu').pax).toBeGreaterThan(eins); expect(D.anlageAusbauen(g, HOME, 'bahn')).toMatch(/Luftschiffhafen/); g.ports[HOME].level = 3; expect(D.anlageAusbauen(g, HOME, 'bahn')).toBe(null); a.stufe = 3; delete a.aus; expect(D.anlageAusbauen(g, HOME, 'bahn')).toMatch(/Größer/);
  });
  it('mehr Bauplätze, Weltlufthafen und Bauten nur in Friedrichshafen', () => { const g = reich(); expect(SLOTS.length).toBe(PORTS.length); for (const b of BUILDINGS) expect(b.stufen.length).toBe(3); g.ports.stu = { level: 3, next: 0, ready: 0 }; expect(D.addBuilding(g, 'stu', 'labor')).toMatch(/nur in Friedrichshafen/); const n = G.demand(g, 'stu', 'ber').pax; expect(G.buildPort(g, 'stu')).toBe(null); g.ports.stu.level = 4; expect(G.demand(g, 'stu', 'ber').pax).toBeGreaterThan(n * 1.05); const t = G.tempo(g, 'niet'); D.addBuilding(g, HOME, 'labor'); g.x.build[HOME][0].ready = 0; expect(G.tempo(g, 'niet') / t).toBeCloseTo(1.08); });
  it('ein ganzer Ort voller Anlagen rechnet ohne Fehler', () => { const g = reich(13); run(g, .3); for (const c of [HOME, 'stu', 'mue']) { g.ports[c] = { level: 4, next: 0, ready: 0 }; g.x.build[c] = BUILDINGS.filter(b => !b.heim || c === HOME).map(b => ({ id: b.id, ready: 0, stufe: 3 })); } run(g, 1); expect(Number.isFinite(g.cash)).toBe(true); expect(Number.isFinite(g.rep)).toBe(true); });
});
describe('Ausbau von Hallen, Linien und Werken', () => {
  it('Halle einrichten und vergrößern', () => { const g = reich(), h = g.halls[0]; for (const t of HALLENTEILE) expect(G.halleEinrichten(g, 1, t.id)).toBe(null); expect(G.halleEinrichten(g, 1, 'licht')).toMatch(/schon/); expect(G.hallenTeil(g, h, 'licht')).toBe(false); for (const t of h.teile!) t.ready = 0; expect(G.hallenTeil(g, h, 'licht')).toBe(true); expect(G.hallenPreis(g, h)).toBe(.95); expect(G.halleVergroessern(g, 1)).toBe(null); expect(h.type).toBe('stahl'); expect(h.ready).toBeGreaterThan(g.hour); expect(h.teile!.length).toBe(HALLENTEILE.length); expect(G.halleVergroessern(g, 1)).toMatch(/im Bau/); });
  it('Linienausbau hebt Nachfrage, Post und Fracht', () => { const g = reich(); g.ports.stu = { level: 2, next: 0, ready: 0 }; const r = G.createRoute(g, [HOME, 'stu']) as G.Route, a = G.linienNachfrage(g, r, HOME, 'stu'); for (const t of LINIENTEILE) expect(G.linieAusbauen(g, r.id, t.id)).toBe(null); expect(G.linieAusbauen(g, r.id, 'plakate')).toMatch(/schon/); const b = G.linienNachfrage(g, r, HOME, 'stu'); expect(b.pax).toBeGreaterThan(a.pax * 1.1); expect(b.mail).toBeGreaterThan(a.mail * 1.3); expect(b.freight).toBeGreaterThan(a.freight * 1.3); });
  it('Werke gehen bis Stufe fünf', () => { const g = reich(); for (let i = 0; i < WERK_STUFEN; i++) expect(D.buildWork(g, 'weberei')).toBe(null); expect(D.buildWork(g, 'weberei')).toMatch(/Größer/); });
  it('alte Spielstände laufen ohne Ausbauten weiter', () => { const g = G.newGame(14); run(g, 1); const h = G.migrate(JSON.parse(JSON.stringify(g))); expect(h.halls[0].teile?.length ?? 0).toBeGreaterThanOrEqual(0); run(h, .2); expect(Number.isFinite(h.cash)).toBe(true); });
});
