// Seite „Märkte“: Überblick mit der Wirkung auf die Kasse, Rohstoffe nach Einsatzort und eigene Werke
import * as D from '../sim/depth';
import * as G from '../sim/game';
import { BEREICHE, ECON, GOODS, WERK_NACHLASS, WERK_STUFEN, WORKS, type Good, type Ware, type Work } from '../sim/extras';
import { tech } from '../sim/data';
import type { Game } from '../sim/game';
import { img } from './bilder';
import { de, mark as markText, t1 } from './fmt';
import { hoehe, offen, raster, tabs } from './teile';
import { z, type Zeichen } from './zeichen';
/** Zahl und Einheit bleiben in einer Zeile */
const fest = (t: string) => t.replace(/ /g, '\u00a0'), mark = (v: number) => fest(markText(v)), qty = (unit: string, n: number) => fest(unit.startsWith('1.000 ') ? `${de(Math.round(n * 1000))} ${unit.slice(6)}` : `${n >= 100 ? de(n) : t1(n)} ${unit}`);
/** Menge eines Rohstoffs, sehr kleine in Kilogramm */
export const menge = (id: Good, n: number) => { const o = D.ware(id); return o.unit === 't' && n < .1 ? fest(`${de(n * 1000)} kg`) : qty(o.unit, n); };
const plus = (v: number) => `<span class="${v > .5 ? 'good' : v < -.5 ? 'bad' : ''}">${v > .5 ? '+' : ''}${mark(v)}</span>`;
/** Preis in Worten: Teurer ist schlecht, billiger ist gut */
const lage = (x: number) => { const p = Math.round((x - 1) * 100); return Math.abs(p) < 3 ? '<span class="tag">üblicher Preis</span>' : `<span class="tag ${p < 0 ? 'g' : p > 10 ? 'r' : ''}">${Math.abs(p)} % ${p < 0 ? 'billiger' : 'teurer'} als üblich</span>`; };
function kurve(o: Ware, k: number[], x: number) {
  const v = [...k, x], W = 240, H = 34, lo = Math.min(.8, ...v) - .04, hi = Math.max(1.2, ...v) + .04, X = (i: number) => v.length < 2 ? W : i / (v.length - 1) * W, Y = (q: number) => H - (q - lo) / (hi - lo) * H, c = x < .97 ? 'var(--green)' : x > 1.1 ? 'var(--red)' : 'var(--ink)';
  return `<svg class="kurs" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${o.name}: Preis der letzten ${v.length} Wochen, jetzt ${Math.round(x * 100)} Prozent des Üblichen"><path d="M0 ${Y(1).toFixed(1)}H${W}" stroke="#ffffff59" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/><path d="M${v.map((q, i) => `${X(i).toFixed(1)} ${Y(q).toFixed(1)}`).join('L')}${v.length < 2 ? 'h0' : ''}" fill="none" stroke="${c}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
}
const kaufKnopf = (g: Game, o: Ware, n: number, haupt = false) => `<button class="small ${haupt ? 'main' : ''}" data-act="trade" data-id="${o.id}:${n}" ${g.cash < D.goodPrice(g, o.id) || D.stockValue(g) >= D.stockRoom(g) - 1 ? 'disabled' : ''}>${qty(o.unit, n)} kaufen<small>für ${mark(n * D.goodPrice(g, o.id))}</small></button>`;
const verkaufKnopf = (g: Game, o: Ware, n: number, st: number, wort = 'Verkaufen') => `<button class="small" data-act="trade" data-id="${o.id}:-${n}" ${st > .1 ? '' : 'disabled'}>${wort}<small>${st > .1 ? `für ${mark(Math.min(n, st) * D.goodPrice(g, o.id) * .95)}` : 'nichts da'}</small></button>`;

/** Wie weit der Vorrat reicht: Anteil am Schiff in der Halle oder Monate */
function reichweite(g: Game, o: Ware) {
  const st = g.x.stock[o.id], b = D.bedarf(g, o.id), bau = D.baustelle(g, o.id), monate = b > 0 ? st / b : 0;
  return bau > .05 ? `deckt ${Math.min(100, Math.round(st / bau * 100))} %` : b * D.goodPrice(g, o.id) < 1 ? '' : monate < 1 ? 'unter einem Monat' : monate < 1.5 ? 'ein Monat' : monate > 24 ? 'über zwei Jahre' : `${de(monate)} Monate`;
}
function warenKarte(g: Game, o: Ware) {
  const p = D.goodPrice(g, o.id), x = g.x.price[o.id], st = g.x.stock[o.id], b = D.bedarf(g, o.id), bau = D.baustelle(g, o.id), n = D.lot(g, o.id), ein = g.x.markt.ein[o.id], w = WORKS.find(w => w.goods.includes(o.id)), stufe = w ? g.x.works[w.id] ?? 0 : 0;
  const brauch = o.id === 'wein' ? b > .1 ? `Gäste trinken ${qty(o.unit, b)} im Monat` : 'Noch keine Fahrgäste' : bau > .05 ? `Fürs Schiff in der Halle: ${qty(o.unit, bau)}` : b * p >= 1 ? `Im Monat ${menge(o.id, b)} für ${mark(b * p)}` : 'Zurzeit kein Bedarf';
  const reicht = reichweite(g, o),
    lager = st > .05 ? `Lager ${qty(o.unit, st)}${reicht ? `, ${reicht}` : ''}` : o.id === 'wein' ? 'Lager leer: kein Ausschank' : 'Lager leer: Kauf zum Tagespreis', tipp = st > .05 ? ` title="Eingekauft für ${de(ein)} M je ${o.unit.replace('Kisten', 'Kiste')}"` : '';
  return `<div class="card pic big" data-key="w${o.id}">${img('ware_' + o.id)}<div class="marken">${lage(x)}${stufe ? `<span class="tag g">${w!.name} −${Math.round(stufe * WERK_NACHLASS * 100)} %</span>` : ''}</div><div class="row sb"><h2>${o.name}</h2><b class="sm">${p < 100 ? t1(p) : de(p)} M je ${o.unit.replace('Kisten', 'Kiste')}</b></div><p class="sm wofuer">${o.text}</p>${kurve(o, g.x.markt.kurs[o.id], x)}<p class="soft sm">${brauch}</p><p class="soft sm"${tipp}>${lager}</p><div class="row">${kaufKnopf(g, o, n)}${verkaufKnopf(g, o, n, st)}</div></div>`;
}
function werkKarte(g: Game, w: Work) {
  const l = g.x.works[w.id] ?? 0, no = w.req && !g.techs.includes(w.req), k = D.workCost(g, w.id), gewinn = D.stufenGewinn(g, w.id) * 30, spart = D.stufenNachlass(g, w.id), namen = w.goods.map(id => D.ware(id).name).join(', '), pz = (n: number) => Math.round(n * WERK_NACHLASS * 100);
  const jahre = k / Math.max(1, (gewinn + spart) * 12);
  return `<div class="card pic big ${l ? 'own' : ''}" data-key="k${w.id}">${img('werk_' + w.id)}<div class="row sb"><h2>${w.name}</h2><span class="tag ${l ? 'g' : ''}">${l ? `Stufe ${l} von ${WERK_STUFEN}` : 'nicht im Besitz'}</span></div><p class="soft sm">${w.text}</p>${l ? `<p class="sm">Bringt ${mark(gewinn * l)} im Monat${namen ? `. ${namen}: ${pz(l)} % billiger` : ''}</p>` : ''}${l < WERK_STUFEN ? `<p class="sm">${l ? 'Nächste Stufe' : 'Stufe 1'}: <span class="good">+${mark(gewinn)} im Monat</span>${namen ? `, ${l ? '' : `${namen} `}${pz(1)} % ${l ? 'mehr Nachlass' : 'billiger'}${spart >= 1 ? ` (spart ${mark(spart)})` : ''}` : ''}</p><p class="soft sm">Nach etwa ${jahre < 1.5 ? 'einem Jahr' : `${de(jahre)} Jahren`} bezahlt</p><button data-act="work" data-id="${w.id}" ${no || g.cash < k ? 'disabled' : ''}>${no ? `Braucht: ${tech(w.req!).name}` : `${l ? 'Ausbauen' : 'Kaufen'} für ${mark(k)}`}</button>` : ''}</div>`;
}
const zeile = (n: Zeichen, t: string, sub: string, v: number) => `<li>${z(n)}<span><b>${t}</b><small>${sub}</small></span>${plus(v)}</li>`;
function ueberblick(g: Game) {
  const w = D.wirkung(g), sum = Object.values(w).reduce((a, b) => a + b, 0), e = ECON[g.x.econ.level], tp = D.tipps(g).slice(0, 4), kopf = (n: Zeichen, t: string) => `<h2 class="mz">${z(n)}${t}</h2>`;
  const A = `<div class="card">${kopf('kompass', 'Wo Rohstoffe hinfließen')}<div class="wege">${BEREICHE.map(b => { const k = D.bereichKosten(g, b.id), d = k.heute - k.ueblich; return `<button class="weg" data-act="teil" data-id="markt:${b.id}">${img('ware_' + b.bild)}<span><b>${b.name}</b><small>${b.text}</small>${k.ueblich >= 1 ? `<small>Zurzeit ${mark(k.heute)} im Monat${Math.abs(d) >= 1 ? `, <span class="${d > 0 ? 'bad' : 'good'}">${mark(Math.abs(d))} ${d > 0 ? 'mehr' : 'weniger'} als üblich</span>` : ''}</small>` : '<small>Zurzeit kein Verbrauch</small>'}</span></button>`; }).join('')}</div><p class="soft sm">Konjunktur: ${e.name}. Die Preise pendeln gerade um ${Math.round(e.p * 100)} % des Üblichen.</p></div>`;
  const B = `<div class="card">${kopf('muenzen', 'Was es dir gebracht hat')}<p class="soft sm">Letzte zwölf Monate, verglichen mit üblichen Preisen ohne Lager und Werke</p><ul class="wirkung">${zeile('waage', 'Tagespreise', w.preis < 0 ? 'Einkauf war teurer als üblich' : 'Einkauf war billiger als üblich', w.preis)}${zeile('buch', 'Lager und Handel', 'Billig gekauft, später verbraucht oder verkauft', w.lager)}${zeile('werkzeug', 'Nachlass eigener Werke', 'Rohstoffe zum Vorzugspreis', w.werk)}${zeile('bank', 'Gewinn eigener Werke', 'Verkauf an andere, jeden Tag', w.gewinn)}${zeile('gaeste', 'Wein an Bord', 'Mehr Fahrgeld, abzüglich Wein', w.wein)}</ul><div class="row sb summe"><b>Zusammen</b><b>${plus(sum)}</b></div></div>`;
  const C = `<div class="card">${kopf('barometer', 'Was sich jetzt lohnt')}${tp.length ? `<ul class="tipps">${tp.map(t => { const o = D.ware(t.id), x = Math.round(Math.abs(g.x.price[t.id] - 1) * 100); return `<li data-key="t${t.id}">${img('ware_' + t.id)}<span><b>${o.name} ${t.art === 'verkaufen' ? 'verkaufen' : 'einlagern'}</b><small>${t.art === 'wein' ? `Gäste zahlen 4 % mehr. Etwa <span class="good">+${mark(t.v)}</span> im Monat` : t.art === 'kaufen' ? `${x} % billiger als üblich. Spart etwa <span class="good">${mark(t.v)}</span>` : `${x} % teurer als üblich. Bringt <span class="good">+${mark(t.v)}</span>`}</small></span>${t.art === 'verkaufen' ? verkaufKnopf(g, o, t.menge, t.menge) : kaufKnopf(g, o, t.menge, true)}</li>`; }).join('')}</ul>` : '<p class="sm">Heute nichts Dringendes. Sobald ein Rohstoff, den du brauchst, deutlich billiger wird, steht er hier.</p>'}<p class="soft sm">So geht es: Kaufe, wenn der Preis unten ist. Werft, Schiffe und Häfen nehmen zuerst aus deinem Lager und kaufen nur den Rest zum Tagespreis.</p></div>`;
  return `<div class="body cols3"><div>${A}</div><div>${B}</div><div>${C}</div></div>`;
}
/** Alles, was gerade im Lager liegt, das Wertvollste zuerst */
function lagerSeite(g: Game) {
  const l = D.lagerliste(g), leer = GOODS.filter(o => D.imHandel(g, o.id) && !l.some(p => p.id === o.id)), wert = l.reduce((a, p) => a + p.wert, 0), ein = l.reduce((a, p) => a + p.ein, 0);
  const zahl = (t: string, v: string) => `<div><span class="soft sm">${t}</span><b>${v}</b></div>`;
  const kopf = `<div class="card lagerkopf">${zahl('Rohstoffe im Lager', `${l.length} von ${l.length + leer.length}`)}${zahl('Wert heute', mark(wert))}${zahl('Eingekauft für', mark(ein))}${zahl('Unterschied', plus(wert - ein))}</div>`;
  if (!l.length) return `<div class="body">${kopf}<p class="hint">Dein Lager ist leer. Werft, Schiffe und Häfen kaufen alles zum Tagespreis. Im Überblick steht, was sich gerade zu kaufen lohnt.</p></div>`;
  return `<div class="body">${kopf}${raster('lager', l, p => { const o = D.ware(p.id), r = reichweite(g, o), n = Math.min(D.lot(g, p.id), p.menge); return `<div class="card posten" data-key="l${p.id}">${img('ware_' + p.id)}<div><div class="row sb"><b>${o.name}</b><b>${menge(p.id, p.menge)}</b></div><small>${r ? (r.startsWith('deckt') ? `${r} des Schiffs in der Halle` : `Reicht ${r.startsWith('unter') || r.startsWith('über') ? r : `etwa ${r === 'ein Monat' ? 'einen Monat' : r}`}`) : 'Zurzeit kein Bedarf'}</small><small>Wert ${mark(p.wert)}, seit Einkauf ${plus(p.wert - p.ein)}</small></div>${verkaufKnopf(g, o, n, p.menge, n < p.menge ? `${menge(p.id, n)} verkaufen` : 'Alles verkaufen')}</div>`; }, { b: 440, h: 84, max: 92, H: hoehe() - 78 - (leer.length ? 76 : 0), klasse: 'lager' })}${leer.length ? `<div class="card fehlt sm"><p><span class="soft">Nicht im Lager:</span> ${leer.map(o => o.name).join(', ')}</p></div>` : ''}</div>`;
}
export function markt(g: Game, top: (t: string, sub: string, reiter?: string, extra?: string) => string) {
  const room = D.stockRoom(g), v = D.stockValue(g), M = [['lage', 'Überblick'], ['lager', 'Lager', D.lagerliste(g).length], ...BEREICHE.map(b => [b.id, b.name] as const), ['werk', 'Eigene Werke', Object.values(g.x.works).filter(Boolean).length]] as readonly (readonly [string, string, number?])[], T = offen('markt', M.map(x => x[0])), b = BEREICHE.find(b => b.id === T);
  const sub = T === 'lage' ? 'Rohstoffpreise bestimmen, was Bau, Fahrten und Häfen kosten.' : T === 'lager' ? 'Was gerade im Lager liegt, was es wert ist und wie lange es reicht.' : T === 'werk' ? 'Ein Werk verdient jeden Tag Geld und macht seine Rohstoffe für dich billiger.' : `${b!.text} Die gestrichelte Linie ist der übliche Preis.`;
  return top('Märkte und Werke', sub, tabs('markt', M), T === 'werk' ? `<span class="store">Gewinn zurzeit ${mark(D.workIncome(g) * 30)} im Monat</span>` : `<span class="row store"><span>Lager ${Math.round(v / room * 100)} % belegt</span><div class="bar"><i style="width:${Math.min(100, v / room * 100).toFixed(1)}%"></i></div></span>`)
    + (T === 'lage' ? ueberblick(g) : T === 'lager' ? lagerSeite(g) : `<div class="body">${b ? raster('ware-' + b.id, GOODS.filter(o => o.ort === b.id && D.imHandel(g, o.id as Good)), o => warenKarte(g, o), { b: 280, h: 300, max: 430, klasse: 'goods' }) : raster('werk', WORKS, w => werkKarte(g, w), { b: 284, h: 290, max: 400, klasse: 'works' })}</div>`);
}
