/// <reference types="vite/client" />
// Aufnahmen aus der Bildwerkstatt (scripts/bilder.mjs)
import { CAPTAINS } from '../sim/data';
const ALL = import.meta.glob('../assets/bilder/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const pic = (n: string) => ALL[`../assets/bilder/${n}.webp`] ?? '';
export const img = (n: string, c = 'ph') => { const u = pic(n); return u ? `<img class="${c}" src="${u}" alt="" loading="lazy" decoding="async">` : ''; };
const first = CAPTAINS.map(c => c.split(' ')[0]);
/** Porträt nach Vorname, ab 50 Jahren die ältere Aufnahme */
export const face = (name: string, age: number) => img(`kopf_${Math.max(0, first.indexOf(name.split(' ')[0]))}_${age >= 50 ? 1 : 0}`, 'face');
