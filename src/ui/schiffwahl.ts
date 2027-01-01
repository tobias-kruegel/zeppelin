// Auswahl des Schiffs auf den Karten der Seite „Aufträge“
import * as G from '../sim/game';
import type { Game } from '../sim/game';
import { esc } from './fmt';

/** Auswahl des Schiffs für einen Auftrag: erst die freien, dann die übrigen mit dem Grund. Fahren alle passenden auf Linien, führt ein Knopf dorthin */
export function schiffWahl(g: Game, c: G.Charter) {
  const l = g.ships.map(s => ({ s, p: G.charterProblem(g, s, c) })).sort((a, b) => +!!a.p - +!!b.p); if (l.length && l[0].p && g.ships.some(s => !G.eignung(g, s, c))) return '<div class="row linienhinweis"><span class="soft sm">Die passenden Schiffe fahren auf Linien. Nimm erst eines davon ab.</span><button class="small" data-act="tab" data-id="linien">Zu den Linien</button></div>';
  return `<select data-charter="${c.id}" aria-label="Schiff für diesen Auftrag"><option value="">Schiff zuteilen …</option>${l.map(({ s, p }) => `<option value="${s.id}"${p ? ' disabled' : ''}>${esc(s.design.name)}${p ? ': ' + esc(p) : ''}</option>`).join('')}</select>`;
}
