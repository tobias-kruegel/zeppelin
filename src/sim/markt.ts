// Rohstoffe, Lager, eigene Werke und Konjunktur. Bei üblichen Preisen kostet alles so viel wie ohne Markt, erst Kurse, Vorrat und Werke machen den Unterschied
import { ECON, BAUSTOFFE, GOODS, WEIN, WERK_NACHLASS, WERK_STUFEN, WORKS, type Bereich, type Good } from './extras';
import { cabinOf, engineOf, frameOf } from './design';
import type { Gruppe } from './durchgang';
import * as G from './game';
import type { Game, Ship } from './game';
const { clamp } = { clamp: (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)) };
const pol = (g: Game, id: string) => g.x.policies.includes(id);
/** Was die Märkte in Mark ausgemacht haben, plus ist gut für die Kasse */
export interface Wirkung { /** Tagespreise gegen übliche Preise */ preis: number; /** Vorrat und Handel */ lager: number; /** Nachlass aus eigenen Werken */ werk: number; /** Gewinn eigener Werke */ gewinn: number; /** Wein für Fahrgäste */ wein: number }
export interface Markt { /** Tage seit Beginn der Zählung */ tage: number; /** Verbrauch, geglättet über zwei Monate */ verbrauch: Record<Good, number>; /** Einkaufspreis je Einheit im Lager */ ein: Record<Good, number>; /** Preise der letzten 52 Wochen, 1 = üblich */ kurs: Record<Good, number[]>; monat: Wirkung; jahr: Wirkung[] }
export const jeWare = (v: number) => Object.fromEntries(GOODS.map(o => [o.id, v])) as Record<Good, number>;
const nichts = (): Wirkung => ({ preis: 0, lager: 0, werk: 0, gewinn: 0, wein: 0 });
export const neuerMarkt = (): Markt => ({ tage: 0, verbrauch: jeWare(0), ein: jeWare(0), kurs: Object.fromEntries(GOODS.map(o => [o.id, []])) as unknown as Record<Good, number[]>, monat: nichts(), jahr: [] });
export const ware = (id: Good) => GOODS.find(x => x.id === id)!;

/** Ältere Spielstände kennen nur fünf Rohstoffe: Fehlendes kommt dazu, Vorhandenes bleibt */
export function marktErgaenzen(g: Game) {
  const x = g.x, neu = neuerMarkt(), m = x.markt; x.price = { ...jeWare(1), ...x.price }; x.stock = { ...jeWare(0), ...x.stock };
  x.markt = { ...neu, ...m, verbrauch: { ...neu.verbrauch, ...m?.verbrauch }, ein: { ...neu.ein, ...m?.ein }, kurs: { ...neu.kurs, ...m?.kurs }, monat: { ...neu.monat, ...m?.monat } };
  for (const o of GOODS) if (x.stock[o.id] > 0 && !x.markt.ein[o.id]) x.markt.ein[o.id] = goodPrice(g, o.id); // Einkaufspreis unbekannt: ab heute zählen
  // Schiffe ohne Fahrtbuch: bisheriger Schnitt an Fahrten auf ihrer Linie
  for (const s of g.ships) { const r = g.routes.find(r => r.id === s.route); if (s.verbrauch || !r || !s.trips) continue; const n = s.trips / Math.max(30, (g.hour - s.built) / 24) * 60 / (r.stops.length - 1); s.verbrauch = { ...leeresBuch(g), seit: g.hour - 24 * 600 }; for (let i = 1; i < r.stops.length; i++) fahrtbuch(g, s, G.fahrtBedarf(g, s, r.stops[i - 1], G.dist(r.stops[i - 1], r.stops[i])), n); }
}

// ---------- Preise und Lager ----------
const werkZu = (g: Game, id: Good) => { const w = WORKS.find(w => w.goods.includes(id)); return w ? g.x.works[w.id] ?? 0 : 0; };
const ueblich = (g: Game, id: Good) => ware(id).price * (id === 'helium' && pol(g, 'heliumwelt') ? .5 : 1) * (id === 'gas' && pol(g, 'wasserstoff') ? .25 : 1);
export const goodPrice = (g: Game, id: Good) => ueblich(g, id) * g.x.price[id] * (1 - WERK_NACHLASS * werkZu(g, id));
/** Nimmt erst aus dem Lager, kauft den Rest zum Tagespreis. Liefert die Kosten. */
export function use(g: Game, id: Good, n: number, k = 1) {
  const m = g.x.markt, a = Math.min(g.x.stock[id], n), p = goodPrice(g, id), b = n - a, voll = ueblich(g, id) * g.x.price[id]; g.x.stock[id] -= a; m.verbrauch[id] += n;
  m.monat.lager += a * (p - m.ein[id]) * k; m.monat.preis += b * (ueblich(g, id) - voll) * k; m.monat.werk += b * (voll - p) * k; return b * p * k;
}
/** Legt Ware ins Lager, bezahlt ist sie schon */
export function einlagern(g: Game, id: Good, n: number, kosten: number) { const m = g.x.markt, s = g.x.stock[id]; m.ein[id] = (m.ein[id] * s + kosten) / Math.max(1e-9, s + n); g.x.stock[id] = s + n; }
export const stockValue = (g: Game) => GOODS.reduce((a, x) => a + g.x.stock[x.id] * x.price, 0);
/** Vorrat mit Wert zum heutigen Preis und dem, was er gekostet hat, das Wertvollste zuerst */
export const lagerliste = (g: Game) => GOODS.filter(o => g.x.stock[o.id] > .05).map(o => ({ id: o.id, menge: g.x.stock[o.id], wert: g.x.stock[o.id] * goodPrice(g, o.id), ein: g.x.stock[o.id] * g.x.markt.ein[o.id] })).sort((a, b) => b.wert - a.wert);
export const stockRoom = (g: Game) => 90e3 + g.epoch * 200e3 + g.halls.length * 50e3;
export function trade(g: Game, id: Good, n: number) {
  const x = ware(id), p = goodPrice(g, id), m = g.x.markt.monat, nachlass = ueblich(g, id) * g.x.price[id] - p;
  if (n > 0) { n = Math.min(n, (stockRoom(g) - stockValue(g)) / x.price, g.cash / p); if (n < .5) return g.cash < p ? 'Dafür reicht das Geld nicht.' : 'Das Lager ist voll.'; einlagern(g, id, n, n * p); G.pay(g, 'markt', -n * p); m.werk += n * nachlass; }
  else { n = Math.min(-n, g.x.stock[id]); if (n <= 0) return 'Davon liegt nichts im Lager.'; g.x.stock[id] -= n; G.pay(g, 'markt', n * p * .95); m.lager += n * (p * .95 - g.x.markt.ein[id]); m.werk -= n * nachlass; } return null;
}

// ---------- Bedarf ----------
/** Verbrauch im Monat. Beim Wein zählt, was die Fahrgäste trinken würden */
export const bedarf = (g: Game, id: Good) => id === 'wein' ? g.flow / 12 / WEIN.gaeste : g.x.markt.verbrauch[id] / (60 * (1 - Math.exp(-Math.max(1, g.x.markt.tage) / 60))) * 30;
/** Was den Schiffen in den Hallen bis zur Fertigstellung noch fehlt */
export const baustelle = (g: Game, id: Good) => g.halls.reduce((a, h) => a + (h.job ? (schiffsMaterial(g, h.job)[id] ?? 0) * (1 - h.job.done) : 0), 0);
/** Handelsübliche Menge: ein Vierteljahr oder das laufende Schiff, höchstens ein Achtel des Lagers */
export function lot(g: Game, id: Good) { const p = ware(id).price, room = stockRoom(g), n = clamp(Math.max(bedarf(g, id) * 3, baustelle(g, id)) || room / 24 / p, 1, Math.max(1, room / 8 / p)), r = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1)); return Math.ceil(n / r - 1e-6) * r; }
/** Zeigt sich ein Rohstoff überhaupt? Helium erst mit der Technik, Goldschlägerhaut nur bis zu den Kunststoffzellen */
export const imHandel = (g: Game, id: Good) => g.x.stock[id] > .01 || (id === 'haeute' ? !G.has(g, 'gelatine') || baustelle(g, id) > 0 : !ware(id).req || G.has(g, ware(id).req!));

// ---------- Verbraucher ----------
type Liste = Partial<Record<Good, number>>;
const wert = (l: Liste) => Object.entries(l).reduce((a, [id, n]) => a + n! * ware(id as Good).price, 0);
/** Material für ein ganzes Schiff. Es steckt in den Baukosten und macht sie bei üblichen Preisen nicht höher */
export function schiffsMaterial(g: Game, j: Pick<G.Job, 'design' | 'techs'>): Liste {
  const d = j.design, sp = G.shipSpecs(j), A = sp.parts.hull / .00048, E = d.engines * engineOf(d).cost, C = d.pax * cabinOf(d).cost, F = sp.parts.frame * frameOf(d).cost, holz = d.frame === 'holz', q = (id: Good, v: number) => v / ware(id).price;
  const l: Liste = { alu: holz ? 0 : sp.parts.frame * 5, stoff: sp.parts.hull * 25, holz: q('holz', C * .1 + (holz ? F * .4 : 0)), stahl: q('stahl', E * .12), kupfer: q('kupfer', E * .1), lack: q('lack', A * 2), glas: q('glas', C * .06), leder: q('leder', C * .1), [j.techs.includes('gelatine') ? 'gummi' : 'haeute']: q(j.techs.includes('gelatine') ? 'gummi' : 'haeute', A * 3.5) };
  const k = Math.min(1, sp.cost * G.shipCostK(g) * .7 * .9 / wert(l)); for (const id in l) l[id as Good]! *= k; return l;
}
/** Kosten eines Bautags: Anteil „part“ am ganzen Schiff, Material aus Lager und Markt */
export function baurate(g: Game, j: G.Job, part: number) { const l = schiffsMaterial(g, j); let v = (G.shipSpecs(j).cost * G.shipCostK(g) * .7 - wert(l)) * part; for (const [id, n] of Object.entries(l)) v += use(g, id as Good, n! * part); return v; }
/** Preis eines Bauwerks: Löhne und übrige Kosten mal k, dazu Zement, Stahl und Holz aus Lager und Markt */
export const bauPreis = (g: Game, grund: number, k = 1) => BAUSTOFFE.reduce((a, [id, t]) => { const n = grund * t / ware(id).price; return a + (n - Math.min(n, g.x.stock[id])) * goodPrice(g, id); }, grund * k * (1 - BAUSTOFFE.reduce((a, b) => a + b[1], 0)));
/** Bucht das Material dazu aus. Der Preis muss vorher feststehen */
export const materialNehmen = (g: Game, grund: number) => { for (const [id, t] of BAUSTOFFE) use(g, id, grund * t / ware(id).price); };
/** Tausch von festen Kosten gegen Marktware: Liefert, was der Tag gegenüber den üblichen Kosten mehr kostet */
const tausch = (g: Game, id: Good, v: number) => use(g, id, v / ware(id).price) - v;
/** Öl, Dichtungen und Verpflegung stecken im Unterhalt der Schiffe */
export const pflege = (g: Game) => g.ships.reduce((a, s) => { const p = G.pflegeKosten(g, s); return a + tausch(g, 'oel', p * .15) + tausch(g, 'gummi', p * .12) + tausch(g, 'proviant', G.shipSpecs(s).crew * 6 * G.wages(g) * .3); }, 0);
/** Ein Viertel des Unterhalts von Hallen und Häfen ist Kohle */
export const heizen = (g: Game, unterhalt: number) => tausch(g, 'kohle', unterhalt * .25);
/** Wein kommt nur aus dem Lager, von selbst wird keiner gekauft */
export function weinLaden(g: Game, s: Ship, neu: Gruppe[]) { const n = neu.reduce((a, x) => a + x.n, 0) / WEIN.gaeste, x = g.x; if (!n || x.stock.wein < n) return; x.stock.wein -= n; x.markt.verbrauch.wein += n; x.markt.monat.wein -= n * x.markt.ein.wein; s.wein = true; for (const p of neu) p.wein = true; if (s.verbrauch) s.verbrauch.wein -= n * x.markt.ein.wein; }
export function weinErtrag(g: Game, s: Ship, fahrgeld: number) { const v = fahrgeld * WEIN.mehr; if (s.verbrauch) s.verbrauch.wein += v; g.x.markt.monat.wein += v; return v; }

// ---------- Betriebskosten und Vorteil ----------
/** Summe der Fahrten, klingt über zwei Monate ab. Mit K: nach Nachlässen durch Anlagen am Startort */
export interface Fahrtbuch { seit: number; fahrten: number; benzin: number; benzinK: number; gas: number; gasK: number; /** Löhne der Haltemannschaft */ boden: number; /** Mehr Fahrgeld durch Wein, abzüglich Wein */ wein: number }
const leeresBuch = (g: Game): Fahrtbuch => ({ seit: g.hour, fahrten: 0, benzin: 0, benzinK: 0, gas: 0, gasK: 0, boden: 0, wein: 0 });
export function fahrtbuch(g: Game, s: Ship, f: ReturnType<typeof G.fahrtBedarf>, n = 1) { const b = s.verbrauch ??= leeresBuch(g); b.fahrten += n; b.benzin += f.benzin * n; b.benzinK += f.benzin * f.benzinK * n; b.gas += f.gas * n; b.gasK += f.gas * f.gasK * n; b.boden += f.boden * n; }
export interface Vorteil { /** Kosten zu üblichen Preisen */ ueblich: number; /** Kosten heute, Lagerware zum Einkaufspreis */ kosten: number; preis: number; lager: number; werk: number }
export interface Posten extends Vorteil { id: Good; menge: number }
export const summe = (l: Vorteil[]): Vorteil => l.reduce((a, p) => ({ ueblich: a.ueblich + p.ueblich, kosten: a.kosten + p.kosten, preis: a.preis + p.preis, lager: a.lager + p.lager, werk: a.werk + p.werk }), { ueblich: 0, kosten: 0, preis: 0, lager: 0, werk: 0 });
/** Kosten einer Menge und warum sie vom Üblichen abweichen. „da“ ist der Anteil aus dem Lager, „k“ ein Faktor auf den Preis */
function posten(g: Game, id: Good, menge: number, da: number, k = 1): Posten {
  const u = ueblich(g, id), voll = u * g.x.price[id], p = goodPrice(g, id), n = menge * k, preis = n * (1 - da) * (u - voll), werk = n * (1 - da) * (voll - p), lager = n * da * (u - g.x.markt.ein[id]); return { id, menge, ueblich: n * u, kosten: n * u - preis - werk - lager, preis, werk, lager };
}
/** Was ein Schiff im Monat kostet: Material zu heutigen Preisen und Personal */
export function betrieb(g: Game, s: Ship) {
  const sp = G.shipSpecs(s), w = G.wages(g), pf = G.pflegeKosten(g, s) * 30, b = s.verbrauch ?? leeresBuch(g), m = 30 / (60 * (1 - Math.exp(-Math.max(14, (g.hour - b.seit) / 24) / 60)));
  const teil = (id: Good, n: number, k = 1) => posten(g, id, n, n > 0 ? Math.min(1, g.x.stock[id] / Math.max(n, bedarf(g, id))) : 0, k), fest = (id: Good, v: number) => teil(id, v / ware(id).price);
  const material = [teil('benzin', b.benzin * m, b.benzin ? b.benzinK / b.benzin : 1), teil(s.design.gas === 'H2' ? 'gas' : 'helium', b.gas * m, b.gas ? b.gasK / b.gas : 1), fest('oel', pf * .15), fest('gummi', pf * .12), fest('proviant', sp.crew * 6 * w * .3 * 30)], v = summe(material), ersatz = pf * .73;
  const personal = { mannschaft: sp.crew * 6 * w * .7 * 30, kapitaen: s.captain.wage * w * 30, boden: 70 * Math.pow(sp.V / 20000, 2) * w * 30 + b.boden * m };
  return { material, vorteil: v, ersatz, materialSumme: v.kosten + ersatz, personal, personalSumme: personal.mannschaft + personal.kapitaen + personal.boden, crew: sp.crew, fahrten: b.fahrten * m, wein: b.wein * m };
}
/** Material, das einem Schiff im Bau noch fehlt, das Teuerste zuerst. „k“ sind Zuschläge der Halle */
export const bauPosten = (g: Game, j: G.Job, k = 1) => (Object.entries(schiffsMaterial(g, j)) as [Good, number][]).map(([id, n]) => { const m = n * (1 - j.done); return posten(g, id, m, m > 0 ? Math.min(1, g.x.stock[id] / m) : 0, k); }).filter(p => p.ueblich >= 1).sort((a, b) => b.ueblich - a.ueblich);
/** Vorteil bei Zement, Stahl und Holz für ein Bauwerk */
export const baustoffVorteil = (g: Game, grund: number) => summe(BAUSTOFFE.map(([id, t]) => { const n = grund * t / ware(id).price; return posten(g, id, n, n > 0 ? Math.min(1, g.x.stock[id] / n) : 0); }));

// ---------- Werke ----------
export const workCost = (g: Game, id: string) => Math.round(WORKS.find(w => w.id === id)!.cost * (1 + (g.x.works[id] ?? 0) * .7) * (pol(g, 'konzern') ? .75 : 1) * ECON[g.x.econ.level].p);
export function buildWork(g: Game, id: string) { const w = WORKS.find(x => x.id === id)!, l = g.x.works[id] ?? 0, k = workCost(g, id); if (w.req && !G.has(g, w.req)) return 'Dafür fehlt noch die Technik.'; if (l >= WERK_STUFEN) return 'Größer wird das Werk nicht.'; if (g.cash < k) return 'Dafür reicht das Geld nicht.'; G.pay(g, 'bau', -k); g.x.works[id] = l + 1; G.note(g, `${w.name} ${l ? `auf Stufe ${l + 1} erweitert` : 'gekauft'}.`, 'gut'); return null; }
/** Gewinn einer Stufe am Tag. Hohe Preise sind schlecht für den Einkauf, aber gut für das Werk */
export const stufenGewinn = (g: Game, id: string) => { const w = WORKS.find(x => x.id === id)!; return w.income * (w.goods.length ? .4 + .6 * g.x.price[w.goods[0]] : 1) * ECON[g.x.econ.level].d * (pol(g, 'konzern') ? 1.33 : 1) * G.wages(g); };
export const workIncome = (g: Game) => WORKS.reduce((a, w) => a + (g.x.works[w.id] ?? 0) * stufenGewinn(g, w.id), 0);
/** Was eine Stufe beim heutigen Verbrauch im Monat an Einkauf spart */
export const stufenNachlass = (g: Game, id: string) => WORKS.find(x => x.id === id)!.goods.reduce((a, o) => a + (o === 'wein' && !g.x.stock.wein ? 0 : bedarf(g, o)) * ueblich(g, o) * g.x.price[o] * WERK_NACHLASS, 0);

// ---------- Übersicht ----------
/** Ausgaben eines Bereichs im Monat, zu üblichen und zu heutigen Preisen, ohne Lager */
export const bereichKosten = (g: Game, b: Bereich) => GOODS.filter(o => o.ort === b && o.id !== 'wein').reduce((a, o) => { const n = bedarf(g, o.id); return { ueblich: a.ueblich + n * ueblich(g, o.id), heute: a.heute + n * goodPrice(g, o.id) }; }, { ueblich: 0, heute: 0 });
/** Wirkung der letzten zwölf Monate samt dem laufenden */
export const wirkung = (g: Game) => [...g.x.markt.jahr.slice(-11), g.x.markt.monat].reduce((a, w) => { for (const k in a) a[k as keyof Wirkung] += w[k as keyof Wirkung]; return a; }, nichts());
export interface Tipp { id: Good; art: 'kaufen' | 'verkaufen' | 'wein'; menge: number; /** Vorteil in Mark */ v: number }
/** Was sich heute lohnt, das Beste zuerst */
export function tipps(g: Game): Tipp[] {
  const l: Tipp[] = [], platz = stockRoom(g) - stockValue(g); for (const o of GOODS) {
    if (!imHandel(g, o.id)) continue; const x = g.x.price[o.id], st = g.x.stock[o.id], n = lot(g, o.id), p = goodPrice(g, o.id), b = Math.max(bedarf(g, o.id) * 3, baustelle(g, o.id));
    const kaufbar = Math.min(n, platz / o.price, g.cash / p) >= n;
    if (o.id === 'wein') { const f = g.books.slice(-6), v = f.reduce((a, q) => a + q.book.fahrten, 0) / Math.max(1, f.length) * WEIN.mehr - bedarf(g, 'wein') * p; if (kaufbar && st < bedarf(g, 'wein') && v > 0) l.push({ id: o.id, art: 'wein', menge: n, v }); continue; }
    const gewinn = Math.min(st, n) * (p * .95 - g.x.markt.ein[o.id]);
    if (x > 1.25 && st >= 1 && gewinn > 0) l.push({ id: o.id, art: 'verkaufen', menge: Math.min(st, n), v: gewinn }); else if (x < .87 && kaufbar && b > 0 && st < b * .7) l.push({ id: o.id, art: 'kaufen', menge: n, v: n * (ueblich(g, o.id) * (1 - WERK_NACHLASS * werkZu(g, o.id)) - p) });
  } return l.sort((a, b) => b.v - a.v);
}

// ---------- Tag und Monat ----------
export function market(g: Game) {
  const x = g.x, m = x.markt; m.tage++; for (const s of g.ships) if (s.verbrauch) for (const k in s.verbrauch) if (k !== 'seit') s.verbrauch[k as keyof Fahrtbuch] *= 1 - 1 / 60;
  for (const o of GOODS) {
    m.verbrauch[o.id] *= 1 - 1 / 60; const mean = ECON[x.econ.level].p * (o.id === 'helium' ? 1.1 : 1); x.price[o.id] = clamp(x.price[o.id] + (mean - x.price[o.id]) * .012 + (G.rnd(g) - .5) * o.vol * .9, .45, 2.8);
    if (G.rnd(g) < .0011) { const up = G.rnd(g) < .62; x.price[o.id] = clamp(x.price[o.id] * (up ? 1.6 : .65), .45, 2.8); if (m.verbrauch[o.id] > 0 || x.stock[o.id] > 0) G.note(g, up ? `${o.name} wird knapp: Der Preis springt nach oben.` : `Schwemme bei ${o.name}: Jetzt ist die Zeit für volle Lager.`, up ? 'schlecht' : 'gut'); }
    if (m.tage % 7 === 1) { const k = m.kurs[o.id]; k.push(Math.round(x.price[o.id] * 100) / 100); if (k.length > 52) k.shift(); }
  }
  if (g.hour > x.econ.until) { const l = x.econ.level, d = l === 0 ? 1 : l === 4 ? -1 : G.rnd(g) < .5 + (2 - l) * .17 ? 1 : -1; x.econ = { level: clamp(l + d, 0, 4), until: g.hour + 24 * (200 + G.rnd(g) * 420) }; G.note(g, `Konjunktur: ${ECON[x.econ.level].name}. ${d > 0 ? 'Mehr Menschen reisen, alles wird teurer.' : 'Weniger Menschen reisen, Rohstoffe werden billiger.'}`, d > 0 ? 'gut' : 'schlecht'); }
  m.monat.gewinn += workIncome(g);
}
export function marktMonat(g: Game) { const m = g.x.markt; m.jahr.push(m.monat); if (m.jahr.length > 12) m.jahr.shift(); m.monat = nichts(); }
