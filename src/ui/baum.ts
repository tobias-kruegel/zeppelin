// Technik als Fähigkeitenbaum: sieben Äste um eine Mitte, verschiebbar und stufenlos zu vergrößern
import { TECHS, tech, type Branch } from '../sim/data';
import { EFF, MASTERS, MEISTER_PREIS, MEISTER_STUFEN, MEISTER_TECHNIK, SKILLS, STUFEN, stufeVon, wirkung, xpFuer, type Eff, type Master, type Skill } from '../sim/baum';
import * as G from '../sim/game';
import type { Game } from '../sim/game';
import { FACTS } from './facts';
import { nutzenVon } from './nutzen';
import { img } from './bilder';
import { de, mark } from './fmt';
import { breite, hoehe, teil } from './teile';
/** Reihenfolge rund um die Mitte: Äste mit gemeinsamen Vorarbeiten liegen nebeneinander */
export const AESTE: { id: Branch; farbe: string; ziel: string }[] = [
  { id: 'Gerippe', farbe: '#4da6ff', ziel: 'Leichter und fester bauen' }, { id: 'Reise', farbe: '#ff70b0', ziel: 'Gäste, Post und Fracht' }, { id: 'Betrieb', farbe: '#ffd43b', ziel: 'Pünktlich und sicher ans Ziel' }, { id: 'Gas', farbe: '#2fd8cc', ziel: 'Auftrieb ohne Gefahr' },
  { id: 'Hallen', farbe: '#8fdc4c', ziel: 'Größer, schneller, billiger bauen' }, { id: 'Antrieb', farbe: '#ff6a3d', ziel: 'Mehr Kraft, weniger Verbrauch' }, { id: 'Form', farbe: '#b083ff', ziel: 'Schnell und ruhig durch die Luft' },
];
/** Lage im Ast: Abstand von der Mitte (Ringe) und Versatz zur Seite */
const LAGE: Record<string, [number, number]> = {
  draht: [-.62, .55], dreieck: [0, 0], niet: [1.05, -.95], dural: [1.1, 0], kiel: [1.05, .95], ringe: [2.2, .25], last: [2.15, 1.35], schweiss: [3.2, -.45], leicht: [3.2, .75], v_loch: [.4, -.72], v_nietprobe: [1.95, -1.3], v_zuschnitt: [1.9, -.5], v_spanten: [1.62, 1.72], m_feder: [4.35, -.65], m_fels: [4.35, .65],
  leinen: [-.62, -.55], gondeln: [0, 0], lack: [1.05, -.95], strom: [1.1, 0], leitwerk: [1.05, .95], windkanal: [2.2, -.25], ruder: [2.15, 1.25], heck: [3.2, -.25], v_huelle: [.4, .72], v_naht: [1.85, -1.35], v_flossen: [1.62, 1.72], v_modell: [2.75, .5], m_band: [4.35, -.65], m_ruhe: [4.35, .65],
  kuehler: [-.62, -.45], telegraf: [.35, -1], m85: [0, 0], schraube: [1.05, -.95], m145: [1.05, .2], m240: [2.1, .1], umkehr: [2, 1.25], m550: [3.1, -.5], blaugas: [3.1, .75], verstell: [4.05, -1.45], diesel: [4.15, -.2], turbine: [5.15, -.75], lader: [5.15, .5], v_vergaser: [.5, .72], v_lager: [1.5, .95], v_tausch: [2.75, -1.4], v_vorrat: [3.75, 1.4], m_spar: [6.3, -.65], m_fern: [6.3, .65],
  haeutchen: [-.7, -.35], ballast: [-.7, .4], ventil: [.15, -.5], haut: [.15, .5], schott: [1.5, -.98], helium: [1.55, .12], reinigung: [1.35, 1.15], wasser: [2.45, -.1], gelatine: [2.4, 1.1], rueck: [3.4, -.1], v_wache: [.62, -1.08], v_doppelnaht: [.68, 0], v_trocken: [1.95, 1.85], v_fuehrung: [2.2, -.85], m_sicher: [4.5, -.65], m_baron: [4.5, .65],
  hoehe: [-.75, 0], seil: [.75, .85], schein: [-.5, -.7], funk: [.15, -.5], mast: [.15, .5], wetter: [1.35, -1.3], nacht: [1.5, -.25], kreisel: [1.35, .75], wartung: [1.3, 1.7], peilung: [2.4, -.1], weltwetter: [3.35, -.95], selbst: [3.35, .75], radar: [4.35, -.95], v_funkschule: [.62, -1.1], v_halte: [.68, .1], v_wachplan: [1.9, .3], v_karten: [2.05, -1.65], m_uhrwerk: [5.4, -.65], m_ruhm: [5.4, .65],
  karten: [-.7, 0], korb: [-.05, -1.15], post: [.15, -.5], salon: [.15, .5], fracht: [1.35, -1.1], kabine: [1.5, 0], buchung: [1.3, 1], kuehl: [2.4, -1.5], decks: [2.4, .3], kran: [3.35, -.95], klima: [3.35, .6], v_sortierung: [.72, -.95], v_speisekarte: [.8, .12], v_stauer: [2.05, -.7], v_prospekt: [2.05, 1.05], m_hotel: [4.5, .65], m_fracht: [4.5, -.65],
  sack: [-.75, -.05], stahl: [0, 0], dreh: [1.05, -.95], gross: [1.1, 0], laufkran: [1.05, .95], riesig: [2.15, -.15], sektion: [3.15, .4], v_vorarbeiter: [.5, .72], v_vorfeld: [1.85, -1.3], v_norm: [1.75, .5], v_lehre: [1.85, 1.5], m_werft: [4.3, -.65], m_hafen: [4.3, .65],
};
const R0 = 370, DR = 182, DV = 176, SX = 1.42;
const winkel = (b: Branch) => (-90 + AESTE.findIndex(a => a.id === b) * 360 / 7) * Math.PI / 180;
const punkt = (b: Branch, u: number, v: number): [number, number] => { const a = winkel(b), r = R0 + u * DR, c = Math.cos(a), s = Math.sin(a); return [Math.round((c * r - s * v * DV) * SX), Math.round(s * r + c * v * DV)]; };
export interface Knoten { id: string; art: 'technik' | 'fein' | 'meister'; branch: Branch; x: number; y: number; r: number }
export const KNOTEN: Knoten[] = [...TECHS.map(t => ({ id: t.id, art: 'technik' as const, branch: t.branch, r: 50 })), ...SKILLS.map(s => ({ id: s.id, art: 'fein' as const, branch: s.branch, r: 34 })), ...MASTERS.map(m => ({ id: m.id, art: 'meister' as const, branch: m.branch, r: 60 }))].map(k => { const [u, v] = LAGE[k.id] ?? [0, 0], [x, y] = punkt(k.branch, u, v); return { ...k, x, y }; });
const kn = new Map(KNOTEN.map(k => [k.id, k]));
export const lageFehlt = () => KNOTEN.filter(k => !LAGE[k.id]).map(k => k.id);
const RAND = { x0: Math.min(...KNOTEN.map(k => k.x)) - 380, x1: Math.max(...KNOTEN.map(k => k.x)) + 380, y0: Math.min(...KNOTEN.map(k => k.y)) - 330, y1: Math.max(...KNOTEN.map(k => k.y)) + 270 };

// ---------- Kamera ----------
export const kamera = { x: 0, y: 0, z: 0 };
let gleiten = 0;
const flaeche = () => { const e = document.querySelector<HTMLElement>('.baum'); return e ? [e.clientWidth, e.clientHeight] : [breite() - (innerWidth <= 1250 ? 312 : 396), hoehe() - 72]; };
const passend = (w: number, h: number, max: number) => { const [W, H] = flaeche(); return Math.min(max, W / w, H / h); };
const kleinste = () => passend(RAND.x1 - RAND.x0, RAND.y1 - RAND.y0, 1);
const stil = () => `--z:${kamera.z.toFixed(4)};transform:scale(${kamera.z.toFixed(4)}) translate(${-kamera.x.toFixed(1)}px,${-kamera.y.toFixed(1)}px)`;
const weltKlasse = () => `welt${kamera.z < .4 ? ' fern' : ''}${performance.now() < gleiten ? ' gleit' : ''}`;
function zeichne() { const w = document.querySelector<HTMLElement>('.baum .welt'); if (w) { w.style.cssText = stil(); w.className = weltKlasse(); } }
const grenze = () => { kamera.z = Math.min(1.5, Math.max(kleinste(), kamera.z)); kamera.x = Math.min(RAND.x1, Math.max(RAND.x0, kamera.x)); kamera.y = Math.min(RAND.y1, Math.max(RAND.y0, kamera.y)); };
/** Fährt zu einem Ast oder zeigt den ganzen Baum */
export function fliege(ziel: string) {
  if (!AESTE.some(a => a.id === ziel)) { kamera.z = kleinste(); kamera.x = (RAND.x0 + RAND.x1) / 2; kamera.y = (RAND.y0 + RAND.y1) / 2; } else { const k = KNOTEN.filter(k => k.branch === ziel), x0 = Math.min(...k.map(q => q.x)) - 100, x1 = Math.max(...k.map(q => q.x)) + 100, y0 = Math.min(...k.map(q => q.y)) - 90, y1 = Math.max(...k.map(q => q.y)) + 110; kamera.z = Math.max(.6, passend(x1 - x0, y1 - y0, 1)); kamera.x = (x0 + x1) / 2; kamera.y = (y0 + y1) / 2; }
  gleiten = performance.now() + 700;
}
export function zeigeKnoten(id: string) { const k = kn.get(id); if (!k) return; kamera.x = k.x; kamera.y = k.y; kamera.z = Math.max(.75, kamera.z); teil.technik = k.branch; gleiten = performance.now() + 700; }
export function zoom(f: number, px = 0, py = 0) { const z = kamera.z; kamera.z *= f; kamera.z = Math.min(1.5, Math.max(kleinste(), kamera.z)); kamera.x += px * (1 / z - 1 / kamera.z); kamera.y += py * (1 / z - 1 / kamera.z); grenze(); }
/** Ziehen, Rad und zwei Finger. Hört am festen Behälter der Oberfläche, weil der Baum selbst neu gezeichnet wird. */
export function baumEingaben(ui: HTMLElement) {
  const f = new Map<number, [number, number]>(); let weg = 0, zog = false;
  const drin = (e: Event) => (e.target as Element).closest?.<HTMLElement>('.baum'), mitte = (b: HTMLElement, x: number, y: number): [number, number] => { const r = b.getBoundingClientRect(); return [x - r.x - r.width / 2, y - r.y - r.height / 2]; };
  ui.addEventListener('pointerdown', e => { const b = drin(e); if (!b || (e.target as Element).closest('.lupe') || (e.pointerType === 'mouse' && e.button)) return; f.set(e.pointerId, [e.clientX, e.clientY]); if (f.size === 1) { weg = 0; zog = false; } gleiten = 0; });
  addEventListener('pointermove', e => { const a = f.get(e.pointerId); if (!a) return; const b = document.querySelector<HTMLElement>('.baum'); if (!b) { f.clear(); return; } const dx = e.clientX - a[0], dy = e.clientY - a[1]; weg += Math.hypot(dx, dy); if (weg < 6) return; zog = true; b.classList.add('zieht');
    const alt = [...f.values()]; f.set(e.pointerId, [e.clientX, e.clientY]); const neu = [...f.values()]; if (neu.length > 1) { const d = (q: [number, number][]) => Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]); zoom(d(neu) / Math.max(1, d(alt)), ...mitte(b, (neu[0][0] + neu[1][0]) / 2, (neu[0][1] + neu[1][1]) / 2)); } kamera.x -= dx / kamera.z / neu.length; kamera.y -= dy / kamera.z / neu.length; grenze(); zeichne(); });
  const los = (e: PointerEvent) => { f.delete(e.pointerId); if (!f.size) document.querySelector('.baum')?.classList.remove('zieht'); }; addEventListener('pointerup', los); addEventListener('pointercancel', los);
  ui.addEventListener('click', e => { if (zog && drin(e)) { zog = false; e.stopPropagation(); e.preventDefault(); } }, true);
  ui.addEventListener('wheel', e => { const b = drin(e); if (!b) return; e.preventDefault(); gleiten = 0; zoom(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0015)), ...mitte(b, e.clientX, e.clientY)); zeichne(); }, { passive: false });
  // Mit der Tastatur erreichte Knoten rücken ins Bild
  ui.addEventListener('focusin', e => { const b = drin(e), n = (e.target as HTMLElement).dataset.id; if (!b) return; b.scrollTo(0, 0); const k = n && (e.target as Element).matches('.knoten:focus-visible') && kn.get(n); if (k) { const r = b.getBoundingClientRect(), q = (e.target as Element).getBoundingClientRect(); if (q.left < r.left || q.right > r.right || q.top < r.top || q.bottom > r.bottom) { kamera.x = k.x; kamera.y = k.y; zeichne(); } } });
}

// ---------- Zeichnen ----------
const ZEICHEN: Record<string, string> = {
  feder: '<path d="M20 4C10 4 6 10 6 18M6 18c6 0 12-3 14-14M4 21l6-8"/>', wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8a2.500 2.500 0 1 1-2.500 2.500"/>', kraft: '<path d="M12 12c-1-6 1-9 4-9 2 4-1 7-4 9zM12 12c6-1 9 1 9 4-4 2-7-1-9-4zM12 12c1 6-1 9-4 9-2-4 1-7 4-9zM12 12c-6 1-9-1-9-4 4-2 7 1 9 4z"/>', ballon: '<path d="M12 3a7 7 0 0 1 7 7c0 4-4 6-5 8h-4c-1-2-5-4-5-8a7 7 0 0 1 7-7zM10 21h4"/>', schild: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8 12l3 3 5-6"/>',
  weg: '<path d="M4 20c0-8 16-6 16-14M4 20l-1-4M4 20l4-1M17 6a3 3 0 1 0 6 0 3 3 0 0 0-6 0"/>', geld: '<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 8v8M15 8v8M9 12h6"/>', hammer: '<path d="M4 20l9-9M10 6l4-3 7 7-3 4zM13 11l-3-5"/>', blitz: '<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>', flamme: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 2 2 2 3 3 1-3 0-5 0-8z"/>', tropfen: '<path d="M12 3c4 6 6 8 6 12a6 6 0 0 1-12 0c0-4 2-6 6-12z"/>', brief: '<path d="M3 6h18v12H3zM3 7l9 7 9-7"/>', kiste: '<path d="M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9"/>',
  uhr: '<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l4 2"/>', muetze: '<path d="M4 11c0-6 16-6 16 0l-2 4H6zM6 15c3 3 9 3 12 0M12 7v3"/>', warnung: '<path d="M12 4l9 16H3zM12 10v5M12 17.500v.5"/>', leute: '<path d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-8 12-8 12 0M16 11a2.500 2.500 0 1 0 0-5M16 14c4 0 6 2 6 6"/>', halle: '<path d="M3 20V11c5-8 13-8 18 0v9M3 20h18M9 20v-6h6v6"/>', zirkel: '<path d="M12 4l6 16M12 4L6 20M8 14c3 2 5 2 8 0M12 4a1 1 0 1 0 0-.010"/>', stern: '<path d="M12 3l3 6 6 1-4.500 4 1 7-5.500-3-5.500 3 1-7L3 10l6-1z"/>',
};
const BILD: Record<Eff, string> = { gerippe: 'feder', widerstand: 'wind', schraube: 'kraft', auftrieb: 'ballon', festigkeit: 'schild', reichweite: 'weg', zelle: 'feder', preis: 'geld', bau: 'hammer', verschleiss: 'schild', schaden: 'schild', sturm: 'blitz', brand: 'flamme', verbrauch: 'tropfen', fahrgeld: 'geld', postgeld: 'brief', fracht: 'kiste', abfertigung: 'uhr', heimat: 'uhr', ermuedung: 'muetze', lernen: 'muetze', zwischenfall: 'warnung', tempo: 'wind', gas: 'ballon', helium: 'ballon', nachfrage: 'leute', unterhalt: 'hammer', hallen: 'halle', hafen: 'halle', ueberholung: 'hammer', forschung: 'zirkel', ruhm: 'stern', vertrauen: 'stern', flugzeug: 'leute' };
const zeichen = (s: Skill) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ZEICHEN[BILD[Object.keys(s.eff)[0] as Eff]]}</svg>`;
export const techBild = (id: string) => img(({ helium: 'ware_helium', mast: 'hafen_2' } as Record<string, string>)[id] ?? 'tech_' + id, '');
type Lage = 'own' | 'now' | 'open' | 'shut' | 'zu';
const farbe = (b: Branch) => AESTE.find(a => a.id === b)!.farbe;
function lage(g: Game, k: Knoten): Lage {
  if (k.art === 'technik') return G.has(g, k.id) ? 'own' : g.research?.id === k.id ? 'now' : G.techOpen(g, k.id) ? 'open' : 'shut'; if (k.art === 'fein') return G.rang(g, k.id) ? 'own' : G.has(g, SKILLS.find(s => s.id === k.id)!.at) ? 'open' : 'shut';
  if (G.rang(g, k.id)) return 'own'; if (MASTERS.some(m => m.branch === k.branch && m.id !== k.id && G.rang(g, m.id))) return 'zu'; const f = G.meisterStand(g, k.branch); return f.technik >= MEISTER_TECHNIK && f.stufen >= MEISTER_STUFEN ? 'open' : 'shut';
}
const strich = (a: [number, number], b: [number, number], k: string, f: string) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, l = Math.hypot(mx, my) || 1, w = k.includes('quer') ? -.22 * Math.hypot(a[0] - b[0], a[1] - b[1]) : 0; return `<path class="${k}" style="--f:${f}" d="M${a[0]} ${a[1]}Q${Math.round(mx + mx / l * w)} ${Math.round(my + my / l * w)} ${b[0]} ${b[1]}"/>`; };
function linien(g: Game, wahl: string) {
  const own = (id: string) => G.has(g, id) || !!G.rang(g, id), P = (id: string): [number, number] => { const k = kn.get(id)!; return [k.x, k.y]; }; let u = '', o = '';
  const zug = (von: string | null, nach: string, b: Branch, offen: boolean, quer = false) => { const an = (!von || own(von)) && own(nach), w = wahl === nach || (von && wahl === von); const s = strich(von ? P(von) : [0, 0], P(nach), `${quer ? 'quer ' : ''}${an ? 'an' : offen ? 'offen' : 'aus'}${w ? ' wahl' : ''}`, farbe(b)); if (an || w) o += s; else u += s; };
  for (const t of TECHS) { const innen = t.req.filter(r => tech(r).branch === t.branch); if (!innen.length) zug(null, t.id, t.branch, true); for (const r of t.req) zug(r, t.id, t.branch, own(r), !innen.includes(r)); }
  for (const s of SKILLS) zug(s.at, s.id, s.branch, own(s.at)); for (const a of AESTE) { const ende = TECHS.filter(t => t.branch === a.id && !TECHS.some(x => x.branch === a.id && x.req.includes(t.id))).sort((p, q) => Math.hypot(...P(q.id)) - Math.hypot(...P(p.id))).slice(0, 2); for (const m of MASTERS.filter(m => m.branch === a.id)) for (const e of ende) zug(e.id, m.id, a.id, false); }
  return u + o;
}
/** Farbiges Feld hinter jedem Ast, von der Mitte bis über den letzten Ring */
const feld = (b: Branch, f: string) => { const w = winkel(b), h = Math.PI / 7, r = R0 + 6.3 * DR, p = (a: number) => `${Math.round(Math.cos(a) * r * SX)} ${Math.round(Math.sin(a) * r)}`; return `<path class="feld" style="--f:${f}" d="M0 0L${p(w - h)}A${Math.round(r * SX)} ${r} 0 0 1 ${p(w + h)}Z"/>`; };
const pillen = (n: number, max = STUFEN) => `<i class="pillen">${Array.from({ length: max }, (_, i) => `<b class="${i < n ? 'an' : ''}"></b>`).join('')}</i>`;
function knoten(g: Game, k: Knoten, wahl: string) {
  const l = lage(g, k), s = k.art === 'fein' ? SKILLS.find(x => x.id === k.id)! : null, m = k.art === 'meister' ? MASTERS.find(x => x.id === k.id)! : null, n = s ?? m ?? tech(k.id), r = G.rang(g, k.id), geht = k.art !== 'technik' && !G.skillProblem(g, k.id), now = l === 'now' ? g.research!.pts / G.techCost(g, k.id) : 0;
  const sagt = k.art === 'fein' ? `Stufe ${r} von ${STUFEN}` : { own: 'Beherrscht', now: 'In Arbeit', open: 'Möglich', shut: 'Gesperrt', zu: 'Nicht mehr wählbar' }[l];
  return `<button class="tech knoten ${k.art} ${l}${geht ? ' geht' : ''}${r === STUFEN ? ' voll' : ''}" data-key="k${k.id}" data-act="tech" data-id="${k.id}" aria-pressed="${wahl === k.id}" aria-label="${n.name}, ${sagt}" title="${n.name}: ${s ? wirkung(s.eff, Math.min(STUFEN, r + 1)).join(', ') : m ? wirkung(m.eff).join(', ') : tech(k.id).text}" style="--f:${farbe(k.branch)};left:${k.x}px;top:${k.y}px;--r:${k.r}px${now ? `;--p:${(now * 360).toFixed(0)}deg` : ''}"><span class="rund">${s ? zeichen(s) : m ? img(m.bild, '') : techBild(k.id)}</span>${k.art === 'technik' && l === 'own' ? '<span class="haken"><svg viewBox="0 0 20 20"><path d="M4 10.500l4 4L16 5.500"/></svg></span>' : ''}${l === 'shut' || l === 'zu' ? '<span class="haken schloss"><svg viewBox="0 0 20 20"><path d="M5 9h10v8H5zM7 9V6a3 3 0 0 1 6 0v3"/></svg></span>' : ''}${s ? pillen(r) : ''}<span class="name">${n.name.replace(/ PS$/, '&nbsp;PS')}</span></button>`;
}
const kette = (g: Game, l: string, ids: string[]) => ids.length ? `<div class="kette"><span>${l}</span>${ids.map(r => { const da = G.has(g, r) || !!G.rang(g, r); return `<button class="small ${da ? 'da' : ''}" data-act="tech-zeigen" data-id="${r}">${da ? '✓ ' : ''}${kn.get(r)?.art === 'technik' ? tech(r).name : SKILLS.find(s => s.id === r)!.name}</button>`; }).join('')}</div>` : '';
const liste = (a: string[]) => `<ul class="wirkt">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const nutzenHtml = (id: string) => { const n = nutzenVon(id); return `<div class="nutzen"><b>Nutzen</b><p>${n.text}</p>${n.wann ? `<small>${n.wann}</small>` : ''}</div>`; };
function seiteTechnik(g: Game, id: string) {
  const t = tech(id), now = g.research, da = G.has(g, id), op = G.techOpen(g, id), run = now?.id === id, miss = t.req.filter(r => !G.has(g, r)), frueh = t.year - G.yearOf(g), tage = de(Math.max(0, G.techCost(g, id) - (run ? now!.pts : 0)) / Math.max(1, g.engineers ? G.tempo(g, id) : 1));
  return `<div class="gross" data-key="g${id}">${techBild(id)}</div><h2>${t.name}</h2><p>${t.text}</p>${nutzenHtml(id)}<p class="soft sm">${FACTS[id] ?? ''}</p>${da ? '' : `<dl class="kv"><dt>Ingenieurtage</dt><dd>${de(G.techCost(g, id))}</dd>${frueh > 0 ? `<dt>Wird günstiger bis</dt><dd>${t.year}</dd>` : ''}</dl>`}${kette(g, 'Baut auf', t.req)}${kette(g, 'Öffnet', TECHS.filter(x => x.req.includes(id)).map(x => x.id))}${kette(g, 'Verfeinern', SKILLS.filter(s => s.at === id).map(s => s.id))}<button class="main" data-act="research" data-id="${id}" ${op && !run ? '' : 'disabled'}>${da ? 'Beherrscht' : run ? `In Arbeit, noch ${tage} Tage` : op ? `Erforschen, ${tage} Tage` : `Erst: ${miss.map(r => tech(r).name).join(', ')}`}</button>`;
}
function seiteFein(g: Game, s: Skill) {
  const r = G.rang(g, s.id), p = G.skillProblem(g, s.id);
  return `<div class="gross fein" data-key="g${s.id}" style="--f:${farbe(s.branch)}">${techBild(s.at)}<span>${zeichen(s)}</span></div><h2>${s.name}</h2><p class="soft">${s.text}</p>${nutzenHtml(s.id)}<div class="feinstufen">${[1, 2, 3].map(i => `<div class="${i <= r ? 'an' : i === r + 1 ? 'dran' : ''}"><b>Stufe ${i}</b><span>${wirkung(s.eff, i).join(', ').replace(/ %/g, '&nbsp;%')}</span></div>`).join('')}</div>${kette(g, 'Gehört zu', [s.at])}<button class="main" data-act="lernen" data-id="${s.id}" ${p ? 'disabled' : ''}>${p ?? `Stufe ${r + 1} lernen, 1 Patent`}</button>`;
}
function seiteMeister(g: Game, m: Master) {
  const p = G.skillProblem(g, m.id), f = G.meisterStand(g, m.branch), o = MASTERS.find(x => x.branch === m.branch && x.id !== m.id)!, hat = !!G.rang(g, m.id), z = (n: number, max: number) => `<dd class="${n >= max ? 'good' : ''}">${Math.min(n, max)} von ${max}</dd>`;
  return `<div class="gross" data-key="g${m.id}">${img(m.bild, '')}</div><h2>Meisterschaft: ${m.name}</h2><p class="soft">${m.text}</p>${liste(wirkung(m.eff))}${nutzenHtml(m.id)}<dl class="kv"><dt>Techniken im Ast ${m.branch}</dt>${z(f.technik, MEISTER_TECHNIK)}<dt>Verfeinerungsstufen</dt>${z(f.stufen, MEISTER_STUFEN)}</dl>${hat ? '' : `<p class="sm soft">Nur eine von zwei: Die andere ist <button class="link" data-act="tech-zeigen" data-id="${o.id}">${o.name}</button>.</p>`}<button class="main" data-act="lernen" data-id="${m.id}" ${p ? 'disabled' : ''}>${hat ? 'Gemeistert' : p ?? `Meisterschaft wählen, ${MEISTER_PREIS} Patente`}</button>`;
}
const zaehl = (g: Game, b: Branch) => `${TECHS.filter(t => t.branch === b && G.has(g, t.id)).length} von ${TECHS.filter(t => t.branch === b).length}`;
export function baum(g: Game, wahl: string, bar: (v: number, c?: string) => string) {
  if (!kamera.z) { kamera.z = 1; fliege(teil.technik ?? 'alle'); gleiten = 0; } if (kamera.z < kleinste()) kamera.z = kleinste(); if (!kn.has(wahl)) wahl = 'dreieck';
  const s = SKILLS.find(x => x.id === wahl), m = MASTERS.find(x => x.id === wahl), now = g.research, st = stufeVon(g.x.xp), a = xpFuer(st), b = xpFuer(st + 1), frei = G.patente(g), schmal = innerWidth <= 1250, vergeben = Object.keys(g.x.skills).length > 0;
  const forschung = now ? `<span><b>${tech(now.id).name}</b>, noch ${de(Math.max(0, G.techCost(g, now.id) - now.pts) / Math.max(1, G.tempo(g, now.id)))} Tage</span>${bar(now.pts / G.techCost(g, now.id), 'r')}` : `<span><b>Das Zeichenbüro hat nichts zu tun.</b>${schmal ? '' : ' Wähle einen leuchtenden Knoten.'}</span>`;
  return `<div class="card techtop"><div class="row sb"><span class="lauf">${forschung}</span><span class="row"><button class="small" data-act="hire" data-id="-1" aria-label="Einen Ingenieur entlassen" ${g.engineers ? '' : 'disabled'}>−</button><b title="${mark(g.engineers * 9 * G.wages(g) * 30)} im Monat, höchstens ${G.maxEngineers(g)}">${g.engineers} Ingenieure</b><button class="small" data-act="hire" data-id="1" aria-label="Einen Ingenieur einstellen" ${g.engineers < G.maxEngineers(g) ? '' : 'disabled'}>+</button></span><span class="stufe" title="Erfahrung bringen Fahrten, neue Schiffe, Aufträge, Ziele, Forschung und bestandene Zwischenfälle. Jede Stufe gibt ein Patent."><b>Stufe ${st}</b><span class="xp">${bar((g.x.xp - a) / (b - a), 'a')}${schmal ? '' : `<small>${de(g.x.xp - a)} von ${de(b - a)} Erfahrung</small>`}</span><b class="patent ${frei ? 'da' : ''}">${frei} ${frei === 1 ? 'Patent' : 'Patente'}</b>${vergeben ? `<button class="small" data-act="umlernen" title="Alle vergebenen Patente zurückholen">${schmal ? 'Neu' : 'Neu verteilen'}</button>` : ''}</span></div></div>
<div class="techcols"><div class="baum" data-key="baum" role="group" aria-label="Fähigkeitenbaum"><div class="${weltKlasse()}" style="${stil()}"><svg class="netz" viewBox="-3000 -3000 6000 6000" aria-hidden="true">${AESTE.map(a => feld(a.id, a.farbe)).join('')}<g class="ringe">${[0, 1, 2, 3, 4, 5, 6].map(i => `<ellipse rx="${(R0 + i * DR) * SX}" ry="${R0 + i * DR}"/>`).join('')}</g>${linien(g, wahl)}</svg>${AESTE.map(x => { const r = Math.max(...KNOTEN.filter(k => k.branch === x.id).map(k => (LAGE[k.id] ?? [0])[0])), [px, py] = punkt(x.id, r + .7 + .4 * Math.abs(Math.sin(winkel(x.id))), 0); return `<button class="ast" data-key="a${x.id}" data-act="teil" data-id="technik:${x.id}" title="${x.id} heranholen" style="--f:${x.farbe};left:${px}px;top:${py}px"><b>${x.id}</b><i>${zaehl(g, x.id)}</i><span>${x.ziel}</span></button>`; }).join('')}<div class="mitte" style="left:0;top:0"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 30c9-13 43-13 52 0-9 13-43 13-52 0zM6 30h52M50 23l9-7v28l-9-7M24 42v5h15v-5"/></svg><b>Stufe ${st}</b></div>${KNOTEN.map(k => knoten(g, k, wahl)).join('')}</div>
<div class="lupe"><button class="small" data-act="teil" data-id="technik:alle" aria-label="Ganzen Baum zeigen" title="Ganzen Baum zeigen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button><button class="small" data-act="lupe" data-id="1.35" aria-label="Näher heran" title="Näher heran">+</button><button class="small" data-act="lupe" data-id="0.74" aria-label="Weiter weg" title="Weiter weg">−</button></div><div class="zeichenerkl"><span class="own">Beherrscht</span><span class="open">Möglich</span><span class="shut">Gesperrt</span></div></div><aside class="part" aria-live="polite">${s ? seiteFein(g, s) : m ? seiteMeister(g, m) : seiteTechnik(g, wahl)}</aside></div>`;
}
export { EFF };
