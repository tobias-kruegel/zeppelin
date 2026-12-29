// Fahrplan der Züge und Dampfer auf der Karte: Wo ein Fahrzeug steht, folgt allein aus der Spielzeit und seiner Reisegeschwindigkeit
export interface Weg { p: number[][]; s: number[]; len: number; x0: number; x1: number; y0: number; y1: number }
/** Kilometer je Grad */
export const GRAD_KM = 111.2;
/** Ein Zug oder Schiff im Pendelverkehr. ph: Anfang im Umlauf 0 bis 1, halt: Stunden Aufenthalt am Ende */
export interface Fahrt { w: Weg; ph: number; kmh: number; halt: number; art: number }
/** Ort auf dem Weg (u in Grad) und Richtung zu einer Spielstunde */
export const lage = (o: Fahrt, stunde: number) => { const v = o.kmh / GRAD_KM, T = o.w.len / v, P = 2 * (T + o.halt), t = (stunde + o.ph * P) % P; return t < T ? { u: t * v, d: 1 } : t < T + o.halt ? { u: o.w.len, d: 1 } : t < 2 * T + o.halt ? { u: o.w.len - (t - T - o.halt) * v, d: -1 } : { u: 0, d: -1 }; };
