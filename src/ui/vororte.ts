// Was um die großen Städte herum wächst: Vororte und, je nach Art des Ortes, Fabriken, Kurhäuser oder eine Hauptpost.
// Alles liegt auf der festen Ebene der Karte und wird nur neu gezeichnet, wenn sich die Ansicht oder ein Ort ändert.
import { CITIES } from '../sim/data';
import { festBauten } from '../sim/anlass';
import type { Game } from '../sim/game';
import { festBau } from './anlass';
import { kraft, type OrtArt } from '../sim/wandel';
import { HAFEN, deko, ortsbau } from './kartenbilder';
import type { Licht } from './himmel';
import type { createLandschaft } from './landschaft';
type C = CanvasRenderingContext2D;
/** Zufall, der für denselben Ort immer gleich ausfällt */
const wurf = (s: string, n: number) => { let h = 2166136261 ^ n * 7919; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
/** Halbmesser des Stadtbildes, gemessen an seiner Kantenlänge */ export const halb = (pop: number) => (2.75 + .135 * Math.pow(pop, .4)) / 20;
const BILD: Record<OrtArt, string> = { kur: 'kur', industrie: 'fabrik', post: 'post' };
/** Schlote der Fabrik im Bild, von der Mitte aus */ const SCHLOTE = [[-.3, -.33], [.23, -.37], [.31, -.32]];
/** So weit hält eine gewachsene Stadt Wälder und Höfe auf Abstand, gemessen an der Kantenlänge */
export const saum = (stufe: number) => stufe > 0 ? .05 + .018 * stufe : 0;
export function createVororte(land: ReturnType<typeof createLandschaft>) {
  let lichter: Licht[] = [], schlote: { x: number; y: number; u: number; n: number }[] = []; const grau = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
  /** ort: Bildschirmort einer Stadt, zurueck: Länge und Breite eines Bildpunkts, Z: Kantenlänge des Stadtbildes, nah: 0 weit weg, 1 nah */
  const base = (b: C, g: Game, W: number, H: number, ort: (t: typeof CITIES[number]) => number[] | null, zurueck: (q: [number, number]) => [number, number] | null, Z: number, nah: number) => {
    lichter = []; schlote = []; if (nah <= 0 || !land.bereit) return; const l: { y: number; f: () => void }[] = [], nachbarn = [...land.lagen, ...CITIES.map(t => { const q = ort(t); return q ? [q[0], q[1], Z * halb(t.pop) * .9, t.id] : [-9999, 0, 0, '']; })] as [number, number, number, string?][];
    const feste = festBauten(g); for (const t of CITIES) { const w = g.x.orte[t.id], fest = feste[t.id], q = ort(t); if ((!w || w.stufe < 1) && !fest || !q || q[0] < -Z || q[0] > W + Z || q[1] < -Z || q[1] > H + Z) continue;
      const belegt: number[][] = [], R = halb(t.pop) * Z, hx = (HAFEN.x - .5) * Z, hy = (HAFEN.y - .5) * Z;
      /** Ein Platz am Stadtrand: auf trockenem Land, neben dem Hafengelände und nicht auf anderen Orten */
      const platz = (n: number, s: number, nahe: number) => { for (let i = 0; i < 40; i++) { const a = (wurf(t.id, n) + i * .382) * 2 * Math.PI, r = R + s * (nahe + Math.floor(i / 8) * .2), x = Math.cos(a) * r, y = Math.sin(a) * r * .76; if (Math.hypot(x - hx, (y - hy) * 1.3) < HAFEN.r * HAFEN.z * Z * 1.25 + s * .42 || belegt.some(o => Math.hypot(o[0] - x, (o[1] - y) * 1.25) < (o[2] + s) * .29)) continue; if (nachbarn.some(o => o[3] !== t.id && Math.hypot(o[0] - q[0] - x, (o[1] - q[1] - y) * 1.25) < o[2] + s * .36)) continue; const p = zurueck([q[0] + x, q[1] + y]), u = zurueck([q[0] + x, q[1] + y + s * .22]); if (!p || !u || !land.trocken(p) || !land.trocken(u)) continue; belegt.push([x, y, s]); return [q[0] + x, q[1] + y, p[0], p[1]]; } return null; };
      const setze = (im: HTMLCanvasElement | null, p: number[], s: number, n: number) => { if (!im) return; l.push({ y: p[1], f: () => { b.globalAlpha = nah; b.drawImage(im, p[0] - s / 2, p[1] - s / 2, s, s); } }); lichter.push({ x: p[0], y: p[1], r: s * .3, lon: p[2], lat: p[3], n }); };
      if (fest) { const s = Z * .3, p = platz(777, s, .25); if (p) setze(festBau(fest.art, fest.teil, fest.offen), p, s, fest.offen ? 16 : 5); } if (!w || w.stufe < 1) continue;
      // Erst das Besondere, dann die Häuser: Die großen Gebäude behalten so ihren Platz, wenn der Ort weiter wächst
      const k = kraft(w); if (w.art) for (let i = 0; i < k; i++) { const s = Z * (i ? .29 : .34), p = platz(i * 31 + 3, s, .3); if (!p) continue; setze(ortsbau(BILD[w.art] + (w.art === 'kur' && Math.abs(t.lat) < 42 ? ':palm' : ''), i, s * devicePixelRatio), p, s, 9); if (w.art === 'industrie') schlote.push({ x: p[0], y: p[1], u: s, n: i + t.lon }); }
      const art = land.siedlung([t.lon, t.lat]); for (let i = 0; i < 2 * w.stufe + 1; i++) { const s = Z * (.21 + wurf(t.id, i + 90) * .05), p = platz(i * 17 + 200, s, .2); if (p) setze(deko(art[i % art.length], Math.floor(wurf(t.id, i + 50) * 3), s * devicePixelRatio), p, s, 4); }
    }
    l.sort((p, q) => p.y - q.y); b.imageSmoothingQuality = 'high'; for (const o of l) o.f(); b.globalAlpha = 1;
  };
  return { base, get lichter() { return lichter; },
    /** Rauch über den Fabriken */
    rauch: (c: C, nah: number, t: number) => { for (const o of schlote) SCHLOTE.forEach(([x, y], i) => { for (let j = 0; j < 3; j++) { const f = (t + j / 3 + i * .37 + o.n) % 1; land.puff(c, o.x + (x + f * .2) * o.u, o.y + (y - .02 - f * .2) * o.u, (.018 + f * .065) * o.u, nah * .5 * (1 - f)); } }); c.globalAlpha = 1; },
    /** Eine vernachlässigte Stadt verliert ihre Farbe */
    blass: (im: HTMLCanvasElement) => { let k = grau.get(im); if (!k) { k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const x = k.getContext('2d')!; x.filter = 'saturate(.5) brightness(.9)'; x.drawImage(im, 0, 0); grau.set(im, k); } return k; } };
}
