// Große Ereignisse auf der Karte: Stadion oder Ausstellungspalast, Aschewolke und Schilder, dazu die Karten links
import * as A from '../sim/anlass';
import type { Fest, FestArt, Stoerung } from '../sim/anlass';
import { PORTS, city } from '../sim/data';
import * as G from '../sim/game';
import type { Game } from '../sim/game';
import { DU, farbeVon, nameVon, region } from '../sim/regionen';
import { img } from './bilder';
import { de, esc, mark } from './fmt';
import type { Treffer } from './regionen';
type C = CanvasRenderingContext2D; type Pr = (p: [number, number]) => [number, number] | null;
const TAU = Math.PI * 2, tage = (h: number) => { const n = Math.max(1, Math.ceil(h / 24)); return `${n} ${n > 1 ? 'Tage' : 'Tag'}`; }, inTagen = (h: number) => `in ${Math.max(1, Math.ceil(h / 24))} ${h > 24 ? 'Tagen' : 'Tag'}`;
/** Gibt es das Ereignis hinter „E:fest“ oder „E:stoer“ noch? */
export const anlassDa = (g: Game, id: string) => id === 'E:fest' ? !!g.x.gross.fest : !!g.x.gross.stoer && g.hour < g.x.gross.stoer.bis;
/** Ändert sich dieser Text, zeichnet die Karte ihre feste Ebene neu */
export const bautenStand = (g: Game) => Object.entries(A.festBauten(g)).map(([id, b]) => `${id}${b.teil}${b.offen}`).join();

// ---------- Bauten ----------
const gebaut = new Map<string, HTMLCanvasElement>();
/** Stadion oder Palast schräg von oben, Licht von links oben wie bei den Stadtbildern. teil: 0 Baugrube bis 5 fertig */
export function festBau(art: FestArt, teil: number, offen: boolean) {
  const key = `${art}${teil}${offen}`, da = gebaut.get(key); if (da) return da; const k = document.createElement('canvas'); k.width = k.height = 320; const c = k.getContext('2d')!; c.scale(3.2, 3.2); gebaut.set(key, k);
  const oval = (x: number, y: number, rx: number, ry: number, f: string | CanvasGradient) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = f; c.fill(); }, lauf = (x0: number, x1: number, ...s: string[]) => { const v = c.createLinearGradient(x0, 0, x1, 0); s.forEach((f, i) => v.addColorStop(i / (s.length - 1), f)); return v; }, fertig = teil >= 5;
  c.filter = 'blur(1.6px)'; oval(54, 61, 42, 22, '#1d1a1066'); c.filter = 'none'; oval(50, 57, 43, 25, '#a99a72'); oval(50, 57, 41, 23.5, '#b9ab82');
  if (art === 'olympia') {
    const h = [2, 5, 8, 11, 13, 14][teil], y = 54; oval(50, y + 3, 36, 20, '#7c6f58');
    // Außenmauer mit Bögen, dann die Ränge nach innen
    c.beginPath(); c.ellipse(50, y, 36, 20, 0, 0, Math.PI); c.lineTo(14, y - h); c.ellipse(50, y - h, 36, 20, 0, Math.PI, 0, true); c.closePath(); c.fillStyle = lauf(14, 86, '#e8dcc0', '#cdbd9a', '#8d7f66'); c.fill(); if (teil > 1) for (let i = 1; i < 22; i++) { const w = i / 22 * Math.PI, x = 50 + Math.cos(w) * 36, v = y + Math.sin(w) * 20; c.fillStyle = '#4d4334a8'; c.fillRect(x - 1, v - h * .7, 2, h * .5); }
    oval(50, y - h, 36, 20, lauf(14, 86, '#f0e6cc', '#dccfae', '#b7a886')); for (let i = 0; i < 5; i++) { const q = i / 5; oval(50, y - h + q * h * .8, 34 - q * 11, 18.5 - q * 7.5, lauf(16, 84, i % 2 ? '#8f826a' : '#a39579', i % 2 ? '#c4b694' : '#d6c9a8')); }
    oval(50, y - h * .2, 23, 11, '#a85a3c'); oval(50, y - h * .2, 18.5, 8, teil > 2 ? '#6f8f4c' : '#9a8a62'); if (teil > 3) { c.strokeStyle = '#f2ead4b0'; c.lineWidth = .5; for (const r of [20, 21.5]) { c.beginPath(); c.ellipse(50, y - h * .2, r, r * .46, 0, 0, TAU); c.stroke(); } }
    if (fertig) for (let i = 0; i < 12; i++) { const w = i / 12 * TAU, x = 50 + Math.cos(w) * 35, v = y - h + Math.sin(w) * 19; c.strokeStyle = '#5b4c38'; c.lineWidth = .6; c.beginPath(); c.moveTo(x, v); c.lineTo(x, v - 7); c.stroke(); if (offen) { c.fillStyle = ['#a8452f', '#d6a945', '#3f6c86'][i % 3]; c.beginPath(); c.moveTo(x, v - 7); c.lineTo(x + 5, v - 5.5); c.lineTo(x, v - 4); c.fill(); } }
  } else {
    const h = [2, 6, 10, 14, 15, 15][teil], y = 62; for (const [x, b, t] of [[10, 80, 0], [32, 36, 4]] as const) { const u = y + t, H = h + t * .6; c.fillStyle = lauf(x, x + b, '#efe6d0', '#dccfb2', '#a4977c'); c.fillRect(x, u - H, b, H); c.fillStyle = '#4f5f66b8'; if (teil > 1) for (let i = 2; i < b - 3; i += 5) c.fillRect(x + i, u - H * .78, 2.6, H * .55); if (teil > 2) { c.fillStyle = '#7f9a94'; c.beginPath(); c.moveTo(x - 1, u - H); c.lineTo(x + 5, u - H - 8); c.lineTo(x + b - 5, u - H - 8); c.lineTo(x + b + 1, u - H); c.fill(); c.fillStyle = '#ffffff30'; c.fillRect(x + 4, u - H - 7, b - 9, 1.2); } }
    if (teil > 3) { const v = y - h - 7; c.fillStyle = lauf(36, 64, '#efe6d0', '#a4977c'); c.fillRect(36, v - 5, 28, 7); c.beginPath(); c.ellipse(50, v - 5, 14, fertig ? 17 : 9, 0, Math.PI, 0); c.fillStyle = lauf(36, 64, '#bcd4cf', '#86a8a3', '#4c6a68'); c.fill(); c.strokeStyle = '#f4ecd890'; c.lineWidth = .7; for (const r of [3, 8, 12]) { c.beginPath(); c.ellipse(50, v - 5, r, fertig ? 17 : 9, 0, Math.PI, 0); c.stroke(); } if (fertig) { c.fillStyle = '#d6a945'; c.fillRect(49.3, v - 29, 1.4, 8); } }
    if (fertig) for (const x of [12, 88]) { c.fillStyle = lauf(x - 3, x + 3, '#efe6d0', '#a4977c'); c.fillRect(x - 3, y - 30, 6, 30); c.fillStyle = '#7f9a94'; c.beginPath(); c.moveTo(x - 4, y - 30); c.lineTo(x, y - 39); c.lineTo(x + 4, y - 30); c.fill(); if (offen) { c.fillStyle = '#a8452f'; c.beginPath(); c.moveTo(x, y - 45); c.lineTo(x + 7, y - 43); c.lineTo(x, y - 41); c.fill(); c.fillRect(x - .3, y - 45, .6, 7); } }
  }
  // Gerüst und Kran, solange gebaut wird
  if (!fertig) { c.strokeStyle = '#6d4f2e'; c.lineWidth = .8; for (let i = 0; i < 7; i++) { const x = 18 + i * 10.7; c.beginPath(); c.moveTo(x, 70 - Math.abs(i - 3)); c.lineTo(x, 52 - teil * 2); c.stroke(); } c.beginPath(); c.moveTo(18, 58); c.lineTo(82, 58); c.moveTo(18, 64); c.lineTo(82, 64); c.stroke(); c.lineWidth = 1.3; c.strokeStyle = '#4a3a28'; c.beginPath(); c.moveTo(74, 62); c.lineTo(74, 20); c.lineTo(46, 26); c.moveTo(74, 20); c.lineTo(84, 27); c.stroke(); c.lineWidth = .5; c.beginPath(); c.moveTo(50, 25); c.lineTo(50, 38); c.stroke(); }
  return k;
}

// ---------- Aschewolke ----------
let flocke: HTMLCanvasElement | null = null; const wurf = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function asche() { if (flocke) return flocke; flocke = document.createElement('canvas'); flocke.width = flocke.height = 128; const c = flocke.getContext('2d')!; for (let i = 0; i < 26; i++) { const a = wurf(i) * TAU, r = Math.sqrt(wurf(i + 50)) * 30, s = 14 + wurf(i + 90) * 18, x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r, t = 82 + Math.round(wurf(i + 130) * 34), v = c.createRadialGradient(x - s * .2, y - s * .25, 0, x, y, s); v.addColorStop(0, `rgba(${t + 14},${t + 8},${t},.34)`); v.addColorStop(1, `rgba(${t},${t - 4},${t - 8},0)`); c.fillStyle = v; c.fillRect(0, 0, 128, 128); } return flocke; }
/** Die Asche über Land und Wolken. Sie quillt und zieht in der Zeit des Spiels */
export function zeichneAsche(c: C, pr: Pr, g: Game, stunde: number, k: number, W: number, H: number) {
  const s = g.x.gross.stoer; if (s?.art !== 'vulkan' || stunde >= s.bis) return; const { p, r } = A.wolke(s, stunde), q = pr(p), v = pr(s.p!); if (!q || !v) return; const R = r / 6371 * k / Math.cos(p[1] * .01745), im = asche(); c.save(); c.imageSmoothingQuality = 'high';
  if (q[0] > -R * 1.6 && q[0] < W + R * 1.6 && q[1] > -R * 1.6 && q[1] < H + R * 1.6) for (let i = 0; i < 58; i++) { const e = Math.sqrt((i + .5) / 58), w = i * 2.39996 + stunde * .006 * (1.3 - e), l = R * e * (.9 + .09 * Math.sin(stunde * .05 + i * 1.7)), d = R * (.62 - .22 * e) * (.85 + wurf(i + 7) * .4); c.globalAlpha = (.62 - .3 * e) * (.8 + .2 * Math.sin(stunde * .037 + i)); const x = q[0] + Math.cos(w) * l, y = q[1] + Math.sin(w) * l * .94; c.drawImage(im, x - d, y - d, d * 2, d * 2); }
  // Rauchfahne vom Krater zur Wolke, schwächer, wenn der Ausbruch nachlässt
  const kraft = Math.min(1, (s.bis - stunde) / 72), L = Math.hypot(q[0] - v[0], q[1] - v[1]), klein = Math.max(5, Math.min(26, k / 230)), n = Math.min(26, 8 + Math.floor(L / Math.max(8, R * .2))); for (let i = 0; i < n; i++) { const f = ((stunde * .05 + i / n) % 1 + 1) % 1, d = klein * (.6 + f * 1.2) + R * .3 * f, x = v[0] + (q[0] - v[0]) * f, y = v[1] + (q[1] - v[1]) * f - klein * Math.sin(f * Math.PI) * 1.5; c.globalAlpha = kraft * (1 - f * .6) * Math.min(1, f * 8); for (let j = 0; j < 2; j++) c.drawImage(im, x - d, y - d, d * 2, d * 2); }
  c.restore();
}
/** Der Berg selbst leuchtet auch nachts */
export function zeichneKrater(c: C, pr: Pr, g: Game, stunde: number, k: number) {
  const s = g.x.gross.stoer, v = s?.art === 'vulkan' && stunde < s.bis ? pr(s.p!) : null; if (!v) return; const z = Math.max(5, Math.min(22, k / 260)), a = Math.min(1, (s!.bis - stunde) / 72) * (.8 + .2 * Math.sin(stunde * 1.3)); c.save();
  c.beginPath(); c.moveTo(v[0] - z * 1.3, v[1] + z * .7); c.lineTo(v[0] - z * .3, v[1] - z * .6); c.lineTo(v[0] + z * .3, v[1] - z * .6); c.lineTo(v[0] + z * 1.3, v[1] + z * .7); c.closePath(); const b = c.createLinearGradient(v[0] - z, 0, v[0] + z, 0); b.addColorStop(0, '#7a6a58'); b.addColorStop(1, '#3c332b'); c.fillStyle = b; c.fill();
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; const l = c.createRadialGradient(v[0], v[1] - z * .6, 0, v[0], v[1] - z * .6, z * 1.5); l.addColorStop(0, '#ff9a4a'); l.addColorStop(.3, '#c4481f90'); l.addColorStop(1, '#c4481f00'); c.fillStyle = l; c.fillRect(v[0] - z * 2, v[1] - z * 2.6, z * 4, z * 4); c.restore();
}

// ---------- Schilder ----------
function zeichen(c: C, art: string, x: number, y: number) {
  c.save(); c.translate(x, y); c.lineWidth = 1.4; c.strokeStyle = c.fillStyle = '#e3bf73'; c.lineJoin = 'round'; c.beginPath();
  if (art === 'olympia') { c.moveTo(-3, 1); c.lineTo(3, 1); c.lineTo(0, 7); c.closePath(); c.fill(); c.fillStyle = '#e2744a'; c.beginPath(); c.moveTo(0, -7); c.quadraticCurveTo(5, -2, 2.5, 0); c.lineTo(-2.5, 0); c.quadraticCurveTo(-5, -3, 0, -7); c.fill(); }
  else if (art === 'expo') { c.arc(0, 2, 5, Math.PI, 0); c.fill(); c.fillRect(-6.5, 3, 13, 2.5); c.fillRect(-.7, -7, 1.4, 5); }
  else if (art === 'vulkan') { c.moveTo(-6.5, 6); c.lineTo(-1.8, -2); c.lineTo(1.8, -2); c.lineTo(6.5, 6); c.closePath(); c.fillStyle = '#b9a893'; c.fill(); c.fillStyle = '#e2744a'; c.beginPath(); c.arc(0, -4, 2.2, 0, TAU); c.fill(); }
  else { c.moveTo(-3, 7); c.lineTo(-3, -6); c.stroke(); c.fillStyle = '#c9553d'; c.fillRect(-3, -6, 9, 4); } c.restore();
}
/** Schilder über Gastgeber, Wolke und Streikgebiet. ort: Bildschirmort einer Stadt, hoch: so weit ragt ihr Bild nach oben */
export function zeichneAnlassSchilder(c: C, pr: Pr, ort: (id: string) => number[] | null, hoch: number, g: Game, stunde: number, k: number, W: number, H: number, an: string | null, voll: number[][]): Treffer[] {
  const { fest: f, stoer: s } = g.x.gross, l: [string, string, string, number[] | null][] = [];
  if (f) { const q = ort(f.ort), n = A.FESTE[f.art].kurz; l.push(['E:fest', f.art, stunde < f.ab ? `${n} ${inTagen(f.ab - stunde)}` : `${n}, noch ${tage(f.bis - stunde)}`, q && [q[0], q[1] - hoch]]); }
  if (s && stunde < s.bis) l.push(['E:stoer', s.art, s.art === 'vulkan' ? `Asche vom ${s.name}, noch ${tage(s.bis - stunde)}` : `Bahnstreik, noch ${tage(s.bis - stunde)}`, pr(s.art === 'vulkan' ? A.wolke(s, stunde).p : region(s.region!)!.mitte)]);
  return l.flatMap(([id, art, t, q]) => {
    if (!q || q[0] < -60 || q[0] > W + 60 || q[1] < -30 || q[1] > H + 30) return []; const wahl = an === id; c.font = `600 ${k < 1300 ? 12.5 : 13.5}px Jost, sans-serif`; const w = c.measureText(t).width + 34, h = 25, x = q[0] - w / 2; let y = q[1] - h / 2; for (const d of [0, -1, 1, -2, 2, -3, 3, -4, 4]) { const v = q[1] - h / 2 + d * (h + 3); if (!voll.some(b => b[0] < x + w && b[2] > x && b[1] < v + h && b[3] > v)) { y = v; break; } }
    c.beginPath(); c.roundRect(x, y, w, h, 7); c.fillStyle = wahl ? '#141a1cf5' : '#141a1cd0'; c.fill(); c.lineWidth = wahl ? 2.4 : 1.2; c.strokeStyle = id === 'E:fest' ? '#c9a35a' : '#b06a50'; c.stroke(); zeichen(c, art, x + 14, y + h / 2); c.fillStyle = '#f4ecd8'; c.fillText(t, x + 26, y + h / 2 + 1); const b = [x, y, x + w, y + h]; voll.push(b); return [{ id, b }];
  });
}

// ---------- Karten links ----------
const kopf = (bild: string, titel: string) => `<div class="kopf">${img(bild)}<button class="rund-x" data-act="wett-zu" aria-label="Schließen" title="Schließen">×</button><h2>${esc(titel)}</h2></div>`;
const reihe = (l: string[]) => l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0] ?? '';
/** Der Rechenweg für jedes Schiff ist lang und ändert sich nur täglich oder mit der Flotte */
let gemerkt = { key: '', l: [] as { id: number; p: ReturnType<typeof A.festPlan> }[] };
function plaene(g: Game, f: Fest) { const key = [g.seed, Math.floor(g.hour / 24), f.ort, f.los, f.zusagen.map(z => z.ship), f.eigene, g.ships.map(s => [s.id, s.route, s.charter, s.schaden?.length, s.design.pax]), Object.entries(g.ports).map(([o, p]) => o + p.level), g.techs.length].join('|'); if (gemerkt.key !== key) gemerkt = { key, l: g.ships.map(s => ({ id: s.id, p: A.festPlan(g, s) })) }; return gemerkt.l; }
function festKarte(g: Game, f: Fest) {
  const d = A.FESTE[f.art], c = city(f.ort), h = g.hour, da = G.portLevel(g, f.ort), rang = A.festRang(g, f), max = rang[0]?.n ?? 1, andere = [...new Set([...f.linien.map(l => l[0]), ...g.rivals.filter(r => !r.owned && r.links.some(l => l.includes(f.ort))).map(r => r.id)])].map(nameVon), du = f.gaeste[DU] ?? 0;
  const wann = h < A.anreise(f) ? `Eröffnung ${inTagen(f.ab - h)}. Die ersten Gäste reisen ${inTagen(A.anreise(f) - h)} an.` : h < f.ab ? `Die Anreise läuft, Eröffnung ${inTagen(f.ab - h)}.` : `Noch ${tage(f.bis - h)}.`, kampf = f.los ? '' : andere.length ? ` Auch ${reihe(andere)} ${andere.length > 1 ? 'wollen' : 'will'} die Gäste hinbringen.` : '';
  const l = plaene(g, f).map(o => ({ s: g.ships.find(s => s.id === o.id)!, p: o.p })).filter(o => o.s.design.pax > 0).map(o => ({ ...o, z: A.zugesagt(g, o.s) })), gut = l.filter(o => o.z || typeof o.p !== 'string').sort((a, b) => +!!b.z - +!!a.z || b.s.design.pax - a.s.design.pax), zeig = gut.slice(0, Math.max(8, gut.filter(o => o.z).length)), ohne = l.length - gut.length, mehr = gut.length - zeig.length;
  const schiffe = !da ? g.ports[f.ort]?.next ? `<p class="soft">Dein Landeplatz in ${c.name} ist im Bau.</p>` : `<div class="wahlen"><button class="main" data-act="goto" data-id="${f.ort}"><b>Landeplatz in ${c.name}</b><span>Fehlt dir noch, ab ${mark(G.portCost(g, PORTS[1]))}.</span></button></div>` : zeig.length ? `<p class="soft">${f.los ? 'Tippe an, welche Schiffe hinfahren.' : 'Merke Schiffe vor. Zur Anreise wechseln sie von selbst und kehren danach auf ihre Linie zurück.'}</p><div class="festschiffe">${zeig.map(({ s, p, z }) => `<button data-key="fs${s.id}" data-act="fest-schiff" data-id="${s.id}" aria-pressed="${!!z}"><b>${esc(s.design.name)}</b><span>${typeof p === 'string' ? z?.da ? 'fährt dorthin' : esc(p) : `ab ${city(p.von).name}`}, ${s.design.pax} Plätze</span></button>`).join('')}</div>${mehr || ohne ? `<p class="soft">${[mehr ? `${mehr} kleinere Schiffe sind nicht aufgeführt` : '', ohne ? `${ohne === 1 ? 'Ein Schiff kann' : `${ohne} Schiffe können`} gerade nicht hin` : ''].filter(Boolean).join(', ')}.</p>` : ''}` : `<p class="soft">${l.length ? esc(l[0].p as string) : 'Dir fehlt noch ein Schiff für Gäste.'}</p>`;
  return `<section class="karte rennkarte" data-key="fest${f.art}${f.jahr}">${kopf('ort_' + f.ort, `${d.kurz} in ${c.name}`)}<p>${wann}${kampf}</p><div class="chips"><i class="gut">Gäste × ${d.k.toLocaleString('de-DE')}</i><i class="gut">Platz 1: ${mark(A.festPreis(g))}</i><i title="So viel mehr Reisende bleiben der Stadt für immer, in Klammern als offizielle Reederei">Bleibt: +${Math.round(A.ERBE * 100)} % (+${Math.round(A.ERBE_DU * 100)} %)</i></div>${f.los ? rang.length ? `<div class="rg-rang">${rang.slice(0, 4).map(x => `<p class="${x.wer === DU ? 'du' : ''}"><span>${esc(nameVon(x.wer))}</span><b>${de(x.n)}</b><i><u style="width:${(x.n / max * 100).toFixed(1)}%;background:${farbeVon(x.wer)}"></u></i></p>`).join('')}</div>` : '<p class="soft">Noch ist niemand angekommen.</p>' : ''}${f.los && du < A.MINDEST ? `<p class="soft">Ab ${A.MINDEST} Gästen zählst du mit.</p>` : ''}${schiffe}</section>`;
}
function stoerKarte(g: Game, s: Stoerung) {
  const rest = `Noch ${tage(s.bis - g.hour)}.`;
  if (s.art === 'streik') {
    const r = region(s.region!)!, w = s.haltung; return `<section class="karte rennkarte" data-key="streik">${kopf('bau_bahn', `Bahnstreik: ${r.name}`)}<p>Kein Zug fährt ${r.in}. Alle wollen mit dir reisen, aber Kohle und Gas kommen langsam. ${rest}</p><div class="chips"><i class="gut">Gäste +70 %</i><i class="gut">Post und Fracht +80 %</i><i class="schlecht">Abfertigung 40 % länger</i></div>${w ? `<p><b>${w === 'helfen' ? 'Dein Notfahrplan läuft: Fahrgeld minus 20 %.' : 'Du nimmst Aufschlag: Fahrgeld plus 25 %.'}</b></p>` : `<div class="wahlen"><button data-act="stoer" data-id="helfen"><b>Notfahrplan</b><span>Fahrgeld minus 20 %, Ruf +2,5 und Gunst in jeder Stadt der Region.</span></button><button data-act="stoer" data-id="nutzen"><b>Aufschlag nehmen</b><span>Fahrgeld plus 25 %, kostet Ruf und Gunst.</span></button></div>`}<p class="soft">Orte: ${r.orte.map(o => city(o).name).join(', ')}.</p></section>`;
  }
  const l = A.betroffen(g), jetzt = s.haltung ?? 'umfahren', W = [['umfahren', 'Außen herum', 'Umwege, wo es geht. Orte unter der Asche ruhen.'], ['warten', 'Am Boden bleiben', 'Betroffene Linien ruhen, bis der Himmel klar ist.'], ['hindurch', 'Hindurch', 'Alle fahren, jede Stunde in der Asche kostet Zustand.']] as const;
  return `<section class="karte rennkarte" data-key="vulkan">${kopf('tech_hoehe', `Asche vom ${s.name}`)}<p>Die Wolke zieht mit dem Wind. ${rest} ${l.length ? '' : 'Keine deiner Linien ist gerade betroffen.'}</p>${l.length ? `<div class="aschelinien">${l.slice(0, 6).map(o => `<p><b>${esc(o.r.name)}</b><span class="${o.ruht ? 'bad' : 'soft'}">${esc(o.text)}</span></p>`).join('')}${l.length > 6 ? `<p class="soft">und ${l.length - 6} weitere</p>` : ''}</div>` : ''}<div class="wahlen">${W.map(([id, n, t]) => `<button data-act="stoer" data-id="${id}" aria-pressed="${jetzt === id}"><b>${n}</b><span>${t}</span></button>`).join('')}</div></section>`;
}
export function anlassKarte(g: Game, id: string) { const { fest: f, stoer: s } = g.x.gross; return !anlassDa(g, id) ? '' : id === 'E:fest' ? festKarte(g, f!) : stoerKarte(g, s!); }
export function anlassBlick(g: Game, id: string): [number, number, number] | null {
  if (!anlassDa(g, id)) return null; if (id === 'E:fest') { const c = city(g.x.gross.fest!.ort); return [c.lon, c.lat, 2600]; } const s = g.x.gross.stoer!; if (s.art === 'streik') return null; const p = A.wolke(s, g.hour).p; return [p[0], p[1], 1900];
}
/** Zusatz zum Wahrzeichen im Ortsfenster */
export const erbeText = (g: Game, id: string) => { const e = g.x.gross.erbe[id]; return e ? `, ${A.FESTE[e.art].bau} ${e.jahr}` : ''; };
