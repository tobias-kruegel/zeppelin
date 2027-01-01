// Flüsse: echte Verläufe, zur Mündung hin breiter. Große Ströme stehen schon in der Fernsicht, Nebenflüsse kommen beim Heranfahren dazu
/** r: Rang 0 (Strom) bis 4 (Nebenfluss). b: Breite am Anfang und am Ende, 1 ist ein großer Strom */
export interface Fluss { n: string; r: number; b: [number, number]; p: number[][] }
export interface Lauf extends Fluss { x0: number; x1: number; y0: number; y1: number }
/** Ab diesem Maßstab ist ein Fluss zu sehen */ export const AB = [0, 420, 800, 1300, 2300];
export const laeufe = (l: Fluss[]): Lauf[] => l.map(o => { const x = o.p.map(q => q[0]), y = o.p.map(q => q[1]); return { ...o, x0: Math.min(...x), x1: Math.max(...x), y0: Math.min(...y), y1: Math.max(...y) }; });
/** Deckkraft: Flüsse erscheinen weich statt auf einen Schlag */ export const deckung = (r: number, k: number) => AB[r] ? Math.max(0, Math.min(1, (k - AB[r]) / (AB[r] * .3))) : 1;
/** Breite in Bildpunkten. Kein wahrer Maßstab: Auch der größte Strom wäre auf der Karte sonst nur ein Haar */
export const breite = (b: number, k: number) => Math.max(.55, b * Math.min(11, .9 + Math.pow(k / 1000, .78) * 1.25));
interface Blick { k: number; cx: number; cy: number; W: number; H: number; pr: (p: [number, number]) => [number, number] | null }
/** Zieht alle sichtbaren Flüsse. malen bekommt je Stück den Pfad, seine Breite und Deckkraft */
export function zieheFluesse(l: Lauf[], v: Blick, malen: (p: Path2D, w: number, a: number) => void) {
  const { k, cx, cy, W, H, pr } = v, vx = W / 2 * 57.3 / k + .5, vy = H / 2 * 57.3 / k + .5, topf = new Map<string, { p: Path2D; w: number; a: number }>();
  for (const o of l) { const a = deckung(o.r, k); if (!a || o.y0 > cy + vy || o.y1 < cy - vy || ![0, 360, -360].some(d => o.x0 + d < cx + vx && o.x1 + d > cx - vx)) continue;
    const q = o.p.map(p => pr(p as [number, number])!), N = q.length - 1;
    // Stücke gleicher Breite kommen in einen Topf, damit Zusammenflüsse keine dunklen Ränder zeigen
    let w0 = -1, t: { p: Path2D } | null = null; for (let i = 0; i < N; i++) { const w = Math.round(breite(o.b[0] + (o.b[1] - o.b[0]) * i / N, k) * 2.5) / 2.5, weit = Math.abs(q[i + 1][0] - q[i][0]) > k * 3; if (w !== w0 || !t) { const s = `${w},${a}`; t = topf.get(s) ?? topf.set(s, { p: new Path2D(), w, a }).get(s)!; w0 = w; t.p.moveTo(q[i][0], q[i][1]); } if (weit) t.p.moveTo(q[i + 1][0], q[i + 1][1]); else t.p.lineTo(q[i + 1][0], q[i + 1][1]); } }
  for (const t of topf.values()) malen(t.p, t.w, t.a);
}
/** Ufer, Wasser und ein heller Glanz in der Mitte, in den Farben der Seen */
export function maleFluesse(c: CanvasRenderingContext2D, l: Lauf[], v: Blick, land: Path2D) {
  const t: [Path2D, number, number][] = []; zieheFluesse(l, v, (p, w, a) => t.push([p, w, a])); c.save(); c.clip(land, 'evenodd'); c.lineCap = c.lineJoin = 'round';
  for (const [f, plus, mal, min, al] of [['#4c412f', 1.5, 1, 0, .42], ['#66838a', 0, 1, 0, 1], ['#a9bdbb', 0, .34, 2.6, .4]] as const) for (const [p, w, a] of t) { if (w < min) continue; c.globalAlpha = a * al; c.strokeStyle = f; c.lineWidth = w * mal + Math.min(plus, w * .7); c.stroke(p); }
  c.restore();
}
