// Das Zeichenbüro: Zeichner ohne Namen und Ingenieure mit Fachgebiet und Fähigkeiten.
// Würfelt mit eigenem Vorrat, damit der übrige Spielverlauf davon unberührt bleibt.
import type { Branch } from './data';
import type { Eff, Effs } from './baum';
import * as G from './game';
import type { Game } from './game';
export interface Ingenieur { id: number; name: string; fach: Branch; /** 0 bis 100 */ koennen: number; gaben: string[]; /** Mark am Tag, ohne Lohnsteigerung */ gehalt: number; born: number }
export interface Buero { seed: number; nr: number; leute: Ingenieur[]; bewerber: Ingenieur[]; /** Stunde, in der sich neue Bewerber melden */ neuAb: number }
export interface Gabe { id: string; name: string; text: string; fach?: Branch; eff?: Effs; schlecht?: boolean }
/** Beruf je Fachgebiet. Das Bild zeigt den Arbeitsplatz. */
export const FACH: Record<Branch, { beruf: string; bild: string }> = {
  Gerippe: { beruf: 'Statik', bild: 'tech_dreieck' }, Form: { beruf: 'Strömungslehre', bild: 'tech_windkanal' }, Antrieb: { beruf: 'Motorenbau', bild: 'tech_m145' }, Gas: { beruf: 'Gaschemie', bild: 'tech_reinigung' },
  Betrieb: { beruf: 'Fahrbetrieb', bild: 'tech_funk' }, Reise: { beruf: 'Innenausbau', bild: 'tech_salon' }, Hallen: { beruf: 'Werftbau', bild: 'tech_stahl' },
};
/** Fähigkeiten aus dem Fachgebiet wirken, solange jemand angestellt ist, auch ohne laufende Forschung */
export const GABEN: Gabe[] = [
  { id: 'rechenschieber', fach: 'Gerippe', name: 'Rechenschieber', text: 'Neue Schiffe 4 % billiger', eff: { preis: -.04 } }, { id: 'pruefhammer', fach: 'Gerippe', name: 'Prüfhammer', text: 'Verschleiß minus 6 %', eff: { verschleiss: -.06 } },
  { id: 'windblick', fach: 'Form', name: 'Blick für den Wind', text: 'Kraftstoff minus 5 %', eff: { verbrauch: -.05 } }, { id: 'boenkenner', fach: 'Form', name: 'Böenkenner', text: 'Sturmschäden minus 10 %', eff: { sturm: -.1 } },
  { id: 'feinabstimmung', fach: 'Antrieb', name: 'Feinabstimmung', text: 'Alle Schiffe fahren 2 % schneller', eff: { tempo: .02 } }, { id: 'motorenohr', fach: 'Antrieb', name: 'Hört jeden Motor', text: 'Zwischenfälle 8 % seltener', eff: { zwischenfall: -.08 } },
  { id: 'dichtkunst', fach: 'Gas', name: 'Dichtkunst', text: 'Gas nachfüllen kostet 12 % weniger', eff: { gas: -.12 } }, { id: 'funkenfeind', fach: 'Gas', name: 'Feind der Funken', text: 'Brandgefahr minus 12 %', eff: { brand: -.12 } },
  { id: 'stoppuhr', fach: 'Betrieb', name: 'Stoppuhr', text: 'Abfertigung 6 % kürzer', eff: { abfertigung: -.06 } }, { id: 'fahrlehrer', fach: 'Betrieb', name: 'Schult Kapitäne', text: 'Kapitäne lernen 15 % schneller', eff: { lernen: .15 } },
  { id: 'geschmack', fach: 'Reise', name: 'Guter Geschmack', text: 'Fahrgelder plus 3 %', eff: { fahrgeld: .03 } }, { id: 'packmeister', fach: 'Reise', name: 'Packmeister', text: 'Post- und Frachterlöse plus 6 %', eff: { postgeld: .06, fracht: .06 } },
  { id: 'taktgeber', fach: 'Hallen', name: 'Taktgeber', text: 'Neubau 8 % schneller', eff: { bau: .08 } }, { id: 'bauleitung', fach: 'Hallen', name: 'Bauleitung', text: 'Hallen, Häfen und Anlagen 6 % billiger', eff: { hallen: -.06, hafen: -.06 } },
  { id: 'nachteule', name: 'Nachteule', text: 'Schafft 30 % mehr' }, { id: 'vordenker', name: 'Vordenker', text: 'Der Aufschlag für Technik vor ihrer Zeit sinkt um ein Drittel' }, { id: 'mentor', name: 'Guter Lehrer', text: 'Das ganze Büro lernt doppelt so schnell' }, { id: 'bescheiden', name: 'Bescheiden', text: 'Gehalt minus 30 %' },
  { id: 'eigenbrot', name: 'Eigenbrötler', text: 'Schafft außerhalb des Fachgebiets nur die Hälfte', schlecht: true }, { id: 'zerstreut', name: 'Zerstreut', text: 'Schafft 20 % weniger', schlecht: true }, { id: 'starallueren', name: 'Anspruchsvoll', text: 'Gehalt plus 50 %', schlecht: true },
];
export const gabe = (id: string) => GABEN.find(x => x.id === id)!;
const kann = (i: Ingenieur, id: string) => i.gaben.includes(id), FAECHER = Object.keys(FACH) as Branch[];
const VOR = ['Albrecht', 'Berta', 'Conrad', 'Dorothea', 'Eduard', 'Franziska', 'Georg', 'Helene', 'Isidor', 'Josefine', 'Kilian', 'Leonore', 'Moritz', 'Ottilie', 'Philipp', 'Regina', 'Siegfried', 'Tilda', 'Valentin', 'Walburga'];
const NACH = ['Amberger', 'Birkner', 'Clausen', 'Dornbusch', 'Eichinger', 'Feldkirch', 'Gruber', 'Hartwig', 'Immler', 'Jansen', 'Kestner', 'Lindauer', 'Mangold', 'Nestler', 'Opitz', 'Pfister', 'Rombach', 'Seeberger', 'Tannhof', 'Wehrle'];

function wurf(b: Buero) { b.seed = b.seed + 0x6D2B79F5 | 0; let t = Math.imul(b.seed ^ b.seed >>> 15, 1 | b.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const greif = <T>(b: Buero, a: readonly T[]) => a[Math.floor(wurf(b) * a.length)];
export const neuesBuero = (): Buero => ({ seed: 1871, nr: 1, leute: [], bewerber: [], neuAb: 0 });
function bewerbung(g: Game, fach: Branch): Ingenieur {
  const b = g.x.buero, namen = [...b.leute, ...b.bewerber].map(i => i.name); let name = ''; do name = `${greif(b, VOR)} ${greif(b, NACH)}`; while (namen.includes(name));
  const gaben = [greif(b, GABEN.filter(x => x.fach === fach)).id], w = wurf(b); if (w < .45) gaben.push(greif(b, GABEN.filter(x => !x.fach && !x.schlecht)).id); if (wurf(b) < .4) gaben.push(greif(b, GABEN.filter(x => x.schlecht && !(x.id === 'starallueren' && gaben.includes('bescheiden')))).id);
  const koennen = Math.round(18 + g.epoch * 4 + wurf(b) * (32 + g.epoch * 3)); return { id: b.nr++, name, fach, koennen, gaben, gehalt: Math.round((10 + koennen * .35) * (gaben.includes('bescheiden') ? .7 : 1) * (gaben.includes('starallueren') ? 1.5 : 1)), born: Math.round(G.yearOf(g) - 26 - wurf(b) * 22) };
}
/** Drei neue Bewerbungen aus drei verschiedenen Fachgebieten */
export function ausschreiben(g: Game) { const b = g.x.buero, frei = [...FAECHER]; b.bewerber = []; for (let i = 0; i < 3; i++) { const f = greif(b, frei); frei.splice(frei.indexOf(f), 1); b.bewerber.push(bewerbung(g, f)); } b.neuAb = g.hour + 24 * 60; }
export function bueroEroeffnen(g: Game) { g.x.buero.seed ^= Math.imul(g.seed, 6151); ausschreiben(g); }

export const plaetze = (g: Game) => 2 + g.epoch;
export const handgeld = (g: Game, i: Ingenieur) => Math.round((400 + i.koennen * 45) * G.wages(g) / 100) * 100;
export function anheuern(g: Game, id: number): string | null {
  const b = g.x.buero, i = b.bewerber.find(x => x.id === id); if (!i) return 'Diese Bewerbung gibt es nicht mehr.'; if (b.leute.length >= plaetze(g)) return 'Im Zeichenbüro ist kein Platz mehr frei.'; const p = handgeld(g, i); if (g.cash < p) return 'Dafür reicht das Geld nicht.';
  G.pay(g, 'forschung', -p); b.bewerber = b.bewerber.filter(x => x !== i); b.leute.push(i); G.note(g, `${i.name} arbeitet jetzt für dich, Fachgebiet ${FACH[i.fach].beruf}.`, 'gut'); return null;
}
/** Wer geht, steht bis zur nächsten Ausschreibung wieder unter den Bewerbungen */
export function entlassen(g: Game, id: number): string | null { const b = g.x.buero, i = b.leute.find(x => x.id === id); if (!i) return 'Diese Person arbeitet nicht hier.'; b.leute = b.leute.filter(x => x !== i); b.bewerber.push(i); return null; }

/** Ingenieurtage, die jemand an einem Tag für diesen Ast schafft. Ein Zeichner schafft einen. */
export const schafft = (i: Ingenieur, b: Branch) => (1 + i.koennen / 20) * (i.fach === b ? 1.5 : kann(i, 'eigenbrot') ? .5 : 1) * (kann(i, 'nachteule') ? 1.3 : 1) * (kann(i, 'zerstreut') ? .8 : 1);
export const leistung = (g: Game, b: Branch) => g.engineers + g.x.buero.leute.reduce((a, i) => a + schafft(i, b), 0);
/** Anteil, der vom Aufschlag für Technik vor ihrer Zeit bleibt */
export const vorgriff = (g: Game) => g.x.buero.leute.some(i => kann(i, 'vordenker')) ? 2 / 3 : 1;
/** Wirkung der Fähigkeiten auf den Betrieb */
export function gabenK(g: Game, e: Eff) { let k = 1; for (const i of g.x.buero.leute) for (const id of i.gaben) { const v = gabe(id).eff?.[e]; if (v) k *= 1 + v; } return k; }
export const ZEICHNER_LOHN = 9;
/** Was das ganze Zeichenbüro am Tag kostet */
export const tageskosten = (g: Game) => { const w = G.wages(g), zeichner = g.engineers * ZEICHNER_LOHN * w, ingenieure = g.x.buero.leute.reduce((a, i) => a + i.gehalt, 0) * w; return { zeichner, ingenieure, summe: zeichner + ingenieure }; };

export function bueroTag(g: Game) {
  const b = g.x.buero, r = g.research && G.techBranch(g.research.id), k = b.leute.some(i => kann(i, 'mentor')) ? 2 : 1;
  if (r) for (const i of b.leute) i.koennen = Math.min(100, i.koennen + .02 * k * (i.fach === r ? 1.5 : 1) * Math.max(.05, 1 - i.koennen / 105));
  if (g.hour >= b.neuAb) ausschreiben(g);
  const d = G.dateOf(g); if (d.getUTCDate() === 4 && d.getUTCMonth() === 0) for (const i of [...b.leute]) if (G.yearOf(g) - i.born > 64 + wurf(b) * 5) { b.leute = b.leute.filter(x => x !== i); G.note(g, `${i.name} verlässt das Zeichenbüro und geht in den Ruhestand.`); }
}
