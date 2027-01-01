// Wettstreit um Regionen: Gebiete, Schilder, Schiffe und Pläne der Rivalen auf der Karte, dazu die Karten links und die Übersicht im Kontor
import { geoInterpolate } from 'd3-geo';
import { PORTS, city } from '../sim/data';
import * as G from '../sim/game';
import type { Game } from '../sim/game';
import { DU, FARBE_LEER, MINDEST, abspracheProblem, absprachePreis, farbeVon, fehlen, fuehrt, imDunst, nameVon, offenVon, offene, plaene, planVon, rangliste, region, rivalSchiffe, unentdeckt, zuSehen, type Region } from '../sim/regionen';
import { anlassBlick, anlassKarte } from './anlass';
import { img } from './bilder';
import { de, esc, mark } from './fmt';
import { zeichneSchiff } from './schiffe';
type C = CanvasRenderingContext2D; type Pr = (p: [number, number]) => [number, number] | null;
type Text = (t: string, x: number, y: number, s: number, w?: number, col?: string, halo?: string) => void;
/** Trefferfläche auf der Karte. id: „R:alpen“ für eine Region, „P:midi“ für einen Plan, „E:fest“ oder „E:stoer“ für ein großes Ereignis */
export interface Treffer { id: string; b: number[] }
/** Wo ein Ort auf dem Schirm steht, mit den Halbachsen seines Rings. Stadtbilder rücken vom Wasser weg, die Koordinaten allein träfen sie nicht */
export type Ring = (id: string) => { q: number[]; rx: number; ry: number } | null;
const punkt = (o: string): [number, number] => [city(o).lon, city(o).lat];

// ---------- Gebiete ----------
/** Ferne Regionen sind weiter und stehen schon in der Fernsicht */ const abstand = (r: Region, k: number) => r.fern ? 0 : k;
/** Läuft der Rand der Weltkarte mitten durch die Region, gibt es keinen Umriss */ const zerrissen = (q: number[][], k: number) => Math.max(...q.map(x => x[0])) - Math.min(...q.map(x => x[0])) > k * Math.PI;
/** Umriss um alle Orte einer Region mit Abstand und runden Ecken */
function gebiet(p: number[][], rand: number) {
  const s = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]), halb = (l: number[][]) => { const o: number[][] = []; for (const q of l) { while (o.length > 1 && (o.at(-1)![0] - o.at(-2)![0]) * (q[1] - o.at(-2)![1]) - (o.at(-1)![1] - o.at(-2)![1]) * (q[0] - o.at(-2)![0]) <= 0) o.pop(); o.push(q); } o.pop(); return o; }, h = [...halb(s), ...halb([...s].reverse())], f = new Path2D();
  h.forEach((q, i) => { const v = h[(i + h.length - 1) % h.length], n = h[(i + 1) % h.length], w = (a: number[], b: number[]) => Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2; f.arc(q[0], q[1], rand, w(v, q), w(q, n)); }); f.closePath(); return f;
}
/** Zarte Umrisse in der Farbe dessen, der führt. Die gewählte Region zeichnet zeichneWahl */
export function zeichneGebiete(c: C, ring: Ring, g: Game, k: number, an: string | null) {
  if (k > 7000) return;
  for (const r of offene(g)) { const ab = abstand(r, 420); if (k < ab) continue; const zart = Math.min(1, (k - ab) / 300 + (r.fern ? .4 : 0), (7000 - k) / 2000), q = r.orte.map(o => ring(o)?.q); if (an === 'R:' + r.id || q.some(x => !x) || zerrissen(q as number[][], k)) continue; const f = gebiet(q as number[][], 12 + k * .012), farbe = farbeVon(fuehrt(g, r.id)); c.save(); c.globalAlpha = zart * .07; c.fillStyle = farbe; c.fill(f); c.globalAlpha = zart * .5; c.setLineDash([7, 6]); c.lineWidth = 1.5; c.strokeStyle = farbe; c.stroke(f); c.restore(); }
}
/** Die gewählte Region über Wolken und Nacht: Ringsum wird die Karte dunkler, ein kräftiger Rand und Ringe zeigen, was dazugehört */
export function zeichneWahl(c: C, ring: Ring, g: Game, k: number, W: number, H: number, an: string | null) {
  const r = an?.[0] === 'R' ? region(an.slice(2)) : null, l = r?.orte.map(ring); if (!r || !l || l.some(x => !x) || zerrissen(l.map(x => x!.q), k)) return;
  const wer = fuehrt(g, r.id), farbe = wer ? farbeVon(wer) : '#f4ead0', f = gebiet(l.map(x => x!.q), 16 + k * .016), rund = new Path2D(f); rund.rect(0, 0, W, H); c.save(); c.fillStyle = '#0a1218'; c.globalAlpha = .46; c.fill(rund, 'evenodd'); c.fillStyle = farbe; c.globalAlpha = .13; c.fill(f); c.globalAlpha = 1; c.lineJoin = 'round';
  for (const [b, s] of [[8, '#11181cb0'], [4.5, farbe], [1.2, '#fff6e0c0']] as const) { c.lineWidth = b; c.strokeStyle = s; c.stroke(f); }
  for (const p of l) for (const [b, s] of [[5, '#11181cb0'], [2.5, '#fff6e0']] as const) { c.beginPath(); c.ellipse(p!.q[0], p!.q[1], p!.rx, p!.ry, 0, 0, 7); c.lineWidth = b; c.strokeStyle = s; c.stroke(); } c.restore();
}
/** Name der Region und darunter, wie sich die Gäste verteilen */
export function zeichneRegionSchilder(c: C, pr: Pr, g: Game, k: number, W: number, H: number, an: string | null, voll: number[][]): Treffer[] {
  const o: Treffer[] = []; if (k > 7000) return o; const klein = k < 1300;
  for (const r of offene(g)) { if (k < abstand(r, 520)) continue;
    const q = pr(r.mitte); if (!q || q[0] < -90 || q[0] > W + 90 || q[1] < -30 || q[1] > H + 30) continue; const wahl = an === 'R:' + r.id, wer = fuehrt(g, r.id), l = rangliste(g, r.id).slice(0, 4), alle = l.reduce((a, x) => a + x.n, 0), s = (klein ? 12 : 13.5) + (wahl ? 4 : 0); c.font = `600 ${s}px Jost, sans-serif`;
    const t = c.measureText(r.name).width, w = t + 30, h = l.length ? s + 15 : s + 9; let x = q[0] - w / 2, y = q[1] - h / 2;
    for (const d of [0, 1, -1, 2, -2, 3, -3]) { const v = q[1] - h / 2 + d * (h + 3); if (!voll.some(b => b[0] < x + w && b[2] > x && b[1] < v + h && b[3] > v)) { y = v; break; } }
    c.beginPath(); c.roundRect(x, y, w, h, 7); c.fillStyle = wahl ? '#141a1cf5' : '#141a1cc4'; c.fill(); c.lineWidth = wahl ? 2.6 : 1.1; c.strokeStyle = wahl && !wer ? '#f4ead0' : farbeVon(wer); c.stroke();
    c.beginPath(); c.arc(x + 12, y + s / 2 + 4.5, 4.2, 0, 7); if (wer) { c.fillStyle = farbeVon(wer); c.fill(); } else { c.strokeStyle = FARBE_LEER; c.lineWidth = 1.4; c.stroke(); } c.fillStyle = '#f4ecd8'; c.fillText(r.name, x + 21, y + s / 2 + 5);
    let u = x + 9; for (const z of l) { const b = (w - 18) * z.n / alle; c.fillStyle = farbeVon(z.wer); c.fillRect(u, y + h - 6.5, b, 3); u += b; } const b = [x, y, x + w, y + h]; voll.push(b); o.push({ id: 'R:' + r.id, b });
  } return o;
}

// ---------- Rivalen ----------
const bogen = (c: C, pr: Pr, a: string, b: string, breit: number) => { const f = geoInterpolate(punkt(a), punkt(b)); let x = 0; c.beginPath(); for (let i = 0; i <= 40; i++) { const q = pr(f(i / 40)); if (!q) continue; if (!i || Math.abs(q[0] - x) > breit) c.moveTo(q[0], q[1]); else c.lineTo(q[0], q[1]); x = q[0]; } };
export function zeichneRivalLinien(c: C, pr: Pr, g: Game, k: number) {
  c.save(); c.lineWidth = 1.6; c.setLineDash([2, 5]); for (const r of g.rivals) { c.strokeStyle = r.owned ? '#ff8d78aa' : farbeVon(r.id) + 'd0'; for (const [a, b] of r.links) { if (!r.owned && !zuSehen(g, a, b)) continue; bogen(c, pr, a, b, k * 3); c.stroke(); } } c.restore();
}
/** Angekündigte Linien: helle Striche, in der Mitte ein Fähnchen mit den Tagen bis zur Eröffnung */
export function zeichnePlaene(c: C, pr: Pr, g: Game, k: number, W: number, H: number, still: boolean, an: string | null, voll: number[][]): Treffer[] {
  const o: Treffer[] = []; for (const { r, p } of plaene(g)) {
    const q = pr(geoInterpolate(punkt(p.a), punkt(p.b))(.5)), f = farbeVon(r.id), wahl = an === 'P:' + r.id; c.save(); bogen(c, pr, p.a, p.b, k * 3); c.setLineDash([10, 8]); if (!still) c.lineDashOffset = -performance.now() / 90 % 18; c.strokeStyle = '#1d1610a0'; c.lineWidth = wahl ? 5 : 4; c.stroke(); c.strokeStyle = f; c.lineWidth = wahl ? 3 : 2; c.stroke(); c.restore(); if (!q || q[0] < -60 || q[0] > W + 60 || q[1] < -30 || q[1] > H + 30) continue;
    const t = `Plan: ${Math.max(1, Math.ceil((p.ab - g.hour) / 24))} Tage`; c.font = '600 12.5px Jost, sans-serif'; const w = c.measureText(t).width + 16, h = 21; let y = q[1] - h / 2; for (const d of [0, 1, -1, 2, -2, 3, -3]) { const v = q[1] - h / 2 + d * (h + 3); if (!voll.some(b => b[0] < q[0] + w / 2 && b[2] > q[0] - w / 2 && b[1] < v + h && b[3] > v)) { y = v; break; } }
    c.beginPath(); c.roundRect(q[0] - w / 2, y, w, h, 6); c.fillStyle = '#f7ecd2'; c.fill(); c.strokeStyle = f; c.lineWidth = 2; c.stroke(); c.fillStyle = '#2a1f14'; c.fillText(t, q[0] - w / 2 + 8, y + h / 2 + 1); const b = [q[0] - w / 2, y, q[0] + w / 2, y + h]; voll.push(b); o.push({ id: 'P:' + r.id, b });
  } return o;
}
/** Kleinere Schiffe ohne Ladungsschild, in der Farbe ihrer Reederei */
export function zeichneRivalSchiffe(c: C, pr: Pr, g: Game, stunde: number, k: number, W: number, H: number, text: Text, licht: (q: number[], a: number, Q: number, p: [number, number]) => void) {
  const y = G.yearOf(g), shape = y < 1909 ? 'zyl' : y < 1920 ? 'verkl' : 'tropfen', Q = 46 * Math.min(1, .5 + k / 4500), form = { design: { shape, pax: 1 } } as unknown as G.Ship;
  for (const s of rivalSchiffe(g, stunde)) { if (!s.faehrt || !zuSehen(g, s.a, s.b)) continue; const f = geoInterpolate(punkt(s.a), punkt(s.b)), p = f(s.t) as [number, number], q = pr(p), u = pr(f(Math.max(0, s.t - .01))), v = pr(f(Math.min(1, s.t + .01))); if (!q || !u || !v || q[0] < -40 || q[0] > W + 40 || q[1] < -40 || q[1] > H + 40) continue; const a = Math.atan2(v[1] - u[1], v[0] - u[0]) + (s.rueck ? Math.PI : 0); zeichneSchiff(c, form, q, a, Q, false, farbeVon(s.rival)); licht(q, a, Q, p); if (k > 3600) { const n = nameVon(s.rival); c.font = '500 12px Jost, sans-serif'; text(n, q[0] - c.measureText(n).width / 2, q[1] + Q * .36, 12, 500); } }
}

// ---------- Karten links ----------
const balken = (g: Game, id: string) => { const l = rangliste(g, id), max = l[0]?.n ?? 1; return l.length ? `<div class="rg-rang">${l.slice(0, 4).map(x => `<p class="${x.wer === DU ? 'du' : ''}"><span>${esc(nameVon(x.wer))}</span><b>${de(x.n)}</b><i><u style="width:${(x.n / max * 100).toFixed(1)}%;background:${farbeVon(x.wer)}"></u></i></p>`).join('')}</div>` : '<p class="soft">Hier fährt noch niemand mit dem Luftschiff.</p>'; };
const stand = (g: Game, r: Region) => { const f = fuehrt(g, r.id), n = fehlen(g, r.id); return f === DU ? 'Du führst hier.' : `${f ? `${esc(nameVon(f))} führt. ` : ''}Dir fehlen ${de(n)} Gäste in drei Monaten${f ? '' : `, ab ${MINDEST} führt man`}.`; };
function regionKarte(g: Game, r: Region) {
  const f = fuehrt(g, r.id), frei = r.orte.filter(o => !g.ports[o]); return `<section class="karte rennkarte" data-key="reg${r.id}"><div class="kopf">${img('ort_' + r.orte.at(-1))}<button class="rund-x" data-act="wett-zu" aria-label="Schließen" title="Schließen">×</button><h2>${r.name}</h2></div><p>${stand(g, r)}</p><div class="chips"><i class="${f === DU ? 'gut' : ''}">${r.wirkt}</i>${f && f !== DU ? '<i class="schlecht">Stammgäste der Konkurrenz: deine Gäste hier minus 8 %</i>' : ''}</div>${balken(g, r.id)}<p class="soft">Gezählt werden Gäste, die hier ein- oder aussteigen. Orte: ${r.orte.map(o => city(o).name).join(', ')}.${f !== DU && frei.length ? ` Ohne Landeplatz von dir: ${frei.map(o => city(o).name).join(', ')}.` : ''}</p></section>`;
}
function planKarte(g: Game, id: string) {
  const x = planVon(g, id); if (!x) return ''; const { r, p } = x, A = city(p.a), B = city(p.b), km = G.dist(p.a, p.b), ohne = [p.a, p.b].filter(o => !G.portLevel(g, o)), weit = Math.max(0, ...g.ships.filter(s => s.design.pax).map(s => G.shipSpecs(s).range)), e = abspracheProblem(g, r), reg = [...new Set([p.a, p.b].map(o => offenVon(g, o)?.name).filter(Boolean))];
  const orte = ohne.map(o => g.ports[o]?.next ? `<p class="soft">Dein Landeplatz in ${city(o).name} ist im Bau.</p>` : `<button data-act="goto" data-id="${o}"><b>Landeplatz in ${city(o).name}</b><span>Fehlt dir noch, ab ${mark(G.portCost(g, PORTS[1]))}.</span></button>`).join('');
  return `<section class="karte rennkarte" data-key="plan${id}"><div class="kopf">${img('ort_' + p.b)}<button class="rund-x" data-act="wett-zu" aria-label="Schließen" title="Schließen">×</button><h2>${A.name} – ${B.name}</h2></div><p>${esc(nameVon(id))} will diese Linie in ${Math.max(1, Math.ceil((p.ab - g.hour) / 24))} Tagen eröffnen.${p.eigen ? ' Du fährst hier schon. Danach teilt ihr euch die Gäste.' : ' Kommt vorher eines deiner Linienschiffe dort an, gibt die Konkurrenz auf, und du gewinnst Ruf.'}</p><div class="chips"><i>${de(km)} km</i>${reg.map(n => `<i>${n}</i>`).join('')}${p.eigen ? '' : '<i class="gut">Ruf +1,5</i>'}</div><div class="wahlen">${p.eigen ? '' : orte || `<button class="main" data-act="plan-linie" data-id="${id}"><b>Zuvorkommen</b><span>${!weit ? 'Dir fehlt noch ein Schiff für Gäste.' : weit < km ? `Plane die Linie. Dein weitestes Schiff schafft nur ${de(weit)} km.` : 'Die Linie gleich selbst planen.'}</span></button>`}<button data-act="plan-absprache" data-id="${id}" ${e ? 'disabled' : ''}><b>Absprechen<em>${mark(absprachePreis(g, r))}</em></b><span>${e ?? 'Die Konkurrenz überlässt dir die Strecke.'}</span></button><button data-act="wett-zu"><b>Gewähren lassen</b><span>${offenVon(g, p.a) || offenVon(g, p.b) ? 'Sie gewinnt dort Gäste dazu.' : 'Weit weg von deinen Regionen.'}</span></button></div></section>`;
}
export function wettKarte(g: Game, id: string) { if (id[0] === 'E') return anlassKarte(g, id); const r = id[0] === 'R' ? region(id.slice(2)) : null; return r ? regionKarte(g, r) : planKarte(g, id.slice(2)); }

// ---------- Kontor ----------
export function regionenSeite(g: Game) {
  const l = offene(g), u = unentdeckt(g); return `<div class="card regionen ${l.length > 8 ? 'viele' : ''}"><p class="regkopf soft sm"><span>Region</span><span>Es führt</span><span>Gäste der letzten drei Monate</span><span>Dein Vorteil, wenn du führst</span></p>${l.map(r => { const f = fuehrt(g, r.id), l = rangliste(g, r.id).slice(0, 5), alle = l.reduce((a, x) => a + x.n, 0) || 1; return `<button data-key="rg${r.id}" data-act="wett" data-id="R:${r.id}"><b>${r.name}</b><span class="rg-wer"><i style="background:${f ? farbeVon(f) : 'transparent'};border-color:${farbeVon(f)}"></i>${f ? esc(nameVon(f)) : 'niemand'}</span><span class="rg-anteil"><span class="rg-stapel">${l.map(x => `<u style="width:${(x.n / alle * 100).toFixed(1)}%;background:${farbeVon(x.wer)}" title="${esc(nameVon(x.wer))}: ${de(x.n)}"></u>`).join('')}</span><small>${f === DU ? `Du ${de(g.x.reg.gaeste[r.id]?.[DU] ?? 0)}${l.find(x => x.wer !== DU) ? `, dahinter ${de(l.find(x => x.wer !== DU)!.n)}` : ''}` : `Dir fehlen ${de(fehlen(g, r.id))}`}</small></span><span class="sm ${f === DU ? 'good' : 'soft'}">${r.wirkt}</span></button>`; }).join('')}</div><p class="soft sm">Ein Herausforderer braucht ein Zehntel mehr Gäste, um die Führung zu übernehmen. Ein Klick zeigt die Region auf der Karte.${u ? ` ${u.n === 1 ? 'Eine Region liegt' : `${u.n} Regionen liegen`} noch im Dunst und ${u.n === 1 ? 'erscheint' : 'erscheinen'}, sobald eines deiner Schiffe dort war. ${u.n === 1 ? 'Sie liegt' : 'Die nächste liegt'} rund ${de(Math.round(u.km / 100) * 100)} km ${u.richtung} von ${city(u.von).name}.` : ''}</p>`;
}
export const ortZeile = (g: Game, id: string) => { const r = offenVon(g, id), f = r && fuehrt(g, r.id); return imDunst(g, id) ? '<dt>Region</dt><dd>noch nicht erkundet</dd>' : r ? `<dt>${r.name}</dt><dd>${f === DU ? 'du führst' : f ? `${esc(nameVon(f))} führt` : 'niemand führt'}</dd>` : ''; };
/** Ausschnitt der Karte für eine Region oder einen Plan */
export function blickAuf(g: Game, id: string): [number, number, number] | null {
  if (id === 'E:stoer' && g.x.gross.stoer?.region) id = 'R:' + g.x.gross.stoer.region; if (id[0] === 'E') return anlassBlick(g, id);
  if (id[0] === 'R') { const r = region(id.slice(2)); if (!r) return null; const x = r.orte.map(o => city(o).lon), y = r.orte.map(o => city(o).lat); return [(Math.min(...x) + Math.max(...x)) / 2, (Math.min(...y) + Math.max(...y)) / 2, G.clamp(26000 / Math.max(8, Math.max(...x) - Math.min(...x), (Math.max(...y) - Math.min(...y)) * 1.8), r.fern ? 400 : 900, 3200)]; }
  const p = planVon(g, id.slice(2))?.p; if (!p) return null; const m = geoInterpolate(punkt(p.a), punkt(p.b))(.5); return [m[0], m[1], G.clamp(2.2e6 / Math.max(300, G.dist(p.a, p.b)), 700, 5000)];
}
