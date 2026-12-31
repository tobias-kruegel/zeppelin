// Knopf zum Abbrechen und die Rückfrage dazu. Gerechnet wird in src/sim/abbruch.ts
import { abbruch, anteil, type Art } from '../sim/abbruch';
import type { Game } from '../sim/game';
import { esc, mark } from './fmt';
/** Die Rückfrage, die gerade offen ist */
export const abbruchState = { frage: null as { art: Art; id: string } | null };
export function abbruchKnopf(g: Game, art: Art, id: string | number, text = 'Abbrechen') { const x = abbruch(g, art, String(id)); return x ? `<button class="small abbruch" data-act="abbruch" data-id="${art}:${esc(String(id))}" title="${x.geld ? `Abbrechen, ${mark(x.zurueck)} kommen zurück` : esc(x.knopf)}">${text}</button>` : ''; }
export function abbruchHtml(g: Game) {
  const f = abbruchState.frage, x = f && abbruch(g, f.art, f.id); if (!x) { abbruchState.frage = null; return ''; }
  return `<div class="veil"><section class="dialog" role="dialog"><h1>${esc(x.titel)}</h1>${x.geld ? `<dl class="kv"><dt>Bisher gezahlt</dt><dd>${mark(x.gezahlt)}</dd><dt>Du bekommst zurück</dt><dd class="good">${mark(x.zurueck)}</dd><dt>Verloren</dt><dd class="bad">${mark(x.gezahlt - x.zurueck)}</dd></dl><p class="soft sm">Jetzt kommen ${Math.round(anteil(x.fertig) * 100)} % zurück. Je weiter die Arbeit ist, desto weniger wird es. Verbautes Material aus deinem Lager ist weg.</p>` : ''}<p>${esc(x.folge)}</p><div class="row"><button class="main" data-act="abbruch-ja">${x.knopf}</button><button data-act="abbruch-nein">${x.weiter}</button></div></section></div>`;
}
