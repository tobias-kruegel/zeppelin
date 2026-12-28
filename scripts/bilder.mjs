// Rechnet die Bilder der Bildwerkstatt und legt sie in src/assets/bilder/ ab. Vorher muss "npm run dev" laufen.
// Aufruf: node scripts/bilder.mjs [Namensmuster] [Maßstab] [Sekunden je Bild] [Zielordner]
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const [, , re = '.', scale = '1', sec, out = 'src/assets/bilder'] = process.argv; fs.mkdirSync(out, { recursive: true });
const B = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await B.newPage(); p.on('pageerror', e => console.log('FEHLER', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 600)));
await p.goto((process.env.E2E_URL ?? 'http://localhost:5190/') + 'bilder.html'); await p.waitForFunction('window.fertig', null, { timeout: 30000 });
const done = []; // erst am Ende schreiben: neue Dateien in src/ laden die Seite neu
for (const n of (await p.evaluate(() => namen())).filter(n => new RegExp(re).test(n))) { try { const r = await p.evaluate(([n, s, t]) => bake(n, s, t), [n, +scale, sec ? +sec * 1000 : 0]); const b = Buffer.from(r.url.split(',')[1], 'base64'); done.push([n, b]); console.log(n, JSON.stringify(r.i), Math.round(b.length / 1024) + ' KB'); } catch (e) { console.log(n, 'FEHLER', e.message.slice(0, 900)); } }
await B.close(); for (const [n, b] of done) fs.writeFileSync(`${out}/${n}.webp`, b);
