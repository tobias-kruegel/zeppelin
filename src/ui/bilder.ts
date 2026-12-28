/// <reference types="vite/client" />
// Aufnahmen aus der Bildwerkstatt (scripts/bilder.mjs)
import { CAPTAINS } from '../sim/data';
const ALL = import.meta.glob('../assets/bilder/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
// Alle Bilder gleich nach dem Start in den Speicher holen, damit sie auch dann da sind, wenn der Server zwischendurch endet
export const loaded = { n: 0, all: Object.keys(ALL).length };
export async function preload() { const todo = Object.keys(ALL).sort((a, b) => +b.includes('ort_') - +a.includes('ort_')); await Promise.all([0, 1, 2, 3, 4, 5].map(async () => { for (let k; (k = todo.shift());) try { const r = await fetch(ALL[k]); if (r.ok && r.headers.get('content-type')?.startsWith('image')) { ALL[k] = URL.createObjectURL(await r.blob()); loaded.n++; } } catch { /* beim nächsten Anzeigen wird es normal geladen */ } })); }
// Fehlt doch einmal eines, bleibt eine ruhige Fläche statt des Zeichens für kaputte Bilder. Danach folgen zwei neue Versuche.
addEventListener('error', e => { const i = e.target as HTMLImageElement; if (i?.tagName !== 'IMG' || !i.src || i.src.startsWith('data:')) return; const n = +(i.dataset.again ?? 0); i.classList.add('leer'); if (n < 2) setTimeout(() => { i.dataset.again = String(n + 1); const s = i.src; i.src = ''; i.src = s; }, 2500 * (n + 1)); }, true);
addEventListener('load', e => { const i = e.target as HTMLElement; if (i?.tagName === 'IMG') i.classList.remove('leer'); }, true);
export const pic = (n: string) => ALL[`../assets/bilder/${n}.webp`] ?? '';
export const img = (n: string, c = 'ph') => { const u = pic(n); return u ? `<img class="${c}" data-n="${n}" src="${u}" alt="" loading="lazy" decoding="async">` : ''; };
const first = CAPTAINS.map(c => c.split(' ')[0]);
/** Porträt nach Vorname, ab 50 Jahren die ältere Aufnahme */
export const face = (name: string, age: number) => img(`kopf_${Math.max(0, first.indexOf(name.split(' ')[0]))}_${age >= 50 ? 1 : 0}`, 'face');
