// Was liegt unter einem Punkt der Karte? Daraus baut die Flugszene Gelände, Klima und Stadt.
import { CITIES } from '../sim/data';
import { NAMEN, ORTE } from './orte';
export type Land = 'meer' | 'kueste' | 'berge' | 'huegel' | 'flach';
export type Klima = 'gemaessigt' | 'wueste' | 'savanne' | 'schnee' | 'tropen';
export interface Umfeld { land: Land; klima: Klima; stadt: string | null; ort: string }
/** Farbe und Höhe des Bodens (0–255), dazu kleinste und größte Höhe in der Nähe */
export type Boden = { r: number; g: number; b: number; e: number; min: number; max: number } | null;
type P = [number, number];
const km = (a: P, b: P) => { const r = Math.PI / 180, x = Math.sin((b[1] - a[1]) * r / 2), y = Math.sin((b[0] - a[0]) * r / 2); return 12742 * Math.asin(Math.sqrt(x * x + Math.cos(a[1] * r) * Math.cos(b[1] * r) * y * y)); };
const naechste = <A extends { lon: number; lat: number }>(l: A[], p: P) => l.reduce((a, o) => { const d = km(p, [o.lon, o.lat]); return d < a.d ? { o, d } : a; }, { o: l[0], d: 1e9 });
const name = (p: P, art: 'm' | 'g', f: number) => { let best = f, n = ''; for (const [t, lon, lat, w, a] of NAMEN) if (a === art) { const d = Math.hypot((((p[0] - lon + 540) % 360) - 180) * Math.cos(p[1] * .01745), p[1] - lat) / w; if (d < best) { best = d; n = t; } } return n; };
export function umfeld(p: P, boden: (p: P) => Boden, anLand: (p: P) => boolean): Umfeld {
  const c = naechste(CITIES, p), o = naechste(ORTE, p), stadt = c.d < 60 ? c.o.id : null, hier = anLand(p), ring = Array.from({ length: 8 }, (_, i) => anLand([p[0] + Math.cos(i * .785) * .3 / Math.cos(p[1] * .01745), p[1] + Math.sin(i * .785) * .3])), n = ring.filter(Boolean).length, b = boden(p);
  const land: Land = !hier && n < 2 && !stadt ? 'meer' : !hier || n < 7 ? 'kueste' : !b ? 'huegel' : b.max > 85 && b.max - b.min > 45 ? 'berge' : b.max - b.min < 14 && b.max < 60 ? 'flach' : 'huegel';
  const klima: Klima = stadt === 'kai' ? 'wueste' : land === 'meer' || !hier || !b ? Math.abs(p[1]) < 20 ? 'tropen' : 'gemaessigt' : (b.r + b.g + b.b) / 3 > 135 && b.b > b.r * .88 ? 'schnee' : b.r > 118 && b.r > b.b * 1.3 ? 'wueste' : b.r > 65 && b.r > b.g * 1.12 ? 'savanne' : Math.abs(p[1]) < 20 ? 'tropen' : 'gemaessigt';
  const meer = p[0] > 20 && p[0] < 115 && p[1] < 28 ? 'Indischer Ozean' : p[0] > 115 || p[0] < -100 || p[0] < -72 && p[1] < 5 ? 'Pazifischer Ozean' : 'Atlantischer Ozean', berg = name(p, 'g', .55), nah = c.d < o.d ? { n: c.o.name, d: c.d } : { n: o.o.name, d: o.d };
  const ort = stadt ? 'bei ' + c.o.name : land === 'meer' ? name(p, 'm', .6) || meer : nah.d < 90 ? (berg && land === 'berge' ? berg + ', ' : '') + 'bei ' + nah.n : berg || `${Math.round(nah.d / 10) * 10} km von ${nah.n}`;
  return { land, klima, stadt, ort };
}
