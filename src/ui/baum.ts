// Technikbaum: sieben Zeilen, eine je Ast, von links nach rechts. Verschiebbar und stufenlos zu vergrößern.
import { TECHS, tech, type Branch } from '../sim/data';
import { EFF, MASTERS, MEISTER_PREIS, MEISTER_STUFEN, MEISTER_TECHNIK, SKILLS, STUFEN, stufeVon, wirkung, xpFuer, type Eff, type Master, type Skill } from '../sim/baum';
import * as G from '../sim/game';
import type { Game } from '../sim/game';
import { FACTS } from './facts';
import { nutzenVon } from './nutzen';
import { abbruchKnopf } from './abbruch';
import { kostenKurz, restKosten } from './ingenieure';
import { tageskosten } from '../sim/ingenieure';
import { img } from './bilder';
import { de, mark } from './fmt';
import { breite, hoehe, teil } from './teile';
import { AESTE, KNOTEN, SPALTEN, type Knoten } from './baumlage';
export { AESTE };
const LUECKE = 14, LINKS = 86, RECHTS = 8, OBEN = 5, ZWISCHEN = 7, MIN_B = 1060, MIN_H = 490;
const kn = new Map(KNOTEN.map(k => [k.id, k]));
/** Maße des Baums. Er füllt die Fläche genau aus, nur sehr kleine Fenster zeigen einen Ausschnitt. */
const M = { W: 0, H: 0, w: 0, h: 0, sx: 0, sy: 0, zeile: 0 };
function messen() {
  const [W, H] = flaeche(); M.W = Math.max(MIN_B, W); M.H = Math.max(MIN_H, H); M.zeile = (M.H - 2 * OBEN + ZWISCHEN) / AESTE.length; M.sy = (M.zeile - ZWISCHEN) / 2;
  M.sx = (M.W - LINKS - RECHTS + LUECKE) / SPALTEN; M.w = Math.round(M.sx - LUECKE); M.h = Math.round(Math.min(48, M.sy - 5));
}
const zeileY = (b: Branch) => OBEN + AESTE.findIndex(a => a.id === b) * M.zeile;
/** Linke Kante und Mitte der Höhe eines Felds */
const ort = (k: Knoten): [number, number] => [Math.round(LINKS + k.spalte * M.sx), Math.round(zeileY(k.branch) + (k.reihe + .5) * M.sy)];
const mittePunkt = (k: Knoten): [number, number] => { const [x, y] = ort(k); return [x + M.w / 2, y]; };

// ---------- Kamera ----------
export const kamera = { x: 0, y: 0, z: 0 };
let gleiten = 0;
const flaeche = () => { const e = document.querySelector<HTMLElement>('.baum'); return e?.clientHeight ? [e.clientWidth, e.clientHeight] : [breite() - (innerWidth <= 1250 ? 312 : 376), hoehe() - 36]; };
const kleinste = () => { const [W, H] = flaeche(); return Math.min(1, W / M.W, H / M.H); };
const stil = () => `--z:${kamera.z.toFixed(4)};transform:scale(${kamera.z.toFixed(4)}) translate(${-kamera.x.toFixed(1)}px,${-kamera.y.toFixed(1)}px)`;
const weltKlasse = () => `welt${performance.now() < gleiten ? ' gleit' : ''}`;
function zeichne() { const w = document.querySelector<HTMLElement>('.baum .welt'); if (w) { w.style.cssText = stil(); w.className = weltKlasse(); } }
const halten = (v: number, sicht: number, ganz: number) => sicht >= ganz ? ganz / 2 : Math.min(ganz - sicht / 2, Math.max(sicht / 2, v));
const grenze = () => { const [W, H] = flaeche(); kamera.z = Math.min(2.2, Math.max(kleinste(), kamera.z)); kamera.x = halten(kamera.x, W / kamera.z, M.W); kamera.y = halten(kamera.y, H / kamera.z, M.H); };
/** Fährt zu einem Ast oder zeigt den ganzen Baum */
export function fliege(ziel: string) {
  messen(); const [W] = flaeche(), i = AESTE.findIndex(a => a.id === ziel); kamera.z = i < 0 ? kleinste() : 1.6; kamera.x = i < 0 ? M.W / 2 : W / 2 / kamera.z; kamera.y = i < 0 ? M.H / 2 : zeileY(AESTE[i].id) + M.sy; grenze(); gleiten = performance.now() + 700;
}
export function zeigeKnoten(id: string) { const k = kn.get(id); if (!k) return; messen(); [kamera.x, kamera.y] = mittePunkt(k); grenze(); teil.technik = k.branch; gleiten = performance.now() + 700; }
export function zoom(f: number, px = 0, py = 0) { const z = kamera.z; kamera.z = Math.min(2.2, Math.max(kleinste(), z * f)); kamera.x += px * (1 / z - 1 / kamera.z); kamera.y += py * (1 / z - 1 / kamera.z); grenze(); }
/** Ziehen, Rad und zwei Finger. Hört am festen Behälter der Oberfläche, weil der Baum selbst neu gezeichnet wird. */
let neu = () => {};
export function baumEingaben(ui: HTMLElement, render: () => void) {
  neu = render;
  const f = new Map<number, [number, number]>(); let weg = 0, zog = false;
  const drin = (e: Event) => (e.target as Element).closest?.<HTMLElement>('.baum'), mitte = (b: HTMLElement, x: number, y: number): [number, number] => { const r = b.getBoundingClientRect(); return [x - r.x - r.width / 2, y - r.y - r.height / 2]; };
  ui.addEventListener('pointerdown', e => { const b = drin(e); if (!b || (e.pointerType === 'mouse' && e.button)) return; f.set(e.pointerId, [e.clientX, e.clientY]); if (f.size === 1) { weg = 0; zog = false; } gleiten = 0; });
  addEventListener('pointermove', e => { const a = f.get(e.pointerId); if (!a) return; const b = document.querySelector<HTMLElement>('.baum'); if (!b) { f.clear(); return; } const dx = e.clientX - a[0], dy = e.clientY - a[1]; weg += Math.hypot(dx, dy); if (weg < 6) return; zog = true; b.classList.add('zieht');
    const alt = [...f.values()]; f.set(e.pointerId, [e.clientX, e.clientY]); const neu = [...f.values()]; if (neu.length > 1) { const d = (q: [number, number][]) => Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]); zoom(d(neu) / Math.max(1, d(alt)), ...mitte(b, (neu[0][0] + neu[1][0]) / 2, (neu[0][1] + neu[1][1]) / 2)); } kamera.x -= dx / kamera.z / neu.length; kamera.y -= dy / kamera.z / neu.length; grenze(); zeichne(); });
  const los = (e: PointerEvent) => { f.delete(e.pointerId); if (!f.size) document.querySelector('.baum')?.classList.remove('zieht'); }; addEventListener('pointerup', los); addEventListener('pointercancel', los);
  ui.addEventListener('click', e => { if (zog && drin(e)) { zog = false; e.stopPropagation(); e.preventDefault(); } }, true);
  ui.addEventListener('wheel', e => { const b = drin(e); if (!b) return; e.preventDefault(); gleiten = 0; zoom(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0015)), ...mitte(b, e.clientX, e.clientY)); zeichne(); }, { passive: false });
  // Mit der Tastatur erreichte Knoten rücken ins Bild
  ui.addEventListener('focusin', e => { const b = drin(e), n = (e.target as HTMLElement).dataset.id; if (!b) return; b.scrollTo(0, 0); const k = n && (e.target as Element).matches('.knoten:focus-visible') && kn.get(n); if (k) { const r = b.getBoundingClientRect(), q = (e.target as Element).getBoundingClientRect(); if (q.left < r.left || q.right > r.right || q.top < r.top || q.bottom > r.bottom) { [kamera.x, kamera.y] = mittePunkt(k); grenze(); zeichne(); } } });
}

// ---------- Zeichnen ----------
const ZEICHEN: Record<string, string> = {
  feder: '<path d="M20 4C10 4 6 10 6 18M6 18c6 0 12-3 14-14M4 21l6-8"/>', wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8a2.500 2.500 0 1 1-2.500 2.500"/>', kraft: '<path d="M12 12c-1-6 1-9 4-9 2 4-1 7-4 9zM12 12c6-1 9 1 9 4-4 2-7-1-9-4zM12 12c1 6-1 9-4 9-2-4 1-7 4-9zM12 12c-6 1-9-1-9-4 4-2 7 1 9 4z"/>', ballon: '<path d="M12 3a7 7 0 0 1 7 7c0 4-4 6-5 8h-4c-1-2-5-4-5-8a7 7 0 0 1 7-7zM10 21h4"/>', schild: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8 12l3 3 5-6"/>',
  weg: '<path d="M4 20c0-8 16-6 16-14M4 20l-1-4M4 20l4-1M17 6a3 3 0 1 0 6 0 3 3 0 0 0-6 0"/>', geld: '<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 8v8M15 8v8M9 12h6"/>', hammer: '<path d="M4 20l9-9M10 6l4-3 7 7-3 4zM13 11l-3-5"/>', blitz: '<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>', flamme: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 2 2 2 3 3 1-3 0-5 0-8z"/>', tropfen: '<path d="M12 3c4 6 6 8 6 12a6 6 0 0 1-12 0c0-4 2-6 6-12z"/>', brief: '<path d="M3 6h18v12H3zM3 7l9 7 9-7"/>', kiste: '<path d="M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9"/>',
  uhr: '<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l4 2"/>', muetze: '<path d="M4 11c0-6 16-6 16 0l-2 4H6zM6 15c3 3 9 3 12 0M12 7v3"/>', warnung: '<path d="M12 4l9 16H3zM12 10v5M12 17.500v.5"/>', leute: '<path d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-8 12-8 12 0M16 11a2.500 2.500 0 1 0 0-5M16 14c4 0 6 2 6 6"/>', halle: '<path d="M3 20V11c5-8 13-8 18 0v9M3 20h18M9 20v-6h6v6"/>', zirkel: '<path d="M12 4l6 16M12 4L6 20M8 14c3 2 5 2 8 0M12 4a1 1 0 1 0 0-.010"/>', stern: '<path d="M12 3l3 6 6 1-4.500 4 1 7-5.500-3-5.500 3 1-7L3 10l6-1z"/>',
};
const BILD: Record<Eff, string> = { gerippe: 'feder', widerstand: 'wind', schraube: 'kraft', auftrieb: 'ballon', festigkeit: 'schild', reichweite: 'weg', zelle: 'feder', preis: 'geld', bau: 'hammer', verschleiss: 'schild', schaden: 'schild', sturm: 'blitz', brand: 'flamme', verbrauch: 'tropfen', fahrgeld: 'geld', postgeld: 'brief', fracht: 'kiste', abfertigung: 'uhr', heimat: 'uhr', ermuedung: 'muetze', lernen: 'muetze', zwischenfall: 'warnung', tempo: 'wind', gas: 'ballon', helium: 'ballon', nachfrage: 'leute', unterhalt: 'hammer', hallen: 'halle', hafen: 'halle', ueberholung: 'hammer', forschung: 'zirkel', ruhm: 'stern', vertrauen: 'stern', flugzeug: 'leute' };
const FEINZEICHEN = `<svg viewBox="0 0 24 24">${ZEICHEN.feder}</svg>`;
const zeichen = (s: Skill) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ZEICHEN[BILD[Object.keys(s.eff)[0] as Eff]]}</svg>`;
export const techBild = (id: string) => img(({ helium: 'ware_helium', mast: 'hafen_2' } as Record<string, string>)[id] ?? 'tech_' + id, '');
type Lage = 'own' | 'now' | 'open' | 'shut' | 'zu';
const farbe = (b: Branch) => AESTE.find(a => a.id === b)!.farbe;
function lage(g: Game, k: Knoten): Lage {
  if (k.art === 'technik') return G.has(g, k.id) ? 'own' : g.research?.id === k.id ? 'now' : G.techOpen(g, k.id) ? 'open' : 'shut'; if (k.art === 'fein') return G.rang(g, k.id) ? 'own' : G.has(g, SKILLS.find(s => s.id === k.id)!.at) ? 'open' : 'shut';
  if (G.rang(g, k.id)) return 'own'; if (MASTERS.some(m => m.branch === k.branch && m.id !== k.id && G.rang(g, m.id))) return 'zu'; const f = G.meisterStand(g, k.branch); return f.technik >= MEISTER_TECHNIK && f.stufen >= MEISTER_STUFEN ? 'open' : 'shut';
}
/** Alles, was vor einer Technik kommen muss */
function vorher(id: string, s = new Set<string>()) { const t = TECHS.find(t => t.id === id); for (const r of t?.req ?? []) if (!s.has(r)) { s.add(r); vorher(r, s); } return s; }
/** Rechtwinklig mit runden Ecken. Führt der Weg an Feldern vorbei, läuft er zwischen den beiden Reihen. */
function weg(a: Knoten, b: Knoten) {
  const [x0, y0] = ort(a), [x1, y1] = ort(b), v = a.reihe ? 1.5 : -1.5, xa = x0 + M.w, xm = xa + LUECKE / 2 + v, xn = x1 - LUECKE / 2 + v, yk = zeileY(a.branch) + M.sy + v;
  const P: [number, number][] = b.spalte - a.spalte > 1 ? [[xa, y0], [xm, y0], [xm, yk], [xn, yk], [xn, y1], [x1, y1]] : y0 === y1 ? [[xa, y0], [x1, y1]] : [[xa, y0], [xm, y0], [xm, y1], [x1, y1]];
  let d = `M${xa} ${y0}`; for (let i = 1; i < P.length - 1; i++) { const [p, q, n] = [P[i - 1], P[i], P[i + 1]], r = Math.min(5, Math.hypot(q[0] - p[0], q[1] - p[1]) / 2, Math.hypot(n[0] - q[0], n[1] - q[1]) / 2), e = (o: number[]) => `${(q[0] + Math.sign(o[0] - q[0]) * r).toFixed(1)} ${(q[1] + Math.sign(o[1] - q[1]) * r).toFixed(1)}`; d += `L${e(p)}Q${q[0]} ${q[1]} ${e(n)}`; }
  return d + `L${x1} ${y1}`;
}
/** Verbindungen zu anderen Ästen erscheinen nur zur gewählten Technik, sonst kreuzen sie das ganze Bild */
function bogen(a: Knoten, b: Knoten) { const [x0, y0] = mittePunkt(a), [x1, y1] = mittePunkt(b), s = y1 > y0 ? 1 : -1, ya = y0 + s * M.h / 2, yb = y1 - s * M.h / 2, m = (ya + yb) / 2; return `M${x0} ${ya}C${x0} ${m} ${x1} ${m} ${x1} ${yb}`; }
function linien(g: Game, wahl: string) {
  const vor = vorher(wahl), an = (id: string) => id === wahl || vor.has(id); let u = '', o = '', q = '';
  for (const t of TECHS) for (const r of t.req) {
    const a = kn.get(r)!, b = kn.get(t.id)!, w = an(t.id) && an(r), folgt = r === wahl, k = w ? 'wahl' : folgt ? 'folgt' : G.has(g, r) ? G.has(g, t.id) ? 'an' : 'offen' : 'aus', p = (k2: string, d: string) => `<path class="${k2}" style="--f:${farbe(a.branch)}" d="${d}"/>`;
    if (a.branch !== b.branch) { if (w || folgt) q += p('quer ' + k, bogen(a, b)); } else if (w || folgt) o += p(k, weg(a, b)); else if (k === 'an') o = p(k, weg(a, b)) + o; else u += p(k, weg(a, b));
  }
  return q + u + o;
}
const HAKEN = '<svg viewBox="0 0 20 20"><path d="M4 10.500l4 4L16 5.500"/></svg>', SCHLOSS = '<svg viewBox="0 0 20 20"><path d="M5 9h10v8H5zM7 9V6a3 3 0 0 1 6 0v3"/></svg>';
/** Trennstellen und kurze Namen für die schmalen Felder. Der volle Name steht rechts und im Hinweis. */
const KURZ: Record<string, string> = {
  kiel: 'Innerer Laufgang', m145: 'Sechszylinder 145 PS', turbine: 'Turbine 2.000 PS', diesel: 'Diesel 1.200 PS', verstell: 'Verstell-propeller', lader: 'Abgas-turbolader', haeutchen: 'Goldschläger-haut', rueck: 'Heliumrück-gewinnung', wasser: 'Wasser aus Abgas', dreieck: 'Dreiecks-träger', last: 'Belastungs-probe', telegraf: 'Maschinen-telegraf', kuehler: 'Bienenwaben-kühler', ventil: 'Überdruck-ventile', gelatine: 'Kunststoff-zellen', schein: 'Bugschein-werfer', weltwetter: 'Weltwetter-netz', karten: 'Bordpost-karten', salon: 'Fahrgast-salon', strom: 'Stromlinien-rumpf', kreisel: 'Kreisel-kompass', leitwerk: 'Kreuz-leitwerk', lack: 'Aluminium-lack', umkehr: 'Umkehr-getriebe', reinigung: 'Gas-reinigung', wartung: 'Wartungs-plan', kabine: 'Schlaf-kabinen', m_hafen: 'Welt-flughafen', m_fern: 'Ohne Zwischenstopp',
};
const kurzName = (id: string, n: string) => (KURZ[id] ?? n).replace(/-(?=[a-zäöü])/g, '&shy;').replace(/ PS$/, '&nbsp;PS');
function knoten(g: Game, k: Knoten, wahl: string, vor: Set<string>) {
  const l = lage(g, k), s = k.art === 'fein' ? SKILLS.find(x => x.id === k.id)! : null, m = k.art === 'meister' ? MASTERS.find(x => x.id === k.id)! : null, n = s ?? m ?? tech(k.id), r = G.rang(g, k.id), geht = k.art !== 'technik' && !G.skillProblem(g, k.id), now = l === 'now' ? g.research!.pts / G.techCost(g, k.id) : 0, [x, y] = ort(k);
  const sagt = k.art === 'fein' ? `Stufe ${r} von ${STUFEN}` : { own: 'Beherrscht', now: 'In Arbeit', open: 'Möglich', shut: 'Gesperrt', zu: 'Nicht mehr wählbar' }[l];
  const kopf = `data-key="k${k.id}" data-act="tech" data-id="${k.id}" aria-pressed="${wahl === k.id}" aria-label="${n.name}, ${sagt}" title="${n.name}, ${sagt}: ${s ? wirkung(s.eff, Math.min(STUFEN, r + 1)).join(', ') : m ? wirkung(m.eff).join(', ') : tech(k.id).text}"`, klasse = `tech knoten ${k.art} ${l}${geht ? ' geht' : ''}${r === STUFEN ? ' voll' : ''}${vor.has(k.id) ? ' vor' : ''}`;
  if (s) return `<button class="${klasse}" ${kopf} style="--f:${farbe(k.branch)};--p:${r * 120}deg;left:${x + M.w - 10}px;top:${Math.round(y - M.h / 2 - 6)}px"><span class="rund">${zeichen(s)}</span></button>`;
  return `<button class="${klasse}" ${kopf} style="--f:${farbe(k.branch)};left:${x}px;top:${Math.round(y - M.h / 2)}px;width:${M.w}px;height:${M.h}px"><span class="foto">${m ? img(m.bild, '') : techBild(k.id)}</span><span class="zustand">${l === 'own' ? HAKEN : l === 'shut' || l === 'zu' ? SCHLOSS : ''}</span><span class="name">${kurzName(k.id, n.name)}</span>${l === 'now' ? `<span class="lauf" style="width:${(now * 100).toFixed(1)}%"></span>` : ''}</button>`;
}
const kette = (g: Game, l: string, ids: string[]) => ids.length ? `<div class="kette"><span>${l}</span>${ids.map(r => { const da = G.has(g, r) || !!G.rang(g, r); return `<button class="small ${da ? 'da' : ''}" data-act="tech-zeigen" data-id="${r}">${da ? '✓ ' : ''}${kn.get(r)?.art === 'technik' ? tech(r).name : SKILLS.find(s => s.id === r)!.name}</button>`; }).join('')}</div>` : '';
const liste = (a: string[]) => `<ul class="wirkt">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const nutzenHtml = (id: string) => { const n = nutzenVon(id); return `<div class="nutzen"><b>Nutzen</b><p>${n.text}</p>${n.wann ? `<small>${n.wann}</small>` : ''}</div>`; };
function seiteTechnik(g: Game, id: string) {
  const t = tech(id), now = g.research, da = G.has(g, id), op = G.techOpen(g, id), run = now?.id === id, miss = t.req.filter(r => !G.has(g, r)), frueh = t.year - G.yearOf(g), tage = de(Math.max(0, G.techCost(g, id) - (run ? now!.pts : 0)) / Math.max(1, G.tempo(g, id) || 1)), preis = Math.ceil(Math.max(0, G.techCost(g, id) - (run ? now!.pts : 0)) / Math.max(1, G.tempo(g, id) || 1)) * tageskosten(g).summe;
  return `<div class="gross" data-key="g${id}">${techBild(id)}</div><h2>${t.name}</h2><p>${t.text}</p>${nutzenHtml(id)}<p class="soft sm">${FACTS[id] ?? ''}</p>${da ? '' : `<dl class="kv"><dt>Ingenieurtage</dt><dd>${de(G.techCost(g, id))}${frueh > 0 ? `, sinkt bis ${t.year}` : ''}</dd>${op ? `<dt>${run ? 'Gehälter noch' : 'Gehälter dafür'}</dt><dd>etwa ${mark(preis)}</dd>` : ''}</dl>`}${kette(g, 'Baut auf', t.req)}${kette(g, 'Öffnet', TECHS.filter(x => x.req.includes(id)).map(x => x.id))}${kette(g, 'Verfeinern', SKILLS.filter(s => s.at === id).map(s => s.id))}<div class="forschzeile"><button class="main" data-act="research" data-id="${id}" ${op && !run ? '' : 'disabled'}>${da ? 'Beherrscht' : run ? `Noch ${tage} Tage` : op ? `Erforschen, ${tage} Tage` : `Erst: ${miss.map(r => tech(r).name).join(', ')}`}</button>${run ? abbruchKnopf(g, 'forschung', id) : ''}</div>`;
}
function seiteFein(g: Game, s: Skill) {
  const r = G.rang(g, s.id), p = G.skillProblem(g, s.id);
  return `<div class="gross fein" data-key="g${s.id}" style="--f:${farbe(s.branch)}">${techBild(s.at)}<span>${zeichen(s)}</span></div><h2>${s.name}</h2><p class="soft">${s.text}</p>${nutzenHtml(s.id)}<div class="feinstufen">${[1, 2, 3].map(i => `<div class="${i <= r ? 'an' : i === r + 1 ? 'dran' : ''}"><b>Stufe ${i}</b><span>${wirkung(s.eff, i).join(', ').replace(/ %/g, '&nbsp;%')}</span></div>`).join('')}</div>${kette(g, 'Gehört zu', [s.at])}<button class="main" data-act="lernen" data-id="${s.id}" ${p ? 'disabled' : ''}>${p ?? `Stufe ${r + 1} lernen, 1 Patent`}</button>`;
}
function seiteMeister(g: Game, m: Master) {
  const p = G.skillProblem(g, m.id), f = G.meisterStand(g, m.branch), o = MASTERS.find(x => x.branch === m.branch && x.id !== m.id)!, hat = !!G.rang(g, m.id), z = (n: number, max: number) => `<dd class="${n >= max ? 'good' : ''}">${Math.min(n, max)} von ${max}</dd>`;
  return `<div class="gross" data-key="g${m.id}">${img(m.bild, '')}</div><h2>Meisterschaft: ${m.name}</h2><p class="soft">${m.text}</p>${liste(wirkung(m.eff))}${nutzenHtml(m.id)}<dl class="kv"><dt>Techniken im Ast ${m.branch}</dt>${z(f.technik, MEISTER_TECHNIK)}<dt>Verfeinerungsstufen</dt>${z(f.stufen, MEISTER_STUFEN)}</dl>${hat ? '' : `<p class="sm soft">Nur eine von zwei: Die andere ist <button class="link" data-act="tech-zeigen" data-id="${o.id}">${o.name}</button>.</p>`}<button class="main" data-act="lernen" data-id="${m.id}" ${p ? 'disabled' : ''}>${hat ? 'Gemeistert' : p ?? `Meisterschaft wählen, ${MEISTER_PREIS} Patente`}</button>`;
}
const zaehl = (g: Game, b: Branch) => { const a = TECHS.filter(t => t.branch === b); return [a.filter(t => G.has(g, t.id)).length, a.length]; };
/** Was das Zeichenbüro gerade tut, was es kostet und wie viele Patente frei sind. Steht rechts über der Beschreibung. */
function laufend(g: Game, bar: (v: number, c?: string) => string) {
  const now = g.research, st = stufeVon(g.x.xp), a = xpFuer(st), b = xpFuer(st + 1), frei = G.patente(g), rest = restKosten(g), tage = now ? de(Math.max(0, G.techCost(g, now.id) - now.pts) / Math.max(1, G.tempo(g, now.id))) : '';
  return `<section class="card techlauf" data-key="techlauf" aria-label="Laufende Entwicklung">${now ? `<button class="laufend card" data-act="tech-zeigen" data-id="${now.id}" title="${tech(now.id).name} im Baum zeigen">${techBild(now.id)}<span><small>In Entwicklung</small><b>${tech(now.id).name}</b><small>Noch ${tage} Tage${rest === null ? '' : `, ${mark(rest)}`}</small></span></button>${bar(now.pts / G.techCost(g, now.id), 'r')}` : '<p class="leer"><b>Das Zeichenbüro hat nichts zu tun.</b><small>Wähle ein helles Feld und lass es erforschen.</small></p>'}
<div class="stufe" title="Erfahrung bringen Fahrten, neue Schiffe, Aufträge, Ziele, Forschung und bestandene Zwischenfälle. Jede Stufe gibt ein Patent. Bis zur nächsten fehlen ${de(b - g.x.xp)}."><b>Stufe ${st}</b><span class="xp">${bar((g.x.xp - a) / (b - a), 'a')}</span><b class="patent ${frei ? 'da' : ''}">${frei} ${frei === 1 ? 'Patent' : 'Patente'}</b></div><div class="row sb">${kostenKurz(g, true)}${Object.keys(g.x.skills).length ? '<button class="small" data-act="umlernen" title="Alle vergebenen Patente zurückholen">Neu verteilen</button>' : ''}</div></section>`;
}
export function baum(g: Game, wahl: string, bar: (v: number, c?: string) => string) {
  messen(); if (!kn.has(wahl)) wahl = 'dreieck'; if (!kamera.z) { fliege(teil.technik ?? 'alle'); if (kamera.z < 1) { kamera.z = 1; kamera.x = kamera.y = 0; } gleiten = 0; } grenze();
  // Erst nach dem Zeichnen steht die wahre Größe fest. Weicht sie ab, ordnet sich der Baum einmal neu.
  const W0 = M.W, H0 = M.H; requestAnimationFrame(() => { if (!document.querySelector('.baum')) return; messen(); if (Math.abs(M.W - W0) > 1 || Math.abs(M.H - H0) > 1) neu(); });
  const s = SKILLS.find(x => x.id === wahl), m = MASTERS.find(x => x.id === wahl), vor = vorher(wahl), box = `viewBox="0 0 ${M.W} ${M.H}" style="width:${M.W}px;height:${M.H}px" aria-hidden="true"`;
  return `<div class="techcols"><div class="baumfeld card${M.h < 34 ? ' flach' : ''}"><div class="baumkopf"><span class="zeichenerkl"><span class="own"><i>${HAKEN}</i>Beherrscht</span><span class="open"><i></i>Möglich</span><span class="shut"><i>${SCHLOSS}</i>Gesperrt</span><span class="meisterkl"><i></i>Meisterschaft</span><span class="feinerkl"><i>${FEINZEICHEN}</i>Verfeinerung</span></span><span class="lupe"><button class="small" data-act="teil" data-id="technik:alle" aria-label="Ganzen Baum zeigen" title="Ganzen Baum zeigen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button><button class="small" data-act="lupe" data-id="0.74" aria-label="Weiter weg" title="Weiter weg">−</button><button class="small" data-act="lupe" data-id="1.35" aria-label="Näher heran" title="Näher heran">+</button></span></div>
<div class="baum" data-key="baum" role="group" aria-label="Technikbaum"><div class="${weltKlasse()}" style="${stil()}">${AESTE.map((x, i) => `<div class="baumzeile" style="top:${Math.round(zeileY(x.id) - ZWISCHEN / 2)}px;width:${M.W}px;height:${Math.round(M.zeile)}px"${i ? '' : ' data-erste'}></div>`).join('')}<svg class="netz" ${box}>${linien(g, wahl)}</svg>${AESTE.map(x => { const [n, von] = zaehl(g, x.id); return `<button class="ast" data-key="a${x.id}" data-act="teil" data-id="technik:${x.id}" title="${x.ziel}. Klicken holt die Zeile heran." style="--f:${x.farbe};top:${Math.round(zeileY(x.id) + M.sy)}px"><b>${x.id}</b><i>${n} von ${von}</i><span class="anteil"><span style="width:${n / von * 100}%"></span></span></button>`; }).join('')}${KNOTEN.map(k => knoten(g, k, wahl, vor)).join('')}</div></div></div>
<div class="techrechts">${laufend(g, bar)}<aside class="part" aria-live="polite">${s ? seiteFein(g, s) : m ? seiteMeister(g, m) : seiteTechnik(g, wahl)}</aside></div></div>`;
}
export { EFF };
