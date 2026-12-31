// Eigene Luftschiffe auf der Karte: Farbe nach Einsatz und ein Schild mit der Ladung an jedem Schiff
import { RICHTUNGEN, schiffBild } from './kartenbilder';
import type { Game, Ship } from '../sim/game';
type C = CanvasRenderingContext2D; type Kasten = number[];
export type Einsatz = 'gast' | 'fracht';
/** Wer Plätze für Gäste hat, fährt im Personenverkehr. Alles andere ist ein Frachtschiff, auch mit reinem Postraum */
export const einsatz = (s: Pick<Ship, 'design'>): Einsatz => s.design.pax > 0 ? 'gast' : 'fracht';
/** Gelb und Blau: auch bei Rotschwäche gut zu trennen und anders als die roten Linien */
export const FARBE: Record<Einsatz, { schild: string }> = { gast: { schild: '#ffcb52' }, fracht: { schild: '#7cc0ff' } };
export interface Posten { art: Einsatz | null; text: string }
const tonnen = (n: number) => `${n.toLocaleString('de-DE', { maximumFractionDigits: 1 })} t`;
/** Was das Schiff gerade geladen hat. Post zählt zur Fracht */
export function ladung(g: Pick<Game, 'charters'>, s: Pick<Ship, 'design' | 'load' | 'status' | 'charter'>): Posten[] {
  const { pax, mail, freight } = s.load, t = mail + freight, ch = s.charter == null ? null : g.charters.find(x => x.id === s.charter);
  // Festzüge, Polfahrten und Ähnliches führen im Spiel keine gezählte Ladung
  if (s.status === 'fahrt' && ch && ch.kind !== 'fracht' && !pax && !t) return [{ art: null, text: 'Auftrag' }];
  if (einsatz(s) === 'fracht') return [{ art: 'fracht', text: tonnen(t) }];
  return [{ art: 'gast', text: Math.round(pax).toLocaleString('de-DE') }, ...(t >= .05 ? [{ art: 'fracht' as const, text: tonnen(t) }] : [])];
}
const bilder = new Map<string, HTMLCanvasElement>();
/** Anteil des Randes am Bild, je Seite */ const RAND = .04;
/** Ein Kartenbild des Schiffs mit dunkler und heller Umrandung. Wird je Bauform, Einsatz und Blickrichtung einmal gebaut */
function bild(form: string, e: Einsatz, i: number) {
  const key = `${form}|${e}|${i}`, da = bilder.get(key); if (da) return da; const roh = schiffBild(form, e, i); if (!roh) return null; const w = roh.width, r = w * RAND, neu = (f: (x: C) => void) => { const c = document.createElement('canvas'); c.width = c.height = Math.ceil(w + 2 * r); f(c.getContext('2d')!); return c; };
  const flach = (farbe: string) => neu(x => { x.drawImage(roh, r, r); x.globalCompositeOperation = 'source-in'; x.fillStyle = farbe; x.fillRect(0, 0, x.canvas.width, x.canvas.height); }), hell = flach('#fff6dc'), dunkel = flach('#1d1610'), kranz = (x: C, b: HTMLCanvasElement, d: number) => { for (let i = 0; i < 24; i++) x.drawImage(b, Math.cos(i * Math.PI / 12) * d, Math.sin(i * Math.PI / 12) * d); };
  const f = neu(x => { kranz(x, hell, r * .75); kranz(x, dunkel, r * .33); x.drawImage(roh, r, r); }); bilder.set(key, f); return f;
}
/** Blickrichtung auf dem Bogen zum Winkel a und der Rest, um den das Bild noch gedreht wird */
export const blick = (a: number): { i: number; rest: number } => { const s = 2 * Math.PI / RICHTUNGEN, n = Math.round(a / s); return { i: ((n % RICHTUNGEN) + RICHTUNGEN) % RICHTUNGEN, rest: a - n * s }; };
/** Zeichnet das Schiff um den Punkt q mit Blick in Richtung a, Q: Länge auf dem Schirm */
export function zeichneSchiff(c: C, s: Ship, q: number[], a: number, Q: number, gewaehlt: boolean) {
  const { i, rest } = blick(a), im = bild(s.design.shape, einsatz(s), i), B = Q * (1 + 2 * RAND); c.save(); c.translate(q[0], q[1]); c.imageSmoothingQuality = 'high';
  if (im) { c.save(); c.globalAlpha = .4; c.filter = 'brightness(0) blur(1.8px)'; c.translate(9, 15); c.rotate(rest); c.drawImage(im, -B / 2, -B / 2, B, B); c.restore(); }
  if (gewaehlt) { c.save(); c.rotate(a); c.beginPath(); c.ellipse(0, 0, Q * .6, Q * .26, 0, 0, 7); c.strokeStyle = '#1d1610b0'; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 2.4; c.stroke(); c.restore(); }
  c.rotate(rest); if (im) c.drawImage(im, -B / 2, -B / 2, B, B); c.restore();
}
/** Umriss eines gedrehten Schiffs als Kasten */
export const umriss = (q: number[], a: number, Q: number): Kasten => { const x = Math.abs(Math.cos(a)) * Q * .44 + Q * .05 + 4, y = Math.abs(Math.sin(a)) * Q * .42 + Q * .1 + 4; return [q[0] - x, q[1] - y, q[0] + x, q[1] + y]; };
const flaeche = (a: Kasten, b: Kasten) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
/** Platz für ein Schild der Größe w mal h neben dem Kasten u: der erste freie, sonst der mit der kleinsten Überdeckung. zuletzt: bisherige Lage, damit das Schild nicht springt */
export function schildLage(u: Kasten, w: number, h: number, voll: Kasten[], zuletzt?: number): { lage: number; b: Kasten } {
  const mx = (u[0] + u[2]) / 2, my = (u[1] + u[3]) / 2, l = [[mx, u[3] + h / 2 + 2], [mx, u[1] - h / 2 - 2], [u[2] + w / 2 + 3, my], [u[0] - w / 2 - 3, my], [u[2] + w / 2, u[3] + h / 2], [u[0] - w / 2, u[3] + h / 2], [u[2] + w / 2, u[1] - h / 2], [u[0] - w / 2, u[1] - h / 2], [mx, u[3] + h * 1.5 + 4], [mx, u[1] - h * 1.5 - 4]].map(([x, y], lage) => ({ lage, b: [x - w / 2, y - h / 2, x + w / 2, y + h / 2] }));
  let best = l[0], m = Infinity; for (const o of zuletzt == null ? l : [l[zuletzt], ...l]) { const n = voll.reduce((a, v) => a + flaeche(o.b, v), 0); if (!n) return o; if (n < m * .8) { m = n; best = o; } } return best;
}
const ZEICHEN: Record<Einsatz, string> = { gast: 'M0 -6.500a3 3 0 1 1 0 6a3 3 0 1 1 0-6zM-5.500 6.500c0-8 11-8 11 0z', fracht: 'M-6 -5.500h12v11.500h-12zM-6 -1.500h12M-1.500 -5.500v4h3v-4' };
export interface Schild { s: Ship; u: Kasten; name: boolean; /** im Hafen: Das Schild sitzt fest über dem Schiff */ dock: boolean }
const lagen = new Map<number, number>(), H = 21, SCHRIFT = '600 14px Jost, sans-serif';
/** Schilder an allen Schiffen. voll: schon belegte Flächen. Gibt die Trefferflächen zurück */
export function zeichneSchilder(c: C, g: Game, l: Schild[], voll: Kasten[], text: (t: string, x: number, y: number, s: number, w?: number) => void) {
  const belegt = [...voll, ...l.map(o => o.u)], aus: { s: Ship; b: Kasten }[] = []; for (const id of [...lagen.keys()]) if (!l.some(o => o.s.id === id)) lagen.delete(id);
  for (const { s, u, name, dock } of [...l].sort((a, b) => +b.dock - +a.dock)) {
    c.font = SCHRIFT; const p = ladung(g, s), br = p.map(o => c.measureText(o.text).width + (o.art ? 19 : 0)), w = br.reduce((a, x) => a + x, 0) + 14 + (p.length - 1) * 9, n = name ? c.measureText(s.design.name).width : 0, o = schildLage(u, Math.max(w, n + 4), H + (name ? 18 : 0), dock ? [] : belegt, dock ? 1 : lagen.get(s.id)); if (dock) lagen.delete(s.id); else lagen.set(s.id, o.lage); belegt.push(o.b); aus.push({ s, b: o.b });
    const mx = (o.b[0] + o.b[2]) / 2, y = o.b[3] - H / 2; if (name) text(s.design.name, mx - n / 2, o.b[1] + 9, 14, 600); c.beginPath(); c.roundRect(mx - w / 2, y - H / 2 + .5, w, H - 1, 6); c.fillStyle = '#141a1cee'; c.fill(); c.strokeStyle = FARBE[einsatz(s)].schild; c.lineWidth = 1.6; c.stroke();
    let x = mx - w / 2 + 7; c.font = SCHRIFT; p.forEach((q, i) => { let t = x; if (q.art) { c.save(); c.translate(x + 7, y); c.strokeStyle = FARBE[q.art].schild; c.fillStyle = FARBE[q.art].schild; c.lineWidth = 1.6; c.lineJoin = 'round'; const z = new Path2D(ZEICHEN[q.art]); if (q.art === 'gast') c.fill(z); else c.stroke(z); c.restore(); t += 19; } c.fillStyle = '#ffffff'; c.fillText(q.text, t, y + 1); x += br[i] + 9; });
  }
  return aus;
}
