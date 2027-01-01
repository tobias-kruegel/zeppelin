// Sonderaufträge: sechs Auftraggeber mit eigenen Aufgaben, die auf der Karte gelöst werden. Bewertet wird mit null bis drei Sternen.
// Alles würfelt mit eigenem Vorrat, damit der übrige Spielverlauf davon unberührt bleibt.
import { geoInterpolate } from 'd3-geo';
import { CITIES, HOME, city } from './data';
import * as D from './depth';
import * as G from './game';
import type { Charter, Game, Ship } from './game';
import { beschaedigt, frachter } from './gebraucht';
import * as Karte from './karte';
import type { P } from './karte';
import { gewittertage } from './klima';
import * as S from './spannung';

export type SonderArt = 'film' | 'ballon' | 'sturm' | 'hoheit' | 'schatz' | 'runde';
/** Aufgabe und Verlauf eines Sonderauftrags. Liegt im Spielstand am Auftrag. */
export interface Sonder {
  art: SonderArt; /** Vertrautheit mit dem Auftraggeber bei Vergabe, 0 bis 3 */ stufe: number; /** alles auf drei Sterne gesetzt */ kuehn?: boolean; /** Umkreis in km, in dem ein Ziel zählt */ r: number;
  /** Film */ motive?: { name: string; p: P; da?: boolean }[]; /** Ballon: Ort und auf welcher Teilstrecke er gefangen wurde */ ballon?: P; gefangen?: number; mitte?: P; weit?: number;
  /** Gewitter: Kennung, Messstunden, nötige Stunden für drei Sterne */ sturm?: number; mess?: number; soll?: number; /** Hoheit: Spielstunde der Ankunft und Vorsprung einer geraden Fahrt */ ziel?: number; spiel?: number;
  /** Schatz: der richtige Weg. Runde: alle Orte */ orte?: string[]; /** vom Spieler gewählte nächste Halte */ folge?: string[]; besucht?: string[]; eil?: string; opt?: number; fehler?: number; hinweis?: string; /** wartet seit dieser Stunde auf eine Wahl */ seit?: number; /** Kilometer, bis zu denen die Fahrt schon geprüft ist */ x?: number;
}
export interface Ergebnis { titel: string; text: string; sterne: number; geld: number; ruf: number; bild: string }
export interface SonderStand { seed: number; nr: number; /** frühestens dann kommt das nächste Angebot */ ab: number; /** gesammelte Sterne je Auftraggeber */ kunden: Partial<Record<SonderArt, number>>; letzte?: SonderArt; /** abgeschlossene Aufträge, die noch angezeigt werden sollen */ fertig: Ergebnis[] }
export const neuerSonder = (): SonderStand => ({ seed: 1907, nr: 0, ab: 0, kunden: {}, fertig: [] });

interface Kunde { name: string; bild: string; regel: string; lohn: { name: string; text: string; eff: S.Schub['eff'] }; /** Titel und Text je Stufe der Bekanntschaft */ folge: [string, string][] }
export const KUNDEN: Record<SonderArt, Kunde> = {
  film: { name: 'Regisseurin Mia Morgenstern', bild: 'mod_kanzel', regel: 'Zieh den Weg des Schiffs auf der Karte durch die drei Kreise. Hin- und Rückweg zählen.', lohn: { name: 'Wochenschau', text: '15 % mehr Fahrgäste.', eff: { nachfrage: .15 } }, folge: [
    ['Probeaufnahmen', 'Eine junge Regisseurin mit geliehener Kamera möchte den Himmel filmen. Drei Einstellungen hat sie im Kopf.'], ['Der zweite Film', 'Der erste lief im Hinterzimmer einer Gastwirtschaft und war ausverkauft. Jetzt gibt es einen echten Kameramann.'], ['Wolken über Europa', 'Ein Lichtspielhaus hat bestellt. Frau Morgenstern trägt neuerdings eine Reitpeitsche und schreit gegen den Wind.'], ['Das große Epos', 'Zwölf Rollen Film, ein Orchester und keine zweite Aufnahme.']] },
  ballon: { name: 'Zirkusdirektor Bombasto', bild: 'tech_korb', regel: 'Der Ballon treibt mit dem Wind. Zieh den Weg des Schiffs dorthin, wo er sein wird, nicht dorthin, wo er ist. Auf dem Hinweg gefangen bringt er drei Sterne, auf dem Rückweg zwei.', lohn: { name: 'Zirkus in der Stadt', text: '50 % mehr Ruf je Fahrt.', eff: { ruhm: .5 } }, folge: [
    ['Das entlaufene Schwein', 'Ein Reklameballon in Form eines Schweins hat sich losgerissen. Der Direktor hängt sehr daran, zum Glück nicht wörtlich.'], ['Das Schwein ist wieder weg', 'Diesmal war es doppelt festgebunden. Das Schwein hat beide Pfosten mitgenommen.'], ['Der fliegende Elefant', 'Der neue Ballon ist ein Elefant. Größer, schneller und genauso undankbar.'], ['Die ganze Menagerie', 'Vorn treibt der Elefant, dahinter der Rest. Wer den Elefanten fängt, hat alle.']] },
  sturm: { name: 'Professor Lindqvist', bild: 'tech_wetter', regel: 'Zieh den Weg des Schiffs durch den hellen Ring um das Gewitter. Dort misst der Professor. Im Gewitter selbst wird es gefährlich.', lohn: { name: 'Wetterkunde', text: '35 % weniger Gewitter.', eff: { gewitter: -.35 } }, folge: [
    ['Am Rand des Gewitters', 'Der Professor will wissen, was in einer Gewitterwolke vorgeht. Er möchte dazu sehr nah heran, aber bitte nicht hinein.'], ['Die zweite Messreihe', 'Die erste Kurve sah aus wie eine Katze. Der Professor braucht mehr Werte.'], ['Drachen am langen Draht', 'Jetzt mit Messdrachen. Die Mannschaft trägt Gummistiefel und fragt lieber nicht.'], ['Die Akademie schaut zu', 'Drei Gelehrte aus Uppsala fahren mit und glauben kein Wort.']] },
  hoheit: { name: 'Hofmarschall von Zitzen', bild: 'platz_salon', regel: 'Zu früh ist so schlimm wie zu spät, und auf geradem Weg kommt das Schiff zu früh. Zieh den Weg auf der Karte länger, bis die Ankunft passt.', lohn: { name: 'Hoflieferant', text: 'Fahrgelder 10 % höher.', eff: { fahrgeld: .1 } }, folge: [
    ['Die Großherzogin reist', 'Der rote Teppich liegt nur eine Stunde lang. Vorher wird er noch gebürstet, danach regnet es.'], ['Der König kommt zum Tee', 'Der Tee zieht genau vier Minuten. Seine Majestät ist in dieser Frage unerbittlich.'], ['Zwei Könige, ein Bahnsteig', 'Beide wollen zuletzt ankommen. Der Hofmarschall schläft seit Tagen nicht.'], ['Die Krönung', 'Um Punkt läuten alle Glocken. Das Schiff soll mit dem ersten Schlag über dem Dom stehen.']] },
  schatz: { name: 'Baronin von Rabenau', bild: 'tech_karten', regel: 'Jeder Zettel beschreibt eine Stadt. Tippe sie auf der Karte an und schick das Schiff hin. Jeder Irrtum kostet einen Stern, bringt aber einen Hinweis.', lohn: { name: 'Alte Seekarten', text: 'Alle Schiffe fahren 6 % schneller.', eff: { tempo: .06 } }, folge: [
    ['Großvaters Zettel', 'Im Schreibtisch des alten Barons lag ein Umschlag: „Für den, der fliegen kann.“ Darin steckt ein Rätsel.'], ['Der doppelte Boden', 'In der Kiste vom letzten Mal war noch ein Fach. Und noch ein Zettel.'], ['Die Spur des Kartenzeichners', 'Großvater hatte einen Freund, der Karten fälschte. Seine Hinweise sind leider sehr geistreich.'], ['Das Vermächtnis', 'Der letzte Umschlag. Die Baronin fährt selbst mit und hat eine Schaufel dabei.']] },
  runde: { name: 'Postrat Eilenburg', bild: 'bau_postamt', regel: 'Alle Orte anfahren und wieder heim. Die Reihenfolge bestimmst du: Tippe die Fähnchen der Reihe nach an. Je kürzer die Runde, desto mehr Sterne.', lohn: { name: 'Postvertrag', text: 'Post und Fracht bringen 20 % mehr.', eff: { postgeld: .2, fracht: .2 } }, folge: [
    ['Die Probe der Post', 'Der Postrat hat eine Stoppuhr und kein Vertrauen. Ein paar Städte, ein Sack Briefe, der kürzeste Weg.'], ['Die Eilrunde', 'Ein Brief mit rotem Siegel ist dabei. Er muss beim ersten oder zweiten Halt ankommen.'], ['Weihnachtspost', 'Die Säcke stapeln sich bis zur Decke, und ein Kind hat seinen Hamster mitgeschickt.'], ['Das große Netz', 'Klappt diese Runde, malt der Postrat ein kleines Luftschiff auf alle Briefkästen.']] },
};
const ARTEN = Object.keys(KUNDEN) as SonderArt[];
const MOTIVE = ['Wolkentürme', 'Regenbogen', 'Kranichzug', 'Nebelbank', 'Sonnenstrahlen', 'Schäfchenwolken', 'Schwalbenschwarm', 'Ballonwettfahrt', 'Wetterleuchten', 'Abendrot'];
/** Ein Zettel je Stadt, ohne ihren Namen zu nennen */
export const RAETSEL: Record<string, string> = {
  stu: 'Eine Stadt im Kessel, und an den Hängen wächst Wein.', mue: 'Zwei Zwiebeltürme, viel Bier und bei Föhn die Alpen zum Greifen nah.', zue: 'Am Ende eines Sees, wo das Geld leiser spricht als das Wasser.', luz: 'Eine hölzerne Brücke mit Bildern unter dem Dach, dahinter ein Berg, der nach Pilatus heißt.',
  bad: 'Man badet am Morgen und verliert am Abend beim Roulette.', fra: 'Hier kam Goethe zur Welt, und der Wein ist aus Äpfeln.', due: 'Am Rhein schlagen die Kinder Rad. Den Namen der Nachbarstadt sagt man lieber nicht.', lei: 'Bach spielte hier die Orgel, und alle Welt kommt zur Messe.', ber: 'Vier Pferde fahren auf einem Tor und kommen nie an.', ham: 'Der Hafen liegt hundert Kilometer vom Meer, und das Wasser kommt trotzdem zweimal am Tag.',
  wie: 'Ein Riesenrad, ein Walzer und die Donau, die gar nicht blau ist.', bud: 'Zwei Städte, die eine Kettenbrücke verheiratet hat.', mai: 'Auf dem Dach des Doms stehen mehr Heilige als Leute auf dem Platz.', rom: 'Sieben Hügel, und alle Wege führen hin. Nimm ruhig den durch die Luft.', par: 'Ein eiserner Turm, der eigentlich nur zwanzig Jahre stehen sollte.', lon: 'Eine Brücke, die sich in der Mitte aufklappt, und Nebel zum Schneiden.',
  ams: 'Die Häuser stehen auf Pfählen, und die Straßen sind aus Wasser.', kop: 'Ein Vergnügungspark mitten in der Stadt und der Dichter der Schneekönigin.', sto: 'Vierzehn Inseln zwischen See und Meer. Im Dezember gibt es hier Preise für Kluge.', osl: 'Am Ende eines langen Fjords, wo sogar der Bürgermeister Ski fährt.', mad: 'Die höchste Hauptstadt der großen Königreiche. Vor zehn Uhr isst hier niemand zu Abend.', sev: 'Der Glockenturm war einmal ein Minarett, und Figaro rasierte hier.', lis: 'Gelbe Bahnen klettern sieben Hügel hinauf, und wo der Fluss endet, begann die Fahrt nach Indien.',
  ist: 'Ein Bein in Europa, eines in Asien und dazwischen Fähren.', ath: 'Auf dem Felsen steht ein Tempel, und die Eule gilt als klug.', mos: 'Bunte Zwiebeln neben einer roten Mauer und eine Glocke, die nie geläutet hat.', pet: 'Ein Zar baute sie in den Sumpf. Im Juni wird es nachts nicht dunkel.', kai: 'Drei spitze Berge, die Menschen gebaut haben, und eine Katze ohne Nase.', kap: 'Ein Berg, flach wie ein Tisch, und manchmal liegt ein Tuch aus Wolken darauf.', nai: 'Eine Bahnstation im Hochland, und hinter dem letzten Haus wohnen die Löwen.',
  kar: 'Wo der Indus ins Meer findet, ankern Schiffe voller Baumwolle.', bom: 'Sieben Inseln, zu einer verwachsen, an der Westküste des großen Dreiecks.', kal: 'Am Hugli, wo der Tee auf Schiffe wartet und der Monsun alles wäscht.', sin: 'Die Löwenstadt ohne Löwen, einen Fingerbreit über dem Äquator.', sha: 'Am Fluss kurz vor der Mündung des Jangtse, vorn Banken, hinten Drachen.', tok: 'Wer hier wohnt, sieht an klaren Tagen einen weißen Kegel. Früher hieß die Stadt Edo.', syd: 'Ein Hafen mit hundert Buchten, und Weihnachten ist im Sommer.',
  ney: 'Eine grüne Dame hält eine Fackel hoch und setzt sie nie ab.', chi: 'Eine windige Stadt an einem See so groß wie ein Meer. Hier erfand man das Hochhaus.', los: 'Orangenhaine, und in den Hügeln dreht man Filme, weil es nie regnet.', sfr: 'Seilbahnen klettern steile Straßen hinauf, und der Nebel kommt durch ein goldenes Tor.', mia: 'Palmen, Sümpfe voller Alligatoren und Gäste, die vor dem Winter fliehen.', hav: 'Zucker, Zigarren und eine Festung vor dem Hafen, der Schlüssel zur Karibik.',
  rec: 'Wo Südamerika Afrika am nächsten kommt, schützt ein Riff den Hafen.', rio: 'Ein Berg wie ein Zuckerhut, und im Februar schläft niemand.', bue: 'Am Silberfluss, der braun ist, tanzt man traurig und sehr genau.', hon: 'Blumenkränze zur Begrüßung, mitten im größten Ozean.', rey: 'Heißes Wasser kommt aus der Erde, und der Name heißt Rauchbucht.',
};

// ---------- Hilfen ----------
const stand = (g: Game) => g.x.s.sonder, grad = Math.PI / 180;
function wurf(g: Game) { const h = stand(g); h.seed = h.seed + 0x6D2B79F5 | 0; let t = Math.imul(h.seed ^ h.seed >>> 15, 1 | h.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const greif = <T>(g: Game, a: readonly T[]) => a[Math.floor(wurf(g) * a.length)], de = (v: number) => Math.round(v).toLocaleString('de-DE');
const ort = (id: string): P => [city(id).lon, city(id).lat], km = (a: P, b: P) => G.kmBetween(a, b);
/** Ein Punkt neben der Strecke: t ist der Anteil des Wegs, quer die Kilometer zur Seite */
export function neben(a: P, b: P, t: number, quer: number): P {
  const f = geoInterpolate(a, b), m = f(t) as P, v = f(Math.min(1, t + .01)) as P, dx = (((v[0] - m[0] + 540) % 360 + 360) % 360 - 180) * Math.cos(m[1] * grad), dy = v[1] - m[1], l = Math.hypot(dx, dy) || 1, q = quer / 111.2;
  return [((m[0] - dy / l * q / Math.max(.05, Math.cos(m[1] * grad)) + 540) % 360 + 360) % 360 - 180, G.clamp(m[1] + dx / l * q, -85, 85)];
}
const treiben = (p: P, h: number): P => { const w = Karte.windAt(p[0], p[1], h); return [((p[0] + w[0] / 111.2 / Math.max(.05, Math.cos(p[1] * grad)) + 540) % 360 + 360) % 360 - 180, G.clamp(p[1] + w[1] / 111.2, -85, 85)]; };
/** Der Ballon treibt mit dem Wind, bis er sich weit draußen in Bäumen verfängt */
const ballonWeiter = (o: Sonder, p: P, h: number): P => o.mitte && km(p, o.mitte) > (o.weit ?? 1e9) ? p : treiben(p, h);
export const wahlArt = (o: Sonder) => o.art === 'schatz' || o.art === 'runde';
export const stufeVon = (g: Game, a: SonderArt) => Math.min(3, Math.floor((stand(g).kunden[a] ?? 0) / 3));
export const schiffVon = (g: Game, c: Charter) => g.ships.find(s => s.id === c.ship);
export const laufend = (g: Game) => g.charters.filter(c => c.sonder && c.ship != null);
/** Lohn je Sternzahl als Anteil der vereinbarten Prämie */
export const LOHN = { normal: [.1, .5, .8, 1.2], kuehn: [0, 0, .5, 2.2] };
export const lohn = (c: Charter, sterne: number) => Math.round(c.pay * LOHN[c.sonder?.kuehn ? 'kuehn' : 'normal'][sterne] / 100) * 100;

// ---------- Angebote ----------
/** Länge der Runde ab der Heimat und zurück */
export const rundeKm = (l: string[]) => [HOME, ...l, HOME].reduce((a, c, i, x) => i ? a + G.dist(x[i - 1], c) : 0, 0);
function reihen(l: string[]): string[][] { return l.length < 2 ? [l] : l.flatMap((c, i) => reihen([...l.slice(0, i), ...l.slice(i + 1)]).map(r => [c, ...r])); }
export const besteRunde = (l: string[], eil?: string) => Math.min(...reihen(l).filter(r => !eil || r.indexOf(eil) < 2).map(rundeKm));
/** Baut einen Auftrag dieser Art für das weiteste Schiff der Flotte. null: Dafür reicht die Flotte noch nicht */
export function sonderauftrag(g: Game, art: SonderArt): Charter | null {
  const l = g.ships.filter(s => !frachter(s)); if (!l.length) return null; const reich = Math.max(...l.map(s => G.shipSpecs(s).range)), stufe = stufeVon(g, art), k = KUNDEN[art], [titel, text] = k.folge[stufe], o: Sonder = { art, stufe, r: 0 };
  let stops = [HOME], weg = 0, need = 0;
  if (art === 'schatz') {
    const n = stufe ? 3 : 2, nah = CITIES.filter(c => c.id !== HOME && RAETSEL[c.id] && G.dist(HOME, c.id) < reich * .9).map(c => c.id), w: string[] = []; if (nah.length < n + 2) return null;
    while (w.length < n) { const von = w.at(-1) ?? HOME, f = nah.filter(c => !w.includes(c) && G.dist(von, c) < Math.min(reich * .9, 3500)); if (!f.length) return null; const c = greif(g, f); need = Math.max(need, G.dist(von, c), G.dist(HOME, c)); weg += G.dist(von, c); w.push(c); } o.orte = w;
  } else if (art === 'runde') {
    const n = Math.min(5, 3 + stufe), nah = CITIES.filter(c => c.id !== HOME && G.dist(HOME, c.id) < Math.min(reich * .9, 2600)).map(c => c.id); if (nah.length < n) return null;
    for (let i = 0; i < 60 && !o.orte; i++) { const f = [...nah], w: string[] = []; while (w.length < n) w.push(f.splice(Math.floor(wurf(g) * f.length), 1)[0]); const alle = [HOME, ...w], max = Math.max(...alle.flatMap(a => alle.map(b => a === b ? 0 : G.dist(a, b)))), R = reihen(w).map(rundeKm); if (max > reich * .95 || Math.max(...R) < Math.min(...R) * 1.12) continue; o.orte = w; need = max; }
    if (!o.orte) return null; if (stufe) o.eil = greif(g, o.orte); o.opt = weg = besteRunde(o.orte, o.eil);
  } else {
    const nah = CITIES.filter(c => { const d = G.dist(HOME, c.id); return d > 100 && d < Math.min(reich * .75, 1100 + stufe * 700); }); if (!nah.length) return null; const c = greif(g, nah).id, d = need = G.dist(HOME, c), a = ort(HOME), b = ort(c); weg = d * 2; stops = art === 'hoheit' ? [HOME, c] : [HOME, c, HOME];
    if (art === 'film') { o.r = G.clamp(d * (.11 - stufe * .012), 16, 80); const s = wurf(g) < .5 ? 1 : -1, n = [...MOTIVE]; o.motive = [.3, .52, .74].map((t, i) => ({ name: n.splice(Math.floor(wurf(g) * n.length), 1)[0], p: neben(a, b, t, s * (i % 2 ? -1 : 1) * d * (.15 + wurf(g) * .1)) })); }
    if (art === 'ballon') o.r = G.clamp(d * (.1 - stufe * .012), 14, 60); if (art === 'sturm') o.r = G.clamp(d * (.26 - stufe * .025), 45, 240);
  }
  const c: Charter = { id: g.nid++, kind: 'auftrag', title: titel, text, stops, needKm: need, pay: Math.round((3000 + weg * 8 + S.mass(g) * .35) * (.9 + wurf(g) * .3) * (1 + .2 * stufe) / 100) * 100, rep: 1, until: g.hour + 24 * 45, ship: null, step: 0, minT: 0, sonder: o }; g.charters.push(c); return c;
}
/** Der Professor fragt nur, wenn es rund um die Heimat auch Gewitter gibt */
export const gewitterzeit = (g: Game) => { const [lon, lat] = ort(HOME); return gewittertage(lon, lat, g.hour) >= 1; };
export function sonderTag(g: Game) {
  const h = stand(g); if (g.hour < h.ab || g.stats.trips < 3 || g.charters.filter(c => c.sonder && c.ship == null).length > 1) return; if (!h.nr++) h.seed ^= Math.imul(g.seed, 104729);
  h.ab = g.hour + 24 * Math.round(10 + wurf(g) * 14); const frei = ARTEN.filter(a => a !== h.letzte && !g.charters.some(c => c.sonder?.art === a) && (a !== 'sturm' || gewitterzeit(g)));
  while (frei.length) { const a = frei.splice(Math.floor(wurf(g) * frei.length), 1)[0], c = sonderauftrag(g, a); if (!c) continue; h.letzte = a; G.note(g, `${KUNDEN[a].name} hat einen Auftrag für dich: „${c.title}“.`, 'gut'); return; }
}

// ---------- Ablauf ----------
/** Ein Schiff ist zugeteilt, der Auftrag beginnt von vorn */
export function zusage(c: Charter) { const o = c.sonder!; for (const k of ['ballon', 'gefangen', 'mitte', 'weit', 'sturm', 'mess', 'soll', 'ziel', 'spiel', 'hinweis', 'seit', 'x'] as const) delete o[k]; o.motive?.forEach(m => delete m.da); if (wahlArt(o)) { c.stops = [HOME]; o.folge = []; o.besucht = []; o.fehler = 0; } }
/** Stunden für eine Strecke ohne Wind, mit den Nachtpausen der frühen Jahre */
function stunden(g: Game, s: Ship, weg: number) { const v = Math.max(12, Karte.tempo(g, s)), nacht = G.has(g, 'nacht'); let x = 0, h = 0; while (x < weg && h < 900) { h++; const u = (g.hour + h) % 24; if (nacht || (u >= 5 && u < 21)) x += v; } return h; }
/** Das Schiff verlässt gerade einen Hafen */
export function abfahrt(g: Game, s: Ship, c: Charter) {
  const o = c.sonder!; o.x = 0; delete o.seit; if (c.step !== 1) return; const a = ort(s.from), b = ort(s.to), d = s.km;
  if (o.art === 'ballon') { o.ballon = neben(a, b, .68, (wurf(g) < .5 ? 1 : -1) * d * (.2 + wurf(g) * .08)); o.mitte = neben(a, b, .5, 0); o.weit = d * .5; }
  if (o.art === 'sturm') { const r = G.clamp(d * .18, 40, 200), h = stunden(g, s, d / 2), p = neben(a, b, .5, (wurf(g) < .5 ? 1 : -1) * (r + o.r * 1.3)), ost = 7 + wurf(g) * 5; o.mess = 0; o.soll = Math.max(3, Math.round(o.r * 1.8 / Math.max(12, Karte.tempo(g, s)))); o.sturm = g.nid++; g.storms.push({ id: o.sturm, lat: p[1], lon: p[0] - ost * h / 111.2 / Math.cos(p[1] * grad), r, power: .55 + o.stufe * .12, ...G.sturmZug(p[1], ost, 0), born: g.hour - 24, until: g.hour + 24 * 8, mess: true }); }
  if (o.art === 'hoheit') { const gerade = Karte.fahrzeit(g, s); let z = Math.max(gerade + 3, stunden(g, s, d * 1.4)); while (!G.has(g, 'nacht') && ((g.hour + z) % 24 < 6 || (g.hour + z) % 24 > 20)) z++; o.ziel = g.hour + z; o.spiel = z - gerade; }
}
const imRing = (st: G.Storm, p: P, h: number, r: number, lon = st.lon, lat = st.lat) => { const d = km(p, [lon, lat]), R = st.r * G.stormLife(st, h); return d >= R && d < R + r; };
/** Jede Stunde: Ballon treibt, Motive und Messungen zählen */
export function sonderStunde(g: Game) {
  for (const c of g.charters) {
    const o = c.sonder; if (!o || c.ship == null) continue; if (o.ballon && !o.gefangen) o.ballon = ballonWeiter(o, o.ballon, g.hour); const s = schiffVon(g, c); if (!s || s.status !== 'fahrt' || !c.step || s.to !== c.stops[c.step]) continue;
    if (o.art === 'sturm') { const st = g.storms.find(x => x.id === o.sturm); if (st && imRing(st, G.pos(s), g.hour, o.r)) { o.mess = (o.mess ?? 0) + 1; if (o.mess === o.soll) { G.note(g, 'Der Professor klappt sein Heft zu: genug gemessen.', 'gut'); S.pop(g, G.pos(s), 'Alles gemessen', 'gold'); } } continue; }
    abfahren(g, s, c);
  }
}
/** Das seit der letzten Stunde gefahrene Stück: Motive und Ballon */
function abfahren(g: Game, s: Ship, c: Charter) {
    const o = c.sonder!; if (!o.motive && !o.ballon) return; const w = Karte.weg(s), von = Math.min(o.x ?? 0, s.done); o.x = s.done;
    for (let x = von; ; x = Math.min(s.done, x + 6)) { const p = Karte.punkt(w, x); for (const m of o.motive ?? []) if (!m.da && km(p, m.p) < o.r) { m.da = true; S.pop(g, m.p, 'Im Kasten!', 'gold'); G.note(g, `${m.name}: Die Kamera läuft. ${o.motive!.filter(q => q.da).length} von ${o.motive!.length} Motiven sind im Kasten.`, 'gut'); } if (o.ballon && !o.gefangen && km(p, o.ballon) < o.r) { o.gefangen = c.step; S.pop(g, o.ballon, 'Gefangen!', 'gold'); G.note(g, `Die ${s.design.name} hat den Ballon am Haken.`, 'gut'); } if (x >= s.done) break; }
}
/** Bei der Ankunft zählt auch das letzte Stück bis zum Hafen, beim Ballon ist es dafür zu spät */
export function ankunft(g: Game, s: Ship, c: Charter) { if (c.sonder!.motive && c.step && s.to === c.stops[c.step]) { s.done = s.km; abfahren(g, s, c); } }
const RICHTUNG = ['Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten'];
const richtung = (a: string, b: string) => { const A = city(a), B = city(b), d = (B.lon - A.lon) * grad, y = Math.sin(d) * Math.cos(B.lat * grad), x = Math.cos(A.lat * grad) * Math.sin(B.lat * grad) - Math.sin(A.lat * grad) * Math.cos(B.lat * grad) * Math.cos(d); return RICHTUNG[(Math.round(Math.atan2(y, x) / (Math.PI / 4)) + 8) % 8]; };
/** Gelöste Zettel der Schatzsuche */
export const geloest = (o: Sonder) => { let n = 0; for (const c of o.besucht ?? []) if (c === o.orte?.[n]) n++; return n; };
/** Nach dem letzten geplanten Halt: Geht es noch weiter? */
export function weiter(g: Game, s: Ship, c: Charter): boolean {
  const o = c.sonder!; if (!wahlArt(o)) return false; if (c.stops.length > 1) { if (o.art === 'runde' && s.at === HOME && o.besucht!.length === o.orte!.length) return false; const n = geloest(o); o.besucht!.push(s.at);
    if (o.art === 'schatz') { if (geloest(o) > n) { delete o.hinweis; if (n + 1 === o.orte!.length) return false; G.note(g, `Richtig, ${city(s.at).name}! Hier liegt der nächste Zettel.`, 'gut'); S.pop(g, ort(s.at), 'Gefunden!', 'gold'); } else { const z = o.orte![n]; o.fehler!++; o.hinweis = `In ${city(s.at).name} war nichts. Ein Kutscher zeigt nach ${richtung(s.at, z)}, etwa ${de(Math.round(G.dist(s.at, z) / 50) * 50 || 50)} km.`; G.note(g, o.hinweis, 'schlecht'); } } }
  o.seit = g.hour; return true;
}
/** Kann dieser Ort jetzt gewählt werden? */
export function waehlbar(g: Game, c: Charter, id: string): boolean {
  const o = c.sonder, s = schiffVon(g, c); if (!o || !s || !wahlArt(o)) return false; if (o.art === 'runde') return o.orte!.includes(id) && !o.besucht!.includes(id) && !(c.step < c.stops.length && c.stops[c.step] === id);
  // Die gemeinte Stadt steht immer zur Wahl, auch wenn ein Irrtum das Schiff weit weggeführt hat
  const von = frageOrt(c, s); return nimmtAntwort(c) && id !== von && id !== HOME && !o.besucht!.includes(id) && (G.dist(von, id) <= G.shipSpecs(s).range || id === o.orte![geloest(o)]);
}
/** Von hier aus geht es nach der Antwort weiter. Vor dem ersten Zettel ist das die Heimat, auch wenn das Schiff noch anderswo ist */
export const frageOrt = (c: Charter, s: Ship) => c.step ? s.at : HOME;
/** Der Zettel lässt sich jetzt beantworten: von der Zusage bis zum ersten Ablegen und danach in jedem Hafen */
export const nimmtAntwort = (c: Charter) => c.sonder?.art === 'schatz' && c.ship != null && (!c.step || c.sonder.seit !== undefined);
/** Schickt das Schiff als Nächstes an diesen Ort. Bei der Postrunde rückt er an die erste Stelle */
export function schicken(g: Game, c: Charter, id: string): string | null { if (!waehlbar(g, c, id)) return 'Dieser Ort steht gerade nicht zur Wahl.'; const o = c.sonder!; o.folge = o.art === 'schatz' ? [id] : [id, ...o.folge!.filter(x => x !== id)]; return null; }
/** Was ein Zug mit der Maus bedeutet, wenn das Schiff auf einen Ort geschickt wird. null: Es wird ein gewöhnlicher Kurs gezogen */
export function haltPlan(g: Game, s: Ship, id: string | null): Karte.Plan | null {
  const c = g.charters.find(x => x.id === s.charter), o = c?.sonder; if (!c || !o) return null; const dock = s.status === 'dock', p: Karte.Plan = { bahn: [], km: 0, mehr: 0, zeit: 0, dz: 0, sturm: 0, sturmAlt: 0, ausflug: false };
  if (!wahlArt(o)) return dock ? { ...p, fehler: `Die ${s.design.name} ist noch nicht unterwegs. Nach dem Ablegen kannst du sie ziehen.` } : null;
  if (id && waehlbar(g, c, id)) { const von = dock ? s.at : s.to; return { ...p, bahn: [dock ? ort(von) : G.pos(s), ort(id)], km: G.dist(von, id), name: `Nach ${city(id).name}`, halt: id }; } if (!dock) return null;
  if (o.art === 'runde') return { ...p, fehler: 'Zieh das Schiff auf eines der Fähnchen.' }; const von = frageOrt(c, s);
  return { ...p, fehler: !id || id === von ? 'Zieh das Schiff auf die Stadt, die der Zettel meint.' : id === HOME || o.besucht!.includes(id) ? `${city(id).name} ist nicht gemeint.` : `Bis ${city(id).name} reicht der Kraftstoff nicht. Dort kann es nicht sein.` };
}
/** Wohin es als Nächstes geht und wann das Schiff ablegt */
export function naechsterHalt(g: Game, c: Charter): string {
  const s = schiffVon(g, c), n = c.sonder?.folge?.[0]; if (!s || !n || s.status === 'fahrt') return ''; const h = (g.hour + s.wait) % 24;
  return `Nächster Halt: ${city(n).name}. Die ${s.design.name} legt ${beschaedigt(s) ? 'nach der Reparatur' : G.has(g, 'nacht') || h >= 4 && h < 13 ? s.wait > 2 ? `in ${s.wait} Stunden` : 'gleich' : 'am Morgen'} ab.`;
}
/** Auf dieser Teilstrecke lohnt es sich, den Kurs selbst zu ziehen */
export const kursGefragt = (g: Game, c: Charter) => { const o = c.sonder!; return !wahlArt(o) && c.step > 0 && (o.art === 'hoheit' || (o.art === 'ballon' ? !o.gefangen : sterne(g, c) < 3)); };
/** Das Schiff liegt im Hafen und wartet auf den nächsten Ort */
export const brauchtWahl = (c: Charter) => { const o = c.sonder; return !!o && c.ship != null && wahlArt(o) && o.seit !== undefined && !o.folge!.length && c.step >= c.stops.length && (o.art === 'schatz' || o.besucht!.length < o.orte!.length); };
/** Wählt den nächsten Halt. Bei der Postrunde entsteht so die Reihenfolge, noch einmal antippen nimmt den Ort heraus */
export function waehlen(g: Game, c: Charter, id: string): string | null {
  if (!waehlbar(g, c, id)) return 'Dieser Ort steht gerade nicht zur Wahl.'; const o = c.sonder!; if (o.art === 'schatz') o.folge = [id]; else o.folge = o.folge!.includes(id) ? o.folge!.filter(x => x !== id) : [...o.folge!, id]; return null;
}
/** Im Hafen ohne nächsten Halt: Wahl einlösen, heimfahren oder warten. Nach ein paar Tagen entscheidet der Kapitän */
export function halt(g: Game, s: Ship, c: Charter): boolean {
  const o = c.sonder!, offen = o.orte!.filter(x => !o.besucht!.includes(x)); if (o.art === 'runde' && !offen.length) { c.stops.push(HOME); return true; }
  let n = o.folge!.shift(); if (!n && g.hour - (o.seit ??= g.hour) > (o.art === 'runde' ? 48 : 96)) { if (o.art === 'runde') n = offen.sort((a, b) => G.dist(s.at, a) - G.dist(s.at, b))[0]; else { n = o.orte![geloest(o)]; o.fehler!++; } G.note(g, `${s.captain.name} wartet nicht länger und nimmt Kurs auf ${city(n).name}.`); }
  if (!n) return false; c.stops.push(n); return true;
}

// ---------- Wertung ----------
const messSterne = (n: number, soll = 1) => { const q = n / Math.max(1, soll); return q >= 1 ? 3 : q >= .6 ? 2 : q >= .25 ? 1 : 0; };
/** Sterne nach heutigem Stand. ankunft: angenommene Stunde der Ankunft beim Hofmarschall */
export function sterne(g: Game, c: Charter, ankunft = g.hour): number {
  const o = c.sonder!;
  switch (o.art) {
    case 'film': return o.motive!.filter(m => m.da).length;
    case 'ballon': return o.gefangen ? o.gefangen === 1 ? 3 : 2 : 0;
    case 'sturm': return messSterne(o.mess ?? 0, o.soll);
    case 'hoheit': { if (o.ziel === undefined) return 0; const d = Math.abs(ankunft - o.ziel), [a, b, e] = spielraum(o); return d <= a ? 3 : d <= b ? 2 : d < e ? 1 : 0; }
    case 'schatz': return Math.max(1, 3 - (o.fehler ?? 0));
    case 'runde': { const q = rundeKm(o.besucht!) / Math.max(1, o.opt ?? 1); return Math.max(1, (q < 1.02 ? 3 : q < 1.15 ? 2 : 1) - (o.eil && o.besucht!.indexOf(o.eil) > 1 ? 1 : 0)); }
  }
}
const URTEIL: Record<SonderArt, [string, string, string, string]> = {
  film: ['Auf dem Film ist nur grauer Himmel.', 'Eine Einstellung ist gelungen, der Rest ist grauer Himmel.', 'Zwei schöne Bilder. Über das dritte schweigt Frau Morgenstern.', 'Alle drei Motive im Kasten! Frau Morgenstern küsst den Kapitän.'], ballon: ['Der Ballon ist auf und davon. Der Direktor weint in seinen Zylinder.', '', 'Spät, aber heil: Der Ballon hängt wieder am Zirkuszelt.', 'Schon auf dem Hinweg eingefangen. Der Direktor spendiert Freikarten.'],
  sturm: ['Das Messheft ist leer geblieben.', 'Ein paar Werte, mehr als nichts.', 'Eine ordentliche Messreihe. Der Professor nickt.', 'Das Messheft ist voll, und die Gelehrten staunen.'], hoheit: ['Der Empfang fiel aus. Der Hofmarschall liegt im Bett.', 'Der Teppich war schon halb aufgerollt.', 'Fast pünktlich. Die Kapelle hat eine Strophe mehr gespielt.', 'Auf den Glockenschlag! Der Hofmarschall lächelt zum ersten Mal seit Jahren.'],
  schatz: ['', 'Gefunden, auf großen Umwegen. In der Kiste liegt eine Taschenuhr.', 'Gefunden! In der Kiste liegen Briefe und ein paar Goldstücke.', 'Kein einziger Irrweg! Die Kiste ist so schwer, dass zwei Mann sie tragen.'], runde: ['', 'Alles zugestellt. Der Postrat schüttelt seine Stoppuhr.', 'Eine gute Runde. Es ging noch ein wenig kürzer.', 'Der kürzeste Weg! Der Postrat steckt die Stoppuhr ein.'],
};
export function sonderFertig(g: Game, s: Ship, c: Charter) {
  const o = c.sonder!, h = stand(g), k = KUNDEN[o.art], n = sterne(g, c), geld = Math.round(lohn(c, n) * (D.pol(g, 'entdecker') ? 1.4 : 1)), ruf = [-.5, .5, 1.5, 3][n] * (o.kuehn && n !== 1 ? 1.5 : 1), alt = h.kunden[o.art] ?? 0, neu = alt + n;
  if (geld) G.pay(g, 'praemien', geld); G.addRep(g, ruf); G.erfahrung(g, 5 + n * 8); D.learn(g, s.captain, .5 + n * .6); s.earned += geld; s.charter = null; g.charters = g.charters.filter(x => x !== c); if (n) { S.zaehle(g, 'auftrag'); S.zaehle(g, 'sterne', n); } h.kunden[o.art] = neu;
  let text = URTEIL[o.art][n]; if (Math.floor(neu / 9) > Math.floor(alt / 9)) { S.lohnSchub(g, k.lohn.name, k.lohn.text, k.lohn.eff); text += ` ${k.name} ist jetzt Stammkundschaft. Ein Jahr lang: ${k.lohn.text}`; }
  h.fertig.push({ titel: c.title, text, sterne: n, geld, ruf, bild: k.bild }); if (h.fertig.length > 3) h.fertig.shift(); if (geld) S.pop(g, G.pos(s), `+${de(geld)} M`, n === 3 ? 'gold' : 'gut'); G.note(g, `„${c.title}“: ${n === 1 ? 'ein Stern' : `${n || 'keine'} Sterne`}. ${text}`, n > 1 ? 'gut' : n ? 'info' : 'schlecht');
}

// ---------- Anzeige ----------
export const uhr = (h: number) => `${new Date(G.START + h * 3600e3).toLocaleDateString('de-DE', { weekday: 'long', timeZone: 'UTC' })} ${(h % 24 + 24) % 24} Uhr`;
/** Ein Satz zum Verlauf */
export function lageText(g: Game, c: Charter): string {
  const o = c.sonder!, s = schiffVon(g, c); if (!s) return ''; const halt = naechsterHalt(g, c), dann = o.folge?.[0]; if (!c.step) return halt && s.at === HOME ? halt : s.at === HOME && s.status !== 'fahrt' ? `Die ${s.design.name} macht sich bereit.` : `Die ${s.design.name} kommt erst nach Friedrichshafen.${dann ? ` Danach geht es nach ${city(dann).name}.` : ''}`;
  switch (o.art) {
    case 'film': return `${o.motive!.filter(m => m.da).length} von ${o.motive!.length} Motiven im Kasten.`; case 'ballon': return o.gefangen ? 'Der Ballon ist am Haken. Jetzt nach Hause.' : c.step > 1 ? 'Der Ballon treibt noch. Auf dem Rückweg ist die letzte Gelegenheit.' : 'Der Ballon treibt mit dem Wind.';
    case 'sturm': return `${Math.min(o.mess ?? 0, o.soll ?? 0)} von ${o.soll ?? '?'} Stunden gemessen.`; case 'hoheit': return o.ziel === undefined ? '' : `Der Empfang ist ${uhr(o.ziel)}.`;
    case 'schatz': return s.status === 'fahrt' ? `Unterwegs nach ${city(s.to).name}.`  : halt || `Zettel ${geloest(o) + 1} von ${o.orte!.length}. Das Schiff liegt in ${city(s.at).name}.`; case 'runde': return `${o.besucht!.length} von ${o.orte!.length} Orten beliefert.${halt && ` ${halt}`}`;
  }
}
export const zettel = (o: Sonder) => RAETSEL[o.orte![Math.min(geloest(o), o.orte!.length - 1)]];
export interface Marke { id: string; p: P; name: string; art: SonderArt; /** Umkreis in km */ r?: number; /** Innenrand des Rings */ innen?: number; zahl?: string; eilig?: boolean }
/** Was auf der Karte zu den laufenden Aufträgen gehört */
export function sonderMarken(g: Game): Marke[] {
  return laufend(g).flatMap((c): Marke[] => { const o = c.sonder!, id = `s${c.id}:`, m = { art: o.art };
    if (o.motive) return o.motive.filter(q => !q.da).map((q): Marke => ({ ...m, id: id + o.motive!.indexOf(q), p: q.p, name: q.name, r: o.r })); if (o.ballon && !o.gefangen) return [{ ...m, id: id + 'b', p: o.ballon, name: 'Ausreißer', r: o.r }];
    if (o.art === 'sturm') { const st = g.storms.find(x => x.id === o.sturm); return st && (o.mess ?? 0) < (o.soll ?? 0) ? [{ ...m, id: id + 'r', p: [st.lon, st.lat], name: `${o.mess} von ${o.soll} Stunden`, innen: st.r * G.stormLife(st, g.hour), r: st.r * G.stormLife(st, g.hour) + o.r }] : []; }
    if (o.art === 'hoheit' && o.ziel !== undefined && c.step) return [{ ...m, id: id + 'h', p: ort(c.stops[1]), name: `Empfang ${uhr(o.ziel)}` }];
    if (o.art === 'runde') return o.orte!.filter(x => !o.besucht!.includes(x)).map((x): Marke => { const i = o.folge!.indexOf(x), faehrt = c.stops[c.step] === x; return { ...m, id: id + x, p: ort(x), name: city(x).name, zahl: faehrt ? '→' : i < 0 ? '' : String(i + 1 + o.besucht!.length + (c.step < c.stops.length && c.step ? 1 : 0)), eilig: x === o.eil }; }); return []; });
}
/** Festes Ziel hinter einer Marke, auf das ein gezogener Kurs einrastet */
export function markePunkt(g: Game, id: string): P | null { const [c, i] = id.slice(1).split(':'); return g.charters.find(x => x.id === +c)?.sonder?.motive?.[+i]?.p ?? null; }
/** So viele Punkte darf der gezogene Kurs haben. Für eine Ankunftszeit reicht einer */
export const BIEGUNGEN: Partial<Record<SonderArt, number>> = { hoheit: 1, ballon: 1, sturm: 3, film: 4 };
/** Grenzen der Pünktlichkeit in Stunden für drei, zwei und einen Stern */
export const spielraum = (o: Sonder): [number, number, number] => { const z = o.spiel ?? 3; return [Math.max(1, z * .15), Math.max(2, z * .4), z * .85]; };
/** Was ein Kurs für den Auftrag bringt. d: Stunden zu spät, negativ zu früh. auf: Motive, die der Kurs trifft. spur: Weg des Ballons bis zur Begegnung */
export interface Urteil { text: string; gut: boolean; sterne: number; zusatz?: string; d?: number; auf?: string[]; spur?: P[] }
/** Beobachtet eine Fahrt in Gedanken und sagt, was sie für den Auftrag bringt */
export function pruefer(g: Game, s: Ship): { je: (p: P, h: number, an: boolean) => void; urteil: (h: number) => Urteil | null } | null {
  const c = g.charters.find(x => x.id === s.charter), o = c?.sonder; if (!c || !o || !c.step || s.to !== c.stops[c.step]) return null;
  if (o.motive) { const da = new Set(o.motive.filter(m => m.da)), n = o.motive.length; let alt: P | null = null; return { je: p => { for (const m of o.motive!) if (!da.has(m) && [p, ...(alt ? [.25, .5, .75].map(t => geoInterpolate(alt!, p)(t) as P) : [])].some(q => km(q, m.p) < o.r)) da.add(m); alt = p; }, urteil: () => ({ text: `${da.size} von ${n} Motiven`, gut: da.size > o.motive!.filter(m => m.da).length, sterne: da.size, auf: [...da].map(m => m.name) }) }; }
  if (o.ballon && !o.gefangen) { let b = o.ballon, nah = 1e9, n = 1; const spur: P[] = [b]; return { je: (p, h, an) => { if (an) return; b = ballonWeiter(o, b, g.hour + h); spur.push(b); const d = km(p, b); if (d < nah) { nah = d; n = spur.length; } }, urteil: () => ({ ...(nah < o.r ? { text: 'Fängt den Ballon ein', gut: true, sterne: c.step === 1 ? 3 : 2 } : { text: `Verfehlt den Ballon um ${de(nah - o.r + 1)} km`, gut: false, sterne: 0 }), spur: spur.slice(0, n) }) }; }
  if (o.art === 'sturm') { const st = g.storms.find(x => x.id === o.sturm); let n = o.mess ?? 0; return st ? { je: (p, h, an) => { if (!an && imRing(st, p, g.hour + h, o.r, st.lon + st.vx / 6 * h, st.lat + st.vy / 6 * h)) n++; }, urteil: () => ({ text: `${Math.min(n, o.soll ?? n)} von ${o.soll} Messstunden`, gut: n > (o.mess ?? 0), sterne: messSterne(n, o.soll) }) } : null; }
  if (o.art === 'hoheit' && o.ziel !== undefined) return { je: () => {}, urteil: h => { const d = Math.round(g.hour + h - o.ziel!), n = sterne(g, c, o.ziel! + d); return { d, sterne: n, zusatz: `Ankunft ${uhr(g.hour + h)}`, text: d ? `${Math.abs(d)} ${Math.abs(d) === 1 ? 'Stunde' : 'Stunden'} ${d < 0 ? 'zu früh' : 'zu spät'}` : 'Genau pünktlich', gut: n === 3 }; } };
  return null;
}
