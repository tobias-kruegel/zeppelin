// Rechnet alle Bilder der Landkarte und legt sie in src/assets/karte/ ab. Vorher muss "npm run dev" laufen.
// Städte und Häfen liegen auf einem Bogen und müssen zusammen gerechnet werden ('^[sh]:'), ebenso die kleinen Dinge ('^d:') und die Viertel gewachsener Orte ('^o:'). Schiffe ('^l:') gehen einzeln.
// Aufruf: node scripts/karte.mjs [Muster] [Kantenlänge] [Sekunden je Stadt] [Zielordner]
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const [, , re = '.', px = '768', sec = '5', out = 'src/assets/karte'] = process.argv; fs.mkdirSync(out, { recursive: true });
const B = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await B.newPage(); p.on('pageerror', e => console.log('FEHLER', e.message));
await p.goto((process.env.E2E_URL ?? 'http://localhost:5190/') + 'bilder.html'); await p.waitForFunction('window.fertig', null, { timeout: 40000 });
await p.evaluate(async () => { window.K = await import('/werkstatt/karte.js'); }); const files = [], save = (n, u) => files.push([n, Buffer.from(u.split(',')[1], 'base64')]), t = Date.now();
for (const n of (await p.evaluate(() => K.LISTE)).filter(n => new RegExp(re).test(n))) try { const u = await p.evaluate(([n, x, m]) => K.nimm(n, x, m), [n, +px, sec * 1000]); if (u) save(n.replace(':', '_') + '.webp', u); } catch (e) { console.log(n, 'FEHLER', e.message.slice(0, 600)); }
const datei = `${out}/bogen.json`, idx = fs.existsSync(datei) ? JSON.parse(fs.readFileSync(datei)) : {}; // Was nicht neu gerechnet wurde, bleibt
 for (const a of ['s', 'd', 'o']) { const b = await p.evaluate(a => K.bogen(a), a); if (!b.namen.length) continue; save(`bogen_${a}.webp`, b.url); idx[a] = { z: b.z, sp: b.sp, namen: b.namen }; }
await B.close(); for (const [n, b] of files) fs.writeFileSync(`${out}/${n}`, b); fs.writeFileSync(`${out}/bogen.json`, JSON.stringify(idx)); console.log(files.length, 'Bilder', Math.round((Date.now() - t) / 1000), 's', Math.round(files.reduce((a, f) => a + f[1].length, 0) / 1024), 'KB');
