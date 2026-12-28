// Anzeige und Steuerung der Wettfahrt über der 3D-Szene
import * as S from '../sim/spannung';
import type { Game } from '../sim/game';
import { city } from '../sim/data';
import { de, esc } from './fmt';
const HOEHE = ['Tief', 'Mitte', 'Hoch'], KRAFT = ['Schonen', 'Reise', 'Volle Kraft'];
/** Zeit für eine Wettfahrt bei Reisegeschwindigkeit */
export const DAUER = 46;
export function createRennhud(g: Game, fertig: () => void) {
  const r = g.x.s.rennen!, el = document.createElement('section'); el.id = 'rennen'; el.setAttribute('aria-label', 'Wettfahrt');
  el.innerHTML = `<header><div class="wer"><b>${esc(r.titel)}</b><span>${city(r.from).name} – ${city(r.to).name}, ${de(r.km)} km</span></div><div class="bahn"><i class="ich"><span>Du</span></i>${`<i class="er"><span>${esc(r.name.replace(/^(der|die|das) /, ''))}</span></i>`}<em></em></div><b class="abst" aria-live="polite"></b></header>
<div class="unten"><div class="hoehen" role="group" aria-label="Höhe">${[2, 1, 0].map(h => `<button data-h="${h}"><b>${HOEHE[h]}</b>${[0, 1, 2].map(i => `<span data-f="${h}${i}"></span>`).join('')}</button>`).join('')}<p><span>Tasten ↑ ↓</span><span>jetzt</span><span>gleich</span><span>danach</span></p></div>
<div class="kraft" role="group" aria-label="Motoren"><div>${KRAFT.map((k, i) => `<button data-k="${i}">${k}</button>`).join('')}</div><div class="hitze"><span>Motor</span><div><i></i></div></div><p>Tasten ← →. Volle Kraft macht den Motor heiß. Ist er überhitzt, stottert er eine Weile.</p></div></div><p class="ruf" aria-live="assertive"></p><div class="ziel" hidden></div>`;
  document.body.append(el); const $ = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!, ich = $('.ich'), er = $('.er'), ab = $('.abst'), hz = $('.hitze i'), ruf = $('.ruf'), hs = [...el.querySelectorAll<HTMLElement>('[data-h]')], ks = [...el.querySelectorAll<HTMLElement>('[data-k]')], fs = [...el.querySelectorAll<HTMLElement>('[data-f]')]; let alt = '', zu = false;
  const klick = (e: Event) => { const b = (e.target as Element).closest<HTMLElement>('button'); if (!b) return; if (b.dataset.h) S.lenke(g, +b.dataset.h); else if (b.dataset.k) S.gib(g, +b.dataset.k); else if (b.dataset.z) { zu = true; fertig(); } zeige(); };
  const taste = (e: KeyboardEvent) => { const q = g.x.s.rennen; if (!q || q.ende) { if (q?.ende && (e.key === 'Enter' || e.key === ' ')) { zu = true; fertig(); e.preventDefault(); } return; } const k = e.key.toLowerCase(); if (k === 'arrowup' || k === 'w') S.lenke(g, q.hoehe + 1); else if (k === 'arrowdown' || k === 's') S.lenke(g, q.hoehe - 1); else if (k === 'arrowright' || k === 'd') S.gib(g, q.schub + 1); else if (k === 'arrowleft' || k === 'a') S.gib(g, q.schub - 1); else return; e.preventDefault(); zeige(); };
  el.addEventListener('click', klick); addEventListener('keydown', taste);
  function zeige() {
    const q = g.x.s.rennen; if (!q) return; const i = S.feld(q.x), dk = (q.x - q.gx) * q.km; ich.style.left = Math.min(100, q.x * 100) + '%'; er.style.left = Math.max(0, Math.min(100, q.gx * 100)) + '%'; ab.textContent = `${de(Math.max(0, Math.abs(dk)))} km ${dk >= 0 ? 'Vorsprung' : 'Rückstand'}`; ab.className = 'abst ' + (dk >= 0 ? 'vorn' : 'hinten'); hz.style.width = Math.min(100, q.hitze) + '%'; hz.className = q.hitze > 80 ? 'rot' : q.hitze > 55 ? 'gelb' : '';
    hs.forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.h! === q.hoehe))); ks.forEach(b => { b.setAttribute('aria-pressed', String(+b.dataset.k! === q.schub)); (b as HTMLButtonElement).disabled = q.stotter > 0; });
    const key = String(i); if (key !== alt) { alt = key; for (const f of fs) { const h = +f.dataset.f![0], n = i + +f.dataset.f![1]; if (n >= S.FELDER) { f.textContent = 'Ziel'; f.className = 'aus'; continue; } const w = q.wind[n][h] * q.v, x = q.gefahr[n] === h; f.className = x ? 'gefahr' : w > 1.5 ? 'plus' : w < -1.5 ? 'minus' : ''; f.innerHTML = x ? '<svg viewBox="0 0 20 20"><path d="M11 2L4 12h5l-1 6 8-11h-5z"/></svg>Gewitter' : `<svg viewBox="0 0 20 20"><path d="${w >= 0 ? 'M3 10h12M10 5l5 5-5 5' : 'M17 10H5M10 5l-5 5 5 5'}"/></svg>${Math.abs(w) < .5 ? 'Windstill' : `${w >= 0 ? '+' : '−'}${Math.abs(Math.round(w))} km/h`}`; } }
    ruf.textContent = q.ende ? '' : q.stotter > 0 ? 'Motor überhitzt!' : q.gefahr[i] === q.hoehe ? 'Mitten im Gewitter! Höhe wechseln!' : q.hitze > 82 && q.schub === 2 ? 'Motor wird heiß' : i + 1 < S.FELDER && q.gefahr[i + 1] === q.hoehe ? 'Gewitter voraus' : q.x > .85 ? `Noch ${de((1 - q.x) * q.km)} km` : '';
  } zeige();
  return { zeige, ziel(titel: string, text: string, lohn: string, ok: boolean) { const z = $('.ziel'); z.hidden = false; z.innerHTML = `<h1>${esc(titel)}</h1><p>${esc(text)}</p><p class="lohn ${ok ? 'gut' : 'schlecht'}">${lohn}</p><button class="main" data-z="1">Weiter</button>`; el.classList.add('fertig'); z.querySelector('button')!.focus(); }, get zu() { return zu; }, weg() { removeEventListener('keydown', taste); el.remove(); } };
}
