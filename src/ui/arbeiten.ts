// Arbeiten am Boden: kleine bewegte Zeichen auf der Karte, wenn ein Schiff versorgt, überholt oder umgebaut wird
import { HOME } from '../sim/data';
import type { Game, Ship } from '../sim/game';
import { schiffsFarbe } from '../sim/linienfarben';
import { FARBE, einsatz, schildLage } from './schiffe';
type C = CanvasRenderingContext2D; type Kasten = number[];
export type Art = 'versorgung' | 'ueberholung' | 'umbau';
export interface Arbeit { art: Art; /** 0 bis 1 */ anteil: number }
const klemme = (x: number) => Math.max(0, Math.min(1, x));
/** Woran am Schiff gerade gearbeitet wird. frac: Anteil der laufenden Stunde. Warten auf Wetter oder Aufträge zählt nicht */
export function arbeitAn(g: Pick<Game, 'halls'>, s: Pick<Ship, 'id' | 'status' | 'wait' | 'cond' | 'versorgung'>, frac = 0): Arbeit | null {
  if (s.status === 'dock') return s.versorgung && s.wait > 0 ? { art: 'versorgung', anteil: klemme(1 - (s.wait - frac) / s.versorgung) } : null;
  if (s.status !== 'werft') return null; const h = g.halls.find(x => x.service === s.id); if (!h) return null;
  if (h.refit?.ship === s.id) return { art: 'umbau', anteil: klemme(h.refit.done) };
  const von = h.wartung?.ship === s.id ? Math.min(h.wartung.von, 99) : 0; return { art: 'ueberholung', anteil: klemme((s.cond - von) / (100 - von)) };
}
/** Sekunden für einen Durchlauf der Bewegung */ const TAKT: Record<Art, number> = { versorgung: 1.9, ueberholung: 2.4, umbau: 3.6 };
const BOGEN: Record<Art, string> = { versorgung: '#a9cfa4', ueberholung: '#dcb878', umbau: '#a8c0d6' }, HELL = '#f1e7ce', GRUND = '#1b2224';
const sanft = (x: number) => { x = klemme(x); return x * x * (3 - 2 * x); };
const zug = (c: C, ...p: number[][]) => { c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke(); };
/** Alles in einem Feld von -1 bis 1. z: Stand der Bewegung von 0 bis 1 */
const ZEICHNUNG: Record<Art, (c: C, z: number, anteil: number) => void> = {
  // Tropfen fallen in einen Tank, der sich mit der Versorgung füllt
  versorgung: (c, z, anteil) => {
    const voll = .6 - .58 * (.12 + .88 * anteil), fall = klemme(z / .62), y = -.72 + (voll + .5) * fall * fall, ring = klemme((z - .62) / .38);
    c.save(); c.beginPath(); c.roundRect(-.56, -.1, 1.12, .76, .14); c.clip(); c.fillStyle = BOGEN.versorgung; c.beginPath(); c.moveTo(-.6, .7); for (let x = -.6; x <= .61; x += .1) c.lineTo(x, voll + (z > .62 ? Math.cos(x * 9) * .07 * Math.sin(ring * Math.PI) : 0)); c.lineTo(.6, .7); c.fill(); c.restore();
    c.beginPath(); c.moveTo(-.58, -.14); c.lineTo(-.58, .5); c.quadraticCurveTo(-.58, .66, -.42, .66); c.lineTo(.42, .66); c.quadraticCurveTo(.58, .66, .58, .5); c.lineTo(.58, -.14); c.stroke();
    if (fall < 1) { c.globalAlpha *= klemme(z * 8); c.beginPath(); c.moveTo(0, y - .26); c.bezierCurveTo(.08, y - .08, .18, y, .18, y + .1); c.arc(0, y + .1, .18, 0, Math.PI); c.bezierCurveTo(-.18, y, -.08, y - .08, 0, y - .26); c.fill(); }
  },
  // Ein Schraubenschlüssel zieht eine Mutter an und holt langsam wieder aus
  ueberholung: (c, z) => {
    const w = z < .4 ? sanft(z / .4) : 1 - sanft((z - .5) / .5); c.translate(-.24, -.24); c.rotate(-.42 + .84 * w);
    c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * .2, Math.sin(a) * .2); } c.closePath(); c.fillStyle = BOGEN.ueberholung; c.fill();
    c.rotate(Math.PI / 4); c.lineWidth = .24; c.beginPath(); c.arc(0, 0, .36, -2.25, 2.25); c.stroke(); c.lineWidth = .27; zug(c, [.44, 0], [1.1, 0]);
  },
  // Ein Kran setzt ein neues Bauteil ein
  umbau: (c, z) => {
    zug(c, [-.5, .66], [-.5, -.62]); zug(c, [-.72, -.5], [.66, -.5]); c.lineWidth = .1; zug(c, [-.5, -.66], [.3, -.5]); zug(c, [-.5, -.16], [-.18, -.5]); c.lineWidth = .15; zug(c, [-.74, .66], [.7, .66]);
    const ab = z < .45 ? sanft(z / .45) : z < .62 ? 1 : 1 - sanft((z - .62) / .38), y = -.16 + .48 * ab, da = z < .58 ? klemme(z * 7) : 1 - klemme((z - .58) / .06); c.lineWidth = .09; zug(c, [.28, -.5], [.28, y]);
    c.globalAlpha *= da; c.fillStyle = BOGEN.umbau; c.beginPath(); c.roundRect(-.02, y, .6, .24, .05); c.fill();
  },
};
/** Rundes Zeichen mit Ring für den Fortschritt. t: Sekunden der Bewegung, r: Halbmesser */
export function zeichneArbeit(c: C, x: number, y: number, r: number, a: Arbeit, t: number) {
  c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = GRUND + 'e0'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#f1e7ce40'; c.stroke();
  c.lineCap = c.lineJoin = 'round'; if (a.anteil > .01) { c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + a.anteil * 2 * Math.PI); c.strokeStyle = BOGEN[a.art]; c.stroke(); }
  c.scale(r * .78, r * .78); c.lineWidth = .15; c.strokeStyle = c.fillStyle = HELL; ZEICHNUNG[a.art](c, t / TAKT[a.art] % 1, a.anteil); c.restore();
}
/** Die Zeichen auf der Karte. Steht die Zeit im Spiel, stehen auch sie still */
export function createArbeiten() {
  let t = 0, zuletzt = 0, stunde = -1; const seit = new Map<number, { art: Art; t: number; /** Beginn des Einblendens in echter Zeit, damit es auch in der Pause fertig wird */ da: number }>(); let lage: number | undefined;
  const stand = (s: Ship, a: Arbeit, ruhig: boolean) => { let o = seit.get(s.id); if (o?.art !== a.art) seit.set(s.id, o = { art: a.art, t, da: zuletzt }); return { t: ruhig ? TAKT[a.art] * .3 : t - o.t, da: ruhig ? 1 : klemme((zuletzt - o.da) / 300) }; };
  return {
    uhr(g: Game, h: number) { const n = performance.now(); if (h !== stunde) t += Math.min(.1, (n - zuletzt) / 1000); zuletzt = n; stunde = h; for (const id of seit.keys()) if (!g.ships.some(s => s.id === id && arbeitAn(g, s))) seit.delete(id); },
    /** Schiffe in der Halle: eine Zeile je Schiff neben dem Landeplatz in Friedrichshafen. u: Fläche des Landeplatzes, namen: mit Namen des Schiffs */
    halle(c: C, g: Game, l: Ship[], u: Kasten, voll: Kasten[], namen: boolean, ruhig: boolean) {
      const da = l.flatMap(s => { const a = s.at === HOME ? arbeitAn(g, s) : null; return a ? [{ s, a }] : []; }); if (!da.length) { lage = undefined; return []; }
      const r = namen ? 11 : 9, zeile = 2 * r + 3, aus: { s: Ship; b: Kasten }[] = []; c.save(); c.font = '500 12.5px Jost, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
      // Alle Zeilen bilden einen Block und suchen gemeinsam einen freien Platz
      const br = da.map(({ s }) => namen ? c.measureText(s.design.name).width + 2 * r + 12 : 2 * r + 2), o = schildLage(u, Math.max(...br), zeile * da.length, voll, lage); lage = o.lage;
      da.forEach(({ s, a }, i) => { const { t, da } = stand(s, a, ruhig), x = o.b[0] + r + 1, y = o.b[1] + zeile * (i + .5), w = br[i]; c.globalAlpha = da; aus.push({ s, b: [o.b[0], y - zeile / 2, o.b[0] + w, y + zeile / 2] });
        if (namen) { c.beginPath(); c.roundRect(x, y - 8.5, w - r - 2, 17, 6); c.fillStyle = '#141a1cb8'; c.fill(); c.strokeStyle = schiffsFarbe(g, s) ?? FARBE[einsatz(s)].schild; c.lineWidth = 1.3; c.stroke(); c.fillStyle = '#ffffff'; c.fillText(s.design.name, x + r + 4, y + 1); }
        zeichneArbeit(c, x, y, r, a, t); }); c.restore();
      return aus;
    },
    /** Schiff am Landeplatz: Das Zeichen sitzt links an seinem Schild, ohne Schild über dem Rumpf. u: Umriss des Schiffs, b: Fläche des Schilds */
    platz(c: C, g: Game, s: Ship, frac: number, u: Kasten, b: Kasten | undefined, ruhig: boolean) { const a = arbeitAn(g, s, frac); if (!a) return; const { t, da } = stand(s, a, ruhig), r = b ? 10 : 8; c.save(); c.globalAlpha = da; zeichneArbeit(c, b ? b[0] - r - 2 : (u[0] + u[2]) / 2, b ? b[3] - 9 : u[1] - r - 1, r, a, t); c.restore(); },
  };
}
