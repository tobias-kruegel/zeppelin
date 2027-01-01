// Zeichnungen auf der Karte rund um Kurse, Wind, Funde und den Nebel über fernen Gegenden
import { BREIT, HOCH, RASTER, bahnKm, griffAn, griffe, punkt, sicht, weg, windAt, ziele, type FundArt, type Griff, type P, type Plan } from '../sim/karte';
import type { Game, Ship } from '../sim/game';
import { sonderMarken, type SonderArt, type Urteil } from '../sim/sonder';
type C = CanvasRenderingContext2D; type Pr = ((p: P) => [number, number] | null) & { invert?: (p: P) => P | null };
/** Was der Finger oder die Maus gerade zieht */
export interface Zug { ship: number; x: number; y: number; ziel: string | null; plan: Plan | null; /** Der angefasste Punkt des Kurses, sonst ist das Schiff selbst gemeint */ griff?: Griff | null }
const de = (n: number, k = 0) => n.toLocaleString('de-DE', { maximumFractionDigits: k });
/** Linie eines gezogenen Kurses in Bildpunkten */
export function bahnZug(c: C, pr: Pr, b: P[], W: number, v: number[][]) { const L = bahnKm(b), n = Math.max(24, b.length * 3); let x = NaN; c.beginPath(); for (let i = 0; i <= n; i++) { const q = pr(punkt(b, L * i / n)), t = i / n; if (!q) continue; q[0] += v[0][0] + (v[1][0] - v[0][0]) * t; q[1] += v[0][1] + (v[1][1] - v[0][1]) * t; if (Number.isNaN(x) || Math.abs(q[0] - x) > W) c.moveTo(q[0], q[1]); else c.lineTo(q[0], q[1]); x = q[0]; } }
export function kursLinie(c: C, pr: Pr, b: P[], W: number, v: number[][], neu: boolean, schlecht = false, farbe = '#ffd27d') { c.lineCap = 'round'; c.lineJoin = 'round'; bahnZug(c, pr, b, W, v); c.setLineDash([]); c.strokeStyle = '#141a1cb0'; c.lineWidth = neu ? 7 : 5; c.stroke(); c.setLineDash(neu ? [12, 9] : [7, 8]); c.strokeStyle = schlecht ? '#ff8468' : farbe; c.lineWidth = neu ? 3.6 : 2.4; c.stroke(); c.setLineDash([]); c.lineCap = 'butt'; }
/** Windpfeile über das ganze Bild, solange ein Kurs gezogen wird */
export function windPfeile(c: C, pr: Pr, W: number, H: number, h: number) { const S = 84; c.lineCap = 'round'; c.lineJoin = 'round'; for (let y = S / 2; y < H; y += S) for (let x = S / 2 + (Math.round(y / S) % 2) * S / 2; x < W; x += S) { const p = pr.invert?.([x, y]); if (!p) continue; const w = windAt(p[0], p[1], h), v = Math.hypot(w[0], w[1]), l = 7 + v * 2.1; if (v < .8) continue; c.save(); c.translate(x, y); c.rotate(Math.atan2(-w[1], w[0])); c.beginPath(); c.moveTo(-l, 0); c.lineTo(l, 0); c.moveTo(l - 7, -5); c.lineTo(l, 0); c.lineTo(l - 7, 5); c.strokeStyle = '#122a3a90'; c.lineWidth = 4.5; c.stroke(); c.strokeStyle = `rgba(206,236,255,${(.45 + Math.min(.5, v / 18)).toFixed(2)})`; c.lineWidth = 2; c.stroke(); c.restore(); } c.lineCap = 'butt'; }
/** Schild neben dem Finger: Umweg, Zeit, Gewitter */
export function kursSchild(c: C, z: Zug, W: number, H: number) {
  const p = z.plan; if (!p) return; const l: [string, string][] = []; if (p.name) l.push([p.name, '#ffffff']); if (p.fehler) l.push([p.fehler, '#ffab95']);
  if (p.km) { const h = Math.round(p.dz); l.push([p.halt ? `${de(p.km)} km` : p.ausflug ? `Hin und zurück ${de(p.km)} km` : `${p.mehr < 0 ? '−' : '+'}${de(Math.abs(p.mehr))} km`, '#ffe9c0']); if (!p.fehler && !p.halt) { if (p.auftrag) { l.unshift([p.auftrag.text, p.auftrag.gut ? '#a8f0c0' : '#ffd27d']); if (p.auftrag.zusatz) l.splice(1, 0, [p.auftrag.zusatz, '#ffffff']); } if (p.auftrag?.d === undefined) l.push([p.ausflug ? `Zurück in ${dauer(p.zeit)}` : h > 0 ? `${dauer(h)} später da` : h < 0 ? `${dauer(-h)} früher da` : 'Gleich schnell da', h > 0 && !p.ausflug ? '#ffe9c0' : '#a8f0c0']); if (p.sturm) l.push([p.sturm > 1 ? `Durch ${p.sturm} Gewitter` : 'Durch ein Gewitter', '#ffab95']); else if (p.sturmAlt) l.push(['Am Gewitter vorbei', '#a8f0c0']); } }
  c.font = '600 15px Jost, sans-serif'; const w = Math.max(...l.map(([t]) => c.measureText(t).width)) + 24, hh = l.length * 21 + 14, x = Math.min(W - w - 8, z.x + 26), y = Math.max(8, Math.min(H - hh - 100, z.y - hh - 18)); c.beginPath(); c.roundRect(x, y, w, hh, 9); c.fillStyle = '#141a1cf0'; c.fill(); c.strokeStyle = p.fehler ? '#ff8468' : '#ffd27d'; c.lineWidth = 1.5; c.stroke(); c.textBaseline = 'middle'; l.forEach(([t, f], i) => { c.fillStyle = f; c.fillText(t, x + 12, y + 18 + i * 21); });
}
/** Farbe eines Kurses, der einem Auftrag dient */
export const kursFarbe = (u?: Urteil | null) => u?.gut ? '#7fe8a8' : '#ffd27d';
/** Bildpunkt auf dem Weg eines Schiffs, mit den kleinen Versätzen an den Landeplätzen */
const aufWeg = (pr: Pr, b: P[], L: number, x: number, v: number[][]) => { const q = pr(punkt(b, x)), t = L ? x / L : 0; return q && [q[0] + v[0][0] + (v[1][0] - v[0][0]) * t, q[1] + v[0][1] + (v[1][1] - v[0][1]) * t] as [number, number]; };
/** Anfasser eines Schiffs in Bildpunkten */
export const griffPunkte = (pr: Pr, s: Ship, max: number, v: number[][]) => { const b = weg(s), L = bahnKm(b); return griffe(s, max).flatMap(f => { const q = aufWeg(pr, b, L, f.x, v); return q ? [{ f, x: q[0], y: q[1] }] : []; }); };
/** Trifft ein Klick den Weg vor dem Schiff irgendwo, lässt er sich auch dort anfassen */
export function wegGriff(pr: Pr, s: Ship, max: number, v: number[][], x: number, y: number): Griff | null {
  const b = weg(s), L = bahnKm(b), n = 60; let top = 13, o: number | null = null, a = aufWeg(pr, b, L, s.done, v);
  for (let i = 1; i <= n; i++) { const e = aufWeg(pr, b, L, s.done + (L - s.done) * i / n, v); if (a && e) { const dx = e[0] - a[0], dy = e[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y); if (d < top) { top = d; o = s.done + (L - s.done) * (i - 1 + t) / n; } } a = e; }
  return o === null ? null : griffAn(s, max, o);
}
/** Runder Knopf zum Anfassen. gross: mit Pfeilen quer zum Weg, a ist die Richtung des Wegs */
function knopf(c: C, x: number, y: number, gross: boolean, a: number, farbe: string, puls: number) {
  const r = gross ? 15 : 9; if (gross && puls) { c.beginPath(); c.arc(x, y, r + 3 + puls * 16, 0, 7); c.strokeStyle = `rgba(255,226,160,${((1 - puls) * .85).toFixed(2)})`; c.lineWidth = 2.5; c.stroke(); }
  c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = farbe; c.shadowColor = '#000b'; c.shadowBlur = 9; c.shadowOffsetY = 2; c.fill(); c.shadowColor = 'transparent'; c.lineWidth = 2.5; c.strokeStyle = '#141a1c'; c.stroke();
  if (gross) { c.rotate(a + Math.PI / 2); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(d * 2.5, 0); c.lineTo(d * 9, 0); c.moveTo(d * 5.5, -3.5); c.lineTo(d * 9, 0); c.lineTo(d * 5.5, 3.5); } c.lineWidth = 2.2; c.stroke(); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 21, -6); c.lineTo(d * 28, 0); c.lineTo(d * 21, 6); c.strokeStyle = '#141a1c'; c.lineWidth = 6; c.stroke(); c.strokeStyle = farbe; c.lineWidth = 3; c.stroke(); } }
  c.restore();
}
/** Griffe, das Urteil über den jetzigen Kurs und der Weg des Ballons. Beim Ziehen folgt der Griff dem Finger */
export function zeichneGriffe(c: C, pr: Pr, s: Ship, max: number, v: number[][], u: Urteil | null, zug: Zug | null, still: boolean, W: number, H: number) {
  const w = zug?.plan?.auftrag ?? u; if (w?.spur && w.spur.length > 1) { const q = w.spur.map(p => pr(p)).filter(p => !!p), e = q.at(-1); c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p![0], p![1]) : c.moveTo(p![0], p![1])); c.setLineDash([2, 7]); c.lineCap = 'round'; c.strokeStyle = '#141a1ca0'; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#fff2d2'; c.lineWidth = 3; c.stroke(); c.setLineDash([]); if (e) { c.beginPath(); c.arc(e[0], e[1], 9, 0, 7); c.fillStyle = '#fff2d2b0'; c.fill(); c.strokeStyle = '#141a1c'; c.lineWidth = 2; c.stroke(); } c.lineCap = 'butt'; }
  const farbe = kursFarbe(w); if (zug) { knopf(c, zug.x, zug.y, true, -Math.PI / 2, zug.plan?.fehler ? '#ff8468' : farbe, 0); return; }
  const l = griffPunkte(pr, s, max, v), b = weg(s), L = bahnKm(b), haupt = l.find(o => !o.f.neu) ?? l[Math.floor(l.length / 2)], puls = still ? 0 : performance.now() / 1500 % 1;
  for (const o of l) { const p = aufWeg(pr, b, L, Math.max(0, o.f.x - 5), v), q = aufWeg(pr, b, L, Math.min(L, o.f.x + 5), v), a = p && q ? Math.atan2(q[1] - p[1], q[0] - p[0]) : 0; knopf(c, o.x, o.y, o === haupt || !o.f.neu, a, farbe, o === haupt && !s.via ? puls : 0); }
  if (!haupt || !w) return; const t = [w.text, ...(s.via ? [] : ['Hier anfassen und zur Seite ziehen'])]; c.font = '600 15px Jost, sans-serif'; const bw = Math.max(...t.map(x => c.measureText(x).width)) + 24, bh = t.length * 20 + 12, weit = Array.from({ length: 41 }, (_, i) => aufWeg(pr, b, L, s.done + (L - s.done) * i / 40, v)).filter(q => !!q), ende = weit.at(-1);
  // Das Schild weicht dem Weg, dem Ziel und dem Schiff aus
  const { x, y } = [[36, -bh - 16], [36, 20], [-bw - 36, -bh - 16], [-bw - 36, 20], [-bw / 2, -bh - 34], [-bw / 2, 34]].map(([dx, dy]) => [Math.max(8, Math.min(W - bw - 8, haupt.x + dx)), Math.max(8, Math.min(H - bh - 8, haupt.y + dy))]).map(([x, y]) => ({ x, y, n: weit.filter(q => q![0] > x - 8 && q![0] < x + bw + 8 && q![1] > y - 8 && q![1] < y + bh + 8).length + (ende && ende[0] > x - 90 && ende[0] < x + bw + 90 && ende[1] > y - 75 && ende[1] < y + bh + 80 ? 6 : 0) + (x < 400 && W > 860 ? 20 : 0) })).reduce((a, o) => o.n < a.n ? o : a); c.beginPath(); c.roundRect(x, y, bw, bh, 9); c.fillStyle = '#141a1cf0'; c.fill(); c.strokeStyle = farbe; c.lineWidth = 1.5; c.stroke(); c.textBaseline = 'middle'; t.forEach((q, i) => { c.fillStyle = i ? '#ffffff' : farbe; c.fillText(q, x + 12, y + 16 + i * 20); });
}
const dauer = (h: number) => h < 30 ? `${Math.round(h)} ${Math.round(h) === 1 ? 'Stunde' : 'Stunden'}` : `${de(h / 24, 1)} Tagen`.replace(/^1 Tagen/, '1 Tag');
// ---------- Zeichen ----------
const ZEICHEN: Record<FundArt | 'gegend', string> = {
  schiffbruch: 'M-9 2h18l-3 6h-12z M0 2v-12 M0 -10l7 9h-7', ballon: 'M0 -11a8 8 0 0 1 8 8c0 4-4 6-5 9h-6c-1-3-5-5-5-9a8 8 0 0 1 8-8z M-2.5 8h5v3h-5z', fest: 'M-9 -5h18v12h-18z M-9 -5l9 7 9-7', bergdorf: 'M-11 8l8-15 4 7 3-5 7 13z M-5 -3l2 2 2-2', treibgut: 'M-8 -6h16v13h-16z M-8 -6l16 13 M8 -6l-16 13', gegend: 'M-4.500 -5a4.800 4.800 0 1 1 6.500 4.500c-1.600 .7-2 1.500-2 3.500 M0 7.500v.6' };
const FARBE: Record<string, string> = { schiffbruch: '#b3341f', ballon: '#b3341f', fest: '#1f6d5a', bergdorf: '#2c5b86', treibgut: '#7a5a1e', gegend: '#3c3a36' };
/** Funde und unbekannte Gegenden. Gibt die Trefferflächen zurück */
export function zeichneZiele(c: C, pr: Pr, g: Game, W: number, H: number, still: boolean, an: string | null, k: number, text: (t: string, x: number, y: number, s: number, w?: number, col?: string, halo?: string) => void, funde = true) {
  const o: { id: string; x: number; y: number }[] = [], t = still ? 0 : performance.now() / 1000; for (const z of ziele(g)) {
    if (!funde && an !== z.id) continue;
    const q = pr(z.p); if (!q || q[0] < -30 || q[0] > W + 30 || q[1] < -30 || q[1] > H + 30) continue; const f = z.fund, hell = an === z.id, r = (f ? 17 : 13) * (hell ? 1.2 : 1), x = q[0], y = q[1] - (f ? 24 + Math.sin(t * 2 + (f.id % 7)) * 2.500 : 0), rest = f ? Math.max(0, (f.bis - g.hour) / 24) : 0; o.push({ id: z.id, x, y });
    if (f) { const w = (t * .5) % 1; c.beginPath(); c.ellipse(q[0], q[1], 6 + w * 20, (6 + w * 20) * .6, 0, 0, 7); c.strokeStyle = `rgba(255,214,125,${still ? .5 : (1 - w) * .9})`; c.lineWidth = 2.500; c.stroke(); c.beginPath(); c.moveTo(x - 6, y + r - 3); c.lineTo(x, q[1]); c.lineTo(x + 6, y + r - 3); c.fillStyle = '#f7ecd2'; c.fill(); }
    c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = f ? '#f7ecd2' : '#efe3c6d8'; c.shadowColor = '#000a'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.fill(); c.shadowColor = 'transparent'; c.lineWidth = f ? 3 : 2; c.strokeStyle = hell ? '#e0a94a' : FARBE[f?.art ?? 'gegend']; c.stroke();
    if (f && rest < 20) { c.beginPath(); c.arc(0, 0, r + 3.500, -1.571, -1.571 + 6.283 * Math.min(1, rest / 20)); c.strokeStyle = '#ffd27d'; c.lineWidth = 2.500; c.stroke(); } const m = r / 17 * .92; c.scale(m, m); c.lineWidth = 2.200; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = FARBE[f?.art ?? 'gegend']; c.stroke(new Path2D(ZEICHEN[f?.art ?? 'gegend'])); c.restore();
    if (hell || f && k > 900 || !f && k > 1500) { c.font = '600 14px Jost, sans-serif'; text(z.name, x - c.measureText(z.name).width / 2, y - r - 13, 14, 600); } } zeichneSonder(c, pr, g, W, H, t, an, k, o, text); return o;
}
const SONDER: Record<SonderArt, string> = { film: 'M-9 -5h12v11h-12z M3 -1l7-4v11l-7-4', ballon: ZEICHEN.ballon, sturm: 'M3 -10l-8 11h6l-3 9 9-12h-6z', hoheit: 'M-8 6l-2-12 6 5 4-8 4 8 6-5-2 12z', schatz: ZEICHEN.gegend, runde: ZEICHEN.fest };
/** Kreise, Ringe und Fähnchen der laufenden Sonderaufträge */
function zeichneSonder(c: C, pr: Pr, g: Game, W: number, H: number, t: number, an: string | null, k: number, o: { id: string; x: number; y: number }[], text: (t: string, x: number, y: number, s: number, w?: number, col?: string, halo?: string) => void) {
  for (const m of sonderMarken(g)) {
    const q = pr(m.p); if (!q) continue; const px = (km: number) => km / 6371 * k / Math.max(.05, Math.cos(m.p[1] * Math.PI / 180)), R = m.r ? px(m.r) : 0; if (q[0] < -R - 40 || q[0] > W + R + 40 || q[1] < -R - 40 || q[1] > H + R + 40) continue; const hell = an === m.id;
    if (R) { c.beginPath(); c.arc(q[0], q[1], R, 0, 7); if (m.innen) { c.closePath(); c.moveTo(q[0] + px(m.innen), q[1]); c.arc(q[0], q[1], px(m.innen), 0, 7); } c.fillStyle = m.innen ? 'rgba(150,220,255,.20)' : 'rgba(255,214,125,.18)'; c.fill('evenodd'); c.beginPath(); c.arc(q[0], q[1], R, 0, 7); c.setLineDash([9, 7]); c.lineDashOffset = -t * 9; c.strokeStyle = '#141a1ca0'; c.lineWidth = 4; c.stroke(); c.strokeStyle = m.innen ? '#a9e2ff' : '#ffd27d'; c.lineWidth = 2; c.stroke(); c.setLineDash([]); c.lineDashOffset = 0; if (m.innen) { c.beginPath(); c.arc(q[0], q[1], px(m.innen), 0, 7); c.strokeStyle = '#ff8468'; c.lineWidth = 2; c.stroke(); } }
    const neben = m.art === 'hoheit', /* neben der Stadt, damit ihr Name lesbar bleibt */ r = hell ? 19 : 16, x = q[0] + (neben ? 42 : 0), y = q[1] + (m.innen ? -R - 6 : m.art === 'runde' ? -40 : neben ? 24 : 0) + (m.art === 'ballon' ? Math.sin(t * 2) * 3 : 0); o.push({ id: m.id, x, y });
    if (neben) { c.beginPath(); c.moveTo(x - 9, y - 12); c.lineTo(q[0], q[1]); c.lineTo(x - 14, y + 5); c.fillStyle = '#f7ecd2'; c.fill(); }
    if (m.art === 'runde') { c.beginPath(); c.moveTo(x - 6, y + r - 3); c.lineTo(x, q[1]); c.lineTo(x + 6, y + r - 3); c.fillStyle = '#f7ecd2'; c.fill(); }
    c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = m.zahl ? '#ffd27d' : '#f7ecd2'; c.shadowColor = '#000a'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.fill(); c.shadowColor = 'transparent'; c.lineWidth = 3; c.strokeStyle = m.eilig ? '#b3341f' : hell ? '#e0a94a' : '#1f6d5a'; c.stroke();
    if (m.zahl) { c.font = '700 18px Jost, sans-serif'; c.fillStyle = '#2a1f14'; c.fillText(m.zahl, -c.measureText(m.zahl).width / 2, 1); } else { c.scale(.86, .86); c.lineWidth = 2.200; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = m.eilig ? '#b3341f' : '#1f6d5a'; c.stroke(new Path2D(SONDER[m.art])); } c.restore();
    if (m.art !== 'runde' || m.eilig) { const n = m.eilig ? 'Eilbrief: Halt 1 oder 2' : m.name; c.font = '600 14px Jost, sans-serif'; text(n, x - c.measureText(n).width / 2, neben ? y + r + 13 : y - r - 11, 14, 600); }
  }
}
/** Dunst über allem, wo noch kein eigenes Schiff war */
export function createDunst() {
  const cv = document.createElement('canvas'), x = cv.getContext('2d', { willReadFrequently: true })!, F = 9; let alt = '', s0 = ''; const rausch = (a: number, b: number) => Math.sin(a * .9 + 1.7 * Math.sin(b * .7)) * .5 + Math.sin(b * 1.3 + 1.1 * Math.sin(a * 1.9)) * .3 + Math.sin(a * 3.1 + b * 2.7) * .2;
  return (c: C, pr: Pr, g: Game, W: number, H: number, key: string) => {
    const s = sicht(g); if (key !== alt || s !== s0) { alt = key; s0 = s; const w = cv.width = Math.ceil(W / F) + 1, h = cv.height = Math.ceil(H / F) + 1, im = x.createImageData(w, h), lon: number[] = [], lat: number[] = []; for (let i = 0; i < w; i++) lon.push(pr.invert!([i * F, H / 2])![0]); for (let j = 0; j < h; j++) lat.push(pr.invert!([W / 2, j * F])![1]); const at = (a: number, b: number) => b < 0 || b >= HOCH ? 0 : s.charCodeAt(b * BREIT + (a + BREIT) % BREIT) - 48;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = (lon[i] + 180) / RASTER - .5, v = (lat[j] + 90) / RASTER - .5, a = Math.floor(u), b = Math.floor(v), f = u - a, e = v - b, hell = (at(a, b) * (1 - f) + at(a + 1, b) * f) * (1 - e) + (at(a, b + 1) * (1 - f) + at(a + 1, b + 1) * f) * e, r = rausch(lon[i], lat[j]), z = Math.min(1, Math.max(0, (hell + r * .16 - .28) / .5)), o = (j * w + i) * 4, m = 1 - z * z * (3 - 2 * z); im.data[o] = 214 + r * 6; im.data[o + 1] = 205 + r * 6; im.data[o + 2] = 182 + r * 5; im.data[o + 3] = m * (170 + r * 9); }
      x.putImageData(im, 0, 0); }
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, 0, cv.width, cv.height, -F / 2, -F / 2, cv.width * F, cv.height * F);
  };
}
