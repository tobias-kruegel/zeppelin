// Rundkurse: Ist der letzte Halt einer Linie wieder der erste, fährt das Schiff im Kreis weiter, statt umzukehren
/** Ein Kreis braucht mindestens drei Orte. Hin und gleich wieder zurück ist eine gewöhnliche Linie. */
export const istRund = (stops: string[]) => stops.length > 3 && stops[0] === stops[stops.length - 1];
/** Die Halte ohne die Rückkehr zum Start */
export const kern = (stops: string[]) => istRund(stops) ? stops.slice(0, -1) : [...stops];
/** Hängt die Rückkehr zum Start an, wenn „rund“ gilt und es genug Orte sind. Doppelte hintereinander fallen weg. */
export function halte(orte: string[], rund: boolean) { const l = orte.filter((c, i) => c !== orte[i - 1]); return rund && l.length > 2 && l[0] !== l[l.length - 1] ? [...l, l[0]] : l; }
/** Alle Strecken, die eine Linie fährt, jede Richtung einmal. Im Kreis geht es nur vorwärts. */
export function strecken(stops: string[]): [string, string][] {
  const l = new Map<string, [string, string]>(), rund = istRund(stops);
  for (let i = 1; i < stops.length; i++) { const a = stops[i - 1], b = stops[i]; l.set(a + '>' + b, [a, b]); if (!rund) l.set(b + '>' + a, [b, a]); }
  return [...l.values()];
}
// ---------- Bearbeiten im Fenster der Linie. Ein geschlossener Kreis bleibt dabei geschlossen ----------
/** Ort anhängen, im Kreis vor der Rückkehr. Der Start schließt den Kreis, sobald drei Orte dabei sind. */
export const mitHalt = (stops: string[], id: string) => { const k = kern(stops), rund = istRund(stops); return id === k[0] && k.length > 1 ? halte(k, true) : halte([...k, id], rund); };
export const ohneHalt = (stops: string[], i: number) => { const k = kern(stops), rund = istRund(stops); return i >= k.length ? k : halte(k.filter((_, j) => j !== i), rund); };
export const nachVorn = (stops: string[], i: number) => { const k = kern(stops), rund = istRund(stops); if (i > 0 && i < k.length) [k[i - 1], k[i]] = [k[i], k[i - 1]]; return halte(k, rund); };
