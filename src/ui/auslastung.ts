// Auslastung mit Gästen und Post auf der Flottenseite
import { auslastung, type Auslastung, type Fahrt, type Tendenz } from '../sim/auslastung';
import type { Ship } from '../sim/game';
import { city } from '../sim/data';
import { trendZeichen } from './kasse';
import { z } from './zeichen';
const ART = [['pax', 'Gäste', 'gaeste', 'Keine Plätze für Gäste'], ['mail', 'Post', 'brief', 'Kein Postraum']] as const, WORT: Record<Tendenz, string> = { mehr: 'steigend', weniger: 'sinkend', gleich: 'gleichbleibend' };
const pz = (v: number) => `${Math.round(v * 100)} %`;
const satz = (a: Auslastung) => a.tendenz ? `Tendenz ${WORT[a.tendenz]}: ${a.delta < 0 ? '−' : '+'}${Math.round(Math.abs(a.delta) * 100)} Prozentpunkte gegenüber den Fahrten davor` : 'Die Tendenz steht nach vier Fahrten fest';
const pfeil = (a: Auslastung) => a.tendenz ? trendZeichen(a.tendenz, satz(a)) : `<span class="soft" title="${satz(a)}">–</span>`;
const hat = (s: Ship, k: keyof Fahrt) => s.design[k] > 0;
/** Kurze Zeile für die Schiffsliste */
export function auslastungKurz(s: Ship) {
  const l = ART.filter(([k]) => hat(s, k)); if (!l.length) return '';
  return `<span class="last-kurz sm">${l.map(([k, n, i]) => { const a = auslastung(s, k); return `<span title="${n}: ${a ? `${pz(a.jetzt)}, im Schnitt ${pz(a.schnitt)}` : 'noch keine Linienfahrt'}">${z(i)}${a ? pz(a.jetzt) + pfeil(a) : '–'}</span>`; }).join('')}</span>`;
}
/** Ziele der Gäste an Bord, sobald jemand über den nächsten Halt hinausfährt */
function fernziele(s: Ship) {
  const n = new Map<string, number>(); for (const x of s.gaeste ?? []) n.set(x.nach, (n.get(x.nach) ?? 0) + x.n); if (![...n.keys()].some(c => c !== s.to || s.status !== 'fahrt')) return '';
  return `<p class="soft sm">An Bord: ${[...n].map(([c, k]) => `${k} nach ${city(c).name}`).join(', ')}</p>`;
}
/** Ausführlich für das gewählte Schiff */
export function auslastungKarte(s: Ship) {
  const unterwegs = s.status === 'fahrt' && s.charter == null && s.load.pax + s.load.mail + s.load.freight > 0, n = s.voll?.length ?? 0;
  return `<div class="card auslastung"><div class="last-zeile oben"><h2>Auslastung</h2><span>${unterwegs ? 'Jetzt' : 'Zuletzt'}</span><span title="${n ? `Schnitt der letzten ${n} Linienfahrten` : 'Noch keine Linienfahrt'}">Schnitt</span><span>Tendenz</span></div>${ART.map(([k, name, i, ohne]) => {
    const a = auslastung(s, k), t = `<span class="mz">${z(i)}${name}</span>`; if (!hat(s, k)) return `<div class="last-zeile">${t}<span class="soft sm ohne">${ohne}</span></div>`; if (!a) return `<div class="last-zeile">${t}<span class="soft sm ohne">Zählt ab der nächsten Linienfahrt</span></div>`;
    return `<div class="last-zeile">${t}<b>${pz(a.jetzt)}</b><b>${pz(a.schnitt)}</b><span>${pfeil(a)}</span><div class="bar"><i style="width:${a.jetzt * 100}%"></i><u style="left:${a.schnitt * 100}%"></u></div></div>`;
  }).join('')}${fernziele(s)}</div>`;
}
