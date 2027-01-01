// Flüsse: echte Verläufe aus Natural Earth, zur Mündung hin breiter. Große Ströme stehen schon in der Fernsicht, Nebenflüsse kommen beim Heranfahren dazu
import DATEN from '../assets/fluesse.json';
/** r: Rang 0 (Strom) bis 4 (Nebenfluss). b: Breite, 1 ist ein großer Strom */
export interface Lauf { n: string; r: number; b: number; p: [number, number][]; x0: number; x1: number; y0: number; y1: number }
/** Ab diesem Maßstab ist ein Fluss zu sehen */ export const AB = [0, 420, 800, 1500, 2600];
/** Gerechnet von scripts/fluesse.mjs aus Natural Earth. Punkte stehen dort als Schritte in Tausendstel Grad */
export const FLUESSE: Lauf[] = (DATEN as { n: string; r: number; b: number; p: number[] }[]).map(o => { const p: [number, number][] = []; let x = 0, y = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < o.p.length; i += 2) { x += o.p[i]; y += o.p[i + 1]; const q: [number, number] = [x / 1000, y / 1000]; p.push(q); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } return { ...o, p, x0, x1, y0, y1 }; });
/** Deckkraft: Flüsse erscheinen weich statt auf einen Schlag */ export const deckung = (r: number, k: number) => AB[r] ? Math.max(0, Math.min(1, (k - AB[r]) / (AB[r] * .3))) : 1;
/** Breite in Bildpunkten. Kein wahrer Maßstab: Auch der größte Strom wäre auf der Karte sonst nur ein Haar */
export const breite = (b: number, k: number) => Math.max(.55, b * Math.min(16, 1.3 + Math.pow(k / 1000, .78) * 1.7));
interface Blick { k: number; cx: number; cy: number; W: number; H: number; pr: (p: [number, number]) => [number, number] | null }
/** Zieht alle sichtbaren Flüsse. malen bekommt je Stück den Pfad, seine Breite und Deckkraft */
export function zieheFluesse(l: Lauf[], v: Blick, malen: (p: Path2D, w: number, a: number) => void) {
  const { k, cx, cy, W, H, pr } = v, vx = W / 2 * 57.3 / k + .5, vy = H / 2 * 57.3 / k + .5, topf = new Map<string, { p: Path2D; w: number; a: number }>();
  for (const o of l) { const a = deckung(o.r, k); if (!a || o.y0 > cy + vy || o.y1 < cy - vy || ![0, 360, -360].some(d => o.x0 + d < cx + vx && o.x1 + d > cx - vx)) continue;
    // Stücke gleicher Breite kommen in einen Topf, damit Zusammenflüsse keine dunklen Ränder zeigen
    const w = Math.round(breite(o.b, k) * 5) / 5, s = `${w},${a}`, t = topf.get(s) ?? topf.set(s, { p: new Path2D(), w, a }).get(s)!; const rund = k > 3000; let x = 0, y = 0; o.p.forEach((p, i) => { const q = pr(p)!; if (!i || Math.abs(q[0] - x) > k * 3) t.p.moveTo(q[0], q[1]); else if (!rund) t.p.lineTo(q[0], q[1]); /* aus der Nähe ohne Ecken */ else if (i === 1) t.p.lineTo((x + q[0]) / 2, (y + q[1]) / 2); else t.p.quadraticCurveTo(x, y, (x + q[0]) / 2, (y + q[1]) / 2); x = q[0]; y = q[1]; }); if (rund) t.p.lineTo(x, y); }
  for (const t of topf.values()) malen(t.p, t.w, t.a);
}
/** Ufer, Wasser und ein heller Glanz in der Mitte, in den Farben der Seen */
export function maleFluesse(c: CanvasRenderingContext2D, l: Lauf[], v: Blick, land: Path2D) {
  const t: [Path2D, number, number][] = []; zieheFluesse(l, v, (p, w, a) => t.push([p, w, a])); c.save(); c.clip(land, 'evenodd'); c.lineCap = c.lineJoin = 'round';
  for (const [f, plus, mal, min, al] of [['#4c412f', 1.5, 1, 0, .42], ['#5c8693', 0, 1, 0, 1], ['#a9bdbb', 0, .34, 2.6, .4]] as const) for (const [p, w, a] of t) { if (w < min) continue; c.globalAlpha = a * al; c.strokeStyle = f; c.lineWidth = w * mal + Math.min(plus, w * .7); c.stroke(p); }
  c.restore();
}

/** Fluss durch eine Stadt: nächster Punkt am Ufer und die Richtung vom Fluss weg (nach rechts, nach unten) */
export interface Ufer { l: Lauf; i: number; f: [number, number]; n: [number, number] }
/** Das Wahrzeichen steht neben dem Fluss, nicht darauf. Ohne Fluss in der Stadt null. seite: gewünschtes Ufer als Richtung, sonst das südliche vor der Stadt frei */
export function ufer(lon: number, lat: number, seite?: [number, number]): Ufer | null {
  const m = Math.cos(lat * .01745); let b: Ufer | null = null, bd = .045; for (const l of FLUESSE) { if (l.x0 > lon + 1 || l.x1 < lon - 1 || l.y0 > lat + 1 || l.y1 < lat - 1) continue; for (let i = 1; i < l.p.length; i++) { const u = l.p[i - 1], v = l.p[i], ax = (u[0] - lon) * m, ay = u[1] - lat, dx = (v[0] - u[0]) * m, dy = v[1] - u[1], t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(ax + dx * t, ay + dy * t); if (d < bd) { bd = d; b = { l, i, f: [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t], n: [0, -1] }; } } }
  if (!b) return null; const weit = (s: number) => { let j = s < 0 ? b!.i - 1 : b!.i; const p = b!.l.p; while (p[j + s] && Math.hypot((p[j][0] - b!.f[0]) * m, p[j][1] - b!.f[1]) < .1) j += s; return p[j]; }, u = weit(-1), v = weit(1), x = (v[0] - u[0]) * m, y = -(v[1] - u[1]), L = Math.hypot(x, y) || 1; let n: [number, number] = [-y / L, x / L];
  const z = seite ?? [.35, -1]; if (n[0] * z[0] + n[1] * z[1] < 0) n = [-n[0], -n[1]]; b.n = n; return b;
}
/** Abstand des Wahrzeichens vom Fluss, als Anteil am Stadtbild */ export const abstand = (n: [number, number]) => .165 * Math.abs(n[0]) + .115 * Math.abs(n[1]);
/** Zwei steinerne Brücken je Stadt. Z: Größe des Stadtbilds */
export function bruecken(c: CanvasRenderingContext2D, o: Ufer, v: Blick, Z: number) {
  const w = breite(o.l.b, v.k), q = o.l.p.map(p => v.pr(p)!), f = v.pr(o.f)!, orte: [number[], number[]][] = [[f, o.n]]; for (let j = o.i; j < q.length; j++) { const d = Math.hypot(q[j][0] - f[0], q[j][1] - f[1]); if (d < Z * .15) continue; const a = j === o.i ? f : q[j - 1], e = Math.hypot(a[0] - f[0], a[1] - f[1]), t = (Z * .15 - e) / (d - e || 1), L = Math.hypot(q[j][0] - a[0], q[j][1] - a[1]) || 1; orte.push([[a[0] + (q[j][0] - a[0]) * t, a[1] + (q[j][1] - a[1]) * t], [-(q[j][1] - a[1]) / L, (q[j][0] - a[0]) / L]]); break; }
  const r = w / 2 + Z * .012 + 1, s = Math.max(1.6, Z * .011); c.save(); c.lineCap = 'butt'; for (const [p, n] of orte) for (const [x, farbe, z] of [[1.2, '#1d161090', s * 1.5], [0, '#5d4f3c', s * 1.35], [0, '#cdbf9d', s * .8]] as const) { c.strokeStyle = farbe; c.lineWidth = z; c.beginPath(); c.moveTo(p[0] - n[0] * r + x, p[1] - n[1] * r + x); c.lineTo(p[0] + n[0] * r + x, p[1] + n[1] * r + x); c.stroke(); } c.restore();
}
