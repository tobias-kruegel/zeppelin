// Expeditionen: Ein Schiff fährt mit knapper Ausrüstung über mehrere Etappen ins Unbekannte. Nach jeder Etappe geht es weiter oder heim
import { geoDistance } from 'd3-geo';
import * as A from './anlass';
import { TECHS, city } from './data';
import * as D from './depth';
import * as G from './game';
import * as H from './gebraucht';
import * as K from './karte';
import * as S from './spannung';
import { MODULES } from './extras';
import type { Game, Ship } from './game';
import type { P } from './karte';

// ---------- Aufbau ----------
export type Spur = 'forschung' | 'natur' | 'bild' | 'technik';
export type GearId = 'hunde' | 'winde' | 'enteiser' | 'funk' | 'werkzeug' | 'arzt' | 'labor' | 'kamera' | 'zelte';
export interface Ort { id: string; name: string; p: P; tiefe: number; text: string }
export interface Etappe { ort: string; km: number; gefahr: 1 | 2 | 3; spur: Spur }
export interface Beute { id: string; tiefe: number; /** kleiner Fund, bringt weniger */ klein?: boolean }
export interface Expedition {
  ship: number; start: string; phase: 'anreise' | 'fahrt' | 'lager' | 'heim'; gear: GearId[]; vorrat: number; /** erreichte Orte, das Basislager zuerst */ weg: string[]; ab: number;
  /** wohin die laufende Etappe führt oder geführt hat */ etappe: Etappe | null; begegnung: string | null; gehabt: string[]; letzte: { titel: string; text: string; gut: boolean } | null; wahl: Etappe[]; funde: Beute[]; /** Abbruch nach schwerem Schaden */ not?: boolean;
}
export interface Bericht { titel: string; text: string; funde: { name: string; lohn: string; neu: boolean; bild: string }[]; geld: number; ruf: number; etappen: number }
export interface ExpStand { fahrt: Expedition | null; bericht: Bericht | null; /** vor dieser Stunde bricht keine neue auf */ ruhe: number; zahl: number; tiefste: number; /** wie oft ein Fund nach Hause kam */ sammlung: Record<string, number>; /** Einbauten, die es nur auf Expeditionen gibt */ teile: string[] }
export const neueExpeditionen = (): ExpStand => ({ fahrt: null, bericht: null, ruhe: 0, zahl: 0, tiefste: 0, sammlung: {}, teile: [] });
const stand = (g: Game) => g.x.exp, km = (a: P, b: P) => geoDistance(a, b) * 6371, pick = <T>(g: Game, a: readonly T[]) => a[Math.floor(G.rnd(g) * a.length)], zahl = (v: number) => Math.round(v).toLocaleString('de-DE');

// ---------- Arktis ----------
const O = (id: string, name: string, lon: number, lat: number, tiefe: number, text: string): Ort => ({ id, name, p: [lon, lat], tiefe, text });
export const ORTE: Ort[] = [
  O('basis', 'Hammerfest', 23.7, 70.7, 0, 'Der letzte Hafen vor dem Eis. Ein Dampfer hat Gas, Kraftstoff und Kisten gebracht.'),
  O('baer', 'Bäreninsel', 19, 74.4, 1, 'Steile Klippen, darüber eine Wolke aus Seevögeln.'), O('kante', 'Eiskante der Barentssee', 33, 74.6, 1, 'Hier endet das Wasser. Dahinter beginnt das Weiß.'), O('hopen', 'Insel Hopen', 25.2, 76.5, 1, 'Ein schmaler Felsrücken, lang wie ein Schiff im Nebel.'), O('mayen', 'Jan Mayen', -8.4, 71, 1, 'Ein Vulkan mitten im Eismeer, der Gipfel trägt Schnee.'), O('nowaja', 'Nowaja Semlja', 57, 74.3, 1, 'Zwei lange Inseln, durch einen Spalt getrennt.'),
  O('kongs', 'Kongsfjord auf Spitzbergen', 12, 78.9, 2, 'Blaues Eis bricht mit Donner in den Fjord.'), O('edge', 'Edgeøya', 22.5, 77.9, 2, 'Rentiere ziehen über die Tundra, niemand wohnt hier.'), O('kvit', 'Kvitøya', 31.5, 80.1, 2, 'Die Weiße Insel liegt fast ganz unter einer Kappe aus Eis.'), O('scoresby', 'Scoresbysund in Ostgrönland', -23, 70.6, 2, 'Der größte Fjord der Welt, voller Eisberge.'), O('schelanija', 'Kap Schelanija', 68.5, 76.9, 2, 'Die Nordspitze von Nowaja Semlja, umtost von Wind.'),
  O('nordost', 'Nordostland', 23, 80, 3, 'Eine Eiskante, hoch wie ein Kirchturm und hundert Kilometer lang.'), O('rudolf', 'Franz-Josef-Land', 58, 81.3, 3, 'Fast zweihundert Inseln, und auf keiner brennt ein Licht.'), O('nordrund', 'Nordostkap von Grönland', -13, 81.3, 3, 'Hier beginnt das Land, das keine Karte richtig zeigt.'), O('sewer', 'Sewernaja Semlja', 95, 79.6, 3, 'Ein Archipel, den lange niemand gesehen hat.'),
  O('treibeis', 'Treibeisfeld am 84. Breitengrad', 18, 84.2, 4, 'Die Schollen knirschen. Wer hier lagert, wandert mit.'), O('jesup', 'Kap Morris Jesup', -33.5, 83.6, 4, 'Nördlicher liegt kaum ein Stück Land.'), O('meer', 'Mitten im Eismeer', 75, 84.6, 4, 'Kein Land, kein Vogel, kein Laut.'), O('pol', 'Der Nordpol', 0, 87.5, 4, 'Jeder Schritt führt von hier nach Süden.'),
];
export const ort = (id: string) => ORTE.find(o => o.id === id)!;
export const BASIS = ORTE[0], TIEFSTE = 4;
export const SPUREN: Record<Spur, { name: string; text: string }> = { forschung: { name: 'Messungen', text: 'Hilft der Forschung' }, natur: { name: 'Kostbarkeiten', text: 'Bringt viel Geld' }, bild: { name: 'Große Bilder', text: 'Bringt viel Ruf' }, technik: { name: 'Seltene Technik', text: 'Einbauten, die es sonst nicht gibt' } };
export interface Gear { id: GearId; name: string; platz: number; bild: string; kurz: string; req?: string }
export const GEAR: Gear[] = [
  { id: 'hunde', name: 'Schlittenhunde', platz: 2, bild: 'ware_proviant', kurz: 'Wege über das Eis' }, { id: 'winde', name: 'Seilwinde mit Korb', platz: 1, bild: 'tech_korb', kurz: 'Abstieg in Spalten und an Klippen' },
  { id: 'enteiser', name: 'Enteiser', platz: 1, bild: 'mod_heizung', kurz: 'Hält die Hülle frei' }, { id: 'zelte', name: 'Winterzelte', platz: 1, bild: 'ware_stoff', kurz: 'Ein sicheres Lager bei Sturm' },
  { id: 'arzt', name: 'Bordarzt', platz: 1, bild: 'platz_kabine', kurz: 'Hilft bei Not und Krankheit' }, { id: 'funk', name: 'Funkgerät', platz: 1, bild: 'tech_funk', kurz: 'Ruft und hört andere', req: 'funk' },
  { id: 'werkzeug', name: 'Ersatzteile', platz: 1, bild: 'mod_werkstatt', kurz: 'Alle Schäden minus 40 %' }, { id: 'labor', name: 'Messkiste', platz: 1, bild: 'mod_kartentisch', kurz: 'Messungen zählen doppelt' }, { id: 'kamera', name: 'Filmkamera', platz: 1, bild: 'mod_kanzel', kurz: 'Jeder Fund bringt mehr Ruf' },
];
export const gearDef = (id: GearId) => GEAR.find(x => x.id === id)!;

// ---------- Funde ----------
export interface FundDef { id: string; name: string; spur: Spur; bild: string; text: string; /** Einbau, den dieser Fund freischaltet */ teil?: string }
export const FUNDE: FundDef[] = [
  { id: 'messreihe', name: 'Messreihe zum Magnetpol', spur: 'forschung', bild: 'mod_kartentisch', text: 'Die Nadel wandert schneller als gedacht.' }, { id: 'bohrkern', name: 'Eiskern aus alter Zeit', spur: 'forschung', bild: 'mod_kuehlkammer', text: 'Jeder Ring im Eis ist ein Winter.' }, { id: 'kueste', name: 'Karte einer neuen Küste', spur: 'forschung', bild: 'tech_karten', text: 'Drei Buchten ohne Namen. Noch.' },
  { id: 'mammut', name: 'Mammutstoßzahn', spur: 'natur', bild: 'ware_leder', text: 'Größer als der Steuermann.' }, { id: 'farn', name: 'Versteinerter Farn', spur: 'natur', bild: 'ware_kohle', text: 'Hier war es einmal warm.' }, { id: 'silber', name: 'Silberader im Fels', spur: 'natur', bild: 'mod_tresor', text: 'Ein Museum und eine Bank wollen die Probe haben.' },
  { id: 'nordlicht', name: 'Bilder vom Nordlicht', spur: 'bild', bild: 'tech_nacht', text: 'Grüne Vorhänge bis zum Horizont.' }, { id: 'baeren', name: 'Film einer Eisbärin', spur: 'bild', bild: 'mod_kanzel', text: 'Ihre zwei Jungen winken, sagt der Kameramann.' }, { id: 'lager', name: 'Tagebuch eines Verschollenen', spur: 'bild', bild: 'mod_lesezimmer', text: 'Die letzte Seite ist noch lesbar.' },
  { id: 'kompass', name: 'Nordlichtkompass', spur: 'technik', bild: 'tech_kreisel', text: 'Er zeigt den Weg, wo andere sich drehen.', teil: 'nordkompass' }, { id: 'bughaut', name: 'Bughaut aus Robbenfell', spur: 'technik', bild: 'ware_haeute', text: 'Kein Eis haftet an ihr.', teil: 'polarhaut' }, { id: 'tran', name: 'Kältefestes Öl', spur: 'technik', bild: 'ware_oel', text: 'Bleibt flüssig, wenn alles friert.', teil: 'polaroel' }, { id: 'kufen', name: 'Landekufen der Jäger', spur: 'technik', bild: 'mod_landeanker', text: 'Aus Treibholz und Walknochen gebogen.', teil: 'kufen' },
];
export const fundDef = (id: string) => FUNDE.find(f => f.id === id)!;
/** Einbauten von Expeditionen stehen erst im Konstruktionsbüro, wenn ein Schiff sie heimgebracht hat */
export const teilDa = (g: Game, m: { id: string; fund?: boolean }) => !m.fund || stand(g).teile.includes(m.id);

// ---------- Begegnungen ----------
export interface Begegnung { id: string; titel: string; text: string; bild: string; gear: GearId; /** so geht es sicher */ sicher: [string, string]; kuehn: [string, string, string]; /** wenig Ertrag, keine Gefahr */ ruhig: [string, string]; /** nur ab dieser Etappe */ ab?: number }
const B = (id: string, titel: string, bild: string, gear: GearId, text: string, sicher: Begegnung['sicher'], kuehn: Begegnung['kuehn'], ruhig: Begegnung['ruhig'], ab?: number): Begegnung => ({ id, titel, bild, gear, text, sicher, kuehn, ruhig, ab });
export const BEGEGNUNGEN: Begegnung[] = [
  B('spalte', 'Etwas glänzt in der Spalte', 'tech_hoehe', 'winde', 'Tief unten im Eis liegt etwas. Die Wände sind glatt wie Glas.', ['Den Korb hinunterlassen', 'Der Korb schwebt hinab und kommt voll zurück.'], ['Am Seil hinunterklettern', 'Der Maat steigt hinab und lacht, als er wieder oben ist.', 'Das Seil reißt an der Gondel. Alle kommen heil hoch, das Schiff nicht.'], ['Nur vom Rand aus schauen', 'Ein paar Brocken lagen auch oben.']),
  B('huette', 'Eine Hütte im Schnee', 'bau_heimstatt', 'hunde', 'Eine Hütte, zehn Kilometer landeinwärts. Aus dem Schornstein kommt kein Rauch.', ['Mit den Hunden hinfahren', 'Die Hunde finden den Weg, auch im Schneetreiben zurück.'], ['Mit dem Schiff dicht herangehen', 'Der Kapitän setzt das Schiff sanft neben die Tür.', 'Eine Bö drückt das Heck auf den Fels.'], ['Mit dem Fernrohr zeichnen', 'Die Zeichnung ist besser als nichts.']),
  B('eisregen', 'Eisregen', 'tech_wetter', 'enteiser', 'Es regnet, und jeder Tropfen friert an der Hülle fest. Dahinter liegt ein unberührtes Tal.', ['Enteiser einschalten und weiter', 'Das Eis rutscht in Platten ab. Das Tal gehört euch.'], ['Durch den Regen fahren', 'Das Schiff wird schwer, aber es kommt durch.', 'Das Eis reißt an der Hülle, die Motoren heulen.'], ['Abwarten', 'Am Morgen ist der Himmel blau, für das Tal fehlt die Zeit.']),
  B('jaeger', 'Jäger auf dem Eis', 'ort_rey', 'arzt', 'Eine Familie winkt mit einem roten Tuch. Ihr Kind hat hohes Fieber.', ['Den Arzt hinunterschicken', 'Am Abend isst das Kind Suppe. Die Familie zeigt euch, was sie hütet.'], ['Auf der Scholle landen', 'Die Hausapotheke reicht. Zum Dank gibt es ein Geschenk.', 'Die Scholle bricht unter der Gondel. Dem Kind geht es trotzdem besser.'], ['Arznei am Fallschirm abwerfen', 'Sie winken lange. Am Seil hängt ein kleines Päckchen.']),
  B('ruf', 'Ein schwacher Ruf', 'tech_telegraf', 'funk', 'Irgendwo im Nebel klopft jemand. Dreimal kurz, dreimal lang.', ['Funken und peilen', 'Ein Robbenfänger sitzt fest. Ihr führt ihn ins offene Wasser.'], ['Dem Klopfen nachfahren', 'Mitten im Nebel taucht ein Mast auf, ganz nah.', 'Aus dem Nebel ragt ein Eisberg, zu nah.'], ['Mit der Glocke antworten', 'Das Klopfen wird leiser. Jemand hat den Weg gefunden.']),
  B('sturm', 'Schneesturm', 'tech_wetter', 'zelte', 'Der Wind dreht, und der Horizont verschwindet. In einer Stunde ist er hier.', ['Schiff verankern, Zelte aufstellen', 'Zwei Tage Sturm und Kartenspiel. Danach liegt der Boden frei, und mit ihm ein Fund.'], ['Über den Sturm steigen', 'Oben scheint die Sonne. Ihr seht, was noch keiner sah.', 'Die Zellen verlieren Gas, das Schiff sackt durch.'], ['Zurückweichen', 'Der Sturm zieht vorbei, der halbe Tag ist hin.']),
  B('baer', 'Besuch am Lager', 'mod_kojen', 'hunde', 'Eine Eisbärin hat die Kisten gefunden. Sie mag eingelegten Kohl.', ['Die Hunde bellen lassen', 'Sie geht ohne Eile. Auf ihrer Fährte liegt etwas im Schnee.'], ['Leise näher herangehen', 'Sie schaut einmal hoch und frisst weiter.', 'Sie mag keine Besucher und schlägt nach der Gondel.'], ['Ihr den Kohl lassen', 'Ein fairer Preis für ein paar Spuren im Schnee.']),
  B('klippe', 'Die Klippe der Vögel', 'tech_seil', 'winde', 'Auf halber Höhe öffnet sich eine Höhle. Kein Weg führt hin, nur die Luft.', ['Mit der Winde hinablassen', 'Der Korb passt genau in die Öffnung.'], ['Das Schiff an die Wand legen', 'Eine Handbreit Luft bleibt zwischen Hülle und Fels.', 'Der Fels schrammt über die Hülle.'], ['Federn und Steine am Fuß sammeln', 'Die Taschen werden trotzdem voll.']),
  B('wrack', 'Ein Schiff im Eis', 'gebraucht', 'werkzeug', 'Ein Dreimaster, seit Jahrzehnten eingefroren. Die Luken sind vereist.', ['Mit Werkzeug öffnen', 'Innen ist alles, als wären sie gestern gegangen.'], ['Die Luke aufsprengen', 'Ein Knall, ein Loch, ein Jubel.', 'Der Knall bricht auch das Eis unter euch.'], ['Nur das Deck absuchen', 'Die Schiffsglocke passt gerade in die Gondel.'], 2),
  B('dunkel', 'Die Nadel dreht sich', 'tech_kreisel', 'labor', 'Der Kompass zeigt überallhin. Ein Gelehrter wird ganz still vor Glück.', ['Die Messkiste auspacken', 'Sechs Stunden messen, dann steht fest: Das hier ist neu.'], ['Nach der Sonne weiterfahren', 'Der Kapitän rechnet mit Uhr und Schatten und hat recht.', 'Ihr fahrt einen großen Kreis und streift das Packeis.'], ['Die Stelle aufschreiben', 'Andere werden wiederkommen.'], 2),
  B('licht', 'Der Himmel brennt', 'tech_nacht', 'kamera', 'Kurz reißt die Dämmerung auf, und grünes Licht fällt auf das Eis.', ['Die Filmkamera laufen lassen', 'Zwanzig Minuten Film. Kein Kino wird leer bleiben.'], ['Mitten hinein steigen', 'Es knistert in den Drähten, und alle vergessen die Kälte.', 'Funken springen über, ein Motor setzt aus.'], ['Zuschauen', 'Der Koch malt das Bild aus dem Gedächtnis.'], 2),
  B('krank', 'Die halbe Mannschaft hustet', 'mod_kueche', 'arzt', 'Zu kalt, zu wenig Schlaf. Dabei läge das Ziel gleich dort drüben.', ['Der Arzt verordnet Tee und Ruhe', 'Nach einem Tag stehen alle wieder und steigen aus.'], ['Mit den Gesunden losgehen', 'Vier Leute schaffen die Arbeit von zehn.', 'Zu wenige Hände an den Leinen, das Schiff treibt ab.'], ['Alle schlafen lassen', 'Morgens liegt Raureif auf einer kleinen Entdeckung.'], 2),
];
export const begegnung = (id: string) => BEGEGNUNGEN.find(b => b.id === id)!;

// ---------- Aufbruch ----------
/** Plätze für Kisten und Ausrüstung. Große Schiffe haben mehr, für alles reicht es nie */
export const plaetze = (s: Pick<Ship, 'design' | 'techs'>) => G.clamp(6 + Math.floor(Math.log2(Math.max(1, G.shipSpecs(s).V / 12000))), 5, 10);
/** Eine Kiste reicht für zwei Abschnitte */
export const JE_KISTE = 2, ABSCHNITT = 450;
export const bedarf = (k: number) => Math.max(1, Math.ceil(k / ABSCHNITT));
/** So weit trägt eine Etappe. Ohne Gäste geht etwas mehr als auf Linie */
export const etappenKm = (s: Ship) => G.shipSpecs(s).range * 1.1 + 220;
export const belegt = (gear: readonly GearId[], kisten: number) => gear.reduce((a, x) => a + gearDef(x).platz, 0) + kisten;
export const kosten = (g: Game, gear: readonly GearId[], kisten: number) => Math.round(S.mass(g) * (.1 + .05 * belegt(gear, kisten)) / 100) * 100;
/** Nur im Polarsommer, von März bis September, ist es hell genug */
export const sommer = (g: Game) => { const m = G.dateOf(g).getUTCMonth(); return m >= 2 && m <= 8; };
/** Grund, warum gerade keine Expedition aufbrechen kann */
export function gesperrt(g: Game): string | null {
  const x = stand(g); if (x.fahrt) return 'Eine Expedition ist schon unterwegs.'; if (g.stats.trips < 10) return 'Erst muss die Reederei zehn Fahrten hinter sich haben.'; if (!sommer(g)) return 'Im Norden ist Polarnacht. Aufbruch ist von März bis September.';
  if (g.hour < x.ruhe) { const t = Math.ceil((x.ruhe - g.hour) / 24); return `Die Ausrüstung wird noch getrocknet und geflickt, ${t > 1 ? `${t} Tage` : 'einen Tag'}.`; } return null;
}
export function schiffProblem(g: Game, s: Ship): string | null {
  if (s.status === 'fahrt') return 'unterwegs'; if (s.status === 'werft') return 'in der Halle'; if (H.beschaedigt(s)) return 'beschädigt'; if (s.charter != null) return 'hat einen Auftrag'; if (s.plan) return 'wartet auf den Umbau'; if (A.zugesagt(g, s) && g.hour > A.anreise(g.x.gross.fest!) - 24 * 45) return 'für das Fest vorgemerkt'; if (g.x.s.rennen?.ship === s.id || g.crises.some(c => c.ship === s.id) || g.x.s.karte.da?.ship === s.id) return 'gerade beschäftigt'; if (s.cond < 60) return 'Zustand unter 60 %'; if (etappenKm(s) < 560) return 'Reichweite zu klein'; return null;
}
export const startbar = (g: Game) => !gesperrt(g) && g.ships.some(s => !schiffProblem(g, s));
export const anreise = (s: Ship) => { const c = city(s.at); return km([c.lon, c.lat], BASIS.p); };
export function aufbrechen(g: Game, ship: number, kapitaen: string, gear: GearId[], kisten: number): string | null {
  const s = g.ships.find(x => x.id === ship); if (!s) return 'Wähle ein Schiff.'; const f = gesperrt(g) ?? (schiffProblem(g, s) ? `Die ${s.design.name} kann nicht: ${schiffProblem(g, s)}.` : null); if (f) return f; if (kisten < 1) return 'Ohne Vorräte bricht niemand auf.'; if (new Set(gear).size !== gear.length || gear.some(x => !GEAR.some(o => o.id === x))) return 'Diese Ausrüstung gibt es nicht.';
  const fehlt = gear.map(gearDef).find(x => x.req && !G.has(g, x.req)); if (fehlt) return `${fehlt.name}: Dafür fehlt noch die Technik.`; if (belegt(gear, kisten) > plaetze(s)) return 'So viel passt nicht an Bord.'; const k = kosten(g, gear, kisten); if (g.cash < k) return 'Dafür reicht das Geld nicht.';
  if (kapitaen !== s.captain.name) { const e = D.swapCaptain(g, s, kapitaen); if (e) return e; }
  const c = city(s.at); G.pay(g, 'unterhalt', -k); G.ausflug(g, s, [[c.lon, c.lat], BASIS.p]); s.wait = 0; const x = stand(g); x.bericht = null; x.zahl++;
  x.fahrt = { ship: s.id, start: s.at, phase: 'anreise', gear: [...gear], vorrat: kisten * JE_KISTE, weg: [], ab: g.hour, etappe: null, begegnung: null, gehabt: [], letzte: null, wahl: [], funde: [] };
  G.note(g, `Die ${s.design.name} bricht zur Expedition in die Arktis auf. Das Kommando hat ${s.captain.name}.`, 'gut'); return null;
}

// ---------- Unterwegs ----------
export const laeuft = (g: Game) => stand(g).fahrt;
export const expSchiff = (g: Game) => { const f = laeuft(g); return f ? g.ships.find(s => s.id === f.ship) : undefined; };
export const dabei = (g: Game, s: { id: number }) => stand(g).fahrt?.ship === s.id;
const hier = (f: Expedition) => ort(f.weg[f.weg.length - 1]);
/** Etappen seit dem Basislager */
export const tiefe = (f: Expedition) => f.weg.length - 1;
/** Der Rückweg bis ins Basislager. Von dort an versorgt der Dampfer das Schiff */
export const heimKm = (f: Expedition) => km(hier(f).p, BASIS.p);
export const heimBedarf = (f: Expedition) => tiefe(f) ? bedarf(heimKm(f)) : 0;
/** Was fehlende Vorräte am Schiff anrichten, in Punkten Zustand */
export const MANGEL = 9;
export const mangel = (f: Expedition, n: number) => Math.max(0, n - f.vorrat) * MANGEL;
function verbrauchen(f: Expedition, s: Ship, n: number) { const m = mangel(f, n); f.vorrat = Math.max(0, f.vorrat - n); if (m) { s.cond = Math.max(5, s.cond - m); s.captain.tired = Math.min(100, s.captain.tired + m * 2); } return m; }
function strecke(s: Ship, nach: P) { const b = s.bahn!; s.bahn = [...b, nach]; s.done = s.km = K.bahnKm(b); s.km = K.bahnKm(s.bahn); }
/** Zwei bis drei Wege weiter. Ort, Gefahr und Spur sind jedes Mal anders */
function wege(g: Game, f: Expedition, s: Ship): Etappe[] {
  const h = hier(f), t = tiefe(f); if (t >= TIEFSTE) return []; const weit = etappenKm(s), frei = ORTE.filter(o => o.tiefe && !f.weg.includes(o.id)).map(o => ({ o, d: km(h.p, o.p) })).filter(x => x.d <= weit), tief = frei.filter(x => x.o.tiefe === t + 1), rest = frei.filter(x => x.o.tiefe <= t && x.d < 700).sort((a, b) => a.d - b.d), l: typeof frei = [];
  while (tief.length && l.length < 3) l.push(tief.splice(Math.floor(G.rnd(g) * tief.length), 1)[0]); while (rest.length && l.length < 2) l.push(rest.shift()!);
  const x = stand(g), neues = FUNDE.some(o => o.teil && !x.teile.includes(o.teil) && !f.funde.some(b => b.id === o.id)), spuren = (Object.keys(SPUREN) as Spur[]).filter(k => k !== 'technik' || neues).map(k => [G.rnd(g) + (k === 'technik' ? .25 - t * .12 : 0), k] as const).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return l.map(({ o, d }, i) => ({ ort: o.id, km: d, gefahr: G.clamp(Math.round(.6 + t * .45 + G.rnd(g) * 1.3), 1, 3) as 1 | 2 | 3, spur: spuren[i] }));
}
function ankommen(g: Game, f: Expedition, s: Ship, id: string) {
  const o = ort(id); f.weg.push(id); f.phase = 'lager'; f.letzte = null; K.aufdecken(g, o.p, 420); const x = stand(g);
  if (id === BASIS.id) { f.wahl = wege(g, f, s); G.note(g, `Die ${s.design.name} hat das Basislager in Hammerfest erreicht.`, 'gut'); return; }
  const l = BEGEGNUNGEN.filter(b => !f.gehabt.includes(b.id) && (b.ab ?? 1) <= tiefe(f)); f.begegnung = pick(g, l).id; f.gehabt.push(f.begegnung); f.wahl = []; x.tiefste = Math.max(x.tiefste, o.tiefe); G.addRep(g, .6 * o.tiefe); G.erfahrung(g, 6 + 4 * o.tiefe); D.learn(g, s.captain, 1); S.zaehle(g, 'etappe'); G.note(g, `Die ${s.design.name} erreicht: ${o.name}.`, 'gut'); S.pop(g, o.p, o.name, 'gold');
}
/** Eine Stunde der Expedition. true: Das Schiff ist wieder im Heimathafen */
export function stunde(g: Game, s: Ship): boolean {
  const f = stand(g).fahrt!; if (f.phase === 'lager') return false; const p = G.pos(s), h = g.hour % 24; if (!(h >= 5 && h < 21 || G.has(g, 'nacht') || p[1] > 62)) return false; // Im Norden geht die Sonne im Sommer nicht unter
  s.done = Math.min(s.km, s.done + Math.max(12, K.tempo(g, s) + K.rueckenwind(g, s, p))); s.hoursTotal++; D.tire(g, s); s.cond = Math.max(5, s.cond - .016 * D.wearK(g, s)); K.unterwegs(g, s, p); if (s.done < s.km) return false;
  if (f.phase === 'heim') { heimkehr(g, f, s); return true; } ankommen(g, f, s, f.phase === 'anreise' ? BASIS.id : f.etappe!.ort); return false;
}
/** Chance der kühnen Lösung, 0 bis 1 */
export function chance(s: Ship, e: Etappe) { const c = s.captain, hat = (...t: string[]) => t.some(x => c.traits.includes(x) || c.talents.includes(x)) ? .06 : 0; return G.clamp(.62 + c.skill / 300 - e.gefahr * .11 + hat('wetterfuchs', 'sturmflug') + hat('ruhig', 'navigator', 'retter') - Math.max(0, c.tired - 60) / 200, .15, .92); }
/** Schaden, wenn es schiefgeht, in Punkten Zustand */
export const schaden = (f: Expedition, e: Etappe) => (7 + e.gefahr * 6) * (f.gear.includes('werkzeug') ? .6 : 1);
/** Ein Fund der Spur. Erst kommt, was noch fehlt */
function finden(g: Game, f: Expedition, klein = false): FundDef {
  const x = stand(g), e = f.etappe!, an = (o: FundDef) => f.funde.some(b => b.id === o.id), l = FUNDE.filter(o => o.spur === e.spur && !an(o) && !(o.teil && (klein || x.teile.includes(o.teil)))), q = l.length ? l : FUNDE.filter(o => o.spur !== 'technik' && !an(o)), neu = q.filter(o => !x.sammlung[o.id]), o = pick(g, neu.length && G.rnd(g) < .7 ? neu : q.length ? q : FUNDE.filter(o => o.spur !== 'technik')); f.funde.push({ id: o.id, tiefe: ort(e.ort).tiefe, ...(klein ? { klein: true } : {}) }); return o;
}
export type Antwort = 'sicher' | 'kuehn' | 'ruhig';
export function antworten(g: Game, a: Antwort): string | null {
  const f = stand(g).fahrt, s = expSchiff(g); if (!f || !s || f.phase !== 'lager' || !f.begegnung) return 'Gerade gibt es nichts zu entscheiden.'; const b = begegnung(f.begegnung), e = f.etappe!; if (a === 'sicher' && !f.gear.includes(b.gear)) return `Dafür fehlt an Bord: ${gearDef(b.gear).name}.`;
  const gut = a !== 'kuehn' || G.rnd(g) < chance(s, e); let text = a === 'sicher' ? b.sicher[1] : a === 'ruhig' ? b.ruhig[1] : gut ? b.kuehn[1] : b.kuehn[2];
  if (gut) { const o = finden(g, f, a === 'ruhig'); text += ` An Bord: ${o.name}${a === 'ruhig' ? ', ein kleines Stück' : ''}.`; if (a === 'kuehn') { S.zaehle(g, 'wagnis'); D.learn(g, s.captain, 1); if (G.rnd(g) < .3) text += ` Und dazu: ${finden(g, f).name}.`; } } else { const d = Math.min(s.cond - 5, schaden(f, e)); s.cond -= d; text += ` Zustand minus ${Math.round(d)}.`; }
  f.begegnung = null; f.letzte = { titel: b.titel, text, gut }; G.note(g, `${b.titel}: ${text}`, gut ? 'gut' : 'schlecht'); if (!notlage(g, f, s)) f.wahl = wege(g, f, s); return null;
}
/** Ein schwer beschädigtes Schiff muss umkehren und wirft die Hälfte der Funde ab. Verloren geht es nie */
export const NOT = 15;
function notlage(g: Game, f: Expedition, s: Ship) { if (s.cond > NOT || f.phase === 'heim') return false; f.not = true; f.funde = f.funde.slice(0, Math.floor(f.funde.length / 2)); G.note(g, `Die ${s.design.name} ist schwer beschädigt. Ein Eisbrecher hilft ihr nach Hause, die Hälfte der Funde bleibt im Eis.`, 'schlecht'); heimwaerts(f, s); return true; }
function heimwaerts(f: Expedition, s: Ship) { const c = city(f.start); f.phase = 'heim'; f.begegnung = null; f.wahl = []; if (tiefe(f)) strecke(s, BASIS.p); const d = s.done; strecke(s, [c.lon, c.lat]); s.done = d; }
export function weiter(g: Game, i: number): string | null {
  const f = stand(g).fahrt, s = expSchiff(g), e = f?.wahl[i]; if (!f || !s || f.phase !== 'lager' || f.begegnung || !e) return 'Dieser Weg steht gerade nicht offen.'; const m = verbrauchen(f, s, bedarf(e.km)); if (m) G.note(g, `Auf der ${s.design.name} fehlen Vorräte. Zustand minus ${m}.`, 'schlecht'); if (notlage(g, f, s)) return null;
  f.etappe = e; f.phase = 'fahrt'; f.wahl = []; f.letzte = null; strecke(s, ort(e.ort).p); return null;
}
export function umkehren(g: Game): string | null {
  const f = stand(g).fahrt, s = expSchiff(g); if (!f || !s || f.phase !== 'lager' || f.begegnung) return 'Umkehren geht erst im Lager.'; const m = verbrauchen(f, s, heimBedarf(f)); if (m) G.note(g, `Auf dem Heimweg fehlen Vorräte. Zustand minus ${m}.`, 'schlecht'); if (notlage(g, f, s)) return null; heimwaerts(f, s); G.note(g, `Die ${s.design.name} macht sich auf den Heimweg.`); return null;
}

// ---------- Heimkehr ----------
export const PAUSE = 24 * 75;
const WERT: Record<Spur, { geld: number; ruf: number; forschung: number }> = { forschung: { geld: .22, ruf: .6, forschung: .14 }, natur: { geld: .62, ruf: .5, forschung: 0 }, bild: { geld: .26, ruf: 2.4, forschung: 0 }, technik: { geld: .3, ruf: .8, forschung: 0 } };
/** Was ein Fund zu Hause bringt. Aus der Tiefe ist er mehr wert */
export function wert(g: Game, f: Pick<Expedition, 'gear'>, b: Beute) { const d = fundDef(b.id), w = WERT[d.spur], k = (1 + .22 * (b.tiefe - 1)) * (b.klein ? .4 : 1), mess = d.spur === 'forschung' && f.gear.includes('labor') ? 2 : 1; return { geld: Math.round(S.mass(g) * w.geld * k * mess / 100) * 100, ruf: w.ruf * k * (f.gear.includes('kamera') ? 1.6 : 1), forschung: w.forschung * k * mess }; }
function forschen(g: Game, teil: number) { const r = g.research; if (r) { r.pts += G.techCost(g, r.id) * teil; return; } const t = TECHS.filter(t => G.techOpen(g, t.id)).map(t => G.techCost(g, t.id)); if (t.length) g.x.flags.vorarbeit = (g.x.flags.vorarbeit ?? 0) + Math.min(...t) * teil; }
function heimkehr(g: Game, f: Expedition, s: Ship) {
  const x = stand(g), n = tiefe(f), b: Bericht = { titel: f.not ? 'Gerettet aus dem Eis' : n ? 'Zurück aus der Arktis' : 'Früh umgekehrt', text: '', funde: [], geld: 0, ruf: 0, etappen: n }; let forschung = 0;
  for (const o of f.funde) { const d = fundDef(o.id), w = wert(g, f, o), neu = !x.sammlung[o.id], teil = d.teil && !x.teile.includes(d.teil) ? MODULES.find(m => m.id === d.teil) : undefined; x.sammlung[o.id] = (x.sammlung[o.id] ?? 0) + 1; if (teil) x.teile.push(teil.id); b.geld += w.geld; b.ruf += w.ruf; forschung += w.forschung; b.funde.push({ name: d.name, neu, bild: d.bild, lohn: teil ? `Neuer Einbau: ${teil.kurz}` : w.forschung ? `Forschung +${Math.round(w.forschung * 100)} %, ${zahl(w.geld)} M` : `${zahl(w.geld)} M` }); }
  if (b.geld) G.pay(g, 'praemien', b.geld); if (b.ruf) G.addRep(g, b.ruf); if (forschung) forschen(g, forschung); G.erfahrung(g, 10 + n * 14); D.learn(g, s.captain, 1 + n); s.earned += b.geld; S.zaehle(g, 'expedition'); const c = city(f.start), tage = Math.max(1, Math.round((g.hour - f.ab) / 24));
  b.text = f.funde.length ? `Nach ${tage} Tagen und ${n} ${n === 1 ? 'Etappe' : 'Etappen'} legt die ${s.design.name} in ${c.name} an. Auf dem Flugfeld stehen Reporter bis zum Zaun.` : `Die ${s.design.name} ist nach ${tage} Tagen wieder in ${c.name}. Die Kisten sind leer, aber alle sind gesund.`;
  x.bericht = b; x.fahrt = null; x.ruhe = g.hour + PAUSE; G.note(g, `Die Expedition ist zurück in ${c.name}${b.geld ? `. Museen und Zeitungen zahlen ${zahl(b.geld)} Mark` : ''}.`, 'gut'); if (b.geld) S.pop(g, [c.lon, c.lat], `+${zahl(b.geld)} M`, 'gold');
}
/** Räumt auf, falls das Schiff nicht mehr da ist */
export function expTag(g: Game) { const f = stand(g).fahrt; if (f && !g.ships.some(s => s.id === f.ship)) stand(g).fahrt = null; }
/** Wartet die Expedition auf eine Entscheidung? */
export const wartet = (g: Game) => laeuft(g)?.phase === 'lager';
export function lageText(g: Game): string {
  const f = laeuft(g), s = expSchiff(g); if (!f || !s) return ''; const rest = `noch ${zahl(s.km - s.done)} km`; return f.phase === 'anreise' ? `Auf dem Weg ins Basislager, ${rest}` : f.phase === 'heim' ? `Auf dem Heimweg, ${rest}` : f.phase === 'fahrt' ? `Etappe ${tiefe(f) + 1}: ${ort(f.etappe!.ort).name}, ${rest}` : `Wartet auf dich: ${hier(f).name}`;
}
