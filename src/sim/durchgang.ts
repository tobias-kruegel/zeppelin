// Gäste, die auf einer Linie über mehrere Halte mitfahren: Sie behalten ihren Platz bis zum Ziel und zahlen wie für die Direktfahrt
import { city } from './data';
import * as G from './game';
import { umsteigen } from './spannung';
import type { Game, Route, Ship } from './game';
import { istRund, kern, strecken } from './rundkurs';
/** Reisende an Bord mit gleichem Start und Ziel. weg: km entlang der Linie, preis: Preisstufe der Linie beim Einsteigen */
export interface Gruppe { von: string; nach: string; n: number; weg: number; preis: number; /** bekommen Wein aus dem Lager */ wein?: boolean }
/** Zwei Orte einer Linie, zwischen denen mindestens ein Halt liegt. weg: kürzester Weg entlang der Linie, von Halt i bis Halt j. Auf einem Rundkurs zählt j über den Start hinaus weiter */
export interface Durchgang { a: string; b: string; weg: number; i: number; j: number }
/** Bis hierhin stört ein Umweg nicht, danach sinkt die Nachfrage */ const UMWEG_FREI = 1.1;
/** So lang darf der Weg im Vergleich zur Luftlinie höchstens sein */ const UMWEG_MAX = 1.9;
const summe = (l: Gruppe[]) => l.reduce((a, x) => a + x.n, 0);
/** Alle Verbindungen über mindestens einen Zwischenhalt, jede Richtung einzeln. Benachbarte Halte gehören nicht dazu. */
export function durchgaenge(stops: string[]): Durchgang[] {
  const l = new Map<string, Durchgang>(), direkt = new Set(strecken(stops).map(x => x.join('>')));
  if (istRund(stops)) { // Im Kreis geht es nur vorwärts, auch über den Start hinweg
    const k = kern(stops), m = k.length;
    for (let i = 0; i < m; i++) for (let j = i + 1, weg = 0; j < i + m; j++) { const a = k[i], b = k[j % m]; weg += G.dist(k[(j - 1) % m], b); const x = l.get(a + '>' + b); if (a !== b && !direkt.has(a + '>' + b) && (!x || weg < x.weg)) l.set(a + '>' + b, { a, b, weg, i, j }); }
    return [...l.values()];
  }
  for (let i = 0; i < stops.length; i++) for (let j = i + 1, weg = 0; j < stops.length; j++) {
    weg += G.dist(stops[j - 1], stops[j]); const a = stops[i], b = stops[j]; if (j === i + 1 || a === b || direkt.has(a + '>' + b)) continue;
    const da = l.get(a + '>' + b); if (!da || weg < da.weg) { l.set(a + '>' + b, { a, b, weg, i, j }); l.set(b + '>' + a, { a: b, b: a, weg, i: j, j: i }); }
  }
  return [...l.values()];
}
/** Große Umwege schrecken ab: voll bis 10 % Mehrweg, ab 90 % fährt niemand mehr mit */
export const umwegK = (d: Durchgang) => G.clamp((UMWEG_MAX - d.weg / G.dist(d.a, d.b)) / (UMWEG_MAX - UMWEG_FREI), 0, 1);
/** Durchreisende je Tag, ohne die Wirkung des Fahrpreises. Geht auch für den Entwurf einer Linie */
export const durchNachfrage = (g: Game, r: Pick<Route, 'stops' | 'teile'>, d: Durchgang) => { const k = umwegK(d); return k ? G.linienNachfrage(g, r, d.a, d.b).pax * k : 0; };
/** Alle Durchreisenden einer Linie am Tag, in beiden Richtungen zusammen */
export const durchreisende = (g: Game, r: Pick<Route, 'stops' | 'teile'>) => durchgaenge(r.stops).reduce((a, d) => a + durchNachfrage(g, r, d), 0);
/** Was der nächste Halt bis zum Ende der Fahrtrichtung bietet, auf einem Rundkurs bis einmal herum (dir ist dort immer 1). Wer andersherum schneller da ist, wartet auf die Gegenrichtung. laengste: längste Fahrt ohne Halt */
export function ziele(r: Route, i: number, dir: 1 | -1) {
  const a = r.stops[i], kurz = new Map(durchgaenge(r.stops).filter(d => d.a === a).map(d => [d.b, d.weg])), l: { nach: string; weg: number; laengste: number }[] = [], da = new Set([a]);
  const k = istRund(r.stops) ? kern(r.stops) : null, ort = (j: number) => k ? k[j % k.length] : r.stops[j];
  for (let j = i + dir, weg = 0, laengste = 0; k ? j < i + k.length : j >= 0 && j < r.stops.length; j += dir) {
    const km = G.dist(ort(j - dir), ort(j)), nach = ort(j); weg += km; laengste = Math.max(laengste, km); if (da.has(nach)) continue;
    if (j === i + dir || weg <= (kurz.get(nach) ?? -1) + 1) { da.add(nach); l.push({ nach, weg, laengste }); }
  }
  return l;
}
/** Wer an Bord ist. In älteren Spielständen wollen alle zum nächsten Halt. */
export function anBord(g: Game, s: Ship): Gruppe[] {
  return s.gaeste ??= s.load.pax ? [{ von: s.from, nach: s.to, n: s.load.pax, weg: s.km, preis: g.routes.find(r => r.id === s.route)?.price ?? 1, ...(s.wein ? { wein: true } : {}) }] : [];
}
/** Fahrgeld einer Gruppe für die ganze Reise, wie bei einer Direktfahrt */
export const fahrgeld = (g: Game, s: Ship, x: Gruppe, nach = x.nach) => x.von === nach ? 0 : G.legIncome(g, s, x.von, nach, x.preis, { pax: x.n, mail: 0, freight: 0 });
/** Lässt Wartende einsteigen, solange Platz ist. Die kürzeste Strecke zuerst: Sie bringt je Platz am meisten, Durchreisende füllen, was sonst leer bliebe. grenze: Plätze, die sich bei einer so langen Fahrt ohne Halt füllen lassen */
export function einsteigen(s: Ship, r: Route, i: number, dir: 1 | -1, grenze: (km: number) => number): Gruppe[] {
  const an = s.gaeste ??= [], neu: Gruppe[] = []; let frei = Math.max(0, Math.floor(s.design.pax) - summe(an));
  for (const z of ziele(r, i, dir)) { const w = r.wait[r.stops[i] + '>' + z.nach], n = w ? Math.max(0, Math.floor(Math.min(w.pax, frei, grenze(z.laengste)))) : 0; if (!n) continue; w.pax -= n; frei -= n; neu.push({ von: r.stops[i], nach: z.nach, n, weg: z.weg, preis: r.price }); }
  an.push(...neu); s.load.pax = summe(an); return neu;
}
/** Nimmt die Gäste von Bord, die am Ort des Schiffs ihr Ziel erreichen */
export function aussteigen(g: Game, s: Ship): Gruppe[] { const an = anBord(g, s), aus = an.filter(x => x.nach === s.at); s.gaeste = an.filter(x => x.nach !== s.at); return aus; }
/** Das Schiff fährt nicht weiter wie geplant: Die Gäste steigen vorzeitig aus und zahlen bis hierher. Ohne „wer“ alle. */
export function absetzen(g: Game, s: Ship, wer: (x: Gruppe) => boolean = () => true) {
  const an = s.gaeste ?? [], aus = an.filter(wer), n = summe(aus); if (!n) return; s.gaeste = an.filter(x => !wer(x)); s.load.pax = summe(s.gaeste); umsteigen(g, s, 'aus', n);
  const inc = aus.reduce((a, x) => a + fahrgeld(g, s, x, s.at), 0), r = g.routes.find(x => x.id === s.route); G.pay(g, 'fahrten', inc); s.earned += inc; if (r) r.earned += inc; g.stats.pax += n; g.flow += n;
  G.note(g, `${s.design.name}: ${n === 1 ? 'Ein Gast steigt' : `${n} Gäste steigen`} in ${city(s.at).name} vorzeitig aus und ${n === 1 ? 'zahlt' : 'zahlen'} nur bis hierher.`);
}
/** Steht das Schiff und fährt seine Linie nicht weiter, bleibt niemand an Bord sitzen */
export function gestrandet(g: Game, s: Ship, defekt: boolean) { if (s.gaeste?.length && s.status !== 'fahrt' && (defekt || s.status === 'werft' || s.charter != null || !g.routes.some(r => r.id === s.route))) absetzen(g, s); }
/** Wie viele Gäste das Schiff mit den Wartenden hätte */
export const inAussicht = (s: Ship, r: Route, i: number, dir: 1 | -1) => ziele(r, i, dir).reduce((a, z) => a + (r.wait[r.stops[i] + '>' + z.nach]?.pax ?? 0), s.load.pax);
/** Anteil der laufenden Fahrt am Fahrgeld aller Gäste an Bord, für den Wert einer Landung */
export const etappenwert = (g: Game, s: Ship) => anBord(g, s).reduce((a, x) => a + fahrgeld(g, s, x) * Math.min(1, s.km / x.weg), 0);
/** Eine neue Nacht: Durchreisende stellen sich an */
export function anstellen(g: Game, r: Route) { const k = Math.pow(r.price, -1.7); for (const d of durchgaenge(r.stops)) { const n = durchNachfrage(g, r, d), w = r.wait[d.a + '>' + d.b] ??= { pax: n * 2, mail: 0, freight: 0 }; w.pax = Math.min(w.pax + n * k, n * k * 9); } }
