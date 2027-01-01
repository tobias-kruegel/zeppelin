import { describe, expect, it } from 'vitest';
import { bot } from './bot';
import { CITIES, RIVALS } from '../src/sim/data';
import * as G from '../src/sim/game';
import { aufdecken } from '../src/sim/karte';
import * as R from '../src/sim/regionen';
const ruhig = (g: G.Game) => { g.crises = []; g.storms = []; g.x.event = null; };
/** Ein Spiel mit einem Schiff, das Friedrichshafen und Zürich verbindet */
function linie() { const g = G.newGame(4); g.cash = 5e6; g.ports.zue = { level: 2, next: 0, ready: 0 }; G.orderShip(g, 1, G.starterDesign(g)); for (let i = 0; i < 24 * 400 && !g.ships.length; i++) { G.tick(g); ruhig(g); } const r = G.createRoute(g, ['fri', 'zue']) as G.Route; return { g, r, s: g.ships[0] }; }
const helvetia = (g: G.Game) => g.rivals.find(r => r.id === 'helvetia')!;

describe('Wettstreit um Regionen', () => {
  it('Regionen: jeder Ort höchstens einmal, alle Orte bekannt, jede Wirkung nur einmal', () => {
    const o = R.REGIONEN.flatMap(r => r.orte), e = R.REGIONEN.flatMap(r => Object.keys(r.eff)); expect(new Set(o).size).toBe(o.length); expect(new Set(e).size).toBe(e.length); for (const x of o) expect(CITIES.some(c => c.id === x), x).toBe(true);
  });
  it('Gezählte Gäste bringen die Führung, der Vorteil wirkt und geht wieder verloren', () => {
    const { g } = linie(), rep = g.rep; g.x.reg.an = true; g.x.reg.gaeste.alpen = { du: 200, helvetia: 150 }; expect(R.vorteilK(g, 'schaden')).toBe(1); R.regionenTag(g); expect(R.fuehrt(g, 'alpen')).toBe(R.DU); expect(R.vorteilK(g, 'schaden')).toBeCloseTo(.88); expect(g.rep).toBeGreaterThan(rep); expect(R.fehlen(g, 'alpen')).toBe(0);
    g.x.reg.gaeste.alpen.helvetia = 205; R.regionenTag(g); expect(R.fuehrt(g, 'alpen')).toBe(R.DU); // knapp vorn reicht nicht
    g.x.reg.gaeste.alpen.helvetia = 260; R.regionenTag(g); expect(R.fuehrt(g, 'alpen')).toBe('helvetia'); expect(R.vorteilK(g, 'schaden')).toBe(1); expect(R.fehlen(g, 'alpen')).toBeGreaterThan(60); expect(R.treueK(g, 'fri', 'zue')).toBeCloseTo(1 - R.TREUE);
    helvetia(g).pact = g.hour + 1000; expect(R.treueK(g, 'fri', 'zue')).toBe(1);
  });
  it('Deine Gäste zählen am Start und am Ziel', () => { const { g, r, s } = linie(); g.x.reg.gaeste = {}; G.assign(g, s, r.id); for (let i = 0; i < 24 * 20; i++) { G.tick(g); ruhig(g); } expect(g.x.reg.gaeste.alpen?.[R.DU]).toBeGreaterThan(5); });
  it('Ein Plan wird angekündigt und erst am genannten Tag eröffnet', () => {
    const g = G.newGame(2), r = helvetia(g), n = r.links.length; R.ankuendigen(g, r, 'zue', 'luz'); const ab = r.plan!.ab; expect((ab - g.hour) / 24).toBeGreaterThanOrEqual(50); while (g.hour < ab - 1) { G.tick(g); ruhig(g); } expect(r.links.length).toBe(n); for (let i = 0; i < 48; i++) { G.tick(g); ruhig(g); } expect(r.links.length).toBe(n + 1);
  });
  it('Wer zuerst dort fährt, kommt zuvor', () => {
    const { g, r, s } = linie(), h = helvetia(g); R.ankuendigen(g, h, 'zue', 'fri'); expect(h.plan!.eigen).toBeFalsy(); const rep = g.rep; G.assign(g, s, r.id); for (let i = 0; i < 24 * 30 && h.plan; i++) { G.tick(g); ruhig(g); } expect(h.plan).toBeUndefined(); expect(h.links.some(l => l.includes('fri'))).toBe(false); expect(g.rep).toBeGreaterThan(rep); expect(g.x.s.zaehl.zuvor).toBe(1);
  });
  it('Auf einer Strecke, die du schon fährst, gibt es nichts zuvorzukommen', () => { const { g, r, s } = linie(), h = helvetia(g); G.assign(g, s, r.id); R.ankuendigen(g, h, 'zue', 'fri'); expect(h.plan!.eigen).toBe(true); for (let i = 0; i < 24 * 20; i++) { G.tick(g); ruhig(g); } expect(h.plan).toBeDefined(); });
  it('Absprechen kostet Geld und braucht ein leidliches Verhältnis', () => {
    const g = G.newGame(2), h = helvetia(g); R.ankuendigen(g, h, 'zue', 'luz'); h.rel = -50; expect(R.absprechen(g, 'helvetia')).toMatch(/schlecht/); h.rel = 0; g.cash = 10; expect(R.absprechen(g, 'helvetia')).toMatch(/Geld/); g.cash = 1e5; const p = R.absprachePreis(g, h); expect(R.absprechen(g, 'helvetia')).toBe(null); expect(g.cash).toBe(1e5 - p); expect(h.plan).toBeUndefined(); expect(R.absprechen(g, 'helvetia')).toMatch(/erledigt/);
  });
  it('Nach der Übernahme gehören die Gäste dir', () => { const g = G.newGame(2), h = helvetia(g); g.cash = 1e7; g.rep = G.kaufRuf(h); h.links.push(['zue', 'luz']); g.x.reg.gaeste.alpen = { helvetia: 300 }; g.x.reg.fuehrt.alpen = 'helvetia'; G.buyRival(g, 'helvetia'); expect(h.owned).toBe(true); expect(R.fuehrt(g, 'alpen')).toBe(R.DU); expect(g.x.reg.gaeste.alpen).toEqual({ du: 300 }); });
  it('Schiffe der Rivalen fahren mit wahrer Geschwindigkeit und springen nie', () => {
    const g = G.newGame(2); for (const r of g.rivals) { r.links = [['zue', 'luz'], ['ber', 'par']]; const v = RIVALS.find(x => x.id === r.id)!.kmh; let alt = R.rivalSchiffe(g, 0).filter(s => s.rival === r.id); for (let h = .5; h < 400; h += .5) { const neu = R.rivalSchiffe(g, h).filter(s => s.rival === r.id); neu.forEach((s, i) => { expect(s.t).toBeGreaterThanOrEqual(0); expect(s.t).toBeLessThanOrEqual(1); expect(Math.abs(s.t - alt[i].t) * G.dist(s.a, s.b)).toBeLessThanOrEqual(v * .5 + 1e-6); }); alt = neu; } }
  });
  it('Ältere Spielstände laufen weiter und kennen sofort eine Rangliste', () => {
    const g = G.newGame(1); while (G.yearOf(g) < 1904) { G.tick(g); bot(g); } const alt = JSON.parse(JSON.stringify(g)); delete alt.x.reg; alt.rivals = alt.rivals.filter((r: G.Rival) => r.id !== 'helvetia'); for (const r of alt.rivals) delete r.plan;
    const h = G.migrate(alt); expect(h.rivals.some(r => r.id === 'helvetia')).toBe(true); for (let i = 0; i < 24; i++) G.tick(h); expect(R.fuehrt(h, 'alpen')).toBe(R.DU); expect(Object.values(h.x.reg.gaeste).flatMap(x => Object.values(x)).every(Number.isFinite)).toBe(true); for (let i = 0; i < 24 * 30; i++) G.tick(h); expect(Number.isFinite(h.cash)).toBe(true);
  }, 60000);
  it('Ferne Regionen erscheinen erst, wenn das Gebiet erkundet ist', () => {
    const { g } = linie(); R.regionenTag(g); expect(R.offene(g).length).toBe(7); expect(R.imDunst(g, 'rio')).toBe(true); expect(R.unentdeckt(g)!.n).toBe(8); g.x.reg.gaeste.suedamerika = { plata: 900 }; R.regionenTag(g); expect(R.fuehrt(g, 'suedamerika')).toBeUndefined();
    aufdecken(g, [-43, -23], 260); R.regionenTag(g); expect(R.offenVon(g, 'bue')?.id).toBe('suedamerika'); expect(R.fuehrt(g, 'suedamerika')).toBe('plata'); expect(g.notes.some(n => n.text.includes('Südamerika'))).toBe(true); expect(R.offene(g).length).toBe(8);
    g.x.reg.gaeste.suedamerika.du = 1200; R.regionenTag(g); expect(R.fuehrt(g, 'suedamerika')).toBe(R.DU); expect(R.vorteilK(g, 'fracht')).toBeCloseTo(1.12);
  });
  it('Pläne hinter dem Dunst bleiben verborgen, bis ein Ende erkundet ist', () => {
    const { g } = linie(); R.regionenTag(g); const p = g.rivals.find(r => r.id === 'plata')!, n = g.notes.length; R.ankuendigen(g, p, 'bue', 'rio'); expect(R.plaene(g)).toEqual([]); expect(g.notes.length).toBe(n); g.ports.rio = { level: 1, next: 0, ready: 0 }; R.regionenTag(g); expect(R.plaene(g).length).toBe(1);
  });
  it('Reedereien ferner Regionen bleiben in ihrem Teil der Welt', () => {
    const g = G.newGame(3); g.hour = Math.round((Date.UTC(1924, 0, 1) - G.START) / 3600e3); for (let i = 0; i < 24 * 365 * 4; i++) { G.tick(g); ruhig(g); g.cash = 1e6; } for (const d of RIVALS.filter(d => d.feld)) { const r = g.rivals.find(r => r.id === d.id)!; expect(r.links.length, d.id).toBeGreaterThan(0); expect(r.links.length).toBeLessThanOrEqual(7); for (const o of r.links.flat()) expect(R.imFeld(d, o), o).toBe(true); expect(g.x.race[d.id]).toBeUndefined(); }
  }, 60000);
  it('Ein Spielstand von vor den fernen Regionen behält seinen Stand und kennt erkundete Regionen sofort', () => {
    const g = G.newGame(1); g.hour = Math.round((Date.UTC(1935, 0, 1) - G.START) / 3600e3); g.ports.ney = { level: 2, next: 0, ready: 0 }; g.rivals = g.rivals.filter(r => !RIVALS.find(d => d.id === r.id)!.feld); g.rivals.find(r => r.id === 'hudson')!.links = [['ney', 'chi']]; g.x.reg = { an: true, gaeste: { alpen: { du: 500, helvetia: 90 } }, fuehrt: { alpen: 'du' }, war: ['alpen'] };
    const h = G.migrate(JSON.parse(JSON.stringify(g))), n = h.notes.length; expect(h.rivals.length).toBe(RIVALS.length); R.regionenTag(h); expect(h.x.reg.gaeste.alpen).toEqual({ du: 500, helvetia: 90 }); expect(h.x.reg.fuehrt.alpen).toBe('du'); expect(h.x.reg.offen).toEqual(['ostkueste']); expect(R.fuehrt(h, 'ostkueste')).toBe('hudson'); expect(h.notes.length).toBe(n);
  });
});
