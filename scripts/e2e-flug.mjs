// Fliegt eine Sturmfahrt und die Landung einer Schaufahrt mit einem einfachen Autopiloten bis zum Ziel. Aufruf: node scripts/e2e-flug.mjs sturm|schau
import { chromium } from 'playwright-core';
const kind = process.argv[2] ?? 'sturm', B = await chromium.launch({ channel: process.env.E2E_CHANNEL ?? 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await B.newPage({ viewport: { width: 1280, height: 720 } }), errs = new Set(); p.on('pageerror', e => errs.add(e.message));
await p.goto(process.env.E2E_URL ?? 'http://localhost:5190/'); await p.click('#neu');
await p.evaluate(k => { const { G } = zep, g = zep.g; G.orderShip(g, 1, G.starterDesign(g)); G.buildPort(g, 'mue'); while (!g.ships.length) G.tick(g); G.assign(g, g.ships[0], G.createRoute(g, ['fri', 'mue']).id); for (let n = 0; g.ships[0].status !== 'fahrt' && n < 5000; n++) G.tick(g); window.res = null; zep.fly(g.ships[0], k, .9).then(r => { window.res = r; }); }, kind);
await p.waitForFunction('zep.flight&&!document.querySelector("#wait")', null, { timeout: 60000 });
await p.evaluate(k => { const d = zep.flight.debug, S = d.S; S.warp = 12;
  if (k === 'schau') { const l = d.M.targets[2]; for (const t of d.M.targets.slice(0, 2)) { t.r = 1e6; t.maxAlt = 1e6; } S.x = l.x - 1500; S.z = l.z + 300; S.y = 600; }
  setInterval(() => { const M = d.M, t = M && M.targets[d.ti]; if (!t) return; const e = Math.atan2(-(t.z - S.z), t.x - S.x), w = Math.atan2(Math.sin(e - S.yaw), Math.cos(e - S.yaw)), far = Math.hypot(t.x - S.x, t.z - S.z), K = d.keys, h = S.y - d.hgt(t.x, t.z), lim = t.maxAlt ? t.maxAlt - 80 : 720; K.l = w > .05; K.r = w < -.05; K.u = h < lim - 60; K.n = h > lim; if (t.maxV) S.thr = far < 700 ? .1 : .6; window.info = { ziel: d.ti, far, h, v: S.v }; }, 50); }, kind);
for (let i = 0; i < 50 && !(await p.evaluate(() => window.res)); i++) await p.waitForTimeout(1000);
const r = await p.evaluate(() => ({ res: window.res, info: window.info })); console.log(r.res?.ok && !errs.size ? 'ok    ' : 'FEHLER', kind, JSON.stringify(r), [...errs].slice(0, 3).join('\n')); await B.close(); process.exit(r.res?.ok && !errs.size ? 0 : 1);
