// Überholung vormerken: Das Schiff kommt heim, sobald eine Halle frei ist. Bis dahin verdient es auf seiner Linie weiter.
import { HALLS, HOME, city } from './data';
import { hallFits } from './design';
import * as Exp from './expedition';
import { dist, shipSpecs, startService, type Game, type Hall, type Ship } from './game';
import { beschaedigt } from './gebraucht';
const passt = (s: Ship, h: Hall) => hallFits(h.type, s.design), ZU_GROSS = 'Keine deiner Hallen ist groß genug für dieses Schiff.';
export const freieHalle = (g: Game, s: Ship) => g.halls.find(h => h.ready <= g.hour && !h.job && h.service == null && passt(s, h));
/** Gewünscht oder unter der eingestellten Schwelle */
export const faellig = (s: Ship) => !!s.ueberholen || s.cond < s.overhaulAt;
/** Heimfahren lohnt erst, wenn dort Platz ist. Sehr schlechte Schiffe und solche ohne Linie warten lieber daheim. */
export const sollHeim = (g: Game, s: Ship) => faellig(s) && dist(s.at, HOME) <= shipSpecs(s).range && (!!freieHalle(g, s) || s.cond < 30 || s.route == null);
/** Beginnt sofort, wenn es geht, sonst vorgemerkt */
export function ueberholen(g: Game, s: Ship): string | null {
  if (s.status === 'werft') return 'Daran wird schon gearbeitet.'; if (!g.halls.some(h => passt(s, h))) return ZU_GROSS;
  if (s.status === 'dock' && s.at === HOME && s.charter == null && !Exp.dabei(g, s) && startService(g, s) === null) return null; s.ueberholen = true; return null;
}
/** Danach soll das Schiff auch nicht wegen der Schwelle gleich wieder heimfahren */
export function ueberholungAbsagen(s: Ship) { delete s.ueberholen; if (s.cond < s.overhaulAt) s.overhaulAt = Math.max(0, Math.floor(s.cond / 5) * 5 - 5); }
/** Was die passende Halle noch belegt, bei mehreren die, die zuerst frei wird */
function belegt(g: Game, s: Ship): string {
  const noch = (x: number) => { const n = Math.max(1, Math.ceil(x)); return `noch etwa ${n} ${n === 1 ? 'Tag' : 'Tage'}`; };
  const l = g.halls.filter(h => passt(s, h)).map(h => {
    const kraft = HALLS.find(t => t.id === h.type)!.workers, o = g.ships.find(x => x.id === h.service);
    if (h.ready > g.hour) { const n = (h.ready - g.hour) / 24; return { n, t: `Die Halle ist ${noch(n)} selbst im Bau.` }; }
    if (h.job) { const n = (1 - h.job.done) * h.job.work / kraft / (h.job.rush ? 1.5 : 1); return { n, t: `Die Halle baut ${noch(n)} an der ${h.job.design.name}.` }; }
    if (h.refit && o) { const n = (1 - h.refit.done) * h.refit.work / kraft; return { n, t: `Die Halle baut ${noch(n)} die ${o.design.name} um.` }; }
    return { n: 3, t: o ? `In der Halle liegt noch die ${o.design.name}.` : 'Die Halle ist noch belegt.' };
  }).sort((a, b) => a.n - b.n); return l[0]?.t ?? ZU_GROSS;
}
/** Steht eine Überholung an? Dann Überschrift und was als Nächstes geschieht. */
export function anstehend(g: Game, s: Ship): { titel: string; text: string } | null {
  if (s.status === 'werft' || beschaedigt(s) || !faellig(s)) return null; const x = (text: string) => ({ titel: s.ueberholen ? 'Überholung vorgemerkt' : 'Überholung fällig', text });
  if (Exp.dabei(g, s)) return x('Erst geht die Expedition zu Ende.'); if (s.charter != null) return x('Erst fährt das Schiff seinen Auftrag zu Ende.'); if (s.plan) return x('Der vorgemerkte Umbau erledigt sie mit.');
  const fahrt = s.status === 'fahrt', ort = fahrt ? s.to : s.at, name = city(ort).name, km = dist(ort, HOME), weit = shipSpecs(s).range;
  if (km > weit) { const nah = g.routes.find(r => r.id === s.route)?.stops.some(c => dist(c, HOME) <= weit), z = (n: number) => Math.round(n).toLocaleString('de-DE'); return x(`Von ${name} nach Friedrichshafen sind es ${z(km)} km, das Schiff schafft ${z(weit)} km. ${nah ? 'Es kommt heim, sobald es näher landet.' : 'Gib ihm eine Linie, die näher an Friedrichshafen liegt.'}`); }
  if (!freieHalle(g, s)) return x(`${belegt(g, s)} ${!g.halls.some(h => passt(s, h)) ? '' : s.route != null && s.cond >= 30 ? 'Bis dahin fährt das Schiff weiter.' : 'Danach ist dieses Schiff dran.'}`.trim());
  if (ort === HOME) return x(fahrt ? 'Nach der Landung in Friedrichshafen geht das Schiff in die Halle.' : 'Das Schiff geht als Nächstes in die Halle.');
  return x(`${fahrt ? `Nach der Landung in ${name}` : `Von ${name}`} fährt das Schiff heim und geht in die Halle.`);
}
