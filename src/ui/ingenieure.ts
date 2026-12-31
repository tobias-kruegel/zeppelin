// Zeichenbüro auf der Seite „Technik“: was es kostet, wer dort arbeitet und wer sich bewirbt
import { tech } from '../sim/data';
import * as G from '../sim/game';
import type { Game } from '../sim/game';
import { FACH, ZEICHNER_LOHN, gabe, handgeld, plaetze, schafft, tageskosten, type Ingenieur } from '../sim/ingenieure';
import { AESTE } from './baum';
import { img } from './bilder';
import { esc, mark, t1 } from './fmt';
import { hoehe, raster } from './teile';
/** Restkosten der laufenden Forschung bei heutiger Besetzung */
export function restKosten(g: Game) { const r = g.research, v = r ? G.tempo(g, r.id) : 0; return r && v ? Math.ceil(Math.max(0, G.techCost(g, r.id) - r.pts) / v) * tageskosten(g).summe : null; }
const kopf = (t: string, wert: string, sub: string) => `<div><small>${t}</small><b>${wert}</b><small>${sub}</small></div>`;
function kosten(g: Game) {
  const k = tageskosten(g), r = g.research, rest = restKosten(g), n = g.x.buero.leute.length;
  return `<div class="card buerokosten"><div><small>Zeichner</small><span class="row"><button class="small" data-act="hire" data-id="-1" aria-label="Einen Zeichner entlassen" ${g.engineers ? '' : 'disabled'}>−</button><b>${g.engineers}</b><button class="small" data-act="hire" data-id="1" aria-label="Einen Zeichner einstellen" ${g.engineers < G.maxEngineers(g) ? '' : 'disabled'}>+</button></span><small>je ${mark(ZEICHNER_LOHN * G.wages(g) * 30)} im Monat, höchstens ${G.maxEngineers(g)}</small></div>${kopf('Kosten im Monat', mark(k.summe * 30), `${mark(k.zeichner * 30)} Zeichner, ${mark(k.ingenieure * 30)} Ingenieure`)}${kopf('Kosten am Tag', mark(k.summe), `${n} von ${plaetze(g)} Plätzen für Ingenieure besetzt`)}${r ? kopf(tech(r.id).name, `${mark(r.kosten ?? 0)} bisher`, rest === null ? 'Ohne Leute geht es nicht weiter' : `noch etwa ${mark(rest)} bis zum Durchbruch`) : kopf('Keine Forschung', k.summe ? 'Ohne Aufgabe' : 'Büro leer', k.summe ? 'Das Büro kostet trotzdem Geld' : 'Stelle jemanden ein')}</div>`;
}
function karte(g: Game, i: Ingenieur, unten: string) {
  const f = FACH[i.fach], a = AESTE.find(x => x.id === i.fach)!, fremd = AESTE.find(x => x.id !== i.fach)!.id;
  return `<div class="card pic ingenieur" data-key="i${i.id}" style="--f:${a.farbe}">${img(f.bild)}<div class="row sb"><h2>${esc(i.name)}</h2><span class="tag fach-tag">${i.fach}</span></div><p class="soft sm">${f.beruf}, ${Math.floor(G.yearOf(g) - i.born)} Jahre, ${mark(i.gehalt * 30 * G.wages(g))} im Monat</p><div class="row sb sm"><span class="soft">Können ${Math.floor(i.koennen)}</span><span style="width:58%"><span class="bar g" style="display:block"><i style="width:${Math.round(i.koennen)}%"></i></span></span></div><p class="sm">Schafft so viel wie <b>${t1(schafft(i, i.fach))}</b> Zeichner im Fachgebiet, sonst ${t1(schafft(i, fremd))}</p><ul class="traits">${i.gaben.map(id => { const d = gabe(id); return `<li class="${d.schlecht ? 'neg' : ''}"><b>${d.name}</b> <span>${d.text}</span></li>`; }).join('')}</ul>${unten}</div>`;
}
export function ingenieure(g: Game, wer: 'leute' | 'bewerber') {
  const b = g.x.buero, voll = b.leute.length >= plaetze(g), m = { b: 380, h: 330, max: 380, H: hoehe() - 132, klasse: 'ingenieure' }, tage = Math.max(1, Math.ceil((b.neuAb - g.hour) / 24));
  const inhalt = wer === 'leute' ? raster('ingenieure', b.leute, i => karte(g, i, `<button class="small" data-act="ing-weg" data-id="${i.id}">Entlassen</button>`), m) || `<p class="hint">Noch kein Ingenieur im Zeichenbüro. Unter „Bewerbungen“ kannst du ${plaetze(g)} anheuern.</p>`
    : (raster('ingbewerber', b.bewerber, i => { const p = handgeld(g, i); return karte(g, i, `<button class="main" data-act="ing-an" data-id="${i.id}" ${voll || g.cash < p ? 'disabled' : ''}>${voll ? 'Kein Platz im Zeichenbüro' : g.cash < p ? `${mark(p)}, Geld fehlt` : `Anheuern für ${mark(p)}`}</button>`); }, m) || '<p class="hint">Zurzeit keine Bewerbung.</p>');
  return `${kosten(g)}${inhalt}<p class="soft sm">${wer === 'bewerber' ? `Neue Bewerbungen in ${tage === 1 ? 'einem Tag' : `${tage} Tagen`}. Jede Epoche bringt einen Platz mehr.` : 'Die Fähigkeiten wirken, solange jemand hier arbeitet, auch ohne laufende Forschung. Mit jeder Forschung wächst das Können.'}</p>`;
}
/** Kurzfassung über dem Technikbaum, führt zum Zeichenbüro */
export function kostenKurz(g: Game, schmal: boolean) { const k = tageskosten(g), r = restKosten(g), n = g.engineers + g.x.buero.leute.length; return `<button class="small buerokurz" data-act="teil" data-id="buero:leute" title="${g.engineers} Zeichner und ${g.x.buero.leute.length} Ingenieure, ${mark(k.summe)} am Tag. Hier klicken zum Einstellen und Entlassen.">${schmal ? `${n} Leute, ` : `${n} Leute im Zeichenbüro, `}<b>${mark(k.summe * 30)}</b> im Monat${r === null || schmal ? '' : `<span class="soft">, noch ${mark(r)} für diese Technik</span>`}</button>`; }
