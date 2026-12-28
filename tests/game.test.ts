import { describe, expect, it } from 'vitest';
import * as G from '../src/sim/game';
import { balance, hallFits, specs, type Design } from '../src/sim/design';
import { CITIES, CRISES, ENGINES, FRAMES, HALLS, SHAPES, CABINS, TECHS, PORTS } from '../src/sim/data';
import * as D from '../src/sim/depth';
import { umfeld } from '../src/ui/umfeld';
import { EVENTS, answer, eventCtx, eventDef } from '../src/sim/events';
import { BUILDINGS, MODULES, TRAITS, WORKS } from '../src/sim/extras';
const has = (g: G.Game, x: { req?: string }) => !x.req || g.techs.includes(x.req);
const last = <T extends { req?: string }>(g: G.Game, a: T[]) => a.filter(x => has(g, x)).at(-1)!;
/** Einfacher Mitspieler: baut, verbindet, forscht. Prüft, dass die Wirtschaft trägt. */
export function bot(g: G.Game) {
  for (const c of g.crises.slice()) G.resolveCrisis(g, c.id, CRISES.find(d => d.id === c.def)!.options.findIndex(o => o.safe));
  if (g.x.event) { const d = eventDef(g.x.event.id), c = eventCtx(g), i = d.options.findIndex(o => !o.can || o.can(g, c)); answer(g, i); }
  if (g.hour % 24) return;
  const po = D.openPolicies(g)[0]; if (po) D.choosePolicy(g, po.id); for (const c of D.allCaptains(g)) while (c.picks) D.pickTalent(g, c.name, D.talentChoice(c)[0].id);
  if (g.ships.length && g.x.crew.length < Math.ceil(g.ships.length / 3) && g.x.applicants.length && g.cash > 60e3) D.hireCaptain(g, g.x.applicants[0].name);
  if (g.cash > 250e3 && g.hour % 720 === 0) { for (const c of new Set(g.routes.flatMap(r => r.stops))) { const b = BUILDINGS.find(b => (!b.req || g.techs.includes(b.req)) && !g.x.build[c]?.some(x => x.id === b.id)); if (b && !D.addBuilding(g, c, b.id)) break; } }
  if (g.cash > 2.5e6 && g.hour % 1440 === 0) for (const w of WORKS) if ((g.x.works[w.id] ?? 0) < 3 && !D.buildWork(g, w.id)) break;
  if (g.cash < 60e3) G.borrow(g, 100e3); else if (g.loan && g.cash > 900e3) G.borrow(g, -g.loan);
  if (g.cash < 100e3 && g.engineers > 4) G.hire(g, -1);
  if (!g.research) { const t = TECHS.filter(t => G.techOpen(g, t.id)).sort((a, b) => G.techCost(g, a.id) - G.techCost(g, b.id))[0]; if (t && G.techCost(g, t.id) < t.cost * 1.8) G.research(g, t.id); }
  if (g.cash > 200e3 && g.engineers < G.maxEngineers(g) && g.hour % 240 === 0) G.hire(g, 1);
  for (const s of g.ships) if ((g.hour - s.built) / 8766 > 13 && s.charter == null && g.cash > 300e3 && g.ships.length > 2) { if (s.status === 'dock' && g.ships.length > 2) { const r = s.route; if (!G.sellShip(g, s) && r) G.removeRoute(g, r); break; } }
  const hall = last(g, HALLS); if (!g.halls.some(h => h.type === hall.id) && g.halls.length < 6 && g.cash + Math.max(0, G.creditLimit(g) - g.loan) * .8 > hall.cost + 150e3) { if (g.cash < hall.cost + 100e3) G.borrow(g, hall.cost + 100e3 - g.cash); G.buildHall(g, hall.id); }
  const free = g.halls.filter(h => h.ready <= g.hour && !h.job && h.service == null).at(-1);
  if (free && g.ships.length < 14 && !(g.halls.length === 1 && g.ships.length > 1)) {
    const h = HALLS.find(x => x.id === free.type)!, base = G.starterDesign(g), sh = last(g, SHAPES), fr = last(g, FRAMES), en = last(g, ENGINES), can = g.cash * .8;
    const reach = Math.min(7000, 240 + Math.pow(G.yearOf(g) - 1900, 1.55) * 26), worth = (d: Design) => { const s = specs(d, g.techs); return s.kmh * (Math.min(d.pax, 90) + 5 + d.mail * 10 + d.freight) / Math.pow(s.cost, .75); };
    const list = [1, .85, .7].flatMap(k => [2, 3, 4, 5].map(n => { const D = Math.min(h.D - 2, (h.L - 5) / 6) * k; return balance({ ...base, L: Math.min(h.L - 5, D * (sh.cp > .7 ? 11 : 8)), D, shape: sh.id, frame: fr.id, engine: en.id, engines: n, cabin: last(g, CABINS).id, gas: g.techs.includes('helium') ? 'He' : 'H2', mods: MODULES.filter(m => (!m.req || g.techs.includes(m.req)) && ['erdung', 'loesch', 'kueche', 'werkstatt', 'wetterfunk'].includes(m.id)).slice(0, 2).map(m => m.id) }, g.techs, reach); }));
    const o = list.filter(d => !specs(d, g.techs).problems.length && hallFits(free.type, d) && specs(d, g.techs).cost * 1.2 < can).sort((a, b) => worth(b) - worth(a))[0];
    if (o) { const c = specs(o, g.techs).cost * 1.2; if (g.cash < c) G.borrow(g, c - g.cash); G.orderShip(g, free.id, o); }
  }
  for (const s of g.ships) if (s.route == null && s.charter == null) {
    const sp = G.shipSpecs(s), near = CITIES.filter(c => G.dist('fri', c.id) < sp.range * .95); let best: [string, string] | null = null, top = 0;
    for (const a of near) for (const b of near) { if (a.id >= b.id || g.routes.some(r => r.stops.includes(a.id) && r.stops.includes(b.id))) continue; const d = G.dist(a.id, b.id); if (d > sp.range * .95 || d < 60) continue; const n = G.demand(g, a.id, b.id), v = (Math.min(s.design.pax, n.pax * 3) * G.fare(g, d)) / (d / sp.cruise + 7); if (v > top) { top = v; best = [a.id, b.id]; } }
    if (!best) continue;
    for (const id of best) { const p = g.ports[id], l = p?.level ?? 0; if (sp.V > PORTS[l].maxV && !(p?.ready > g.hour)) G.buildPort(g, id); }
    if (!G.legProblem(g, s, ...best)) { const r = G.createRoute(g, best); if (typeof r !== 'string') G.assign(g, s, r.id); }
  }
  for (const c of g.charters) if (c.ship == null) { const s = g.ships.find(s => s.charter == null && !G.charterProblem(g, s, c)); if (s) G.takeCharter(g, s, c); }
}
const run = (g: G.Game, years: number, f = bot) => { const end = g.hour + years * 8766; while (g.hour < end && !g.over) { G.tick(g); f(g); } };
describe('Spielverlauf', () => {
  it('Untätigkeit ruiniert erst nach Jahren', () => { const g = G.newGame(); run(g, 5, () => {}); expect(g.over).toBe(false); });
  it('das erste Schiff ist baubar und verdient', () => { const g = G.newGame(); const d = G.starterDesign(g); expect(specs(d).problems).toEqual([]); run(g, 3); expect(g.stats.shipsBuilt).toBeGreaterThan(0); expect(g.stats.pax).toBeGreaterThan(200); });
  it('ein besonnener Mitspieler kommt durch alle Epochen', () => { for (const seed of process.env.VERBOSE ? [1, 2] : [1, 2, 3]) { const g = G.newGame(seed); for (let y = 1900; y < 1955; y += 5) { run(g, 5); if (process.env.VERBOSE) process.stderr.write([seed, Math.round(G.yearOf(g)), 'Geld', Math.round(g.cash / 1e3) + 'k', 'Schiffe', g.ships.length, 'verloren', g.stats.lost, 'Ruf', Math.round(g.rep), 'Vertrauen', Math.round(g.x.trust), 'Konj', g.x.econ.level, 'Umsteiger', Math.round(g.x.transfers), 'Anlagen', Object.values(g.x.build).flat().length, 'Werke', Object.values(g.x.works).reduce((a, b) => a + b, 0), 'Kap', D.allCaptains(g).map(c => Math.round(c.skill) + '/' + Math.round(c.tired)).join(), 'Technik', g.techs.length, 'Fahrgäste', g.stats.pax, 'Ziele', g.goalsDone.length, 'Strecke', Math.round(g.stats.maxLeg), g.stats.marks.join(), JSON.stringify(g.books.slice(-60).reduce((a: any, b) => { for (const [k, v] of Object.entries(b.book)) a[k] = Math.round((a[k] ?? 0) + v / 1e3); return a; }, {}))].join(" ") + "\n"); } expect(g.over).toBe(false); expect(g.epoch).toBe(5); expect(g.techs.length).toBeGreaterThan(20); } }, 120000);
  it('Spielstand übersteht Speichern und Laden und bleibt gleich', () => { const g = G.newGame(7); run(g, 2); const h: G.Game = JSON.parse(JSON.stringify(g)); run(g, 1); run(h, 1); expect(h).toEqual(g); });
  it('Texte und Folgen aller Ereignisse laufen durch', () => { const g = G.newGame(3); run(g, 24); expect(g.ships.length).toBeGreaterThan(1); for (const e of EVENTS) for (let i = 0; i < e.options.length; i++) { const h: G.Game = JSON.parse(JSON.stringify(g)); h.cash = 5e6; for (const r of h.rivals) { r.rel = 30; if (!r.links.length) r.links.push(['par', 'lon']); } h.x.event = { id: e.id, ship: h.ships[0].id, rival: h.rivals[0].id, city: 'fri' }; const t = e.text(h, eventCtx(h)); expect(t).not.toMatch(/undefined|NaN/); const a = answer(h, i); expect(typeof a).toBe('string'); expect(a).not.toMatch(/undefined|NaN/); expect(Number.isFinite(h.cash)).toBe(true); } }, 60000);
  it('Blitzableiter und Helium senken die Brandgefahr, ein Brand liefert den Film', () => { const g = G.newGame(4); run(g, 4); const s = g.ships[0], a = D.fireRisk(g, s, 1); s.design = { ...s.design, mods: [] }; const o = D.fireRisk(g, s, 1); s.design = { ...s.design, mods: ['erdung'] }; expect(D.fireRisk(g, s, 1)).toBeLessThan(o * .4); expect(o).toBeLessThan(.3); expect(a).toBeLessThanOrEqual(o); s.design.gas = 'He'; expect(D.fireRisk(g, s, 1)).toBe(0); s.design.gas = 'H2'; g.crises = [{ id: 999, def: 'sturm', ship: s.id }]; s.status = 'fahrt'; const r = G.resolveCrisis(g, 999, 0, { damage: 40, hours: 1, ok: false, fire: true }); expect(r.lost && r.fire).toBe(true); expect(g.x.film!.saved).toBeLessThan(g.x.film!.people); expect(g.x.later.some(l => l.id === 'untersuchung')).toBe(true); });
  it('alte Spielstände werden angehoben', () => { const g: any = G.newGame(5); run(g, 3); delete g.x; g.v = 1; for (const r of g.rivals) { delete r.rel; delete r.war; delete r.pact; } for (const s of g.ships) { const { name, skill, wage } = s.captain; s.captain = { name, skill, wage }; } const h = G.migrate(JSON.parse(JSON.stringify(g))); run(h, 2); expect(h.ships[0].captain.traits.length).toBeGreaterThan(0); expect(Number.isFinite(h.cash)).toBe(true); });
  it('Umsteiger, Hafenanlagen, Lager und Rivalen wirken', () => { const g = G.newGame(6); g.cash = 5e6; for (const c of ['stu', 'mue', 'zue']) g.ports[c] = { level: 2, next: 0, ready: 0 }; const r = G.createRoute(g, ['fri', 'stu']) as G.Route, q = G.createRoute(g, ['fri', 'mue']) as G.Route; run(g, 1, h => { h.crises = []; if (h.hour % 24 === 0 && !h.halls[0].job && !h.ships.length) G.orderShip(h, 1, G.starterDesign(h)); if (h.ships[0]) h.ships[0].route = q.id; }); expect(D.transfers(g, r, 'fri', 'stu')).toBe(0); const n = G.demand(g, 'fri', 'stu').pax; expect(D.addBuilding(g, 'fri', 'gasthalle')).toBe(null); g.x.build.fri[0].ready = 0; expect(D.transfers(g, r, 'fri', 'stu')).toBeGreaterThan(0); expect(G.demand(g, 'fri', 'stu').pax).toBeGreaterThan(n); const k = D.use(g, 'benzin', 5); expect(D.trade(g, 'benzin', 10)).toBe(null); expect(k).toBeGreaterThan(0); expect(D.use(g, 'benzin', 5)).toBe(0); g.rivals[0].links = [['par', 'lon'], ['par', 'ams']]; g.rivals[0].rel = 20; expect(D.pact(g, 'midi')).toBe(null); expect(D.rivalMay(g, g.rivals[0], 'par', 'stu')).toBe(false); expect(TRAITS.length).toBeGreaterThan(8); });
  it('Ereignisse melden sich für das kleine Fenster', () => { const g = G.newGame(8); const arten = new Set<string>(); run(g, 4, h => { bot(h); for (const s of h.x.szenen.splice(0)) { arten.add(s.art); expect(Math.abs(s.p[1])).toBeLessThan(90); if (s.art !== 'bild') expect(s.name && s.L && s.D && s.tag).toBeTruthy(); } }); expect(arten).toContain('start'); expect(arten).toContain('bild'); expect(arten).toContain('gewitter'); });
});
describe('Umgebung', () => {
  const b = (r: number, g: number, b: number, min: number, max: number) => () => ({ r, g, b, e: max, min, max });
  it('erkennt Meer, Küste, Gebirge, Wüste, Schnee und Stadt', () => {
    expect(umfeld([3, 56], b(20, 40, 70, 0, 0), () => false)).toMatchObject({ land: 'meer', ort: 'Nordsee', stadt: null }); expect(umfeld([11, 47.1], b(60, 65, 40, 38, 138), () => true)).toMatchObject({ land: 'berge', ort: 'Alpen, bei Innsbruck' });
    expect(umfeld([20, 25], b(197, 173, 135, 20, 30), () => true)).toMatchObject({ land: 'flach', klima: 'wueste' }); expect(umfeld([100, 68], b(200, 205, 206, 10, 40), () => true).klima).toBe('schnee'); expect(umfeld([2.4, 48.8], b(65, 68, 39, 2, 5), () => true)).toMatchObject({ land: 'flach', stadt: 'par', ort: 'bei Paris' });
    expect(umfeld([-1, 50.6], b(50, 60, 30, 2, 8), p => p[1] > 50.6).land).toBe('kueste');
  });
});
