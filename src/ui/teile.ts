// Tabs und Blätterleiste: Jede Seite passt auf den Bildschirm, längere Listen werden umgeblättert statt gerollt
export const teil: Record<string, string> = {}, blatt: Record<string, number> = {};
/** Höhe des Seitenkopfs, nach jedem Zeichnen gemessen */
export const mass = { kopf: 136 };
export const DOCK = 92;
export const breite = () => Math.min(1480, innerWidth - 56), hoehe = () => innerHeight - DOCK - mass.kopf - 14;
export const offen = <T extends string>(k: string, a: readonly T[]) => (a.includes(teil[k] as T) ? teil[k] : a[0]) as T;
export function tabs(k: string, a: readonly (readonly [string, string, (number | string)?])[]) {
  const on = offen(k, a.map(x => x[0])); return `<div class="tabs" role="tablist" data-key="tabs-${k}">${a.map(([id, l, n]) => `<button role="tab" data-act="teil" data-id="${k}:${id}" aria-selected="${on === id}">${l}${n ? `<i>${n}</i>` : ''}</button>`).join('')}</div>`;
}
/** Karten in so vielen Spalten und Zeilen, wie Platz haben. Der Rest liegt auf weiteren Blättern. */
export function raster<T>(k: string, a: T[], f: (x: T) => string, o: { b: number; h: number; W?: number; H?: number; max?: number; klasse?: string; /** Abstand, sonst 14 */ luft?: number }) {
  if (!a.length) return ''; const W = o.W ?? breite(), H = o.H ?? hoehe(), G = o.luft ?? 14, sp = Math.max(1, Math.floor((W + G) / (o.b + G))), zl = (h: number) => Math.max(1, Math.floor((h + G) / (o.h + G)));
  const eng = Math.ceil(a.length / sp) > zl(H), z = zl(eng ? H - 52 : H), n = sp * z, B = Math.ceil(a.length / n), i = blatt[k] = Math.min(blatt[k] ?? 0, B - 1), t = a.slice(i * n, (i + 1) * n), rows = B > 1 ? z : Math.ceil(t.length / sp), hoch = Math.min(o.max ?? Math.round(o.h * 1.45), Math.floor(((B > 1 ? H - 52 : H) - G * (rows - 1)) / rows));
  return `<div class="raster ${o.klasse ?? ''}" data-key="r-${k}" style="grid-template-columns:repeat(${sp},minmax(0,1fr));grid-template-rows:repeat(${rows},${hoch}px)">${t.map(f).join('')}</div>${B > 1 ? `<div class="blaettern" data-key="b-${k}"><button class="small" data-act="blatt" data-id="${k}:${i - 1}" ${i ? '' : 'disabled'} aria-label="Zurückblättern">‹</button><span>Blatt ${i + 1} von ${B}</span><button class="small" data-act="blatt" data-id="${k}:${i + 1}" ${i < B - 1 ? '' : 'disabled'} aria-label="Weiterblättern">›</button></div>` : ''}`;
}
