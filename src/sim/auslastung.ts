// Wie voll die Schiffe fahren: Anteil der belegten Plätze und des Postraums je Linienfahrt
import type { Ship } from './game';
export type Tendenz = 'mehr' | 'weniger' | 'gleich';
export interface Fahrt { pax: number | null; mail: number | null }
/** So viele Fahrten zählen für den Schnitt */ export const MERKE = 20;
/** Fahrten je Hälfte beim Vergleich */ const FENSTER = 6;
/** Darunter gilt die Auslastung als gleichbleibend */ const SCHWELLE = .04;
const anteil = (n: number, max: number) => max > 0 ? Math.round(Math.min(1, n / max) * 1000) / 1000 : null;
/** Beim Ablegen zu einer Linienfahrt aufrufen, wenn geladen ist */
export function fahrtMerken(s: Ship) { const l = s.voll ??= []; l.push({ pax: anteil(s.load.pax, s.design.pax), mail: anteil(s.load.mail, s.design.mail) }); if (l.length > MERKE) l.splice(0, l.length - MERKE); }
const mittel = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
export interface Auslastung { jetzt: number; schnitt: number; fahrten: number; /** null, solange zu wenige Fahrten vorliegen */ tendenz: Tendenz | null; delta: number }
/** null, wenn noch keine Fahrt mit Plätzen dieser Art gezählt ist */
export function auslastung(s: Ship, k: keyof Fahrt): Auslastung | null {
  const a = (s.voll ?? []).map(f => f[k]).filter((v): v is number => v != null), n = a.length; if (!n) return null;
  // Gerade Zahl, damit Hin- und Rückweg gleich oft vorkommen
  const h = Math.min(FENSTER, Math.floor(n / 4) * 2), delta = h ? mittel(a.slice(-h)) - mittel(a.slice(-2 * h, -h)) : 0;
  return { jetzt: a[n - 1], schnitt: mittel(a), fahrten: n, tendenz: !h ? null : Math.abs(delta) < SCHWELLE ? 'gleich' : delta > 0 ? 'mehr' : 'weniger', delta };
}
