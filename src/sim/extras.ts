// Daten für die tieferen Spielebenen: Bordausstattung, Kapitäne, Hafenanlagen, Rohstoffe, Werke, Leitlinien
import { gestrafft } from './data';
export interface Module { id: string; name: string; t: number; cost: number; req?: string; text: string }
/** t = Gewicht in Tonnen bei 20.000 m³, wächst mit der Schiffsgröße */
export const MODULES: Module[] = [
  { id: 'erdung', name: 'Blitzableiter', t: .22, cost: 5500, text: 'Kupferbänder verbinden alle Metallteile. Ein Blitz entzündet das Schiff 70 % seltener.' },
  { id: 'tanks', name: 'Zusatztanks', t: .3, cost: 4000, text: 'Reichweite plus 18 %.' },
  { id: 'loesch', name: 'Löschanlage', t: .4, cost: 9000, req: 'haut', text: 'Halbiert die Brandgefahr noch einmal und rettet im Unglück viele Leben.' },
  { id: 'werkstatt', name: 'Bordwerkstatt', t: .35, cost: 7000, req: 'm145', text: 'Verschleiß minus 25 %, Motorschäden bleiben klein.' },
  { id: 'kueche', name: 'Bordküche', t: .45, cost: 11000, req: 'salon', text: 'Fahrgelder plus 9 %, Reisen dürfen ein Drittel länger dauern.' },
  { id: 'musik', name: 'Salonmusik', t: .3, cost: 14000, req: 'salon', text: 'Aluminiumklavier und Geiger: Jede Fahrt bringt dreimal so viel Ruf.' },
  { id: 'heizung', name: 'Salonheizung', t: .3, cost: 8000, req: 'salon', text: 'Volle Plätze auch im Winter. Kein Eis auf der Hülle.' },
  { id: 'funkpost', name: 'Funkpostraum', t: .25, cost: 9000, req: 'funk', text: 'Posterlöse plus 30 %.' },
  { id: 'wetterfunk', name: 'Wetterfunkgerät', t: .2, cost: 8500, req: 'wetter', text: 'Vier von zehn Gewittern sieht das Schiff früh genug und weicht aus.' },
  { id: 'echolot', name: 'Echolot', t: .15, cost: 10000, req: 'peilung', text: 'Nebel und Berge verlieren ihren Schrecken.' },
  { id: 'ladewinde', name: 'Ladewinden', t: .5, cost: 9500, req: 'fracht', text: 'Abfertigung ein Drittel kürzer, Frachterlöse plus 10 %.' },
  { id: 'schutzgas', name: 'Schutzgasmantel', t: .9, cost: 42000, req: 'gelatine', text: 'Stickstoff umhüllt die Wasserstoffzellen. Brandgefahr minus 80 %.' },
  { id: 'promenade', name: 'Promenadendeck', t: 1.1, cost: 46000, req: 'decks', text: 'Schräge Fenster über die ganze Rumpfbreite. Fahrgelder plus 14 %.' },
];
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
export interface Building { id: string; name: string; cost: number; days: number; upkeep: number; req?: string; text: string }
export const BUILDINGS: Building[] = [
  { id: 'gasthalle', name: 'Fahrgasthalle', cost: 26000, days: 40, upkeep: 14, text: 'Acht Prozent mehr Reisende. Gäste können hier zwischen deinen Linien umsteigen.' },
  { id: 'warte', name: 'Wetterwarte', cost: 32000, days: 40, upkeep: 16, req: 'wetter', text: 'Zeigt Unwetter im Umkreis von 900 km. Schiffe warten hier ab, statt ins Gewitter zu fahren.' },
  { id: 'postamt', name: 'Postamt', cost: 24000, days: 35, upkeep: 12, req: 'post', text: 'Post von und nach hier plus 45 %.' },
  { id: 'schuppen', name: 'Frachtschuppen', cost: 38000, days: 45, upkeep: 18, req: 'fracht', text: 'Fracht von und nach hier plus 50 %.' },
  { id: 'gaswerk', name: 'Gaswerk', cost: 58000, days: 60, upkeep: 22, req: 'haut', text: 'Nachfüllen kostet hier nur die Hälfte.' },
  { id: 'hotel', name: 'Luftschiffhotel', cost: 95000, days: 90, upkeep: 40, req: 'salon', text: 'Jeder ankommende Gast lässt Geld da. Die Gunst der Stadt wächst schneller.' },
  { id: 'nebel', name: 'Nebelfeuer', cost: 44000, days: 40, upkeep: 15, req: 'peilung', text: 'Landungen im Nebel gelingen ohne Schaden.' },
  { id: 'dock', name: 'Wartungsdock', cost: 130000, days: 100, upkeep: 55, req: 'gross', text: 'Schiffe werden bei jedem Halt ausgebessert.' },
].map(x => ({ ...x, days: gestrafft(x.days) }));
export const SLOTS = [0, 2, 4, 8];
export type Good = 'alu' | 'stoff' | 'benzin' | 'gas' | 'helium';
export const GOODS: { id: Good; name: string; unit: string; price: number; vol: number; text: string }[] = [
  { id: 'alu', name: 'Aluminium', unit: 't', price: 2400, vol: .05, text: 'Gerippe' }, { id: 'stoff', name: 'Hüllenstoff', unit: 'Ballen', price: 420, vol: .035, text: 'Hülle und Gaszellen' }, { id: 'benzin', name: 'Kraftstoff', unit: 't', price: 210, vol: .06, text: 'Jede Fahrt' },
  { id: 'gas', name: 'Wasserstoff', unit: '1.000 m³', price: 160, vol: .03, text: 'Füllen und Nachfüllen' }, { id: 'helium', name: 'Helium', unit: '1.000 m³', price: 900, vol: .07, text: 'Füllen und Nachfüllen' },
];
export interface Work { id: string; name: string; cost: number; good?: Good; income: number; req?: string; text: string }
/** income = Gewinn am Tag und Stufe bei normaler Konjunktur */
export const WORKS: Work[] = [
  { id: 'weberei', name: 'Weberei', cost: 260e3, good: 'stoff', income: 75, text: 'Eigener Hüllenstoff, ein Drittel billiger.' }, { id: 'huette', name: 'Aluminiumhütte', cost: 520e3, good: 'alu', income: 150, req: 'dreieck', text: 'Eigenes Aluminium, ein Drittel billiger.' },
  { id: 'gasfabrik', name: 'Wasserstoffwerk', cost: 340e3, good: 'gas', income: 95, req: 'haut', text: 'Eigenes Traggas, ein Drittel billiger.' }, { id: 'raffinerie', name: 'Raffinerie', cost: 780e3, good: 'benzin', income: 230, req: 'm240', text: 'Eigener Kraftstoff, ein Drittel billiger.' },
  { id: 'motoren', name: 'Motorenwerk', cost: 950e3, income: 280, req: 'm145', text: 'Neue Schiffe je Stufe 5 % billiger. Antriebsforschung läuft schneller.' }, { id: 'quelle', name: 'Heliumquelle', cost: 2.4e6, good: 'helium', income: 620, req: 'helium', text: 'Eigenes Helium, ein Drittel billiger.' },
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
