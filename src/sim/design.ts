// Entwurf eines Luftschiffs und die Rechnung dahinter. Geprüft an LZ 1, LZ 10, LZ 127 und LZ 129 (tests/design.test.ts).
import { faktor, type Eff } from './baum';
import { MOD_LAST, MOD_PREIS, einbauten, modK, modStufe } from './extras';
import { CABINS, ENGINES, FRAMES, HALLS, SHAPES, STRAFF } from './data';
export interface Design { name: string; L: number; D: number; shape: string; frame: string; gas: 'H2' | 'He'; engine: string; engines: number; cabin: string; pax: number; mail: number; freight: number; fuel: number; /** Bordausstattung */ mods?: string[] }
export interface Specs {
  V: number; lift: number; empty: number; useful: number; reserve: number; crew: number; kmh: number; cruise: number; range: number; hours: number; burn: number; cost: number; gasCost: number; work: number; strength: number;
  parts: { frame: number; hull: number; cells: number; engines: number; cabin: number; base: number; mods: number }; slots: number; problems: string[]; warnings: string[];
}
export const H2_PRICE = .16, HE_PRICE = .9;
const by = <T extends { id: string }>(a: T[], id: string) => a.find(x => x.id === id) ?? a[0];
export const engineOf = (d: Design) => by(ENGINES, d.engine), frameOf = (d: Design) => by(FRAMES, d.frame), shapeOf = (d: Design) => by(SHAPES, d.shape), cabinOf = (d: Design) => by(CABINS, d.cabin);
export function specs(d: Design, techs: readonly string[] = []): Specs {
  const has = (t: string) => techs.includes(t), e = engineOf(d), f = frameOf(d), s = shapeOf(d), c = cabinOf(d), K = (k: Eff) => faktor(techs, k) * modK(d, k);
  const V = s.cp * Math.PI / 4 * d.D * d.D * d.L, area = Math.PI * d.D * d.L * (s.cp > .7 ? .9 : .8), slim = d.L / d.D;
  const lift = V / 1000 * (d.gas === 'H2' ? 1.1 : 1.02) * .96 * K('auftrieb');
  const frame = f.k * V / 1000 * (has('dreieck') ? .88 : 1) * K('gerippe') * (1 + Math.max(0, slim - 9) * .035);
  const hull = area * .00048, cells = area * (has('gelatine') ? .00016 : .00026) * K('zelle'), engines = d.engines * (e.kg * 1.35 + 120) / 1000, crew = Math.round(5 + V / 5200), base = .4 + V * .000022 + crew * .1, cabin = d.pax * c.kg / 1000;
  const M = einbauten(d), size = Math.sqrt(Math.max(.35, V / 20000)), mods = M.reduce((a, m) => a + m.t * MOD_LAST[modStufe(d, m.id)], 0) * size, slots = 2 + Math.floor(Math.sqrt(V / 14000));
  const empty = frame + hull + cells + engines + base + mods, useful = lift - empty, reserve = useful - cabin - d.mail - d.freight - d.fuel;
  const kw = d.engines * e.kw, v = Math.cbrt(kw * 1000 * e.eta * K('schraube') / (.6 * s.cd * K('widerstand') * Math.pow(V, 2 / 3)));
  const kmh = v * 3.6, cruise = kmh * .82, burn = kw * .56 * e.sfc / 1000, hours = burn > 0 ? d.fuel / burn * (has('blaugas') ? 1.25 : 1) * (d.mods?.includes('tanks') ? 1.18 : 1) * (has('entdecker') ? 1.08 : 1) * K('reichweite') : 0, range = hours * cruise * .85;
  const strength = f.strength * (has('kiel') ? 1.15 : 1) * (has('leitwerk') ? 1.1 : 1) * K('festigkeit') * Math.min(1.1, Math.max(.7, 1.3 - slim * .045));
  const cost = Math.max(1, Math.pow(V / 20000, .35)) * (25000 + frame * f.cost + area * 21 + d.engines * e.cost + d.pax * c.cost + (d.mail + d.freight) * 1500) + M.reduce((a, m) => a + m.cost * MOD_PREIS[modStufe(d, m.id)], 0) * size;
  const gasCost = V * (d.gas === 'H2' ? H2_PRICE : HE_PRICE), work = 900 * Math.pow(V / 1000, .58) / STRAFF;
  const problems: string[] = [], warnings: string[] = [];
  if (reserve < 0) problems.push(`Zu schwer: ${(-reserve).toFixed(1).replace('.', ',')} t mehr als der Auftrieb trägt.`);
  if (slim > 13) problems.push('Zu schlank: Der Rumpf würde knicken. Länge höchstens 13-mal Durchmesser.');
  if (slim < 5) problems.push('Zu gedrungen: Das Schiff ließe sich nicht steuern. Länge mindestens 5-mal Durchmesser.');
  if (M.length > slots) problems.push(`Zu viel Ausstattung: Dieses Schiff hat Platz für ${slots} Einbauten.`);
  if (kmh < 25) problems.push('Zu langsam: Unter 25 km/h treibt der Wind das Schiff ab.');
  if (d.pax + d.mail + d.freight <= 0) problems.push('Ohne Fahrgäste, Post oder Fracht verdient das Schiff nichts.');
  if (hours < 4) problems.push('Zu wenig Kraftstoff für eine Fahrt.');
  if (reserve >= 0 && reserve < lift * .02) warnings.push('Kaum Reserve: Regen und Eis machen das Schiff schnell zu schwer.');
  if (reserve > lift * .12) warnings.push('Viel ungenutzter Auftrieb: Mehr Plätze, Fracht oder Kraftstoff passen hinein.');
  if (hours > c.maxH * 1.6 && d.pax) warnings.push(`${c.name}: Fahrgäste reisen damit höchstens ${c.maxH} Stunden am Stück.`);
  return { V, lift, empty, useful, reserve, crew, kmh, cruise, range, hours, burn, cost, gasCost, work, strength, parts: { frame, hull, cells, engines, cabin, base, mods }, slots, problems, warnings };
}
export const hallFits = (hall: string, d: Design) => { const h = by(HALLS, hall); return d.L <= h.L - 4 && d.D <= h.D - 1.5; };
/** Füllt die freie Tragkraft: ein Teil Kraftstoff, der Rest Nutzlast. */
export function balance(d: Design, techs: readonly string[], target = 300): Design {
  const n = { ...d, pax: 0, mail: 0, freight: 0, fuel: 0 }; let sp = specs(n, techs);
  n.fuel = Math.min(sp.useful * .7, Math.max(.05, target / Math.max(1, sp.cruise * .85) * sp.burn / (techs.includes('blaugas') ? 1.25 : 1)));
  n.fuel = Math.ceil(n.fuel * 20) / 20;
  let free = Math.max(0, sp.useful - n.fuel - sp.lift * .035);
  if (techs.includes('post')) { n.mail = Math.floor(Math.min(free * .12, 12) * 10) / 10; free -= n.mail; }
  if (techs.includes('fracht')) { n.freight = Math.floor(free * .3 * 2) / 2; free -= n.freight; }
  n.pax = Math.max(0, Math.floor(free * 1000 / cabinOf(n).kg)); return n;
}
