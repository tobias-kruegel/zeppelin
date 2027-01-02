// Markierungen auf der Karte ein- und ausblenden: Knopf unten rechts, darüber die Liste
import type { Game, Route } from '../sim/game';
import { linienFarbe } from '../sim/linienfarben';
import { esc } from './fmt';
import { z } from './zeichen';
export const EBENEN = [
  ['platz', 'Landeplätze'], ['region', 'Regionen'], ['rivale', 'Konkurrenz'], ['anlass', 'Große Ereignisse'], ['schild', 'Schilder der Schiffe'],
  ['fund', 'Funde und ferne Gegenden'], ['ort', 'Ortsnamen'], ['land', 'Grenzen und Ländernamen'],
] as const;
export type Ebene = typeof EBENEN[number][0];
/** Ausgeblendete Arten. Gilt für diesen Browser; welche Linien fehlen, steht dagegen im Spielstand (Route.versteckt) */
export const ebenen = { offen: false, aus: new Set<Ebene>() };
/** Übernimmt gespeicherte Namen und lässt unbekannte weg */
export const ebenenLaden = (l: unknown) => { ebenen.aus = new Set(EBENEN.map(e => e[0]).filter(e => Array.isArray(l) && l.includes(e))); };
export const sichtbar = (e: Ebene) => !ebenen.aus.has(e);
export const umschalten = (e: Ebene) => { if (!ebenen.aus.delete(e)) ebenen.aus.add(e); };
type Linien = Pick<Game, 'routes' | 'linienVorher'>;
const setzen = (g: Linien, weg: (r: Route) => boolean) => { for (const r of g.routes) if (weg(r)) r.versteckt = true; else delete r.versteckt; };
/** Zeigt von den Linien nur diese eine und merkt sich, was vorher ausgeblendet war */
export function nurLinie(g: Linien, id: number) {
  const vorher = zurueckMoeglich(g) ? g.linienVorher! : g.routes.filter(r => r.versteckt).map(r => r.id), anders = g.routes.some(r => !!r.versteckt !== (r.id !== id)); setzen(g, r => r.id !== id);
  if (anders || zurueckMoeglich(g)) g.linienVorher = vorher; else delete g.linienVorher;
}
/** Solange nach „nur diese Linie“ noch etwas fehlt, lässt sich die alte Auswahl zurückholen */
export const zurueckMoeglich = (g: Linien) => !!g.linienVorher && g.routes.some(r => r.versteckt);
export const linienZurueck = (g: Linien) => { const l = g.linienVorher ?? []; delete g.linienVorher; setzen(g, r => l.includes(r.id)); };
export const linieUmschalten = (r: Route) => { if (r.versteckt) delete r.versteckt; else r.versteckt = true; };
/** Sind alle Linien zu sehen, verschwinden alle. Sonst kommen alle zurück */
export const alleLinien = (g: Linien) => { delete g.linienVorher; const weg = g.routes.every(r => !r.versteckt); for (const r of g.routes) if (weg) r.versteckt = true; else delete r.versteckt; };
export const allesZeigen = (g: Linien) => { delete g.linienVorher; ebenen.aus.clear(); for (const r of g.routes) delete r.versteckt; };
export const verborgen = (g: Pick<Game, 'routes'>) => ebenen.aus.size + g.routes.filter(r => r.versteckt).length;
const AUGE = '<path d="M2 12c4.500-8 15.500-8 20 0-4.500 8-15.500 8-20 0zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/>', ZU = '<path d="M2 12c4.500-8 15.500-8 20 0-4.500 8-15.500 8-20 0zM4 20L20 4"/>';
const auge = (an: boolean) => `<svg class="z" viewBox="0 0 24 24" aria-hidden="true">${an ? AUGE : ZU}</svg>`;
const zeile = (act: string, id: string | number, name: string, an: boolean, farbe?: string) => `<button data-key="e${act}${id}" data-act="${act}" data-id="${id}" aria-pressed="${an}" title="${esc(name)} ${an ? 'ausblenden' : 'einblenden'}">${farbe ? `<i style="background:${farbe}"></i>` : ''}<span>${esc(name)}</span>${auge(an)}</button>`;
export function ebenenHtml(g: Game) {
  const n = verborgen(g), alle = g.routes.every(r => !r.versteckt);
  const liste = ebenen.offen ? `<section class="ebenen ${g.routes.length > 9 ? 'viele' : ''}" data-key="ebenen" aria-label="Markierungen auf der Karte"><header><h2>Auf der Karte zeigen</h2><button class="rund-x" data-act="ebenen" aria-label="Schließen" title="Schließen">×</button></header><div class="ebliste">${EBENEN.map(([id, name]) => zeile('ebene', id, name, sichtbar(id))).join('')}</div>${g.routes.length ? `<header><h3>Linien</h3><button class="eballe" data-act="ebene-linien">${alle ? 'Alle ausblenden' : 'Alle einblenden'}</button></header><div class="ebliste linien">${g.routes.map(r => zeile('ebene-linie', r.id, r.name, !r.versteckt, linienFarbe(r))).join('')}</div>` : ''}${n ? '<button class="eballes" data-key="eballes" data-act="ebenen-alles">Alles wieder zeigen</button>' : ''}</section>` : '';
  const zurueck = !ebenen.offen && zurueckMoeglich(g) ? `<button class="ebvorher" data-key="ebvorher" data-act="linien-zurueck" title="Zeigt wieder die Linien, die vorher zu sehen waren">${z('zurueck')}<span>Andere Linien wieder zeigen</span></button>` : '';
  return `${liste}${zurueck}<button class="ebknopf" data-key="ebknopf" data-act="ebenen" aria-expanded="${ebenen.offen}" title="Markierungen ein- und ausblenden">${auge(!n)}<span>Markierungen${n ? `<small>${n} ausgeblendet</small>` : ''}</span></button>`;
}
