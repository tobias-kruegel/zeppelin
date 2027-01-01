// Daten für die tieferen Spielebenen: Bordausstattung, Kapitäne, Hafenanlagen, Rohstoffe, Werke, Leitlinien
import { gestrafft } from './data';
import { marke, type Eff, type Effs } from './baum';
export type ModArt = 'sicher' | 'fahrt' | 'gast' | 'last' | 'betrieb';
export const MOD_ARTEN: [ModArt, string][] = [['sicher', 'Sicherheit'], ['fahrt', 'Fahrt'], ['gast', 'Fahrgäste'], ['last', 'Post und Fracht'], ['betrieb', 'Mannschaft und Betrieb']];
export interface Module { id: string; name: string; art: ModArt; /** kommt nur von einer Expedition */ fund?: boolean; /** Bild, wenn es kein eigenes gibt */ bild?: string; t: number; cost: number; req?: string; text: string; /** Wirkung in wenigen Worten */ kurz: string; /** Wirkung über die gemeinsame Rechnung, fehlt bei den Einbauten mit eigener Regel */ eff?: Effs; /** zusätzliche Wirkung je weiterer Ausbaustufe */ plus: Effs }
/** t = Gewicht in Tonnen bei 20.000 m³, wächst mit der Schiffsgröße */
export const MODULES: Module[] = [
  { id: 'erdung', art: 'sicher', kurz: 'Blitzbrand 70 % seltener', plus: { brand: -.25 }, name: 'Blitzableiter', t: .22, cost: 5500, text: 'Kupferbänder verbinden alle Metallteile. Ein Blitz entzündet das Schiff 70 % seltener.' },
  { id: 'tanks', art: 'fahrt', kurz: 'Reichweite +18 %', plus: { reichweite: .06 }, name: 'Zusatztanks', t: .3, cost: 4000, text: 'Reichweite plus 18 %.' },
  { id: 'loesch', art: 'sicher', kurz: 'Brandgefahr halbiert', plus: { brand: -.2 }, name: 'Löschanlage', t: .4, cost: 9000, req: 'haut', text: 'Halbiert die Brandgefahr noch einmal und rettet im Unglück viele Leben.' },
  { id: 'werkstatt', art: 'betrieb', kurz: 'Verschleiß −25 %', plus: { verschleiss: -.08 }, name: 'Bordwerkstatt', t: .35, cost: 7000, req: 'm145', text: 'Verschleiß minus 25 %, Motorschäden bleiben klein.' },
  { id: 'kueche', art: 'gast', kurz: 'Fahrgelder +9 %', plus: { fahrgeld: .03 }, name: 'Bordküche', t: .45, cost: 11000, req: 'salon', text: 'Fahrgelder plus 9 %, Reisen dürfen ein Drittel länger dauern.' },
  { id: 'musik', art: 'gast', kurz: 'Dreifacher Ruf', plus: { ruhm: .25 }, name: 'Salonmusik', t: .3, cost: 14000, req: 'salon', text: 'Aluminiumklavier und Geiger: Jede Fahrt bringt dreimal so viel Ruf.' },
  { id: 'heizung', art: 'gast', kurz: 'Voll auch im Winter', plus: { fahrgeld: .02 }, name: 'Salonheizung', t: .3, cost: 8000, req: 'salon', text: 'Volle Plätze auch im Winter. Kein Eis auf der Hülle.' },
  { id: 'funkpost', art: 'last', kurz: 'Posterlöse +30 %', plus: { postgeld: .1 }, name: 'Funkpostraum', t: .25, cost: 9000, req: 'funk', text: 'Posterlöse plus 30 %.' },
  { id: 'wetterfunk', art: 'sicher', kurz: 'Weicht Gewittern aus', plus: { sturm: -.12 }, name: 'Wetterfunkgerät', t: .2, cost: 8500, req: 'wetter', text: 'Vier von zehn Gewittern sieht das Schiff früh genug und weicht aus.' },
  { id: 'echolot', art: 'sicher', kurz: 'Sicher bei Nebel', plus: { zwischenfall: -.05 }, name: 'Echolot', t: .15, cost: 10000, req: 'peilung', text: 'Nebel und Berge verlieren ihren Schrecken.' },
  { id: 'ladewinde', art: 'last', kurz: 'Fracht +10 %, schneller', plus: { fracht: .04, abfertigung: -.06 }, name: 'Ladewinden', t: .5, cost: 9500, req: 'fracht', text: 'Abfertigung ein Drittel kürzer, Frachterlöse plus 10 %.' },
  { id: 'schutzgas', art: 'sicher', kurz: 'Brandgefahr −80 %', plus: { brand: -.3 }, name: 'Schutzgasmantel', t: .9, cost: 42000, req: 'gelatine', text: 'Stickstoff umhüllt die Wasserstoffzellen. Brandgefahr minus 80 %.' },
  { id: 'promenade', art: 'gast', kurz: 'Fahrgelder +14 %', plus: { fahrgeld: .04 }, name: 'Promenadendeck', t: 1.1, cost: 46000, req: 'decks', text: 'Schräge Fenster über die ganze Rumpfbreite. Fahrgelder plus 14 %.' },
  { id: 'fallschirm', art: 'sicher', kurz: 'Rettet Leben, hält Vertrauen', plus: { schaden: -.04 }, name: 'Fallschirme', t: .2, cost: 3500, text: 'Seidenschirme unter jedem Sitz. Im Unglück überleben mehr Menschen, und das Vertrauen sinkt nur halb so stark.' },
  { id: 'scheinwerfer', art: 'sicher', kurz: 'Zwischenfälle −15 %', eff: { zwischenfall: -.15 }, plus: { zwischenfall: -.06 }, name: 'Suchscheinwerfer', t: .18, cost: 4500, text: 'Ein drehbarer Bogenlampenkegel unter dem Bug. Zwischenfälle 15 % seltener.' },
  { id: 'nase', art: 'fahrt', kurz: 'Festigkeit +10 %', eff: { festigkeit: .1 }, plus: { festigkeit: .05 }, name: 'Versteifter Bug', t: .32, cost: 5000, text: 'Ein Stern aus Rippen hält die Nase gegen den Winddruck. Festigkeit plus 10 %.' },
  { id: 'verkleidung', art: 'fahrt', kurz: 'Luftwiderstand −6 %', eff: { widerstand: -.06 }, plus: { widerstand: -.03 }, name: 'Kühlerhauben', t: .15, cost: 5500, req: 'gondeln', text: 'Gewölbte Bleche um Kühler und Motorträger. Luftwiderstand minus 6 %.' },
  { id: 'abtrift', art: 'fahrt', kurz: 'Fahrt +3 %, Kraftstoff −4 %', eff: { tempo: .03, verbrauch: -.04 }, plus: { tempo: .01, verbrauch: -.02 }, name: 'Abtriftmesser', t: .08, cost: 4200, text: 'Ein Fernrohr im Boden zeigt, wohin der Wind das Schiff schiebt. Fahrt plus 3 %, Kraftstoff minus 4 %.' },
  { id: 'sessel', art: 'gast', kurz: 'Fahrgelder +4 %', eff: { fahrgeld: .04 }, plus: { fahrgeld: .02 }, name: 'Polstersessel', t: .22, cost: 3800, text: 'Korbstühle weichen rotem Samt. Fahrgelder plus 4 %.' },
  { id: 'kanzel', art: 'gast', kurz: 'Ruf je Fahrt +60 %', eff: { ruhm: .6 }, plus: { ruhm: .2 }, name: 'Aussichtskanzel', t: .28, cost: 6000, text: 'Ein Glaserker, in dem jeder einmal stehen will. Jede Fahrt bringt 60 % mehr Ruf.' },
  { id: 'lesezimmer', art: 'gast', kurz: 'Fahrgelder +5 %', eff: { fahrgeld: .05, ruhm: .1 }, plus: { fahrgeld: .02 }, name: 'Lesezimmer', t: .3, cost: 9000, req: 'salon', text: 'Bücher, Schreibpapier und eine Lampe mit grünem Schirm. Fahrgelder plus 5 %, etwas mehr Ruf.' },
  { id: 'rauchsalon', art: 'gast', kurz: 'Fahrgelder +7 %', eff: { fahrgeld: .07 }, plus: { fahrgeld: .03 }, name: 'Rauchsalon', t: .5, cost: 24000, req: 'schott', text: 'Hinter einer Luftschleuse mit dem einzigen Feuerzeug an Bord. Fahrgelder plus 7 %.' },
  { id: 'abwurf', art: 'last', kurz: 'Posterlöse +18 %', eff: { postgeld: .18 }, plus: { postgeld: .07 }, name: 'Postabwurf', t: .12, cost: 3200, req: 'post', text: 'Postsäcke schweben am kleinen Fallschirm zu Dörfern an der Strecke. Posterlöse plus 18 %.' },
  { id: 'tresor', art: 'last', kurz: 'Post und Fracht +10 %', eff: { postgeld: .1, fracht: .1 }, plus: { postgeld: .04, fracht: .04 }, name: 'Bordtresor', t: .4, cost: 6500, req: 'post', text: 'Banken schicken Wertbriefe und Gold durch die Luft. Post- und Frachterlöse plus 10 %.' },
  { id: 'kuehlkammer', art: 'last', kurz: 'Frachterlöse +16 %', eff: { fracht: .16 }, plus: { fracht: .06 }, name: 'Kühlkammer', t: .55, cost: 13000, req: 'kuehl', text: 'Korkwände und Eisblöcke für Fisch und Rosen. Frachterlöse plus 16 %.' },
  { id: 'kojen', art: 'betrieb', kurz: 'Kapitän ermüdet −30 %', eff: { ermuedung: -.3 }, plus: { ermuedung: -.1 }, name: 'Offizierskojen', t: .2, cost: 3000, text: 'Zwei Betten im Laufgang, abwechselnd warm. Der Kapitän ermüdet 30 % langsamer.' },
  { id: 'landeanker', art: 'betrieb', kurz: 'Abfertigung −15 %', eff: { abfertigung: -.15 }, plus: { abfertigung: -.06 }, name: 'Landeanker', t: .25, cost: 3600, text: 'Winde, Seil und Klappanker am Bug. Abfertigung 15 % kürzer.' },
  { id: 'kartentisch', art: 'betrieb', kurz: 'Kapitän lernt +35 %', eff: { lernen: .35, zwischenfall: -.04 }, plus: { lernen: .15 }, name: 'Kartentisch', t: .12, cost: 2800, text: 'Zirkel, Kurslineal und Platz für zwei Ellenbogen. Der Kapitän lernt 35 % schneller.' },
  { id: 'regen', art: 'betrieb', kurz: 'Gaskosten −20 %', eff: { gas: -.2 }, plus: { gas: -.08 }, name: 'Regenrinnen', t: .16, cost: 4800, req: 'haut', text: 'Rinnen auf dem Rücken sammeln Wasser als Ballast, so bleibt das Gas in den Zellen. Gaskosten minus 20 %.' },
  { id: 'nordkompass', fund: true, bild: 'tech_kreisel', art: 'fahrt', kurz: 'Fahrt +6 %, sicherer', eff: { tempo: .06, zwischenfall: -.1 }, plus: { tempo: .02, zwischenfall: -.04 }, name: 'Nordlichtkompass', t: .1, cost: 7000, text: 'Ein Fund aus der Arktis. Er weist den Weg, wo andere Nadeln sich drehen. Fahrt plus 6 %, Zwischenfälle minus 10 %.' },
  { id: 'polarhaut', fund: true, bild: 'ware_haeute', art: 'fahrt', kurz: 'Alle Schäden −18 %', eff: { schaden: -.18, sturm: -.1 }, plus: { schaden: -.06 }, name: 'Robbenfell am Bug', t: .2, cost: 8000, text: 'Ein Fund aus der Arktis. Kein Eis haftet, kein Hagel schlägt durch. Alle Schäden minus 18 %, Sturmschäden noch einmal minus 10 %.' },
  { id: 'polaroel', fund: true, bild: 'ware_oel', art: 'betrieb', kurz: 'Verschleiß −22 %', eff: { verschleiss: -.22, verbrauch: -.05 }, plus: { verschleiss: -.07 }, name: 'Kältefestes Öl', t: .08, cost: 6500, text: 'Ein Fund aus der Arktis. Die Motoren laufen weicher. Verschleiß minus 22 %, Kraftstoff minus 5 %.' },
  { id: 'kufen', fund: true, bild: 'mod_landeanker', art: 'betrieb', kurz: 'Abfertigung −22 %', eff: { abfertigung: -.22 }, plus: { abfertigung: -.07 }, name: 'Landekufen', t: .22, cost: 6000, text: 'Ein Fund aus der Arktis. Das Schiff setzt auf, wo andere drei Leinen brauchen. Abfertigung 22 % kürzer.' },
];
/** Einbauten wachsen in drei Stufen. Preis und Gewicht gelten für den ganzen Einbau in dieser Stufe. */
export const MOD_STUFEN = 3, MOD_PREIS = [0, 1, 1.9, 3.2], MOD_LAST = [0, 1, 1.2, 1.45], ROEMISCH = ['', 'I', 'II', 'III'];
export const modStufe = (d: { mods?: string[] }, id: string) => { let n = 0; while (n < MOD_STUFEN && d.mods?.includes(marke(id, n + 1))) n++; return n; };
/** Dieselbe Liste mit dem Einbau in einer anderen Stufe, 0 baut ihn aus. Er behält seinen Rang, Neues kommt ans Ende. */
export const mitStufe = (mods: string[] | undefined, id: string, stufe: number) => { const a = mods ?? [], i = a.findIndex(m => m.split('#')[0] === id), n = i < 0 ? a.length : i, rest = (x: string[]) => x.filter(m => m.split('#')[0] !== id); return [...rest(a.slice(0, n)), ...Array.from({ length: stufe }, (_, j) => marke(id, j + 1)), ...rest(a.slice(n))]; };
/** Einbauten, die denselben Ort im Schiff brauchen. Wer den einen wählt, wählt den anderen ab. Alte Schiffe mit beiden behalten sie. */
export const AUSSCHLUSS: [string, string][] = [['rauchsalon', 'lesezimmer'], ['promenade', 'kanzel'], ['funkpost', 'abwurf'], ['kufen', 'landeanker'], ['polarhaut', 'nase']];
/** Womit sich ein Einbau nicht verträgt */
export const gegenteile = (id: string) => AUSSCHLUSS.flatMap(([a, b]) => a === id ? [b] : b === id ? [a] : []);
/** Was weichen muss, wenn dieser Einbau neu dazukommt: erst was sich mit ihm ausschließt, und nur wenn dann noch kein Platz frei ist, der zuletzt gewählte */
export function weichen(d: { mods?: string[] }, id: string, slots: number): Module[] {
  if (d.mods?.includes(id)) return []; const da = einbauten(d), G = gegenteile(id), weg = da.filter(m => G.includes(m.id)); if (da.length - weg.length < slots) return weg;
  const letzter = d.mods!.map(m => m.split('#')[0]).filter(m => !weg.some(w => w.id === m)).at(-1); return [...weg, ...da.filter(m => m.id === letzter)];
}
/** Wählt einen Einbau in einer Stufe, 0 baut ihn aus. Was ihm im Weg steht, wird dabei abgewählt. */
export const einbauen = (d: { mods?: string[] }, id: string, stufe: number, slots: number) => mitStufe((stufe ? weichen(d, id, slots) : []).reduce((a, m) => mitStufe(a, m.id, 0), d.mods ?? []), id, stufe);
export const einbauten = (d: { mods?: string[] }) => MODULES.filter(m => d.mods?.includes(m.id));
const GEMERKT = new WeakMap<string[], { n: string; k: Partial<Record<Eff, number>> }>();
/** Faktor einer Wirkung aus allen Einbauten eines Schiffs. Wird jede Stunde oft gefragt, deshalb gemerkt, bis sich die Liste ändert. */
export function modK(d: { mods?: string[] }, e: Eff) { if (!d.mods?.length) return 1; const n = d.mods.join(); let m = GEMERKT.get(d.mods); if (!m || m.n !== n) GEMERKT.set(d.mods, m = { n, k: {} }); return m.k[e] ??= rechneK(d, e); }
function rechneK(d: { mods?: string[] }, e: Eff) { let k = 1; for (const m of einbauten(d)) k *= (1 + (m.eff?.[e] ?? 0)) * Math.pow(1 + (m.plus[e] ?? 0), modStufe(d, m.id) - 1); return k; }
export interface Trait { id: string; name: string; text: string; bad?: boolean }
export const TRAITS: Trait[] = [
  { id: 'wetterfuchs', name: 'Wetterfuchs', text: 'Sturmschäden und Blitzgefahr minus ein Drittel' }, { id: 'sparsam', name: 'Sparsam', text: 'Kraftstoff minus 12 %' }, { id: 'gastgeber', name: 'Gastgeber', text: 'Fahrgelder plus 8 %' },
  { id: 'antreiber', name: 'Antreiber', text: 'Fahrt plus 6 %, Verschleiß plus 15 %' }, { id: 'ruhig', name: 'Ruhige Hand', text: 'Ermüdet langsam, kleinere Schäden' }, { id: 'tueftler', name: 'Tüftler', text: 'Verschleiß minus 20 %' },
  { id: 'liebling', name: 'Liebling der Presse', text: 'Jede Fahrt bringt mehr Ruf' }, { id: 'lehrer', name: 'Lehrmeister', text: 'Alle Kapitäne lernen etwas schneller' },
  { id: 'eigensinnig', name: 'Eigensinnig', text: 'Entscheidet unterwegs manchmal selbst, und dann kühn', bad: true }, { id: 'teuer', name: 'Anspruchsvoll', text: 'Heuer plus 60 %', bad: true }, { id: 'aberglaube', name: 'Abergläubisch', text: 'Legt am 13. eines Monats nicht ab', bad: true }, { id: 'morgenmuffel', name: 'Schnell müde', text: 'Braucht häufiger Landurlaub', bad: true },
];
export const TALENTS: Trait[] = [
  { id: 'sturmflug', name: 'Sturmerfahrung', text: 'Sturmschäden minus 25 %' }, { id: 'sparfahrt', name: 'Segeln mit dem Wind', text: 'Kraftstoff minus 10 %' }, { id: 'tafel', name: 'Kapitänstafel', text: 'Fahrgelder plus 6 %' }, { id: 'navigator', name: 'Sternenkunde', text: 'Fahrt plus 5 %, weniger Nebelschäden' },
  { id: 'retter', name: 'Notlandekunst', text: 'Rettet ein todgeweihtes Schiff in zwei von drei Fällen, wenn es nicht brennt' }, { id: 'lotse', name: 'Eigene Haltemannschaft', text: 'Abfertigung ein Viertel kürzer' }, { id: 'pfleger', name: 'Pflegt sein Schiff', text: 'Verschleiß minus 15 %' }, { id: 'vorbild', name: 'Vorbild', text: 'Vertrauen in Luftschiffe wächst schneller' },
];
export interface Building { id: string; name: string; cost: number; days: number; upkeep: number; req?: string; text: string; /** nur in Friedrichshafen */ heim?: boolean; /** Wirkung je Ausbaustufe in wenigen Worten */ stufen: string[] }
export const BUILDINGS: Building[] = [
  { id: 'gasthalle', stufen: ['Reisende +8 %', 'Reisende +13 %', 'Reisende +18 %'], name: 'Fahrgasthalle', cost: 26000, days: 40, upkeep: 14, text: 'Acht Prozent mehr Reisende. Gäste können hier zwischen deinen Linien umsteigen.' },
  { id: 'warte', stufen: ['Sicht 900 km', 'Sicht 1.300 km', 'Sicht 1.700 km'], name: 'Wetterwarte', cost: 32000, days: 40, upkeep: 16, req: 'wetter', text: 'Zeigt Unwetter im Umkreis von 900 km. Schiffe warten hier ab, statt ins Gewitter zu fahren.' },
  { id: 'postamt', stufen: ['Post +45 %', 'Post +72 %', 'Post +99 %'], name: 'Postamt', cost: 24000, days: 35, upkeep: 12, req: 'post', text: 'Post von und nach hier plus 45 %.' },
  { id: 'schuppen', stufen: ['Fracht +50 %', 'Fracht +80 %', 'Fracht +110 %'], name: 'Frachtschuppen', cost: 38000, days: 45, upkeep: 18, req: 'fracht', text: 'Fracht von und nach hier plus 50 %.' },
  { id: 'gaswerk', stufen: ['Nachfüllen −50 %', 'Nachfüllen −65 %', 'Nachfüllen −75 %'], name: 'Gaswerk', cost: 58000, days: 60, upkeep: 22, req: 'haut', text: 'Nachfüllen kostet hier nur die Hälfte.' },
  { id: 'hotel', stufen: ['7 M je Gast', '11 M je Gast', '15 M je Gast'], name: 'Luftschiffhotel', cost: 95000, days: 90, upkeep: 40, req: 'salon', text: 'Jeder ankommende Gast lässt Geld da. Die Gunst der Stadt wächst schneller.' },
  { id: 'nebel', stufen: ['Kein Nebelschaden', 'Abfertigung −10 %', 'Abfertigung −20 %'], name: 'Nebelfeuer', cost: 44000, days: 40, upkeep: 15, req: 'peilung', text: 'Landungen im Nebel gelingen ohne Schaden.' },
  { id: 'dock', stufen: ['Zustand +1,6 je Halt', 'Zustand +2,6 je Halt', 'Zustand +3,5 je Halt'], name: 'Wartungsdock', cost: 130000, days: 100, upkeep: 55, req: 'gross', text: 'Schiffe werden bei jedem Halt ausgebessert.' },
  { id: 'bahn', stufen: ['Alles +6 %', 'Alles +10 %', 'Alles +13 %'], name: 'Bahnanschluss', cost: 34000, days: 45, upkeep: 14, text: 'Ein Gleis bis ans Flugfeld. Reisende, Post und Fracht von und nach hier plus 6 %.' },
  { id: 'garten', stufen: ['2 M je Gast', '3 M je Gast', '4 M je Gast'], name: 'Biergarten', cost: 15000, days: 20, upkeep: 8, text: 'Unter Kastanien schmeckt das Warten. Jeder ankommende Gast lässt ein paar Mark da.' },
  { id: 'tribuene', stufen: ['Ruf +50 %', 'Ruf +80 %', 'Ruf +110 %'], name: 'Zuschauertribüne', cost: 18000, days: 25, upkeep: 7, text: 'Jede Landung wird zum Schauspiel und bringt anderthalbmal so viel Ruf.' },
  { id: 'leuchtfeuer', stufen: ['Zwischenfälle −30 %', 'Zwischenfälle −48 %', 'Zwischenfälle −66 %'], name: 'Leuchtfeuer', cost: 21000, days: 30, upkeep: 9, text: 'Ein Lichtstrahl weist den Weg. Auf Fahrten hierher gibt es 30 % weniger Zwischenfälle.' },
  { id: 'heimstatt', stufen: ['Ermüdung −5 je Halt', 'Ermüdung −8 je Halt', 'Ermüdung −11 je Halt'], name: 'Kapitänsheim', cost: 23000, days: 30, upkeep: 12, text: 'Ein warmes Bett und eine stille Stube. Kapitäne erholen sich hier bei jeder Ankunft.' },
  { id: 'tanklager', stufen: ['Kraftstoff −20 %', 'Kraftstoff −32 %', 'Kraftstoff −44 %'], name: 'Tanklager', cost: 29000, days: 35, upkeep: 11, req: 'm85', text: 'Kraftstoff im Großhandel. Wer hier ablegt, zahlt dafür ein Fünftel weniger.' },
  { id: 'zoll', stufen: ['Fernstrecken +12 %', 'Fernstrecken +19 %', 'Fernstrecken +26 %'], name: 'Zollamt', cost: 36000, days: 35, upkeep: 13, req: 'funk', text: 'Stempel ohne Schlange. Reisende und Fracht auf Strecken über 500 km plus 12 %.' },
  { id: 'kuehlhaus', stufen: ['Fracht +40 %', 'Fracht +64 %', 'Fracht +88 %'], name: 'Kühlhaus', cost: 62000, days: 55, upkeep: 24, req: 'kuehl', text: 'Fisch, Blumen und Arznei bleiben frisch. Fracht von und nach hier plus 40 %.' },
  { id: 'labor', stufen: ['Forschung +8 %', 'Forschung +13 %', 'Forschung +18 %'], name: 'Versuchsanstalt', cost: 70000, days: 60, upkeep: 30, heim: true, text: 'Messgeräte, Kreide und viel Kaffee. Forschung 8 % schneller.' },
  { id: 'museum', stufen: ['Vertrauen +40 %', 'Vertrauen +64 %', 'Vertrauen +88 %'], name: 'Luftschiffmuseum', cost: 90000, days: 70, upkeep: 25, req: 'kiel', heim: true, text: 'Das erste Modell hängt an der Decke. Eintrittsgeld nach deinem Ruf, und das Vertrauen wächst schneller.' },
].map(x => ({ ...x, days: gestrafft(x.days) }));
/** Bauplätze je Ausbaustufe des Hafens */
export const SLOTS = [0, 3, 6, 10, 14];
/** Anlagen wachsen in drei Stufen. Preis der nächsten Stufe im Verhältnis zum Neubau, Wirkung im Verhältnis zur ersten Stufe */
export const BAU_STUFEN = 3, BAU_PREIS = [1, 1.4, 2.4], BAU_KRAFT = [0, 1, 1.6, 2.2], BAU_UNTERHALT = [0, 1, 1.6, 2.4];
export interface HallenTeil { id: string; name: string; /** Anteil am Preis der Halle */ k: number; days: number; req?: string; text: string }
/** Einrichtung einer Halle, gilt nur für Arbeiten in dieser Halle */
export const HALLENTEILE: HallenTeil[] = [
  { id: 'licht', name: 'Bogenlampen', k: .1, days: 15, text: 'Auch an trüben Tagen sitzt jeder Niet. Neubau 10 % schneller.' },
  { id: 'heizung', name: 'Hallenheizung', k: .12, days: 20, text: 'Mit warmen Fingern flickt es sich besser. Überholung und Reparatur 35 % schneller.' },
  { id: 'dreherei', name: 'Dreherei', k: .16, days: 25, text: 'Passende Teile entstehen nebenan. Umbauten 30 % schneller und 8 % billiger.' },
  { id: 'kantine', name: 'Kantine', k: .08, days: 15, text: 'Erbsensuppe um Mitternacht. Die Nachtschicht kostet nur 12 statt 25 % Aufschlag.' },
  { id: 'gasleitung', name: 'Gasleitung', k: .12, days: 25, req: 'haut', text: 'Vom Gaswerk direkt ans Ventil. Die erste Füllung neuer Schiffe kostet ein Drittel weniger.' },
  { id: 'zeichensaal', name: 'Zeichensaal', k: .18, days: 30, req: 'dreieck', text: 'Pläne liegen gleich neben dem Kiel. Neue Schiffe 5 % billiger.' },
  { id: 'kranbahn', name: 'Kranbahn', k: .22, days: 35, req: 'laufkran', text: 'Ein Kran über die ganze Länge. Neubau 18 % schneller, Umbauten 15 % schneller.' },
].map(x => ({ ...x, days: gestrafft(x.days) }));
export interface LinienTeil { id: string; name: string; cost: number; /** Mark je Kilometer */ km: number; req?: string; bild: 'gaeste' | 'karte' | 'brief' | 'kompass' | 'waage' | 'uhr'; text: string }
/** Ausbau einer Linie, gilt für alle Schiffe darauf */
export const LINIENTEILE: LinienTeil[] = [
  { id: 'plakate', name: 'Plakate an jeder Station', cost: 5000, km: 6, bild: 'gaeste', text: 'Acht Prozent mehr Reisende auf dieser Linie.' },
  { id: 'wegmarken', name: 'Weiße Wegmarken', cost: 4000, km: 14, bild: 'kompass', text: 'Pfeile auf Scheunendächern weisen den Kurs. Schiffe fahren hier 4 % schneller.' },
  { id: 'fahrkarten', name: 'Rückfahrkarten', cost: 9000, km: 10, bild: 'karte', text: 'Wer hinfährt, will auch zurück. Sieben Prozent mehr Reisende.' },
  { id: 'fahrplan', name: 'Verlässlicher Fahrplan', cost: 12000, km: 8, req: 'funk', bild: 'uhr', text: 'Abfertigung auf dieser Linie 15 % kürzer.' },
  { id: 'postvertrag', name: 'Postvertrag', cost: 11000, km: 10, req: 'post', bild: 'brief', text: 'Das Postamt bucht fest. Ein Drittel mehr Post.' },
  { id: 'frachtvertrag', name: 'Frachtvertrag', cost: 16000, km: 14, req: 'fracht', bild: 'waage', text: 'Fabriken schicken jede Woche Kisten. Ein Drittel mehr Fracht.' },
];
export const WERK_STUFEN = 5;
export type Good = 'alu' | 'holz' | 'stahl' | 'kupfer' | 'stoff' | 'haeute' | 'lack' | 'glas' | 'leder' | 'benzin' | 'oel' | 'gas' | 'helium' | 'gummi' | 'kohle' | 'zement' | 'proviant' | 'wein';
/** Wo ein Rohstoff verbraucht wird. Jeder Bereich hat auf der Seite „Märkte“ seinen Reiter */
export type Bereich = 'werft' | 'fahrt' | 'orte';
export const BEREICHE: { id: Bereich; name: string; bild: Good; text: string }[] = [
  { id: 'werft', name: 'Schiffbau', bild: 'alu', text: 'Neue Schiffe verbauen jeden Tag Material.' },
  { id: 'fahrt', name: 'Fahrbetrieb', bild: 'benzin', text: 'Fahrten brauchen Kraftstoff und Gas, Schiffe Pflege.' },
  { id: 'orte', name: 'Orte und Gäste', bild: 'kohle', text: 'Hallen und Häfen heizen und bauen, die Mannschaft isst.' },
];
/** price = üblicher Preis, vol = wie stark er schwankt */
export interface Ware { id: Good; name: string; unit: string; price: number; vol: number; ort: Bereich; req?: string; text: string }
export const GOODS: Ware[] = [
  { id: 'alu', ort: 'werft', name: 'Aluminium', unit: 't', price: 2400, vol: .05, text: 'Gerippe aus Metall' },
  { id: 'holz', ort: 'werft', name: 'Holz', unit: 'm³', price: 60, vol: .03, text: 'Gerippe, Kabinen, Hallen, Häfen' },
  { id: 'stahl', ort: 'werft', name: 'Stahl', unit: 't', price: 180, vol: .045, text: 'Motoren, Hallen und Häfen' },
  { id: 'kupfer', ort: 'werft', name: 'Kupfer', unit: 't', price: 1400, vol: .06, text: 'Kühler und Leitungen der Motoren' },
  { id: 'stoff', ort: 'werft', name: 'Hüllenstoff', unit: 'Ballen', price: 420, vol: .035, text: 'Hülle neuer Schiffe' },
  { id: 'haeute', ort: 'werft', name: 'Goldschlägerhaut', unit: 'Bund', price: 300, vol: .06, text: 'Gaszellen neuer Schiffe' },
  { id: 'lack', ort: 'werft', name: 'Spannlack', unit: 'Fass', price: 140, vol: .04, text: 'Anstrich der Hülle' },
  { id: 'glas', ort: 'werft', name: 'Glas', unit: 'Kisten', price: 90, vol: .03, text: 'Fenster der Fahrgasträume' },
  { id: 'leder', ort: 'werft', name: 'Leder', unit: 'Ballen', price: 260, vol: .045, text: 'Sessel und Polster' },
  { id: 'benzin', ort: 'fahrt', name: 'Kraftstoff', unit: 't', price: 210, vol: .06, text: 'Jeder Kilometer jeder Fahrt' },
  { id: 'oel', ort: 'fahrt', name: 'Schmieröl', unit: 'Fass', price: 75, vol: .05, text: 'Pflege der Motoren, jeden Tag' },
  { id: 'gas', ort: 'fahrt', name: 'Wasserstoff', unit: '1.000 m³', price: 160, vol: .03, text: 'Füllung vor jeder Fahrt' },
  { id: 'helium', ort: 'fahrt', name: 'Helium', unit: '1.000 m³', price: 900, vol: .07, req: 'helium', text: 'Füllung der Heliumschiffe' },
  { id: 'gummi', ort: 'fahrt', name: 'Kautschuk', unit: 't', price: 5200, vol: .08, text: 'Dichtungen, später Gaszellen' },
  { id: 'kohle', ort: 'orte', name: 'Kohle', unit: 't', price: 22, vol: .045, text: 'Wärme für Hallen und Häfen' },
  { id: 'zement', ort: 'orte', name: 'Zement', unit: 't', price: 34, vol: .03, text: 'Hallen, Häfen und Anlagen' },
  { id: 'proviant', ort: 'orte', name: 'Proviant', unit: 'Kisten', price: 30, vol: .04, text: 'Essen der Mannschaften' },
  { id: 'wein', ort: 'orte', name: 'Wein', unit: 'Kisten', price: 36, vol: .04, text: 'Mit Wein zahlen Gäste 4 % mehr' },
];
/** Eine Kiste Wein reicht für so viele Fahrgäste, so viel mehr zahlen sie dafür */
export const WEIN = { gaeste: 25, mehr: .04 };
/** Anteil der Baukosten, der für Hallen, Häfen und Anlagen in Material fließt */
export const BAUSTOFFE: [Good, number][] = [['zement', .1], ['stahl', .08], ['holz', .05]];
export const WERK_NACHLASS = .11;
export interface Work { id: string; name: string; cost: number; /** Rohstoffe, die das Werk billiger macht. Am Preis des ersten hängt sein Gewinn */ goods: Good[]; income: number; req?: string; text: string }
/** income = Gewinn am Tag und Stufe bei normaler Konjunktur */
export const WORKS: Work[] = [
  { id: 'saegewerk', name: 'Sägewerk', cost: 180e3, goods: ['holz'], income: 52, text: 'Eigenes Holz für Kabinen und Bauten.' },
  { id: 'weberei', name: 'Weberei', cost: 260e3, goods: ['stoff', 'lack'], income: 75, text: 'Webt und tränkt eure Hüllen.' },
  { id: 'landgut', name: 'Landgut', cost: 300e3, goods: ['proviant', 'wein', 'leder'], income: 86, text: 'Felder, Vieh und Reben am Bodensee.' },
  { id: 'gasfabrik', name: 'Wasserstoffwerk', cost: 340e3, goods: ['gas'], income: 95, req: 'haut', text: 'Eigenes Traggas.' },
  { id: 'huette', name: 'Aluminiumhütte', cost: 520e3, goods: ['alu', 'kupfer'], income: 150, req: 'dreieck', text: 'Schmilzt Metall für die Werft.' },
  { id: 'zeche', name: 'Zeche', cost: 640e3, goods: ['kohle', 'stahl'], income: 185, text: 'Fördert Kohle und beliefert das Stahlwerk.' },
  { id: 'raffinerie', name: 'Raffinerie', cost: 780e3, goods: ['benzin', 'oel'], income: 230, req: 'm240', text: 'Eigener Kraftstoff.' },
  { id: 'motoren', name: 'Motorenwerk', cost: 950e3, goods: [], income: 280, req: 'm145', text: 'Neue Schiffe je Stufe 5 % billiger, Antriebsforschung 10 % schneller.' },
  { id: 'quelle', name: 'Heliumquelle', cost: 2.4e6, goods: ['helium'], income: 620, req: 'helium', text: 'Eigenes Helium aus Texas.' },
];
export interface Policy { id: string; epoch: number; name: string; text: string }
export const POLICIES: Policy[] = [
  { id: 'volk', epoch: 0, name: 'Luftschiff für alle', text: 'Ein Fünftel mehr Fahrgäste, Fahrgelder minus 8 %.' }, { id: 'ingenieur', epoch: 0, name: 'Geist der Ingenieure', text: 'Forschung ein Fünftel schneller.' }, { id: 'vorsicht', epoch: 0, name: 'Sicherheit zuerst', text: 'Schäden minus 20 %, Vertrauen wächst doppelt so schnell.' },
  { id: 'glanz', epoch: 1, name: 'Glanz und Komfort', text: 'Fahrgelder plus 10 %, Betrieb der Schiffe plus 5 %.' }, { id: 'takt', epoch: 1, name: 'Fester Takt', text: 'Abfertigung ein Fünftel schneller, Verspätung schadet kaum.' }, { id: 'stadt', epoch: 1, name: 'Partner der Städte', text: 'Hafenanlagen ein Viertel billiger, Gunst wächst schneller.' },
  { id: 'postreich', epoch: 2, name: 'Post und Paket', text: 'Post und Fracht bringen 20 % mehr.' }, { id: 'schule', epoch: 2, name: 'Kapitänsschule', text: 'Kapitäne lernen doppelt so schnell und ermüden langsamer.' }, { id: 'konzern', epoch: 2, name: 'Eigene Werke', text: 'Werke kosten ein Viertel weniger und werfen ein Drittel mehr ab.' },
  { id: 'entdecker', epoch: 3, name: 'Entdeckergeist', text: 'Aufträge zahlen 40 % mehr, Reichweite plus 8 %.' }, { id: 'netz', epoch: 3, name: 'Weltweites Netz', text: 'Doppelt so viele Umsteiger.' }, { id: 'diplomat', epoch: 3, name: 'Diplomatie', text: 'Rivalen sind umgänglicher, Übernahmen kosten ein Viertel weniger.' },
  { id: 'heliumwelt', epoch: 4, name: 'Nur noch Helium', text: 'Helium kostet die Hälfte, Heliumschiffe ziehen 15 % mehr Gäste an.' }, { id: 'wasserstoff', epoch: 4, name: 'Wasserstoff, aber richtig', text: 'Brandgefahr halbiert, Wasserstoff fast umsonst.' }, { id: 'lufthotel', epoch: 4, name: 'Hotel im Himmel', text: 'Flugzeuge nehmen dir halb so viele Gäste weg.' },
  { id: 'schwerlast', epoch: 5, name: 'Schwerlast', text: 'Fracht bringt 60 % mehr.' }, { id: 'leise', epoch: 5, name: 'Leise Riesen', text: 'Kraftstoff minus 40 %, Ruf fällt nicht mehr von allein.' }, { id: 'werftwelt', epoch: 5, name: 'Werft der Welt', text: 'Neue Schiffe 20 % billiger und schneller gebaut.' },
];
export const ECON = [{ name: 'Krise', d: .74, p: .82 }, { name: 'Flaute', d: .9, p: .93 }, { name: 'Ruhige Zeit', d: 1, p: 1 }, { name: 'Aufschwung', d: 1.12, p: 1.1 }, { name: 'Hochblüte', d: 1.24, p: 1.24 }];
