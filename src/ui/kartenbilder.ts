// Fertig gerechnete Bilder für die Karte (scripts/karte.mjs). Drei Bögen enthalten alles in klein und sind sofort da.
// Kommt die Karte näher heran, holt sie für die sichtbaren Städte die große Aufnahme nach.
import bogenS from '../assets/karte/bogen_s.webp';
import bogenD from '../assets/karte/bogen_d.webp'; import bogenO from '../assets/karte/bogen_o.webp';
import BOGEN from '../assets/karte/bogen.json';
const GROSS = import.meta.glob('../assets/karte/[shl]_*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
type Bild = HTMLCanvasElement;
const klein = new Map<string, Bild>(), halb = new Map<string, Bild>(), gross = new Map<string, Bild | null>(), fertig = new Map<string, Bild>(); let warten = 3, neu = () => {};
/** Wird gerufen, sobald die Bögen geladen sind */
export const bildDa = (f: () => void) => { neu = f; };
/** Zahl der Bilder, die noch unterwegs sind */
export const offen = () => warten;
const canvas = (n: number, f: (x: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d')!; x.imageSmoothingQuality = 'high'; f(x); return c; };
const lade = async (u: string) => { const i = new Image(); i.src = u; await i.decode(); return i; };
for (const [u, b] of [[bogenS, BOGEN.s], [bogenD, BOGEN.d], [bogenO, BOGEN.o]] as const) lade(u).then(i => { b.namen.forEach((n, k) => klein.set(n, canvas(b.z, x => x.drawImage(i, k % b.sp * b.z, Math.floor(k / b.sp) * b.z, b.z, b.z, 0, 0, b.z, b.z)))); }).catch(() => console.warn('Kartenbilder fehlen')).finally(() => { warten--; neu(); });
/** Ein Bild in passender Größe. px: Kantenlänge auf dem Schirm */
const hol = (n: string, px: number): Bild | null => { const k = klein.get(n) ?? null; if (px <= 300 || !k) return k; const g = gross.get(n); if (g) return g; if (g === undefined) { gross.set(n, null); warten++; lade(GROSS[`../assets/karte/${n.replace(':', '_')}.webp`]).then(i => { gross.set(n, canvas(i.naturalWidth, x => x.drawImage(i, 0, 0))); }).catch(() => {}).finally(() => { warten--; }); } return k; };
/** Mitte und halbe Breite des Hafengeländes im Stadtbild, z: Vergrößerung */
export const HAFEN = { x: .764, y: .645, r: .141, z: 1.25 };
/** Stadt mit dem eigenen Lufthafen (0 = keiner) */
export const sprite = (id: string, lvl: number, px: number): Bild | null => { const s = hol('s:' + id, px); if (!s || !lvl) return s; lvl = Math.min(lvl, 3); const h = hol('h:' + lvl, px); if (!h) return s; const key = `${id}${lvl}|${s.width}|${h.width}`; let f = fertig.get(key); if (!f) fertig.set(key, f = canvas(s.width, x => { x.drawImage(s, 0, 0); const w = s.width, z = HAFEN.z; x.drawImage(h, HAFEN.x * w * (1 - z), HAFEN.y * w * (1 - z), w * z, w * z); })); return f; };
/** Zahl der Blickrichtungen auf einem Schiffsbogen */
export const RICHTUNGEN = 32;
const boegen = new Map<string, HTMLImageElement | null>();
/** Luftschiff schräg von oben. form: Bauform, einsatz: gast oder fracht, i: Blickrichtung im Uhrzeigersinn, 0 heißt Bug nach rechts */
export const schiffBild = (form: string, einsatz: string, i: number): Bild | null => { const n = `${form === 'zyl' || form === 'verkl' ? form : 'tropfen'}_${einsatz}`, b = boegen.get(n); if (b === undefined) { boegen.set(n, null); warten++; lade(GROSS[`../assets/karte/l_${n}.webp`]).then(x => { boegen.set(n, x); }).catch(() => console.warn('Schiffsbild fehlt')).finally(() => { warten--; neu(); }); } if (!b) return null; const z = b.naturalWidth / 8; return canvas(z, x => x.drawImage(b, i % 8 * z, Math.floor(i / 8) * z, z, z, 0, 0, z, z)); };
/** Dörfer, Wälder, Schiffe. art: "name" oder "name:stil", v: Spielart */
export const deko = (art: string, v: number, px: number) => kleines(`d:${art}|${v}`, px);
/** Fabrik, Kurhaus und Hauptpost am Rand gewachsener Städte. art: fabrik, kur, kur:palm oder post */
export const ortsbau = (art: string, v: number, px: number) => kleines(`o:${art}|${v % 3}`, px);
const kleines = (n: string, px: number): Bild | null => { const k = klein.get(n) ?? null; if (!k || px > 100) return k; let h = halb.get(n); if (!h) halb.set(n, h = canvas(k.width / 2, x => x.drawImage(k, 0, 0, k.width / 2, k.width / 2))); return h; };
