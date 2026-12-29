// Kleines Ereignisfenster links oben: zeigt kurze Filme und Bilder, eins nach dem anderen, und lässt sich vergrößern.
import type { Szene } from '../sim/depth';
import { esc } from './fmt';
import { pic } from './bilder';
import type { Umfeld } from './umfeld';
import taufe from '../assets/film/taufe.webm?url';
const TITEL: Record<string, string> = { taufe: 'Schiffstaufe', start: 'Leinen los!', gewitter: 'Gewitter voraus', feuer: 'Feuer an Bord' };
interface Flug { film(u: any): Promise<void>; debug: { filmEnd(): void }; passt(): void }
export function createKino(o: { buehne: HTMLElement; flug: () => Promise<Flug>; umfeld: (p: [number, number]) => Umfeld; gross: (b: boolean) => void }) {
  const el = document.createElement('section'); el.id = 'kino'; el.hidden = true; el.setAttribute('aria-label', 'Ereignis'); el.setAttribute('aria-live', 'polite'); document.body.append(el);
  const q: Szene[] = []; let jetzt: Szene | null = null, gross = false, letzte = -1e9, flug: Flug | null = null, ende: (() => void) | null = null, gesperrt = false;
  const setGross = (b: boolean) => { gross = b; el.classList.toggle('gross', b); o.buehne.classList.toggle('mini', !b); o.gross(b); flug?.passt(); const k = el.querySelector<HTMLElement>('[data-k=gross]'); if (k) { k.title = b ? 'Verkleinern' : 'Vergrößern'; k.setAttribute('aria-label', k.title); } };
  const stop = () => { if (ende) ende(); else if (flug && jetzt) flug.debug.filmEnd(); };
  const next = async () => {
    if (jetzt || gesperrt) return; const s = jetzt = q.shift() ?? null; if (!s) return; const video = s.art === 'taufe', film = s.art !== 'bild' && !video, w = film ? o.umfeld(s.p) : null; let ab = false; ende = () => { ab = true; };
    el.innerHTML = `<header><div><b>${esc(s.titel ?? TITEL[s.art])}</b><span>${esc(s.text ?? `${s.name} · ${w!.ort}`)}</span></div>${film || video ? '<button data-k="gross" aria-label="Vergrößern" title="Vergrößern"><svg viewBox="0 0 18 18"><path d="M11 2h5v5M7 16H2v-5M16 2l-6 6M2 16l6-6"/></svg></button>' : ''}<button data-k="zu" aria-label="Schließen" title="Schließen"><svg viewBox="0 0 18 18"><path d="M4 4l10 10M14 4L4 14"/></svg></button></header><div class="bild">${film ? '<p>Der Film wird eingelegt …</p>' : video ? `<video src="${taufe}" autoplay muted playsinline disablepictureinpicture></video>` : `<img alt="" src="${pic(s.bild!)}">`}</div>`;
    el.dataset.art = s.art; el.hidden = false; document.body.classList.add('kino-an');
    try {
      if (video) await new Promise<void>((r, x) => { const v = el.querySelector('video')!; v.onended = () => r(); v.onerror = () => x(new Error('Film nicht lesbar')); ende = () => { v.pause(); r(); }; });
      else if (!film) await new Promise<void>(r => { const t = setTimeout(r, 7000); ende = () => { clearTimeout(t); r(); }; });
      else { await new Promise(r => setTimeout(r, 40)); flug ??= await o.flug(); if (!ab) { ende = null; o.buehne.hidden = false; o.buehne.classList.add('mini'); flug.passt(); await flug.film({ ...s, umfeld: w }); } }
    } catch (e) { console.warn(e); el.querySelector('.bild')!.innerHTML = '<p>Dieses Gerät kann den Film nicht zeigen.</p>'; await new Promise(r => setTimeout(r, 3000)); }
    if (gross) setGross(false); if (film) { o.buehne.hidden = true; o.buehne.classList.remove('mini'); } ende = null; jetzt = null; el.hidden = true; document.body.classList.remove('kino-an'); letzte = performance.now(); next();
  };
  el.addEventListener('click', e => { const k = (e.target as Element).closest<HTMLElement>('[data-k]')?.dataset.k; if (k === 'zu') stop(); else if (k === 'gross') setGross(!gross); });
  return {
    push(s: Szene) {
      if (s.art === 'gewitter') { if (jetzt?.art === 'gewitter' || q.some(x => x.art === 'gewitter') || (s.leise && performance.now() - letzte < 60000)) return; if (jetzt?.art === 'bild') { q.unshift(s); stop(); return; } }
      if (s.art === 'feuer') { for (let i = q.length; i--;) if (q[i].name === s.name) q.splice(i, 1); q.unshift(s); if (jetzt) stop(); else next(); return; } if (q.length > 3) return; q.push(s); next();
    },
    /** Macht die Bühne frei, etwa für eine eigene Fahrt. Danach frei(false) aufrufen */
    sperren(b: boolean) { gesperrt = b; if (b) { q.length = 0; stop(); } else next(); },
    leeren() { q.length = 0; stop(); },
    klein() { if (gross) setGross(false); }, get gross() { return gross; }, get jetzt() { return jetzt; },
  };
}
