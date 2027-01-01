// Eigener Weg je Epoche: das Fenster für die Wahl, die Zielkarte in der Reederei und die Zeile auf der Landkarte
import { EPOCHS } from '../sim/data';
import { wirkung } from '../sim/baum';
import { auswahl, belohnungen, grundziele, weg, wegBis, wegDef, wegName, wegOffen, wegziele, type WegId, type Zielstand } from '../sim/wege';
import type { Game } from '../sim/game';
import { de, mark } from './fmt';
import { img } from './bilder';
import { z, type Zeichen } from './zeichen';
export const wegeState = { offen: false };
const SINNBILD: Record<WegId, Zeichen> = { reise: 'gaeste', fracht: 'kiste', entdeckung: 'kompass' };
const TICK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10.5l4.5 4.5L17 5" fill="none" stroke="currentColor" stroke-width="3"/></svg>', RING = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7" fill="none" stroke="#8b9ba3" stroke-width="2"/></svg>';
const liste = (l: Zielstand[]) => `<ul class="goals">${l.map(k => `<li class="${k.fertig ? 'done' : ''}">${k.fertig ? TICK : RING}<span>${k.text}</span><span class="soft sm">${k.fertig || k.n === 1 ? '' : `${de(Math.min(k.n, Math.floor(k.wert)))} / ${de(k.n)}`}</span></li>`).join('')}</ul>`;
const frist = (g: Game) => { const j = wegBis(g); return j ? `Zeit bis ${j}` : 'Ohne Frist'; };

/** Drei Wege nebeneinander, mit Zielen und Belohnung auf einen Blick */
export function wegeHtml(g: Game) {
  if (!wegOffen(g)) { wegeState.offen = false; return ''; } const e = EPOCHS[g.epoch];
  return `<div class="veil"><section class="dialog epochenwege" role="dialog" aria-label="Weg wählen"><header><div><h1>${e.name}: Welchen Weg gehst du?</h1><p class="soft">Die Wahl gilt für diese Epoche. Die beiden anderen Wege bleiben für die nächste Partie. ${frist(g)}.</p></div><button class="kreuz" data-act="wege-zu" aria-label="Später wählen" title="Später wählen">${z('zu')}</button></header><div class="wegwahl">${auswahl(g).map(d => `<article class="card pic" data-key="weg-${d.id}">${img(d.bild)}<h2 class="mz">${z(SINNBILD[d.id])}${wegName(d.id)}</h2><p><b>${d.titel}.</b> ${d.text}</p><ul class="goals">${d.ziele.map(k => `<li>${RING}<span>${k.text}</span></li>`).join('')}</ul><p class="weglohn"><small>Belohnung für immer</small><b>${d.lohn}</b><span>${wirkung(d.eff).join(', ')}</span></p><button class="main" data-act="weg" data-id="${d.id}">${wegName(d.id)} wählen</button></article>`).join('')}</div></section></div>`;
}
/** Karte „Ziele der Epoche“ in der Reederei */
export function zieleKarte(g: Game) {
  const e = EPOCHS[g.epoch], n = EPOCHS[g.epoch + 1], w = weg(g), d = w && wegDef(g.epoch, w.id);
  return `<div class="card"><h2 class="mz">${z('start')}Ziele der Epoche</h2>${liste(grundziele(g))}${w && d ? `<h3 class="wegtitel mz">${z(SINNBILD[w.id])}Dein Weg: ${wegName(w.id)}</h3>${liste(wegziele(g))}<p class="weglohn ${w.fertig ? 'da' : ''}"><small>${w.fertig ? 'Verdiente Belohnung' : 'Belohnung für immer'}</small><b>${d.lohn}</b><span>${wirkung(d.eff).join(', ')}</span></p>` : `<button class="main" data-act="wege">Weg wählen: Reisen, Fracht oder Entdeckung</button>`}<p class="soft sm">Alle Ziele bringen ${mark(e.prize)} Förderung.${n ? ` Nächste Epoche: ${n.name}, ${n.year}.` : ''}</p></div>`;
}
/** Belohnungen aus allen Epochen als kleine Schilder */
export const belohnungsZeile = (g: Game) => { const l = belohnungen(g); return l.length ? `<p class="sm"><span class="soft">Belohnungen:</span> ${l.map(d => `<span class="tag g" title="${wirkung(d.eff).join(', ')}">${d.lohn}</span>`).join(' ')}</p>` : ''; };
/** Schmale Zeile auf der Landkarte: wie weit der Weg schon ist */
export function wegZeile(g: Game) {
  const w = weg(g); if (!w || w.fertig) return ''; const l = wegziele(g), n = l.filter(k => k.fertig).length, p = l.reduce((a, k) => a + (k.fertig ? 1 : Math.min(1, k.wert / k.n)), 0) / l.length;
  return `<button class="wegzeile" data-key="weg" data-act="weg-zeigen" title="${wegDef(g.epoch, w.id).titel}">${z(SINNBILD[w.id])}<span><b>Weg: ${wegName(w.id)}</b><small>${n} von ${l.length} Zielen</small><i class="bar"><i style="width:${(p * 100).toFixed(1)}%"></i></i></span></button>`;
}
