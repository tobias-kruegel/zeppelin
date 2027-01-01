// Ordnung des Technikbaums: welche Technik in welcher Zeile, Spalte und Reihe steht. Ohne Browser prüfbar.
import { TECHS, type Branch } from '../sim/data';
import { MASTERS, SKILLS } from '../sim/baum';
/** Reihenfolge von oben nach unten */
export const AESTE: { id: Branch; farbe: string; ziel: string }[] = [
  { id: 'Gerippe', farbe: '#4da6ff', ziel: 'Leichter und fester bauen' }, { id: 'Form', farbe: '#b083ff', ziel: 'Schnell und ruhig durch die Luft' }, { id: 'Antrieb', farbe: '#ff6a3d', ziel: 'Mehr Kraft, weniger Verbrauch' }, { id: 'Gas', farbe: '#2fd8cc', ziel: 'Auftrieb ohne Gefahr' },
  { id: 'Hallen', farbe: '#8fdc4c', ziel: 'Größer, schneller, billiger bauen' }, { id: 'Betrieb', farbe: '#ffd43b', ziel: 'Pünktlich und sicher ans Ziel' }, { id: 'Reise', farbe: '#ff70b0', ziel: 'Gäste, Post und Fracht' },
];
/** Lage in der Zeile des Astes: Spalte und obere oder untere Reihe. Vorarbeiten stehen immer weiter links. */
const LAGE: Record<string, [number, 0 | 1]> = {
  dreieck: [0, 0], draht: [0, 1], dural: [1, 0], kiel: [1, 1], niet: [2, 0], last: [2, 1], ringe: [3, 0], schweiss: [4, 0], leicht: [4, 1],
  gondeln: [0, 0], leinen: [0, 1], lack: [1, 0], leitwerk: [1, 1], strom: [2, 0], ruder: [2, 1], windkanal: [3, 0], heck: [4, 0],
  m85: [0, 0], kuehler: [0, 1], m145: [1, 0], telegraf: [1, 1], m240: [2, 0], schraube: [2, 1], m550: [3, 0], umkehr: [3, 1], diesel: [4, 0], blaugas: [4, 1], turbine: [5, 0], verstell: [5, 1], lader: [6, 0],
  haeutchen: [0, 0], ballast: [0, 1], haut: [1, 0], ventil: [1, 1], helium: [2, 0], schott: [2, 1], wasser: [3, 0], reinigung: [3, 1], rueck: [4, 0], gelatine: [4, 1],
  stahl: [0, 0], sack: [0, 1], gross: [1, 0], dreh: [1, 1], riesig: [2, 0], laufkran: [2, 1], sektion: [3, 0],
  funk: [0, 0], hoehe: [0, 1], wetter: [1, 0], seil: [1, 1], nacht: [2, 0], schein: [2, 1], peilung: [3, 0], kreisel: [3, 1], weltwetter: [4, 0], selbst: [4, 1], radar: [5, 0], mast: [5, 1], wartung: [6, 1],
  salon: [0, 0], karten: [0, 1], kabine: [1, 0], korb: [1, 1], decks: [2, 0], buchung: [2, 1], klima: [3, 0], fracht: [3, 1], post: [4, 0], kuehl: [4, 1], kran: [5, 1],
};
export const SPALTEN = 8;
export interface Knoten { id: string; art: 'technik' | 'fein' | 'meister'; branch: Branch; spalte: number; reihe: 0 | 1 }
export const KNOTEN: Knoten[] = [
  ...TECHS.map(t => ({ id: t.id, art: 'technik' as const, branch: t.branch, spalte: LAGE[t.id]?.[0] ?? 0, reihe: LAGE[t.id]?.[1] ?? 0 })),
  // Eine Verfeinerung sitzt als Knopf an der Ecke ihrer Technik
  ...SKILLS.map(s => ({ id: s.id, art: 'fein' as const, branch: s.branch, spalte: LAGE[s.at]?.[0] ?? 0, reihe: LAGE[s.at]?.[1] ?? 0 })),
  ...MASTERS.map((m, i) => ({ id: m.id, art: 'meister' as const, branch: m.branch, spalte: SPALTEN - 1, reihe: (i % 2) as 0 | 1 })),
];
export const lageFehlt = () => TECHS.filter(t => !LAGE[t.id]).map(t => t.id);
