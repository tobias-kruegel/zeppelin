// Karten für Sonderaufträge: Angebot in der Reederei und Begleitung auf der Landkarte
import * as G from '../sim/game';
import type { Charter, Game } from '../sim/game';
import { HOME, city } from '../sim/data';
import { KUNDEN, frageOrt, lageText, lohn, nimmtAntwort, rundeKm, schiffVon, spielraum, stufeVon, uhr, waehlbar, wahlArt, zettel, type Sonder, type Urteil } from '../sim/sonder';
import { aussicht } from '../sim/karte';
import { img } from './bilder';
import { de, esc, mark } from './fmt';
export const sternZeile = (n: number, von = 3) => `<span class="sterne" role="img" aria-label="${n} von ${von} Sternen">${Array.from({ length: von }, (_, i) => `<svg class="${i < n ? 'an' : ''}" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.500l2.600 5.600 6.100.700-4.500 4.200 1.200 6-5.400-3-5.400 3 1.200-6L1.300 7.800l6.100-.700z"/></svg>`).join('')}</span>`;
const kurz = (o: Sonder, c: Charter) => o.art === 'schatz' ? `${o.orte!.length} Zettel, Ziel unbekannt` : o.art === 'runde' ? o.orte!.map(x => city(x).name).join(', ') : `${city(c.stops[1]).name}${o.art === 'hoheit' ? '' : ' und zurück'}`;
/** Karte auf der Seite „Aufträge“ */
export function sonderAngebot(g: Game, c: Charter, knopf: string) {
  const o = c.sonder!, k = KUNDEN[o.art], s = schiffVon(g, c), bild = o.art === 'schatz' || o.art === 'runde' ? k.bild : 'ort_' + c.stops[1];
  return `<div class="card pic sonder" data-key="c${c.id}">${img(bild)}<div class="row sb"><h2>${esc(c.title)}</h2><span class="tag">${['Neue Kundschaft', 'Kennt dich', 'Schätzt dich', 'Stammkundschaft'][stufeVon(g, o.art)]}</span></div><p class="soft sm">${k.name}</p><p class="sm">${c.text}</p><p class="sm regel">${k.regel}</p><p class="soft sm">${kurz(o, c)}. Reichweite ab ${de(c.needKm)} km${s ? '' : `, noch ${Math.max(0, Math.ceil((c.until - g.hour) / 24))} Tage offen`}</p>
<p class="staffel">${(o.art === 'ballon' ? [2, 3] : [1, 2, 3]).map(n => `<span>${sternZeile(n, n)} ${mark(lohn(c, n))}</span>`).join('')}</p>${s ? `<p class="good sm">${lageText(g, c)}</p><div class="row"><button class="small" data-act="sonder" data-id="${c.id}">Auf der Karte zeigen</button>${knopf}</div>` : `<button class="small" data-act="sonder-kuehn" data-id="${c.id}" aria-pressed="${!!o.kuehn}" title="Drei Sterne bringen fast das Doppelte, weniger bringt kaum etwas.">${o.kuehn ? 'Alles auf drei Sterne gesetzt' : 'Alles auf drei Sterne setzen'}</button>${knopf}`}</div>`;
}
/** Skala der Ankunft: In der Mitte der Empfang, der Zeiger zeigt, wann das Schiff auf diesem Kurs da wäre */
function skala(g: Game, o: Sonder, u: Urteil) {
  const [a, b, e] = spielraum(o), R = Math.max(5, e * 1.35), pos = (h: number) => (50 + Math.max(-1, Math.min(1, h / R)) * 50).toFixed(1), zone = (h: number, k: string) => `<i class="${k}" style="left:${pos(-h)}%;right:${pos(-h)}%"></i>`, x = Number(pos(u.d!));
  return `<div class="ankunft ${u.gut ? 'gut' : ''}" role="img" aria-label="${esc(u.text)}"><div class="skala">${zone(e, 'z1')}${zone(b, 'z2')}${zone(a, 'z3')}<b class="zeiger" style="left:${Math.max(3, Math.min(97, x))}%"></b></div><div class="enden"><span>zu früh</span><span class="mitte">Empfang ${uhr(o.ziel!)}</span><span>zu spät</span></div></div>`;
}
/** Was der Kurs gerade bringt und was jetzt zu tun ist. Beim Ziehen zählt der Kurs unter dem Finger */
function kursLage(g: Game, c: Charter, s: G.Ship, u: Urteil) {
  const o = c.sonder!, kopf = `<div class="urteil ${u.gut || u.sterne === 3 ? 'gut' : ''}"><b>${esc(u.text)}</b>${sternZeile(u.sterne)}</div>`; let was = '';
  if (o.art === 'hoheit') was = u.gut ? 'So passt es. Der Kapitän hält diesen Kurs.' : u.d! < 0 ? `${s.via ? 'Zieh den Griff auf der Karte noch weiter zur Seite.' : 'Zieh den gelben Griff auf der Karte zur Seite.'} Ein längerer Weg dauert länger.` : s.via ? 'Schieb den Griff wieder näher an den geraden Weg.' : 'Schneller geht es auf dieser Strecke nicht.';
  else if (o.art === 'film') was = u.sterne === 3 ? 'So kommen alle drei Motive auf den Film.' : 'Zieh den Weg an den Griffen durch die Kreise. Jeder Griff biegt nur sein Stück.';
  else if (o.art === 'ballon') was = u.gut ? 'So treffen sich die beiden. Der Kapitän hält diesen Kurs.' : 'Die helle Punktlinie zeigt, wohin der Ballon treibt. Zieh den Griff an ihr Ende.';
  else was = u.sterne === 3 ? 'So wird das Messheft voll. Der Kapitän hält diesen Kurs.' : 'Zieh den Weg an den Griffen durch den hellen Ring, aber nicht in das Gewitter hinein.';
  const motive = o.motive && `<div class="chips">${o.motive.map(m => m.da ? `<i class="gut">${m.name} im Kasten</i>` : u.auf?.includes(m.name) ? `<i class="auf">${m.name} auf dem Weg</i>` : `<i class="offen">${m.name}</i>`).join('')}</div>`;
  return `${kopf}${o.art === 'hoheit' ? skala(g, o, u) + `<p><b>${u.zusatz}</b></p>` : ''}${motive ?? ''}<p>${was}</p>`;
}
/** Karte links auf der Landkarte. lenkt: Urteil über den Kurs unter dem Finger, solange jemand zieht */
export function sonderKarte(g: Game, c: Charter, wahl: string | null, ring = '', zieht: Urteil | null = null) {
  const o = c.sonder!, k = KUNDEN[o.art], s = schiffVon(g, c); if (!s) return ''; let mitte = `<p class="soft">${k.regel}</p>`;
  if (o.art === 'schatz') {
    const frage = nimmtAntwort(c), ok = frage && wahl && waehlbar(g, c, wahl); mitte = `<blockquote>„${zettel(o)}“</blockquote>${o.hinweis ? `<p>${esc(o.hinweis)}</p>` : ''}${frage ? ok ? `<button class="main" data-act="sonder-ort" data-id="${c.id}:${wahl}">Nach ${city(wahl).name} fahren, ${de(G.dist(frageOrt(c, s), wahl))} km</button>` : `<p class="soft">${o.folge!.length ? 'Bis zum Ablegen kannst du dich noch umentscheiden.' : 'Welche Stadt ist gemeint? Tippe sie auf der Karte an oder zieh das Schiff dorthin.'}</p>` : ''}`;
  } else if (o.art === 'runde') {
    const jetzt = c.step < c.stops.length && c.stops[c.step] !== HOME ? [c.stops[c.step]] : [], plan = [...o.besucht!, ...jetzt, ...o.folge!], ganz = plan.length === o.orte!.length;
    mitte = `<p class="soft">Tippe die Fähnchen in der Reihenfolge an, in der das Schiff fahren soll, oder zieh das Schiff auf den nächsten Ort. Noch einmal antippen nimmt einen Ort heraus.</p><div class="chips">${plan.map((x, i) => `<i class="${i < o.besucht!.length ? 'gut' : ''}">${i + 1}. ${city(x).name}</i>`).join('')}${o.orte!.filter(x => !plan.includes(x)).map(x => `<i class="offen">${city(x).name}</i>`).join('')}</div>${ganz ? `<p>Ganze Runde: ${de(rundeKm(plan))} km.</p>` : ''}${o.eil ? `<p>Der Eilbrief nach ${city(o.eil).name} muss beim ersten oder zweiten Halt ankommen.</p>` : ''}`;
  }
  const faehrt = !wahlArt(o) && s.status === 'fahrt' && c.step > 0, u = faehrt ? zieht ?? aussicht(g, s) : null; if (u) mitte = kursLage(g, c, s, u); const lage = u ? '' : lageText(g, c); return `<section class="karte rennkarte sonderkarte" data-key="so${c.id}"><div class="kopf">${img(k.bild)}<button class="rund-x" data-act="sonder-zu" aria-label="Schließen" title="Schließen">×</button><h2>${esc(c.title)}</h2></div>${ring ? `<div class="kurszeit">${ring}<b>Lass dir Zeit für den Kurs der ${esc(s.design.name)}. Das Spiel steht fast still.</b></div>` : ''}${lage ? `<p><b>${esc(lage)}</b></p>` : ''}${mitte}${wahlArt(o) || s.status !== 'fahrt' ? '' : `<div class="row">${ring ? '<button class="main" data-act="kurs-fertig">So fahren</button>' : ''}${u && s.via ? `<button data-act="kurs-gerade" data-id="${s.id}">Wieder geradeaus</button>` : ''}<button data-act="sonder" data-id="${c.id}">Ganze Strecke zeigen</button></div>`}</section>`;
}
