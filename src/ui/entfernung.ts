// Entfernungen von der gewählten Stadt zu den nächsten eigenen Landeplätzen
import { CITIES } from '../sim/data';
import { dist, portLevel, type Game } from '../sim/game';
export const nachbarn = (g: Game, id: string, n = 5) => CITIES.filter(c => c.id !== id && portLevel(g, c.id) > 0).map(c => ({ id: c.id, name: c.name, km: dist(id, c.id) })).sort((a, b) => a.km - b.km).slice(0, n);
type Kasten = number[];
/** Sucht für ein Schild der Breite w einen freien Platz auf der Linie, möglichst in der Mitte. Ist die Linie zu kurz, neben dem Ziel */
export function schildPlatz(f: (t: number) => number[], w: number, h: number, frei: (b: Kasten) => boolean): number[] | null {
  const um = ([x, y]: number[]) => [x - w / 2, y - h / 2, x + w / 2, y + h / 2], a = f(0), z = f(1);
  if (Math.hypot(z[0] - a[0], z[1] - a[1]) > w + 24) for (const t of [.5, .58, .42, .66, .34, .74, .26, .82, .18, .1, .06, .03]) { const q = f(t); if (frei(um(q))) return q; }
  for (const [x, y] of [[0, 30], [0, -30], [w / 2 + 22, 0], [-w / 2 - 22, 0], [0, 56], [0, -56]]) { const q = [z[0] + x, z[1] + y]; if (frei(um(q))) return q; }
  return null;
}
