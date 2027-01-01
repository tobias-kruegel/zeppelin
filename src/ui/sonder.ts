// Karten für Sonderaufträge: Angebot in der Reederei und Begleitung auf der Landkarte
import * as G from '../sim/game';
import type { Charter, Game } from '../sim/game';
import { HOME, city } from '../sim/data';
import { KUNDEN, frageOrt, lageText, lohn, nimmtAntwort, rundeKm, schiffVon, stufeVon, waehlbar, wahlArt, zettel, type Sonder } from '../sim/sonder';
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
/** Karte links auf der Landkarte */
export function sonderKarte(g: Game, c: Charter, wahl: string | null, uhr = '') {
  const o = c.sonder!, k = KUNDEN[o.art], s = schiffVon(g, c); if (!s) return ''; let mitte = `<p class="soft">${k.regel}</p>`;
  if (o.art === 'schatz') {
    const frage = nimmtAntwort(c), ok = frage && wahl && waehlbar(g, c, wahl); mitte = `<blockquote>„${zettel(o)}“</blockquote>${o.hinweis ? `<p>${esc(o.hinweis)}</p>` : ''}${frage ? ok ? `<button class="main" data-act="sonder-ort" data-id="${c.id}:${wahl}">Nach ${city(wahl).name} fahren, ${de(G.dist(frageOrt(c, s), wahl))} km</button>` : `<p class="soft">${o.folge!.length ? 'Bis zum Ablegen kannst du dich noch umentscheiden.' : 'Welche Stadt ist gemeint? Tippe sie auf der Karte an oder zieh das Schiff dorthin.'}</p>` : ''}`;
  } else if (o.art === 'runde') {
    const jetzt = c.step < c.stops.length && c.stops[c.step] !== HOME ? [c.stops[c.step]] : [], plan = [...o.besucht!, ...jetzt, ...o.folge!], ganz = plan.length === o.orte!.length;
    mitte = `<p class="soft">Tippe die Fähnchen in der Reihenfolge an, in der das Schiff fahren soll, oder zieh das Schiff auf den nächsten Ort. Noch einmal antippen nimmt einen Ort heraus.</p><div class="chips">${plan.map((x, i) => `<i class="${i < o.besucht!.length ? 'gut' : ''}">${i + 1}. ${city(x).name}</i>`).join('')}${o.orte!.filter(x => !plan.includes(x)).map(x => `<i class="offen">${city(x).name}</i>`).join('')}</div>${ganz ? `<p>Ganze Runde: ${de(rundeKm(plan))} km.</p>` : ''}${o.eil ? `<p>Der Eilbrief nach ${city(o.eil).name} muss beim ersten oder zweiten Halt ankommen.</p>` : ''}`;
  }
  const lage = lageText(g, c); return `<section class="karte rennkarte sonderkarte" data-key="so${c.id}"><div class="kopf">${img(k.bild)}<button class="rund-x" data-act="sonder-zu" aria-label="Schließen" title="Schließen">×</button><h2>${esc(c.title)}</h2></div>${uhr ? `<div class="kurszeit">${uhr}<b>Die Zeit steht fast still. Zieh jetzt die ${esc(s.design.name)} auf deinen Kurs.</b></div>` : ''}${lage ? `<p><b>${esc(lage)}</b></p>` : ''}${mitte}${wahlArt(o) || s.status !== 'fahrt' ? '' : `<button data-act="sonder" data-id="${c.id}">Ganze Strecke zeigen</button>`}</section>`;
}
