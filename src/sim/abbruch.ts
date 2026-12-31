// Laufende Arbeiten abbrechen. Ein Teil des Geldes kommt zurück, je früher, desto mehr.
import { HALLS, PORTS, city } from './data';
import { BUILDINGS, HALLENTEILE } from './extras';
import * as D from './depth';
import * as G from './game';
import type { Game, Hall, Ship } from './game';
import { beschaedigt, reparaturArbeit, reparaturPreis } from './gebraucht';
import { quote } from './refit';
/** arbeit: was in einer Halle geschieht. halle: der Bau der Halle selbst. */
export type Art = 'arbeit' | 'halle' | 'hallenteil' | 'hafen' | 'anlage' | 'forschung' | 'auftrag' | 'vormerkung';
export interface Abbruch { titel: string; /** Was danach gilt */ folge: string; gezahlt: number; zurueck: number; /** 0 bis 1 */ fertig: number; /** Es geht um Geld */ geld: boolean; knopf: string; weiter: string; tun: () => void }
/** Anteil des gezahlten Geldes, der zurückkommt: 80 % am Anfang, 30 % kurz vor dem Ende */
export const anteil = (fertig: number) => .8 - .5 * G.clamp(fertig, 0, 1);
const seit = (g: Game, ready: number, tage: number) => G.clamp(1 - (ready - g.hour) / Math.max(1, tage * 24), 0, 1);
/** Neubau oder Vergrößerung? Bauten aus älteren Spielständen verraten es nur über die Meldung von damals. */
function hallenbau(g: Game, h: Hall): { alt: string | null; gezahlt: number } | null {
  if (h.bau) return h.bau; const i = HALLS.findIndex(t => t.id === h.type), t = HALLS[i], n = g.notes.filter(n => n.h === h.ready - t.days * 24);
  if (n.some(n => n.text.startsWith(`Aus der Halle wird eine ${t.name}`))) return i > 0 ? { alt: HALLS[i - 1].id, gezahlt: G.halleGrund(g, t) - G.halleGrund(g, HALLS[i - 1]) * .6 } : null;
  return n.some(n => n.text.startsWith(`${t.name} in Auftrag gegeben`)) ? { alt: null, gezahlt: G.halleGrund(g, t) } : null;
}
export function abbruch(g: Game, art: Art, id: string): Abbruch | null {
  const [a, b] = id.split(':'), h = g.halls.find(x => x.id === +a), schiff = (n: number | null | undefined) => g.ships.find(s => s.id === n);
  const bau = (titel: string, folge: string, gezahlt: number, fertig: number, konto: keyof G.Book, tun: () => void, weiter = 'Weiterbauen', knopf = 'Bau abbrechen'): Abbruch => { const zurueck = Math.round(gezahlt * anteil(fertig)); return { titel, folge, gezahlt, zurueck, fertig, geld: true, weiter, knopf, tun: () => { G.pay(g, konto, zurueck); tun(); } }; };
  if (art === 'arbeit' && h) {
    const j = h.job; if (j) return bau(`Bau der ${j.design.name} abbrechen?`, 'Das halbfertige Schiff wird zerlegt, und die Halle ist wieder frei.', G.bauGezahlt(g, h, j), j.done, 'schiffe', () => { h.job = null; if (g.used.at(-1) === j.design.name) g.used.pop(); });
    const s = schiff(h.service); if (!s) return null; const raus = () => { h.service = null; h.refit = null; delete h.wartung; s.status = 'dock'; }, r = h.refit;
    if (r?.ship === s.id) return bau(`Umbau der ${s.design.name} abbrechen?`, 'Das Schiff bleibt, wie es vorher war, und kann gleich wieder fahren.', r.gezahlt ?? quote(g, s, r.design).cost, r.done, 'schiffe', raus, 'Weiter umbauen', 'Umbau abbrechen');
    const w = h.wartung?.ship === s.id ? h.wartung : null;
    if (beschaedigt(s)) { const ganz = reparaturArbeit(s); return bau(`Reparatur der ${s.design.name} abbrechen?`, 'Alle Schäden bleiben, damit kann das Schiff nicht fahren. Eine neue Reparatur kostet wieder den vollen Preis.', w?.gezahlt ?? reparaturPreis(s), .7 * (1 - (s.arbeit ?? ganz) / Math.max(1, ganz)), 'unterhalt', () => { raus(); delete s.arbeit; s.repWartet = false; }, 'Weiter reparieren', 'Reparatur abbrechen'); }
    const von = w?.von ?? s.cond, teil = (s.cond - von) / Math.max(1, 100 - von), ab = ruheAb(s);
    return bau(`Überholung der ${s.design.name} abbrechen?`, `Das Schiff behält Zustand ${Math.round(s.cond)} %.${ab < s.overhaulAt ? ` Es kommt erst unter ${ab} % von selbst wieder in die Halle.` : ''}`, w?.gezahlt ?? G.shipSpecs(s).cost * .0009 * (100 - s.cond), w?.rep ? .7 + .3 * teil : teil, 'unterhalt', () => { raus(); s.overhaulAt = Math.min(s.overhaulAt, ab); }, 'Weiter überholen', 'Überholung abbrechen');
  }
  if (art === 'halle' && h && h.ready > g.hour) {
    const w = hallenbau(g, h), t = G.hallType(h); if (!w || (!w.alt && g.halls.length < 2)) return null; const alt = w.alt && HALLS.find(x => x.id === w.alt)!;
    return bau(alt ? 'Vergrößern der Halle abbrechen?' : `Bau der ${t.name} abbrechen?`, alt ? `Die ${alt.name} bleibt stehen und ist gleich wieder frei.` : 'Der Bauplatz am See wird wieder frei.', w.gezahlt, seit(g, h.ready, t.days), 'bau', () => { if (alt) { h.type = alt.id; h.ready = g.hour; delete h.bau; } else g.halls = g.halls.filter(x => x !== h); });
  }
  if (art === 'hallenteil' && h) { const x = h.teile?.find(t => t.id === b), t = HALLENTEILE.find(t => t.id === b); if (!x || !t || x.ready <= g.hour) return null; return bau(`${t.name} abbestellen?`, 'Die Halle bleibt ohne diese Einrichtung.', x.gezahlt ?? G.hallenTeilPreis(g, h, b), seit(g, x.ready, t.days), 'bau', () => { h.teile = h.teile!.filter(q => q !== x); }, 'Weiter einrichten', 'Abbestellen'); }
  if (art === 'hafen') { const p = g.ports[a]; if (!p?.next || p.ready <= g.hour) return null; const n = PORTS[p.next]; return bau(`${n.name} in ${city(a).name} abbrechen?`, p.level ? `Es bleibt beim ${PORTS[p.level].name}.` : 'Der Ort hat dann weiter keinen Landeplatz.', p.gezahlt ?? G.hafenGrund(g, n), seit(g, p.ready, n.days), 'bau', () => { if (p.level) { p.next = 0; p.ready = 0; delete p.gezahlt; } else delete g.ports[a]; }); }
  if (art === 'anlage') {
    const l = g.x.build[a], x = l?.find(q => q.id === b), d = BUILDINGS.find(q => q.id === b); if (!x || !d) return null; const neu = x.ready > g.hour, ready = neu ? x.ready : x.aus; if (!ready || ready <= g.hour) return null; const stufe = neu ? 1 : (x.stufe ?? 1) + 1;
    return bau(neu ? `${d.name} in ${city(a).name} abbrechen?` : `Ausbau abbrechen: ${d.name} in ${city(a).name}`, neu ? 'Der Bauplatz wird wieder frei.' : `Die Anlage arbeitet auf Stufe ${stufe - 1} weiter.`, x.gezahlt ?? D.anlageGrund(g, b, stufe), seit(g, ready, d.days), 'bau', () => { if (neu) g.x.build[a] = l.filter(q => q !== x); else { delete x.aus; delete x.gezahlt; } });
  }
  if (art === 'forschung') { const r = g.research; if (!r) return null; return { titel: `Forschung „${G.techName(r.id)}“ abbrechen?`, folge: 'Bezahlt sind hier nur Gehälter, davon kommt nichts zurück. Dafür zählt die Hälfte der Arbeit für die nächste Forschung. Das Zeichenbüro kostet weiter Geld, auch ohne Aufgabe.', gezahlt: 0, zurueck: 0, fertig: G.clamp(r.pts / G.techCost(g, r.id), 0, 1), geld: false, knopf: 'Forschung abbrechen', weiter: 'Weiterforschen', tun: () => { g.x.flags.vorarbeit = r.pts * .5; g.research = null; } }; }
  if (art === 'auftrag') {
    const c = g.charters.find(q => q.id === +a), s = schiff(c?.ship); if (!c || !s) return null; const gross = c.kind !== 'auftrag' && c.kind !== 'fracht', ruf = gross ? 3 : Math.max(1, c.rep);
    return { titel: `„${c.title}“ abgeben?`, folge: `Für den Auftrag ist noch kein Geld geflossen, die Prämie entfällt. Dein Ruf sinkt um ${ruf}.${gross ? ' Du kannst es später noch einmal versuchen.' : ''}${s.status === 'fahrt' ? ` Die ${s.design.name} fährt noch bis ${city(s.to).name}.` : ''}`, gezahlt: 0, zurueck: 0, fertig: 0, geld: false, knopf: 'Auftrag abgeben', weiter: 'Weiterfahren', tun: () => { s.charter = null; s.load = { pax: 0, mail: 0, freight: 0 }; s.gaeste = []; G.addRep(g, -ruf); if (gross) { c.ship = null; c.step = 0; } else g.charters = g.charters.filter(q => q !== c); } };
  }
  if (art === 'vormerkung') { const s = schiff(+a); if (!s?.repWartet) return null; return { titel: `Reparatur der ${s.design.name} absagen?`, folge: 'Bezahlt ist noch nichts. Das Schiff bleibt beschädigt liegen.', gezahlt: 0, zurueck: 0, fertig: 0, geld: false, knopf: 'Absagen', weiter: 'Vorgemerkt lassen', tun: () => { s.repWartet = false; } }; }
  return null;
}
/** Nach einem Abbruch soll das Schiff nicht gleich wieder in die Halle fahren */
const ruheAb = (s: Ship) => Math.max(0, Math.floor(s.cond / 5) * 5 - 5);
export function abbrechen(g: Game, art: Art, id: string): string | null { const x = abbruch(g, art, id); if (!x) return 'Hier läuft nichts mehr, das sich abbrechen ließe.'; x.tun(); G.note(g, `${x.titel.replace(/ (abbrechen|abbestellen|abgeben|absagen)\?$/, '').replace(/^Ausbau abbrechen: /, 'Ausbau ')}: abgebrochen.${x.geld ? ` ${x.zurueck.toLocaleString('de-DE')} Mark kommen zurück.` : ''}`); return null; }
