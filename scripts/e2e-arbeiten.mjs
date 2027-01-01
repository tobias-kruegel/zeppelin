// Prüft die Zeichen für Versorgung, Überholung und Umbau auf der Karte. Vorher muss "npm run dev" laufen. Bilder landen in e2e-bilder/.
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
mkdirSync('e2e-bilder', { recursive: true });
const B = await chromium.launch({ channel: process.env.E2E_CHANNEL ?? 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await B.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2 }), errs = []; p.setDefaultTimeout(10000); let bad = 0;
p.on('pageerror', e => errs.push('PAGE ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 300)));
const ok = (n, v) => { if (!v) bad++; console.log(v ? 'ok    ' : 'FEHLER', n); }, ev = (f, x) => p.evaluate(f, x), wait = ms => p.waitForTimeout(ms);
await p.goto(process.env.E2E_URL ?? 'http://localhost:5190/', { timeout: 60000 }); await p.waitForSelector('#neu'); await p.click('#neu'); await wait(700);
// Vier Hallen und fünf Schiffe: eins je Arbeit in der Halle, zwei am Landeplatz, eins in München
await ev(() => { const { g, G } = zep; g.cash = 5e7; g.storms = []; for (const o of ['mue', 'zue', 'stu']) g.ports[o] = { level: 2, next: 0, ready: 0 }; g.ports.fri.level = 3; for (const id of [2, 3, 4]) g.halls.push({ ...g.halls[0], id }); g.nid = Math.max(g.nid, 50);
  const d = G.starterDesign(g), neu = (name, mehr) => { const o = JSON.parse(JSON.stringify(vorlage)); Object.assign(o, { id: g.nid++, design: { ...d, name }, overhaulAt: 0 }, mehr); g.ships.push(o); return o; };
  G.orderShip(g, 1, d); for (let i = 0; i < 9000 && !g.ships.length; i++) { G.tick(g); g.crises = []; g.storms = []; g.x.event = null; } const vorlage = g.ships[0]; g.ships = []; g.halls[0].job = null;
  neu('Bodensee', { wait: 9, versorgung: 12 }); neu('Schwaben', { wait: 4, versorgung: 12 }); neu('Isar', { at: 'mue', wait: 6, versorgung: 12 }); const a = neu('Hansa', { status: 'werft', cond: 70 }), b = neu('Sachsen', { status: 'werft' });
  g.halls[0].service = a.id; g.halls[0].wartung = { ship: a.id, gezahlt: 1, von: 50, rep: false }; g.halls[1].service = b.id; g.halls[1].refit = { ship: b.id, design: { ...b.design }, techs: b.techs, done: .6, work: 1e9, gezahlt: 1 };
  g.hour += (36 - g.hour % 24) % 24; g.notes = []; g.x.event = null; g.x.szenen = []; g.x.film = null; g.x.s.angebot = null; zep.kino.leeren(); zep.speed(0); zep.u.tab = null; zep.u.city = null; zep.map.view(9.9, 47.75, 9000); zep.render(); });
await p.waitForFunction(() => zep.map.bereit && !zep.map.offen, null, { timeout: 30000 }).catch(() => {}); await wait(1200);
const mitte = await ev(() => zep.map.project('fri')), schnitt = (x = 330, y = 260) => ({ x: Math.max(0, mitte[0] - 190), y: Math.max(0, mitte[1] - 170), width: x * 1.5, height: y * 1.4 });
await p.screenshot({ path: 'e2e-bilder/arbeiten-1-nah.png' }); await p.screenshot({ path: 'e2e-bilder/arbeiten-2-hafen.png', clip: schnitt() });
/** Zählt Bildpunkte in den Farben der Zeichen */
const farbe = (r, gr, b) => ev(([r, gr, b]) => { const c = document.querySelector('#map'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - r) + Math.abs(d[i + 1] - gr) + Math.abs(d[i + 2] - b) < 8) n++; return n; }, [r, gr, b]);
const n = { versorgung: await farbe(169, 207, 164), ueberholung: await farbe(220, 184, 120), umbau: await farbe(168, 192, 214) }; console.log(n); for (const k in n) ok(`Zeichen für ${k} ist zu sehen`, n[k] > 20);
// FILM=datei.mp4 nimmt den Hafen neun Sekunden lang auf
if (process.env.FILM) { await ev(() => zep.speed(1)); await wait(300); const film = await ev(async q => { const m = document.querySelector('#map'), c = document.createElement('canvas'), x = c.getContext('2d'), f = m.width / innerWidth; c.width = q.width * 2 & ~1; c.height = q.height * 2 & ~1; let an = true; const mal = () => { x.drawImage(m, q.x * f, q.y * f, q.width * f, q.height * f, 0, 0, c.width, c.height); if (an) requestAnimationFrame(mal); }; mal();
  const art = ['video/mp4;codecs=avc1.640028', 'video/mp4', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)), r = new MediaRecorder(c.captureStream(30), { mimeType: art, videoBitsPerSecond: 6e6 }), l = []; r.ondataavailable = e => l.push(e.data); const ende = new Promise(k => { r.onstop = k; }); r.start(); await new Promise(k => setTimeout(k, 9000)); r.stop(); await ende; an = false;
  const b = new Uint8Array(await new Blob(l).arrayBuffer()); let t = ''; for (let i = 0; i < b.length; i += 32768) t += String.fromCharCode(...b.subarray(i, i + 32768)); return { art, daten: btoa(t) }; }, schnitt()); writeFileSync(process.env.FILM, Buffer.from(film.daten, 'base64')); console.log(film.art); await p.screenshot({ path: 'e2e-bilder/arbeiten-5-film.png', clip: schnitt() }); await ev(() => zep.speed(0)); }
// Ausgeblendete Schilder nehmen die Zeichen mit
await p.click('#ui [data-act="ebenen"]'); await p.click('#ui [data-act="ebene"][data-id="schild"]'); await wait(300); ok('Ohne Schilder der Schiffe fehlen auch die Zeichen', await farbe(168, 192, 214) < n.umbau * .2); await p.click('#ui [data-act="ebene"][data-id="schild"]'); await p.keyboard.press('Escape');
for (const [name, k] of [['3-mittel', 3000], ['4-fern', 1100]]) { await ev(k => zep.map.view(9.9, 47.9, k), k); await wait(1200); await p.screenshot({ path: `e2e-bilder/arbeiten-${name}.png` }); }
console.log(errs.length ? 'Fehler im Browser: ' + errs.join('\n') : 'Keine Fehler im Browser'); await B.close(); process.exit(bad || errs.length ? 1 : 0);
