// Karte im Ortsfenster: wie weit ein Ort gewachsen ist, was ihn prägt und wohin es gerade geht
import { ARTEN, HOECHST, SCHWELLEN, anteile, kraft, titel, vergessen, wandel, ziel, type OrtArt } from '../sim/wandel';
import type { Game } from '../sim/game';
const ARTFOLGE: OrtArt[] = ['kur', 'post', 'industrie'];
export function entwicklung(g: Game, id: string) {
  const w = wandel(g, id); if (!w) return ''; const a = anteile(g, id, w), z = ziel(g, id, w), d = z - w.w, n = Math.round(w.w * 100), da = ARTFOLGE.some(x => a[x] > 0), t = titel(w);
  const lauf = vergessen(g, w) ? 'Seit Monaten landet hier kein Schiff. Der Ort verliert Einwohner.' : d > .02 ? 'Der Ort wächst.' : d < -.02 ? 'Es kommt weniger als früher. Der Ort schrumpft.' : da ? 'Der Ort hält seine Größe.' : 'Noch hat sich hier nichts verändert. Jede Landung hilft.';
  const naechste = SCHWELLEN[Math.max(0, w.stufe)], mehr = d > .02 && naechste && z < naechste ? ' Für die nächste Stufe braucht er mehr Verkehr oder weitere Linien.' : '';
  return `<div class="card orts"><div class="row sb"><h2>${t ? t[0].toUpperCase() + t.slice(1) : 'Entwicklung'}</h2><b class="${n < 0 ? 'bad' : n > 0 ? 'good' : ''}">${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)} %</b></div><div class="wuchs" role="img" aria-label="Wachstum ${n} Prozent"><i style="width:${Math.max(0, Math.min(100, w.w / HOECHST * 100)).toFixed(1)}%"></i>${SCHWELLEN.map(s => `<u style="left:${(s / HOECHST * 100).toFixed(1)}%"></u>`).join('')}</div><p class="sm">${lauf}${mehr}</p>${da ? `<p class="soft sm">${ARTFOLGE.map(x => `${ARTEN[x].ladung} ${Math.round(a[x] * 100)} %`).join(', ')}${w.art ? `. ${ARTEN[w.art].wirkung(kraft(w))} auf allen Linien hierher.` : '. Was überwiegt, prägt den Ort, sobald er aufblüht.'}</p>` : ''}</div>`;
}
