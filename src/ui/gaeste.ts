// Gäste am Landeplatz: kleine Figuren gehen zum Schiff oder von ihm weg, dazu ein Schild mit ihrer Zahl
import type { Wechsel } from '../sim/spannung';
type C = CanvasRenderingContext2D;
/** Sekunden, die Figuren laufen und das Schild zu lesen ist */ export const LAUF = 1.5, SCHILD = 3;
/** Höchstens so viele Figuren laufen, die genaue Zahl steht auf dem Schild */ const FIGUREN = 8;
export const figuren = (n: number) => n <= 4 ? n : Math.min(FIGUREN, 4 + Math.floor((n - 4) / 6) + 1);
export const wechselText = (w: Pick<Wechsel, 'art' | 'n'>) => `${w.n.toLocaleString('de-DE')} ${w.n === 1 ? 'steigt' : 'steigen'} ${w.art}`;
const KLEID = ['#2f3a4a', '#5a4030', '#6f6a5c', '#3d4a3c', '#7a5548'];
const figur = (c: C, x: number, y: number, h: number, i: number, a: number) => { c.globalAlpha = a; c.fillStyle = '#0004'; c.beginPath(); c.ellipse(x + h * .12, y, h * .28, h * .1, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(x - h * .24, y); c.quadraticCurveTo(x - h * .24, y - h * .66, x, y - h * .68); c.quadraticCurveTo(x + h * .24, y - h * .66, x + h * .24, y); c.closePath(); c.lineWidth = 1.4; c.strokeStyle = '#f4ead0b0'; c.stroke(); c.fillStyle = KLEID[i % KLEID.length]; c.fill(); c.beginPath(); c.arc(x, y - h * .82, h * .2, 0, 7); c.stroke(); c.fillStyle = '#e8c9a4'; c.fill(); };
/** t: Sekunden seit Beginn, q: Mitte des Schiffs am Boden, m: Maßstab der Figuren, 0 ohne Figuren. Gibt die Fläche des Schilds zurück */
export function zeichneWechsel(c: C, w: Wechsel, t: number, q: number[], m: number, ruhig: boolean): number[] {
  c.save(); const aus = w.art === 'aus', seite = aus ? -1 : 1, N = figuren(w.n);
  // Aussteigende gehen nach links weg, Einsteigende kommen von rechts, jeder ein wenig versetzt
  if (m && !ruhig) for (let i = 0; i < N; i++) { const weg = .85, z = (t - i * (LAUF - weg) / Math.max(1, N - 1)) / weg; if (z <= 0 || z >= 1) continue; const s = aus ? z : 1 - z, x = q[0] + seite * (4 + s * (30 + i % 3 * 7)) * m, y = q[1] + (9 + s * (5 + (i * 5 % 4) * 4)) * m - Math.abs(Math.sin(z * 15)) * 1.1 * m; figur(c, x, y, 9 * m, i, Math.min(1, z * 6, (1 - z) * 6)); }
  const a = Math.min(1, t * 5, (SCHILD - t) * 2), txt = wechselText(w); c.globalAlpha = Math.max(0, a); c.font = '500 12.5px Jost, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
  const b = c.measureText(txt).width + 27, x = q[0] - b / 2, y = q[1] + 34 * Math.max(m, .6) + (aus ? 0 : 20); c.beginPath(); c.roundRect(x, y - 8.5, b, 17, 6); c.fillStyle = '#141a1cc8'; c.fill();
  const f = aus ? '#e3b98c' : '#a9cfa4', r = aus ? 1 : -1; c.strokeStyle = f; c.lineWidth = 1.8; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + 11, y - 4 * r); c.lineTo(x + 11, y + 4 * r); c.moveTo(x + 7.5, y + .8 * r); c.lineTo(x + 11, y + 4 * r); c.lineTo(x + 14.5, y + .8 * r); c.stroke(); c.fillStyle = '#fff'; c.fillText(txt, x + 20, y + 1); c.restore(); return [x, y - 9, x + b, y + 9];
}
