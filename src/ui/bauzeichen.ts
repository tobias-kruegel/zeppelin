// Zeichen für eigene Bauten auf der Karte: Landeplatz, Ankermast, Luftschiffhafen und die Anlagen daneben
type C = CanvasRenderingContext2D; type Zug = (c: C) => void;
const ROT = '#a3301f', HELL = '#fbf3dd', GOLD = '#e0a94a'; /** Gedämpft, damit Landeplätze neben Linien und Schiffen zurücktreten */ const MATT = '#6b4238', SAND = '#efe3c6';
const linie = (c: C, ...p: number[][]) => { c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke(); };
const schiff = (c: C, x: number, y: number, l: number) => { c.beginPath(); c.ellipse(x, y, l, l * .34, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - l * .7, y); c.lineTo(x - l * 1.15, y - l * .4); c.lineTo(x - l * 1.15, y + l * .4); c.fill(); };
/** Alles in einem Feld von -1 bis 1, Strichstärke .16 */
const HAFEN: Zug[] = [() => {},
  c => { linie(c, [-.35, .62], [-.35, -.62]); c.beginPath(); c.moveTo(-.35, -.64); c.lineTo(.55, -.36); c.lineTo(-.35, -.04); c.fill(); linie(c, [-.68, .62], [.6, .62]); },
  c => { linie(c, [-.42, .66], [-.1, -.3], [.22, .66]); linie(c, [-.3, .26], [.1, .26]); linie(c, [-.1, -.3], [-.1, -.62]); schiff(c, .32, -.4, .4); },
  c => { c.beginPath(); c.moveTo(-.7, .6); c.lineTo(-.7, .05); c.arc(0, .05, .7, Math.PI, 0); c.lineTo(.7, .6); c.closePath(); c.stroke(); schiff(c, .06, .14, .4); },
  c => { c.beginPath(); c.arc(0, 0, .66, 0, 7); c.stroke(); c.beginPath(); c.ellipse(0, 0, .28, .66, 0, 0, 7); c.stroke(); linie(c, [-.66, 0], [.66, 0]); }];
const ANLAGE: Record<string, Zug> = {
  gasthalle: c => { c.beginPath(); c.arc(0, -.42, .24, 0, 7); c.fill(); c.beginPath(); c.arc(0, .62, .52, Math.PI, 0); c.fill(); },
  warte: c => { linie(c, [0, .66], [0, -.2]); linie(c, [-.6, -.3], [.5, -.3]); c.beginPath(); c.moveTo(.75, -.3); c.lineTo(.3, -.58); c.lineTo(.3, -.02); c.fill(); linie(c, [-.4, .66], [.4, .66]); },
  postamt: c => { c.strokeRect(-.66, -.44, 1.32, .92); linie(c, [-.66, -.44], [0, .12], [.66, -.44]); },
  schuppen: c => { c.strokeRect(-.56, -.52, 1.12, 1.08); linie(c, [-.56, -.52], [.56, .56]); linie(c, [.56, -.52], [-.56, .56]); },
  gaswerk: c => { c.beginPath(); c.arc(0, -.02, .6, Math.PI, 0); c.lineTo(.6, .6); c.lineTo(-.6, .6); c.closePath(); c.fill(); },
  hotel: c => { linie(c, [-.7, -.4], [-.7, .55]); linie(c, [-.7, .25], [.7, .25], [.7, .55]); c.beginPath(); c.arc(-.38, -.04, .19, 0, 7); c.fill(); c.fillRect(-.12, -.16, .82, .34); },
  nebel: c => { c.beginPath(); c.moveTo(0, -.75); c.bezierCurveTo(.75, -.05, .6, .68, 0, .68); c.bezierCurveTo(-.6, .68, -.62, .02, -.22, -.18); c.bezierCurveTo(-.1, -.02, .02, -.3, 0, -.75); c.fill(); },
  dock: c => { c.lineWidth = .3; linie(c, [-.5, .5], [.2, -.2]); c.lineWidth = .24; c.beginPath(); c.arc(.36, -.36, .3, -.2, 4.9); c.stroke(); },
  bahn: c => { linie(c, [-.3, -.66], [-.5, .66]); linie(c, [.3, -.66], [.5, .66]); for (const y of [-.4, 0, .4]) linie(c, [-.62, y], [.62, y]); },
  garten: c => { c.strokeRect(-.5, -.3, .74, .92); c.beginPath(); c.arc(.24, .14, .28, -1.5, 1.5); c.stroke(); c.beginPath(); for (const x of [-.36, -.1, .14]) c.arc(x, -.4, .2, 0, 7); c.fill(); },
  tribuene: c => { linie(c, [-.7, .6], [-.7, .2], [-.25, .2], [-.25, -.2], [.2, -.2], [.2, -.6], [.66, -.6], [.66, .6], [-.7, .6]); },
  leuchtfeuer: c => { c.beginPath(); c.moveTo(-.16, -.3); c.lineTo(.16, -.3); c.lineTo(.3, .66); c.lineTo(-.3, .66); c.fill(); linie(c, [-.3, -.5], [-.72, -.66]); linie(c, [.3, -.5], [.72, -.66]); linie(c, [-.32, -.36], [-.72, -.2]); linie(c, [.32, -.36], [.72, -.2]); c.beginPath(); c.arc(0, -.5, .16, 0, 7); c.fill(); },
  heimstatt: c => { c.beginPath(); c.moveTo(-.72, 0); c.lineTo(0, -.66); c.lineTo(.72, 0); c.lineTo(.5, 0); c.lineTo(.5, .64); c.lineTo(-.5, .64); c.lineTo(-.5, 0); c.fill(); },
  tanklager: c => { c.beginPath(); c.moveTo(0, -.7); c.bezierCurveTo(.2, -.3, .5, 0, .5, .24); c.arc(0, .2, .5, 0, Math.PI); c.bezierCurveTo(-.5, 0, -.2, -.3, 0, -.7); c.fill(); },
  zoll: c => { linie(c, [-.6, .66], [-.6, -.2]); c.lineWidth = .24; linie(c, [-.7, -.1], [.7, -.5]); c.beginPath(); c.arc(-.6, -.12, .2, 0, 7); c.fill(); },
  kuehlhaus: c => { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, x = Math.sin(a) * .7, y = Math.cos(a) * .7; linie(c, [-x, -y], [x, y]); } c.beginPath(); c.arc(0, 0, .2, 0, 7); c.fill(); },
  labor: c => { linie(c, [-.18, -.66], [-.18, -.15], [-.58, .6], [.58, .6], [.18, -.15], [.18, -.66]); linie(c, [-.32, -.66], [.32, -.66]); c.beginPath(); c.moveTo(-.36, .2); c.lineTo(.36, .2); c.lineTo(.56, .6); c.lineTo(-.56, .6); c.fill(); },
  museum: c => { c.beginPath(); c.moveTo(-.72, -.22); c.lineTo(0, -.66); c.lineTo(.72, -.22); c.fill(); for (const x of [-.48, 0, .48]) linie(c, [x, -.1], [x, .46]); linie(c, [-.7, .6], [.7, .6]); },
};
const schild = (c: C, x: number, y: number, r: number, z: Zug, eckig: boolean, fertig: boolean) => {
  c.save(); c.translate(x, y); c.beginPath(); if (eckig) c.roundRect(-r, -r, 2 * r, 2 * r, r * .35); else c.arc(0, 0, r, 0, 7);
  c.shadowColor = eckig ? '#000a' : '#0006'; c.shadowBlur = eckig ? 5 : 3; c.shadowOffsetY = eckig ? 2 : 1; c.globalAlpha = eckig ? fertig ? 1 : .82 : fertig ? .85 : .75; c.fillStyle = eckig ? HELL : fertig ? MATT : SAND; c.fill(); c.shadowColor = 'transparent';
  c.lineWidth = eckig ? 1.4 : 1.1; c.strokeStyle = eckig ? ROT : fertig ? SAND : MATT; if (!fertig) c.setLineDash([3, 2.5]); c.stroke(); c.setLineDash([]);
  const s = r * (eckig ? .78 : .72); c.scale(s, s); c.lineWidth = .17; c.lineCap = c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = eckig ? '#5a2417' : fertig ? SAND : MATT; z(c); c.restore();
};
/** Rundes Schild eines Lufthafens. fertig = false: noch im Bau */
export const hafenZeichen = (c: C, x: number, y: number, r: number, stufe: number, fertig = true) => schild(c, x, y, r, HAFEN[Math.min(stufe, 4)], false, fertig);
/** Eckiges Schild einer Anlage, ab der zweiten Ausbaustufe mit goldenen Punkten */
export const anlageZeichen = (c: C, x: number, y: number, r: number, id: string, fertig = true, stufe = 1) => { const z = ANLAGE[id]; if (z) schild(c, x, y, r, z, true, fertig); if (stufe > 1) for (let i = 0; i < stufe; i++) { c.beginPath(); c.arc(x + (i - (stufe - 1) / 2) * r * .62, y + r, r * .24, 0, 7); c.fillStyle = GOLD; c.fill(); c.lineWidth = 1; c.strokeStyle = '#5a2417'; c.stroke(); } };
/** Was aus einem Ort geworden ist: Kurort, Industriestadt, Postknoten oder auf dem Rückzug. Ab der zweiten Ausprägung mit Punkten */
const WANDEL: Record<string, Zug> = {
  kur: c => { c.beginPath(); c.arc(0, .1, .46, Math.PI, 0); c.fill(); linie(c, [-.72, .14], [.72, .14]); linie(c, [0, -.36], [0, -.62]); for (const y of [.4, .66]) { c.beginPath(); c.moveTo(-.6, y); c.bezierCurveTo(-.3, y - .22, -.3, y + .22, 0, y); c.bezierCurveTo(.3, y - .22, .3, y + .22, .6, y); c.stroke(); } },
  industrie: c => { c.beginPath(); c.moveTo(-.7, .62); c.lineTo(-.7, -.02); c.lineTo(-.28, -.3); c.lineTo(-.28, -.02); c.lineTo(.12, -.3); c.lineTo(.12, -.02); c.lineTo(.3, -.02); c.lineTo(.36, -.72); c.lineTo(.6, -.72); c.lineTo(.7, .62); c.fill(); },
  post: ANLAGE.postamt,
  fort: c => { linie(c, [-.6, -.42], [-.1, .1], [.12, -.12], [.58, .42]); linie(c, [.6, 0], [.6, .46], [.14, .46]); },
};
export const wandelZeichen = (c: C, x: number, y: number, r: number, art: string, n: number) => { schild(c, x, y, r, WANDEL[art], false, art !== 'fort'); if (n > 1) for (let i = 0; i < n; i++) { c.beginPath(); c.arc(x + (i - (n - 1) / 2) * r * .62, y + r, r * .22, 0, 7); c.fillStyle = GOLD; c.fill(); c.lineWidth = .8; c.strokeStyle = MATT; c.stroke(); } };
/** Feiner heller Ring um das Gelände, angewählt in Gold */
export const gelaende = (c: C, x: number, y: number, rx: number, an: boolean) => { c.beginPath(); c.ellipse(x, y, rx, rx * .52, 0, 0, 7); c.strokeStyle = an ? '#3a2a1a90' : '#3a2a1a38'; c.lineWidth = an ? 3.6 : 2.4; c.stroke(); c.strokeStyle = an ? GOLD : '#f4ead09c'; c.lineWidth = an ? 2 : 1.1; c.stroke(); };
