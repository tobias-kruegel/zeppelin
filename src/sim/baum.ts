// Der Fähigkeitenbaum: Wirkungen, Verfeinerungen und Meisterschaften. Techniken kommen aus der Forschung (data.ts), alles hier kostet Patente.
import { TECHS, type Branch } from './data';
/** Jede Wirkung wird an genau einer Stelle in den Regeln eingerechnet. Die ersten sieben stecken im Schiff selbst und kommen mit Neubau oder Umbau. */
export type Eff = 'gerippe' | 'widerstand' | 'schraube' | 'auftrieb' | 'festigkeit' | 'reichweite' | 'zelle'
  | 'preis' | 'bau' | 'verschleiss' | 'schaden' | 'sturm' | 'brand' | 'verbrauch' | 'fahrgeld' | 'postgeld' | 'fracht' | 'abfertigung' | 'heimat' | 'ermuedung' | 'lernen' | 'zwischenfall' | 'tempo' | 'gas' | 'helium' | 'nachfrage' | 'unterhalt' | 'hallen' | 'hafen' | 'ueberholung' | 'forschung' | 'ruhm' | 'vertrauen' | 'flugzeug';
export type Effs = Partial<Record<Eff, number>>;
export const IM_SCHIFF: Eff[] = ['gerippe', 'widerstand', 'schraube', 'auftrieb', 'festigkeit', 'reichweite', 'zelle'];
export const EFF: Record<Eff, string> = {
  gerippe: 'Gewicht des Gerippes', widerstand: 'Luftwiderstand', schraube: 'Schub der Luftschrauben', auftrieb: 'Auftrieb', festigkeit: 'Festigkeit', reichweite: 'Reichweite', zelle: 'Gewicht der Gaszellen',
  preis: 'Preis neuer Schiffe', bau: 'Bautempo der Werft', verschleiss: 'Verschleiß', schaden: 'Schäden bei Zwischenfällen', sturm: 'Sturmschäden', brand: 'Brandgefahr', verbrauch: 'Kraftstoffverbrauch', fahrgeld: 'Fahrgelder', postgeld: 'Posterlöse', fracht: 'Frachterlöse', abfertigung: 'Dauer der Abfertigung', heimat: 'Abfertigung in Friedrichshafen', ermuedung: 'Ermüdung der Kapitäne', lernen: 'Lerntempo der Kapitäne', zwischenfall: 'Häufigkeit von Zwischenfällen', tempo: 'Fahrt', gas: 'Kosten für das Nachfüllen', helium: 'Heliumverbrauch', nachfrage: 'Zahl der Reisenden', unterhalt: 'Unterhalt der Schiffe', hallen: 'Preis neuer Hallen', hafen: 'Preis von Häfen und Anlagen', ueberholung: 'Tempo der Überholung', forschung: 'Forschungstempo', ruhm: 'Ruf je Fahrt', vertrauen: 'Wachstum des Vertrauens', flugzeug: 'Verluste an Flugzeuge',
};
export interface Skill { id: string; name: string; branch: Branch; at: string; eff: Effs; text: string }
const S = (branch: Branch, id: string, name: string, at: string, eff: Effs, text: string): Skill => ({ id: 'v_' + id, name, branch, at, eff, text });
export const STUFEN = 3;
/** Verfeinerungen: drei Stufen, je ein Patent. eff gilt je Stufe. */
export const SKILLS: Skill[] = [
  S('Gerippe', 'loch', 'Gelochte Bleche', 'dreieck', { gerippe: -.02 }, 'Wo keine Last liegt, stanzt die Werft ein Loch.'), S('Gerippe', 'zuschnitt', 'Sparsamer Zuschnitt', 'dural', { preis: -.03 }, 'Aus jedem Reststück wird noch ein Winkel.'),
  S('Gerippe', 'spanten', 'Verstärkte Spanten', 'kiel', { festigkeit: .04 }, 'Doppelte Knotenbleche an den am stärksten belasteten Ringen.'), S('Gerippe', 'nietprobe', 'Nietprüfung', 'niet', { verschleiss: -.04 }, 'Ein Lehrling klopft jeden Niet ab und hört, ob er sitzt.'),
  S('Form', 'huelle', 'Geflickte Hülle', 'gondeln', { unterhalt: -.03 }, 'Segelmacher bessern Risse aus, bevor sie wandern.'), S('Form', 'naht', 'Glatte Nähte', 'lack', { widerstand: -.02 }, 'Überklebte Stoffbahnen, geschliffen und noch einmal gestrichen.'),
  S('Form', 'flossen', 'Ausgewogene Flossen', 'leitwerk', { sturm: -.05 }, 'Hilfsruder nehmen der Bö die Kraft.'), S('Form', 'modell', 'Modellwerkstatt', 'windkanal', { forschung: .05 }, 'Ein Holzmodell beantwortet Fragen an einem Tag.'),
  S('Antrieb', 'vergaser', 'Feine Vergaser', 'm85', { verbrauch: -.04 }, 'Der Maschinist stellt nach Gehör und Kerzenbild ein.'), S('Antrieb', 'lager', 'Geschabte Lager', 'm145', { zwischenfall: -.06 }, 'Von Hand eingepasste Lagerschalen laufen selten heiß.'),
  S('Antrieb', 'tausch', 'Abgestimmte Motoren', 'm550', { tempo: .015 }, 'Alle Gondeln laufen auf die Umdrehung gleich.'), S('Antrieb', 'vorrat', 'Kluge Tankfolge', 'blaugas', { reichweite: .04 }, 'Wer die Tanks richtig leert, fährt länger im Gleichgewicht.'),
  S('Gas', 'wache', 'Gaswache', 'ventil', { brand: -.08 }, 'Zwei Mann gehen jede Stunde durch den Rumpf und riechen, schauen, horchen.'), S('Gas', 'doppelnaht', 'Doppelte Zellennaht', 'haut', { gas: -.08 }, 'Zwei Klebestreifen statt einem.'),
  S('Gas', 'trocken', 'Getrocknetes Gas', 'reinigung', { auftrieb: .005 }, 'Ohne Wasserdampf trägt jeder Kubikmeter mehr.'), S('Gas', 'fuehrung', 'Offene Türen', 'helium', { vertrauen: .15 }, 'Besucher dürfen durch den Laufgang bis zu den Zellen.'),
  S('Betrieb', 'funkschule', 'Funkerschule', 'funk', { lernen: .1 }, 'Kapitäne tauschen unterwegs Erfahrungen aus.'), S('Betrieb', 'halte', 'Haltemannschaft', 'mast', { abfertigung: -.04 }, 'Jeder kennt sein Seil.'),
  S('Betrieb', 'wachplan', 'Wachplan', 'nacht', { ermuedung: -.07 }, 'Vier Stunden Dienst, acht Stunden Koje.'), S('Betrieb', 'karten', 'Wetterkarten an Bord', 'wetter', { sturm: -.05 }, 'Der Wachoffizier zeichnet die Front mit.'),
  S('Reise', 'speisekarte', 'Feine Küche', 'salon', { fahrgeld: .02 }, 'Fünf Gänge auf vier Flammen.'), S('Reise', 'sortierung', 'Schnelle Sortierung', 'post', { postgeld: .06 }, 'Briefe werden schon in der Luft gestempelt.'),
  S('Reise', 'stauer', 'Geübte Stauer', 'fracht', { fracht: .06 }, 'Schweres in die Mitte, Leichtes nach außen.'), S('Reise', 'prospekt', 'Reiseprospekte', 'kabine', { nachfrage: .02 }, 'Farbige Hefte in jedem Reisebüro.'),
  S('Hallen', 'vorarbeiter', 'Erfahrene Vorarbeiter', 'stahl', { bau: .05 }, 'Sie sehen den Fehler, bevor er vernietet ist.'), S('Hallen', 'vorfeld', 'Feste Vorfelder', 'dreh', { hafen: -.05 }, 'Ein Plan für alle Plätze spart Gutachten.'),
  S('Hallen', 'norm', 'Genormte Hallen', 'gross', { hallen: -.06 }, 'Immer dieselben Binder, nur mehr davon.'), S('Hallen', 'lehre', 'Lehrwerkstatt', 'laufkran', { ueberholung: .12 }, 'Jedes Schiff bekommt eine eingespielte Mannschaft.'),
];
export interface Master { id: string; name: string; branch: Branch; bild: string; eff: Effs; text: string }
const M = (branch: Branch, id: string, name: string, bild: string, eff: Effs, text: string): Master => ({ id: 'm_' + id, name, branch, bild, eff, text });
/** Meisterschaften: je Ast zwei, nur eine davon ist möglich */
export const MASTERS: Master[] = [
  M('Gerippe', 'feder', 'Federleicht', 'tech_leicht', { gerippe: -.08 }, 'Eure Träger wiegen weniger als ihr Schatten.'), M('Gerippe', 'fels', 'Unverwüstlich', 'tech_ringe', { schaden: -.25, verschleiss: -.15 }, 'Schiffe, die Enkel noch fahren.'),
  M('Form', 'band', 'Schnellster am Himmel', 'tech_strom', { tempo: .07, ruhm: .5 }, 'Rekorde sind die beste Reklame.'), M('Form', 'ruhe', 'Ruhige Fahrt', 'tech_leitwerk', { sturm: -.3, fahrgeld: .05 }, 'Ein Bleistift bleibt auf der Spitze stehen.'),
  M('Antrieb', 'spar', 'Meister der Sparsamkeit', 'tech_diesel', { verbrauch: -.25 }, 'Ein Tropfen Öl reicht einen Kilometer weiter.'), M('Antrieb', 'fern', 'Ohne Zwischenlandung', 'tech_blaugas', { reichweite: .15, tempo: .02 }, 'Kein Ozean ist zu breit.'),
  M('Gas', 'sicher', 'Null Funken', 'ware_helium', { brand: -.6, vertrauen: .5 }, 'Sicherheit ist euer guter Name.'), M('Gas', 'baron', 'Gasbaron', 'tech_haut', { gas: -.5, auftrieb: .012 }, 'Ihr beherrscht das Gas vom Werk bis in die Zelle.'),
  M('Betrieb', 'uhrwerk', 'Wie ein Uhrwerk', 'hafen_2', { abfertigung: -.2, zwischenfall: -.2 }, 'Bahnhofsuhren werden nach euch gestellt.'), M('Betrieb', 'ruhm', 'Schule der Kapitäne', 'tech_funk', { lernen: .6, ermuedung: -.3 }, 'Wer hier gelernt hat, fährt überall.'),
  M('Reise', 'hotel', 'Grandhotel der Lüfte', 'tech_decks', { fahrgeld: .12, flugzeug: -.3 }, 'Man fährt nicht, um anzukommen.'), M('Reise', 'fracht', 'Frachtkönig', 'tech_fracht', { fracht: .5, postgeld: .4 }, 'Was schwer ist, fährt bei euch.'),
  M('Hallen', 'werft', 'Großwerft', 'tech_riesig', { preis: -.12, bau: .25 }, 'Jeden Monat ein Stapellauf.'), M('Hallen', 'hafen', 'Weltflughafen', 'tech_gross', { hafen: -.3, nachfrage: .07 }, 'Alle Wege führen an den Bodensee.'),
];
export const MEISTER_PREIS = 3, MEISTER_TECHNIK = 5, MEISTER_STUFEN = 4;
const EFFS = new Map<string, Effs>([...TECHS.filter(t => t.eff).map(t => [t.id, t.eff!] as const), ...SKILLS.flatMap(s => Array.from({ length: STUFEN }, (_, i) => [marke(s.id, i + 1), s.eff] as const)), ...MASTERS.map(m => [m.id, m.eff] as const)]);
/** Stufe zwei und drei einer Verfeinerung stehen als eigene Marken in der Technikliste eines Schiffs */
export function marke(id: string, stufe: number) { return stufe > 1 ? `${id}#${stufe}` : id; }
/** Faktor einer Wirkung aus einer Liste von Techniken und Marken */
export function faktor(ids: readonly string[], e: Eff) { let k = 1; for (const id of ids) { const v = EFFS.get(id)?.[e]; if (v) k *= 1 + v; } return k; }
export const marken = (skills: Record<string, number>) => Object.entries(skills).flatMap(([id, n]) => Array.from({ length: n }, (_, i) => marke(id, i + 1)));
export const inSchiff = (id: string) => { const e = EFFS.get(id); return !!e && Object.keys(e).some(k => IM_SCHIFF.includes(k as Eff)); };
/** Erfahrung, die für eine Stufe insgesamt nötig ist */
export const xpFuer = (stufe: number) => Math.round(55 * Math.pow(stufe, 1.9));
export const stufeVon = (xp: number) => { let n = Math.floor(Math.pow(Math.max(0, xp) / 55, 1 / 1.9)); while (xp >= xpFuer(n + 1)) n++; while (n > 0 && xp < xpFuer(n)) n--; return n; };
const pz = (v: number) => (Math.abs(v) * 100).toLocaleString('de-DE', { maximumFractionDigits: 1 });
export const wirkung = (e: Effs, stufe = 1) => Object.entries(e).map(([k, v]) => `${EFF[k as Eff]} ${v < 0 ? 'minus' : 'plus'} ${pz(Math.pow(1 + v, stufe) - 1)} %`);
