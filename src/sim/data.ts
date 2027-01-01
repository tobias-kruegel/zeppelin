import type { Effs } from './baum';
// Feste Spieldaten: Orte, Technik, Motoren, Hallen, Epochen, Ereignisse
export interface City { id: string; name: string; lat: number; lon: number; pop: number; look: 'berge' | 'huegel' | 'meer' }
const C = (id: string, name: string, lat: number, lon: number, pop: number, look: City['look'] = 'huegel'): City => ({ id, name, lat, lon, pop, look });
/** Einwohner in Tausend, grob um 1900 bis 1930 */
export const CITIES: City[] = [
  C('fri', 'Friedrichshafen', 47.65, 9.48, 60, 'berge'), C('stu', 'Stuttgart', 48.78, 9.18, 230), C('mue', 'München', 48.14, 11.58, 550, 'berge'), C('zue', 'Zürich', 47.37, 8.54, 190, 'berge'),
  C('luz', 'Luzern', 47.05, 8.31, 45, 'berge'), C('bad', 'Baden-Baden', 48.76, 8.24, 50), C('fra', 'Frankfurt', 50.11, 8.68, 420), C('due', 'Düsseldorf', 51.23, 6.78, 360), C('lei', 'Leipzig', 51.34, 12.37, 560),
  C('ber', 'Berlin', 52.52, 13.4, 2700), C('ham', 'Hamburg', 53.55, 9.99, 930), C('wie', 'Wien', 48.21, 16.37, 1900), C('bud', 'Budapest', 47.5, 19.04, 900), C('mai', 'Mailand', 45.46, 9.19, 600, 'berge'),
  C('rom', 'Rom', 41.9, 12.5, 540), C('par', 'Paris', 48.86, 2.35, 2800), C('lon', 'London', 51.51, -0.13, 6500), C('ams', 'Amsterdam', 52.37, 4.9, 560), C('kop', 'Kopenhagen', 55.68, 12.57, 480),
  C('sto', 'Stockholm', 59.33, 18.07, 380), C('osl', 'Oslo', 59.91, 10.75, 250), C('mad', 'Madrid', 40.42, -3.7, 640), C('sev', 'Sevilla', 37.39, -5.98, 160), C('lis', 'Lissabon', 38.72, -9.14, 440),
  C('ist', 'Istanbul', 41.01, 28.98, 950), C('ath', 'Athen', 37.98, 23.73, 280), C('mos', 'Moskau', 55.76, 37.62, 1400), C('pet', 'Sankt Petersburg', 59.93, 30.34, 1700),
  C('kai', 'Kairo', 30.04, 31.24, 750), C('kap', 'Kapstadt', -33.92, 18.42, 220), C('nai', 'Nairobi', -1.29, 36.82, 90), C('kar', 'Karatschi', 24.86, 67.0, 300), C('bom', 'Bombay', 19.08, 72.88, 1050), C('kal', 'Kalkutta', 22.57, 88.36, 1200),
  C('sin', 'Singapur', 1.35, 103.82, 420), C('sha', 'Shanghai', 31.23, 121.47, 1500), C('tok', 'Tokio', 35.68, 139.69, 2600), C('syd', 'Sydney', -33.87, 151.21, 900), C('ney', 'New York', 40.71, -74.01, 5400),
  C('chi', 'Chicago', 41.88, -87.63, 2500), C('los', 'Los Angeles', 34.05, -118.24, 900), C('sfr', 'San Francisco', 37.77, -122.42, 550), C('mia', 'Miami', 25.76, -80.19, 120), C('hav', 'Havanna', 23.11, -82.37, 400),
  C('rec', 'Recife', -8.05, -34.88, 260), C('rio', 'Rio de Janeiro', -22.91, -43.17, 1200), C('bue', 'Buenos Aires', -34.6, -58.38, 1700), C('hon', 'Honolulu', 21.31, -157.86, 110), C('rey', 'Reykjavík', 64.15, -21.94, 25),
];
export const HOME = 'fri';
export const city = (id: string): City => CITIES.find(c => c.id === id)!;

export interface Epoch { id: number; name: string; year: number; text: string; goals: Goal[]; prize: number }
export interface Goal { id: string; text: string; kind: 'schiffe' | 'fahrten' | 'orte' | 'ruf' | 'geld' | 'strecke' | 'tech' | 'fahrgaeste' | 'marke' | 'volumen' | 'anlagen' | 'werke' | 'vertrauen' | 'umsteiger' | 'kapitaen'; n: number; key?: string }
export const EPOCHS: Epoch[] = [
  { id: 0, name: 'Pionierzeit', year: 1900, prize: 150e3, text: 'Eine Holzhalle am See, Gönner mit Geduld und ein Traum aus Aluminium.', goals: [
    { id: 'p1', text: 'Erstes Luftschiff bauen', kind: 'schiffe', n: 1 }, { id: 'p2', text: '10 Linienfahrten beenden', kind: 'fahrten', n: 10 }, { id: 'p3', text: '3 Orte mit Landeplatz', kind: 'orte', n: 3 }, { id: 'p4', text: 'Ruf 25 erreichen', kind: 'ruf', n: 25 }] },
  { id: 1, name: 'Erste Luftlinie', year: 1909, prize: 400e3, text: 'Städte wollen verbunden werden. Fahrpläne, Salons und der gute Ruf zählen.', goals: [
    { id: 'l1', text: '3 Schiffe im Dienst', kind: 'schiffe', n: 3 }, { id: 'l2', text: '40.000 Fahrgäste befördern', kind: 'fahrgaeste', n: 40000 }, { id: 'l3', text: '7 Orte mit Landeplatz', kind: 'orte', n: 7 }, { id: 'l4', text: 'Strecke über 600 km bedienen', kind: 'strecke', n: 600 }, { id: 'l5', text: '4 Hafenanlagen errichten', kind: 'anlagen', n: 4 }] },
  { id: 2, name: 'Neubeginn', year: 1919, prize: 900e3, text: 'Fracht und Post wachsen, neue Legierungen kommen, die ersten Rivalen auch.', goals: [
    { id: 'n1', text: 'Duralumin beherrschen', kind: 'tech', n: 1, key: 'dural' }, { id: 'n2', text: 'Schiff mit 60.000 m³ bauen', kind: 'volumen', n: 60000 }, { id: 'n3', text: 'Strecke über 1.800 km bedienen', kind: 'strecke', n: 1800 }, { id: 'n4', text: 'Ruf 55 erreichen', kind: 'ruf', n: 55 }, { id: 'n5', text: 'Ein eigenes Werk besitzen', kind: 'werke', n: 1 }, { id: 'n6', text: 'Einen Kapitän auf Erfahrung 80 bringen', kind: 'kapitaen', n: 80 }] },
  { id: 3, name: 'Ozeane', year: 1928, prize: 2.5e6, text: 'Der Atlantik wartet: Kabinen, Funk, Nachtfahrt und ein weltweites Wetternetz.', goals: [
    { id: 'o1', text: 'Nordatlantik überqueren', kind: 'marke', n: 1, key: 'atlantik' }, { id: 'o2', text: 'Rund um die Welt fahren', kind: 'marke', n: 1, key: 'weltfahrt' }, { id: 'o3', text: 'Linie über 5.000 km bedienen', kind: 'strecke', n: 5000 }, { id: 'o4', text: '600.000 Fahrgäste befördern', kind: 'fahrgaeste', n: 600000 }, { id: 'o5', text: 'Vertrauen 80 erreichen', kind: 'vertrauen', n: 80 }] },
  { id: 4, name: 'Scheideweg', year: 1937, prize: 6e6, text: 'Helium oder Risiko? Flugzeuge drängen in den Markt. Deine Reederei muss sich entscheiden.', goals: [
    { id: 's1', text: 'Schiff mit 180.000 m³ bauen', kind: 'volumen', n: 180000 }, { id: 's2', text: 'Heliumversorgung sichern', kind: 'tech', n: 1, key: 'helium' }, { id: 's3', text: '20 Orte mit Landeplatz', kind: 'orte', n: 20 }, { id: 's4', text: 'Ruf 80 erreichen', kind: 'ruf', n: 80 }, { id: 's5', text: '600 Umsteiger im Monat', kind: 'umsteiger', n: 600 }] },
  { id: 5, name: 'Andere Zukunft', year: 1950, prize: 15e6, text: 'Dein Reich schreibt die Geschichte weiter: leise Riesen über allen Kontinenten.', goals: [
    { id: 'z1', text: '30 Orte mit Landeplatz', kind: 'orte', n: 30 }, { id: 'z2', text: '12 Schiffe im Dienst', kind: 'schiffe', n: 12 }, { id: 'z3', text: '400 Millionen Mark besitzen', kind: 'geld', n: 400e6 }, { id: 'z4', text: '3 Millionen Fahrgäste befördern', kind: 'fahrgaeste', n: 3000000 }, { id: 'z5', text: '9 Werkstufen besitzen', kind: 'werke', n: 9 }] },
];

export type Branch = 'Gerippe' | 'Form' | 'Antrieb' | 'Gas' | 'Betrieb' | 'Reise' | 'Hallen';
export interface Tech { id: string; name: string; branch: Branch; year: number; cost: number; req: string[]; text: string; /** Wirkung über den Fähigkeitenbaum (baum.ts) */ eff?: Effs }
const X = (id: string, name: string, branch: Branch, year: number, cost: number, req: string[], text: string, eff?: Effs): Tech => ({ id, name, branch, year, cost, req, text, eff });
export const TECHS: Tech[] = [
  X('dreieck', 'Dreiecksträger', 'Gerippe', 1904, 1600, [], 'Gerippe 12 % leichter.'),
  X('dural', 'Duralumin', 'Gerippe', 1912, 7000, ['dreieck'], 'Neuer Werkstoff: leichter und fester.'),
  X('kiel', 'Innenliegender Laufgang', 'Gerippe', 1915, 9000, ['dreieck'], 'Mehr Festigkeit im Sturm.'),
  X('ringe', 'Hohe Hauptringe', 'Gerippe', 1926, 24000, ['dural', 'kiel'], 'Ringe aus Dural in Riesengröße, sehr leicht.'),
  X('leicht', 'Verklebte Leichtträger', 'Gerippe', 1946, 70000, ['ringe'], 'Noch einmal ein Fünftel weniger Gewicht.'),
  X('niet', 'Nietmaschine', 'Gerippe', 1909, 3200, ['dreieck'], 'Die Werft baut 15 % schneller.', { bau: .15 }),
  X('last', 'Belastungsprobe', 'Gerippe', 1920, 10500, ['kiel'], 'Jeder Ring wird mit Sandsäcken geprüft: Verschleiß minus 15 %.', { verschleiss: -.15 }),
  X('schweiss', 'Geschweißte Knoten', 'Gerippe', 1937, 38000, ['ringe', 'niet'], 'Neue Schiffe 8 % billiger und etwas fester.', { preis: -.08, festigkeit: .05 }),
  X('gondeln', 'Verkleidete Gondeln', 'Form', 1906, 2200, [], 'Rumpfform „Verkleidet“: deutlich weniger Luftwiderstand.'),
  X('strom', 'Stromlinienrumpf', 'Form', 1915, 9000, ['gondeln'], 'Rumpfform „Tropfen“.'),
  X('leitwerk', 'Kreuzleitwerk', 'Form', 1913, 6000, ['gondeln'], 'Bessere Steuerung, weniger Schäden in Böen.'),
  X('windkanal', 'Windkanal', 'Form', 1927, 26000, ['strom'], 'Rumpfform „Windkanal“: der beste Widerstandswert.'),
  X('lack', 'Aluminiumlack', 'Form', 1911, 3800, ['gondeln'], 'Die silberne Hülle bleibt kühl und glatt: Luftwiderstand minus 4 %, Verschleiß minus 6 %.', { widerstand: -.04, verschleiss: -.06 }),
  X('ruder', 'Ruderhilfe', 'Form', 1924, 13000, ['leitwerk'], 'Elektromotoren helfen am Steuerrad: Kapitäne ermüden ein Viertel langsamer, Sturmschäden minus 10 %.', { ermuedung: -.25, sturm: -.1 }),
  X('heck', 'Heckgebläse', 'Form', 1944, 56000, ['windkanal'], 'Saugt die bremsende Luftschicht ab: Luftwiderstand minus 12 %.', { widerstand: -.12 }),
  X('m85', 'Motor 85 PS', 'Antrieb', 1904, 1500, [], 'Mehr als die fünffache Leistung bei gleichem Gewicht.'),
  X('m145', 'Reihensechszylinder 145 PS', 'Antrieb', 1910, 4500, ['m85'], 'Der erste zuverlässige Luftschiffmotor.'),
  X('m240', 'Höhenmotor 240 PS', 'Antrieb', 1916, 9000, ['m145'], 'Stark und leicht.'),
  X('m550', 'Zwölfzylinder 550 PS', 'Antrieb', 1926, 22000, ['m240'], 'Kraft für Ozeane.'),
  X('blaugas', 'Kraftgas', 'Antrieb', 1927, 18000, ['m240'], 'Kraftstoff, der nichts wiegt: Reichweite plus 25 %.'),
  X('diesel', 'Schiffsdiesel 1.200 PS', 'Antrieb', 1935, 42000, ['m550'], 'Sparsam und feuersicher.'),
  X('turbine', 'Propellerturbine 2.000 PS', 'Antrieb', 1951, 90000, ['diesel'], 'Leicht, schnell, laufruhig.'),
  X('schraube', 'Geleimte Luftschrauben', 'Antrieb', 1908, 2400, ['m85'], 'Bessere Blätter: Schub plus 8 %.', { schraube: .08 }),
  X('umkehr', 'Umkehrgetriebe', 'Antrieb', 1918, 8500, ['m145'], 'Rückwärtsschub beim Landen: Abfertigung 12 % kürzer.', { abfertigung: -.12 }),
  X('verstell', 'Verstellpropeller', 'Antrieb', 1932, 28000, ['m550', 'schraube'], 'Immer der richtige Blattwinkel: Kraftstoff minus 12 %.', { verbrauch: -.12 }),
  X('lader', 'Abgasturbolader', 'Antrieb', 1941, 50000, ['diesel'], 'Holt Kraft aus dem Auspuff: Schub plus 12 %, Verbrauch minus 6 %.', { schraube: .12, verbrauch: -.06 }),
  X('haut', 'Dichte Gaszellen', 'Gas', 1907, 2600, [], 'Gasverlust sinkt um die Hälfte.'),
  X('gelatine', 'Kunststoffzellen', 'Gas', 1929, 20000, ['haut'], 'Gasverlust noch einmal halbiert, Zellen leichter.'),
  X('helium', 'Helium', 'Gas', 1925, 24000, ['haut'], 'Unbrennbares Traggas. Teuer und etwas schwächer, aber sicher.'),
  X('wasser', 'Ballastwasser aus Abgas', 'Gas', 1933, 26000, ['helium'], 'Kein Gas mehr ablassen: Gaskosten minus 60 %.'),
  X('ventil', 'Überdruckventile', 'Gas', 1905, 1800, [], 'Gas entweicht oben am First statt im Rumpf: Brandgefahr minus 20 %.', { brand: -.2 }),
  X('reinigung', 'Gasreinigung', 'Gas', 1916, 8000, ['haut'], 'Reineres Gas trägt mehr: Auftrieb plus 1,5 %.', { auftrieb: .015 }),
  X('schott', 'Brandschotte', 'Gas', 1922, 14000, ['ventil', 'haut'], 'Getränkte Wände zwischen den Zellen: Brandgefahr minus 35 %, Vertrauen wächst schneller.', { brand: -.35, vertrauen: .2 }),
  X('rueck', 'Heliumrückgewinnung', 'Gas', 1939, 42000, ['wasser'], 'Eine Reinigungsanlage in der Halle: Heliumverbrauch halbiert.', { helium: -.5 }),
  X('funk', 'Bordfunk', 'Betrieb', 1909, 3500, [], 'Schiff und Hafen sprechen miteinander. Öffnet Nachtfahrt, Wetterdienst und Kreiselkompass.'),
  X('mast', 'Ankermast', 'Betrieb', 1912, 6000, [], 'Häfen mit Ankermast für größere Schiffe.'),
  X('nacht', 'Nachtfahrt', 'Betrieb', 1912, 7000, ['funk'], 'Schiffe fahren rund um die Uhr.'),
  X('wetter', 'Wetterdienst', 'Betrieb', 1911, 5000, ['funk'], 'Unwetter über Europa stehen auf der Karte.'),
  X('peilung', 'Funkpeilung', 'Betrieb', 1921, 12000, ['nacht'], 'Kürzere Wege, weniger Nebelpannen.'),
  X('weltwetter', 'Weltwetternetz', 'Betrieb', 1928, 24000, ['wetter', 'peilung'], 'Alle Unwetter sichtbar, Schiffe weichen selbst aus.'),
  X('radar', 'Bordradar', 'Betrieb', 1946, 60000, ['weltwetter'], 'Sturmschäden halbiert.'),
  X('kreisel', 'Kreiselkompass', 'Betrieb', 1914, 6800, ['funk'], 'Hält den Kurs auch in Wolken: Zwischenfälle 15 % seltener.', { zwischenfall: -.15 }),
  X('wartung', 'Wartungsplan', 'Betrieb', 1919, 9000, ['mast'], 'Karteikarten für jedes Teil: Überholung 40 % schneller, Unterhalt minus 6 %.', { ueberholung: .4, unterhalt: -.06 }),
  X('selbst', 'Selbststeuer', 'Betrieb', 1933, 30000, ['peilung', 'kreisel', 'ruder'], 'Der Kreisel steuert, der Kapitän ruht: Ermüdung minus 40 %, Kraftstoff minus 5 %.', { ermuedung: -.4, verbrauch: -.05 }),
  X('post', 'Luftpost', 'Reise', 1908, 2500, [], 'Posträume an Bord.'),
  X('salon', 'Fahrgastsalon', 'Reise', 1909, 4000, ['gondeln'], 'Salonplätze mit Aussicht, höhere Preise.'),
  X('fracht', 'Laderaum im Rumpf', 'Reise', 1917, 9000, ['kiel'], 'Fracht in großen Mengen.'),
  X('kabine', 'Schlafkabinen', 'Reise', 1922, 14000, ['salon', 'nacht'], 'Fahrgäste reisen über mehrere Tage.'),
  X('decks', 'Decks im Rumpf', 'Reise', 1934, 38000, ['kabine', 'ringe'], 'Speisesaal, Promenade, Klavier: Flugzeuge verlieren ihren Reiz.'),
  X('kran', 'Schwebekran', 'Reise', 1952, 80000, ['fracht', 'leicht'], 'Doppelte Frachterlöse.'),
  X('buchung', 'Zentrale Platzbuchung', 'Reise', 1929, 20000, ['salon', 'funk'], 'Ein Fernschreiber kennt jeden freien Platz: 7 % mehr Reisende.', { nachfrage: .07 }),
  X('kuehl', 'Kühlräume', 'Reise', 1926, 17000, ['fracht'], 'Blumen, Fisch und Arznei kommen frisch an: Frachterlöse plus 25 %.', { fracht: .25 }),
  X('klima', 'Klimaanlage', 'Reise', 1938, 38000, ['decks'], 'Warm im Norden, kühl am Äquator: Fahrgelder plus 8 %.', { fahrgeld: .08 }),
  X('stahl', 'Stahlhalle', 'Hallen', 1906, 2500, [], 'Hallen für Schiffe bis 185 m.'),
  X('gross', 'Großhalle', 'Hallen', 1917, 12000, ['stahl'], 'Hallen für Schiffe bis 250 m.'),
  X('riesig', 'Riesenhalle', 'Hallen', 1930, 34000, ['gross'], 'Hallen für Schiffe bis 330 m.'),
  X('dreh', 'Drehhalle', 'Hallen', 1913, 7500, ['stahl'], 'Die Halle dreht sich in den Wind: Abfertigung in Friedrichshafen 30 % kürzer.', { heimat: -.3 }),
  X('laufkran', 'Laufkräne', 'Hallen', 1921, 14000, ['stahl'], 'Ganze Ringe schweben an ihren Platz: Die Werft baut 20 % schneller.', { bau: .2 }),
  X('sektion', 'Bau in Abschnitten', 'Hallen', 1936, 38000, ['riesig', 'laufkran'], 'Fertige Sektionen aus der Nachbarhalle: Schiffe 10 % billiger, Bau 15 % schneller.', { preis: -.1, bau: .15 }),
  // Kleine Erfindungen der ersten Jahre: in wenigen Wochen fertig, ohne Vorarbeiten. Einige helfen auch beim Selbstfliegen (HILFEN)
  X('draht', 'Spanndrähte', 'Gerippe', 1901, 1000, [], 'Kreuz und quer verspannte Ringe: Festigkeit plus 3 %.', { festigkeit: .03 }),
  X('leinen', 'Imprägniertes Leinen', 'Form', 1902, 1000, [], 'Die Hülle saugt sich nicht mehr voll: Verschleiß minus 4 %. Beim Selbstfliegen macht Regen das Schiff nur halb so schwer.', { verschleiss: -.04 }),
  X('kuehler', 'Bienenwabenkühler', 'Antrieb', 1901, 900, [], 'Kühles Wasser für heiße Motoren: Zwischenfälle 5 % seltener. Beim Selbstfliegen ist ein Motor schneller geflickt.', { zwischenfall: -.05 }),
  X('telegraf', 'Maschinentelegraf', 'Antrieb', 1903, 1100, ['kuehler'], 'Glocke und Zeiger statt Zuruf: Kraftstoff minus 3 %. Beim Selbstfliegen folgen die Motoren schneller.', { verbrauch: -.03 }),
  X('haeutchen', 'Goldschlägerhaut', 'Gas', 1900, 1000, [], 'Feine Häutchen dichten die Nähte: Nachfüllen kostet 10 % weniger.', { gas: -.1 }),
  X('ballast', 'Schnellablass für Ballast', 'Gas', 1902, 1000, [], 'Ein Zug am Hebel statt Säcke schleppen: Sturmschäden minus 5 %. Beim Selbstfliegen hast du 12 statt 8 Tonnen Ballast.', { sturm: -.05 }),
  X('hoehe', 'Höhenmesser', 'Betrieb', 1900, 800, [], 'Die Dose spürt jeden Meter: Schäden minus 4 %. Beim Selbstfliegen siehst du die Höhe über Grund und den richtigen Sinkflug.', { schaden: -.04 }),
  X('seil', 'Schleppseil', 'Betrieb', 1901, 900, ['hoehe'], 'Am Boden schleifendes Seil bremst sanft: Abfertigung 4 % kürzer. Beim Landen reichen die Seile weiter hinunter.', { abfertigung: -.04 }),
  X('schein', 'Bugscheinwerfer', 'Betrieb', 1904, 1200, ['hoehe'], 'Ein Bogenlicht am Bug: Zwischenfälle 4 % seltener. Beim Selbstfliegen reicht die Sicht im Nebel weiter.', { zwischenfall: -.04 }),
  X('karten', 'Bordpostkarten', 'Reise', 1900, 800, [], 'Jeder Gast schreibt drei Karten, und jede wirbt: 3 % mehr Reisende.', { nachfrage: .03 }),
  X('korb', 'Picknickkorb', 'Reise', 1902, 900, ['karten'], 'Kalter Braten und Seewein in der offenen Gondel: Fahrgelder plus 2 %.', { fahrgeld: .02 }),
  X('sack', 'Windsack am Platz', 'Hallen', 1901, 800, [], 'Ein Stück Stoff zeigt, woher der Wind weht: Landeplätze 5 % billiger. Beim Landen siehst du den Wind.', { hafen: -.05 }),
];
export const tech = (id: string) => TECHS.find(t => t.id === id)!;

export interface Engine { id: string; name: string; kw: number; kg: number; cost: number; sfc: number; eta: number; req?: string }
export const ENGINES: Engine[] = [
  { id: 'e15', name: '15 PS', kw: 11, kg: 385, cost: 7000, sfc: .42, eta: .5 },
  { id: 'e30', name: '30 PS', kw: 22, kg: 420, cost: 10000, sfc: .4, eta: .52 },
  { id: 'e85', name: '85 PS', kw: 63, kg: 370, cost: 14000, sfc: .37, eta: .56, req: 'm85' },
  { id: 'e145', name: '145 PS', kw: 107, kg: 455, cost: 19000, sfc: .34, eta: .6, req: 'm145' },
  { id: 'e240', name: '240 PS', kw: 176, kg: 400, cost: 27000, sfc: .32, eta: .63, req: 'm240' },
  { id: 'e550', name: '550 PS', kw: 405, kg: 1150, cost: 52000, sfc: .31, eta: .67, req: 'm550' },
  { id: 'e1200', name: '1.200 PS Diesel', kw: 883, kg: 2000, cost: 95000, sfc: .235, eta: .7, req: 'diesel' },
  { id: 'e2000', name: '2.000 PS Turbine', kw: 1470, kg: 950, cost: 180000, sfc: .33, eta: .78, req: 'turbine' },
];
export interface Frame { id: string; name: string; k: number; cost: number; strength: number; req?: string }
export const FRAMES: Frame[] = [
  { id: 'holz', name: 'Holz', k: .49, cost: 7000, strength: .85 }, { id: 'alu', name: 'Aluminium', k: .41, cost: 12000, strength: .9 },
  { id: 'dural', name: 'Duralumin', k: .36, cost: 16000, strength: 1.15, req: 'dural' }, { id: 'hring', name: 'Dural, hohe Ringe', k: .31, cost: 19000, strength: 1.35, req: 'ringe' }, { id: 'leicht', name: 'Leichtträger', k: .25, cost: 26000, strength: 1.5, req: 'leicht' },
];
export interface Shape { id: string; name: string; cp: number; cd: number; req?: string }
export const SHAPES: Shape[] = [
  { id: 'zyl', name: 'Zylinder', cp: .81, cd: .078 }, { id: 'verkl', name: 'Verkleidet', cp: .77, cd: .046, req: 'gondeln' }, { id: 'tropfen', name: 'Tropfen', cp: .64, cd: .029, req: 'strom' }, { id: 'kanal', name: 'Windkanal', cp: .615, cd: .0222, req: 'windkanal' },
];
export interface Cabin { id: string; name: string; kg: number; cost: number; fare: number; maxH: number; req?: string }
/** kg je Fahrgast einschließlich Person, Gepäck und Einrichtung; maxH = zumutbare Reisezeit */
export const CABINS: Cabin[] = [
  { id: 'offen', name: 'Offene Gondel', kg: 100, cost: 900, fare: 1, maxH: 9 }, { id: 'salon', name: 'Salon', kg: 145, cost: 3200, fare: 1.4, maxH: 22, req: 'salon' },
  { id: 'kabine', name: 'Schlafkabinen', kg: 260, cost: 8000, fare: 1.45, maxH: 140, req: 'kabine' }, { id: 'decks', name: 'Decks im Rumpf', kg: 340, cost: 14000, fare: 1.75, maxH: 200, req: 'decks' },
];
/** Ein Spieltag dauert auf dem Schirm achtmal so lange wie ganz am Anfang. Bau, Umbau, Überholung und Forschung brauchen dafür nur ein Achtel der Tage, die Wartezeit am Schirm bleibt also gleich. Wer das ändert, muss in game.ts die Fassung der Spielstände erhöhen und laufende Arbeiten umrechnen */
export const STRAFF = 8;
/** Kürzt eine Dauer oder Arbeitsmenge im gleichen Verhältnis */
export const gestrafft = (tage: number) => Math.ceil(tage / STRAFF);
export interface HallType { id: string; name: string; L: number; D: number; workers: number; cost: number; days: number; req?: string }
export const HALLS: HallType[] = [
  { id: 'holz', name: 'Holzhalle', L: 140, D: 14, workers: 35, cost: 90e3, days: 90 }, { id: 'stahl', name: 'Stahlhalle', L: 185, D: 20.5, workers: 60, cost: 320e3, days: 150, req: 'stahl' },
  { id: 'gross', name: 'Großhalle', L: 250, D: 33, workers: 110, cost: 1.3e6, days: 240, req: 'gross' }, { id: 'riesig', name: 'Riesenhalle', L: 330, D: 52, workers: 180, cost: 4.8e6, days: 330, req: 'riesig' },
].map(x => ({ ...x, days: gestrafft(x.days) }));
export interface PortType { name: string; cost: number; upkeep: number; maxV: number; turn: number; days: number; req?: string }
export const PORTS: PortType[] = [
  { name: 'kein Landeplatz', cost: 0, upkeep: 0, maxV: 0, turn: 0, days: 0 }, { name: 'Landeplatz', cost: 14000, upkeep: 9, maxV: 32000, turn: 6, days: 14 },
  { name: 'Ankermast', cost: 85000, upkeep: 45, maxV: 125000, turn: 8, days: 45, req: 'mast' }, { name: 'Luftschiffhafen', cost: 600e3, upkeep: 240, maxV: 1e9, turn: 12, days: 120, req: 'gross' },
  { name: 'Weltlufthafen', cost: 2.2e6, upkeep: 620, maxV: 1e9, turn: 8, days: 180, req: 'riesig' },
].map(x => ({ ...x, days: gestrafft(x.days) }));
export const PHASES = [
  { id: 'gerippe', name: 'Gerippe', share: .42 }, { id: 'zellen', name: 'Gaszellen', share: .13 }, { id: 'huelle', name: 'Bespannung', share: .2 },
  { id: 'motoren', name: 'Motoren', share: .1 }, { id: 'gondel', name: 'Gondel und Ausbau', share: .1 }, { id: 'probe', name: 'Füllung und Abnahme', share: .05 },
] as const;

export interface CrisisOption { label: string; hint: string; risk: number; hours: number; cost: number; rep?: number; fly?: boolean; safe?: boolean }
export interface CrisisDef { id: string; title: string; text: string; weight: number; from?: number; until?: number; need?: 'pax' | 'mail' | 'freight' | 'H2'; options: CrisisOption[] }
/** risk = erwarteter Schaden in Prozentpunkten Zustand, wird mit Glück, Kapitän und Festigkeit verrechnet */
export const CRISES: CrisisDef[] = [
  { id: 'sturm', title: 'Gewitterfront voraus', text: '{schiff} meldet eine dunkle Wand quer zum Kurs. {kapitaen} wartet auf deine Entscheidung.', weight: 0, options: [
    { label: 'Selbst ans Steuer', hint: 'Du fliegst das Schiff durch die Front.', risk: 0, hours: 1, cost: 0, fly: true }, { label: 'Umfahren', hint: 'Sicher, kostet aber Zeit und Kraftstoff.', risk: 1, hours: 9, cost: 600, safe: true }, { label: 'Hindurch', hint: 'Der Kapitän fährt durch. Gefahr für das Schiff.', risk: 22, hours: 1, cost: 0, rep: 1 }] },
  { id: 'motor', title: 'Motorausfall', text: 'Auf {schiff} steht ein Motor. Der Maschinist könnte ihn in der Luft reparieren.', weight: 3, options: [
    { label: 'In der Luft reparieren', hint: 'Zwei Stunden, kleines Risiko.', risk: 5, hours: 2, cost: 200 }, { label: 'Mit halber Kraft weiter', hint: 'Sicher, aber langsam.', risk: 1, hours: 6, cost: 0, safe: true }, { label: 'Volle Kraft auf die übrigen', hint: 'Pünktlich, belastet das Schiff.', risk: 11, hours: 0, cost: 0 }] },
  { id: 'zelle', title: 'Eine Gaszelle verliert Gas', text: 'Der Segelmacher auf {schiff} hat einen Riss in Zelle 7 gefunden.', weight: 2, options: [
    { label: 'Flicken', hint: 'Drei Stunden Arbeit im Rumpf.', risk: 3, hours: 3, cost: 400, safe: true }, { label: 'Ballast abwerfen und weiter', hint: 'Schnell, der Riss kann wachsen.', risk: 10, hours: 0, cost: 0 }, { label: 'Fracht über Bord', hint: 'Hält das Schiff oben, verärgert Kunden.', risk: 1, hours: 0, cost: 2500, rep: -2 }] },
  { id: 'nebel', title: 'Nebel am Ziel', text: '{ziel} liegt unter dichtem Nebel. Die Haltemannschaft ist nicht zu sehen.', weight: 3, options: [
    { label: 'Über dem Nebel warten', hint: 'Bis der Nebel steigt.', risk: 1, hours: 7, cost: 0, safe: true }, { label: 'Nach Gehör landen', hint: 'Glocken und Rufe weisen den Weg.', risk: 13, hours: 0, cost: 0, rep: 1 }, { label: 'Anker werfen und Leinen auslegen', hint: 'Bewährt, aber mühsam.', risk: 5, hours: 3, cost: 150 }] },
  { id: 'eis', title: 'Eis auf der Hülle', text: 'Reif und Eis drücken {schiff} nach unten. Die Propeller schleudern Splitter gegen den Rumpf.', weight: 1.4, options: [
    { label: 'Tiefer gehen, wo es taut', hint: 'Kostet Zeit.', risk: 3, hours: 4, cost: 0, safe: true }, { label: 'Ballast ab und durch', hint: 'Schnell, die Hülle leidet.', risk: 12, hours: 0, cost: 300 }] },
  { id: 'gast', title: 'Ein Fahrgast ist krank', text: 'An Bord von {schiff} braucht ein Fahrgast rasch ärztliche Hilfe.', weight: 1.5, need: 'pax', options: [
    { label: 'Zwischenlandung', hint: 'Spricht sich herum.', risk: 3, hours: 5, cost: 500, rep: 2, safe: true }, { label: 'Funken und weiterfahren', hint: 'Am Ziel wartet ein Arzt.', risk: 0, hours: 0, cost: 0, rep: -1 }] },
  { id: 'blinder', title: 'Blinder Passagier', text: 'Im Laufgang von {schiff} saß ein Junge mit Butterbrot und großem Fernweh.', weight: .8, options: [
    { label: 'Als Schiffsjungen anheuern', hint: 'Die Zeitungen lieben es.', risk: 0, hours: 0, cost: 300, rep: 3, safe: true }, { label: 'Am Ziel der Polizei übergeben', hint: 'Vorschrift ist Vorschrift.', risk: 0, hours: 0, cost: 0, rep: -1 }] },
  { id: 'funkenflug', title: 'Brandgeruch', text: 'Auf {schiff} riecht es im Laufgang nach heißem Kabel. Über euch hängen tausende Kubikmeter Wasserstoff.', weight: .9, need: 'H2', options: [
    { label: 'Strom ab, suchen', hint: 'Dunkel, langsam, vernünftig.', risk: 2, hours: 3, cost: 0, safe: true }, { label: 'Weiterfahren und beobachten', hint: 'Vermutlich ist es nichts.', risk: 20, hours: 0, cost: 0 }] },
  { id: 'schaulust', title: 'Eine Stadt winkt', text: 'Unter {schiff} laufen die Menschen auf die Dächer. Der Bürgermeister bittet um eine Ehrenrunde.', weight: 1.6, until: 1935, options: [
    { label: 'Ehrenrunde drehen', hint: 'Zwei Stunden für den guten Ruf.', risk: 1, hours: 2, cost: 100, rep: 2, safe: true }, { label: 'Kurs halten', hint: 'Der Fahrplan geht vor.', risk: 0, hours: 0, cost: 0 }] },
  { id: 'post', title: 'Eilpost verrutscht', text: 'In einer Bö sind auf {schiff} Postsäcke gegen eine Gaszelle gerutscht.', weight: 1, need: 'mail', options: [
    { label: 'Umladen und sichern', hint: 'Eine Stunde.', risk: 1, hours: 1, cost: 0, safe: true }, { label: 'Liegen lassen', hint: 'Bis zum Ziel wird es schon halten.', risk: 8, hours: 0, cost: 0 }] },
  { id: 'flugzeug', title: 'Wettfahrt mit einem Flugzeug', text: 'Ein Verkehrsflugzeug zieht neben {schiff} und wackelt mit den Flügeln.', weight: 1, from: 1928, options: [
    { label: 'Gemütlich weiter, Kaffee servieren', hint: 'Genau dafür reist man im Luftschiff.', risk: 0, hours: 0, cost: 200, rep: 2, safe: true }, { label: 'Volle Kraft', hint: 'Das könnt ihr nicht gewinnen. Oder?', risk: 7, hours: -2, cost: 300, rep: 1 }] },
];
export interface RivalDef { id: string; name: string; home: string; color: string; from: number; /** Reisegeschwindigkeit ihrer Schiffe */ kmh: number; klein?: boolean; /** Nur in diesen Regionen unterwegs, sonst überall */ feld?: string[] }
export const RIVALS: RivalDef[] = [
  { id: 'midi', name: 'Aéronefs du Midi', home: 'par', color: '#c9a227', from: 1908, kmh: 72 }, { id: 'albion', name: 'Albion Airship Company', home: 'lon', color: '#5f8f4e', from: 1916, kmh: 80 }, { id: 'hudson', name: 'Hudson Sky Line', home: 'ney', color: '#a85a8c', from: 1922, kmh: 95 },
  /* Der kleine Gegner der ersten Jahre: höchstens vier kurze Linien, dafür früh da. Neue kommen ans Ende, damit die Reihenfolge in alten Spielständen stimmt */ { id: 'helvetia', name: 'Luftschiffer Helvetia', home: 'zue', color: '#5f9fb8', from: 1900, kmh: 42, klein: true },
  /* Reedereien ferner Regionen. Sie bleiben dort und wollen nicht über den Atlantik */ { id: 'plata', name: 'Líneas Aéreas del Plata', home: 'bue', color: '#8a7ad6', from: 1922, kmh: 88, feld: ['suedamerika', 'karibik'] }, { id: 'indus', name: 'Indus Airways', home: 'bom', color: '#d07f35', from: 1922, kmh: 84, feld: ['indien', 'afrika'] }, { id: 'sakura', name: 'Sakura Air Line', home: 'tok', color: '#e3b7c0', from: 1923, kmh: 90, feld: ['fernost', 'australien'] },
];
/** Alter beim Eintritt, passend zur Aufnahme des Porträts, in der Reihenfolge von CAPTAINS */
export const EINTRITT = [52, 28, 28, 53, 52, 36, 52, 54, 45, 42, 38, 28, 49, 46, 44, 44, 48, 55, 47, 37, 54, 28, 47, 44];
export const CAPTAINS = ['Anton Brandt', 'Clara Hohenegg', 'Emil Rautner', 'Friederike Lohse', 'Gustav Petersen', 'Hanna Wiesinger', 'Ignaz Moosbrugger', 'Johanna Terbrügge', 'Karl Oswald', 'Luise Achterberg', 'Matthias Sonnleitner', 'Nora Falkenried', 'Otto Zangerl', 'Paula Grünwald', 'Quirin Haller', 'Rosa Steinhauer', 'Sepp Unterberger', 'Therese Vogt', 'Ulrich Danner', 'Viktoria Reiff', 'Wilhelm Kästner', 'Yvonne Marbach', 'Zacharias Thoma', 'Elsa Brühl'];
export const SHIP_NAMES = ['Bodensee', 'Schwaben', 'Aurora', 'Nordstern', 'Silbermöwe', 'Alpenglühen', 'Hansa', 'Meridian', 'Morgenröte', 'Albatros', 'Polaris', 'Windsbraut', 'Fernweh', 'Atlantis', 'Kosmos', 'Himmelsbote', 'Sturmvogel', 'Lichtenstein', 'Wega', 'Horizont'];
