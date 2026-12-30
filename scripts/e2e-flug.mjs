// Fliegt einen Auftrag mit einem einfachen Autopiloten bis zum Ende. Aufruf: node scripts/e2e-flug.mjs sturm|schau|landung|rettung|rettung-see|abwurf|pass
import { chromium } from 'playwright-core';
const kind = process.argv[2] ?? 'sturm', B = await chromium.launch({ channel: process.env.E2E_CHANNEL ?? 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await B.newPage({ viewport: { width: 1280, height: 720 } }), errs = new Set(); p.on('pageerror', e => errs.add(e.message));
await p.goto(process.env.E2E_URL ?? 'http://localhost:5190/'); await p.click('#neu');
await p.evaluate(k => { const { G } = zep, g = zep.g; G.orderShip(g, 1, G.starterDesign(g)); G.buildPort(g, 'mue'); while (!g.ships.length) G.tick(g); G.assign(g, g.ships[0], G.createRoute(g, ['fri', 'mue']).id); for (let n = 0; g.ships[0].status !== 'fahrt' && n < 5000; n++) G.tick(g); window.res = null; zep.fly(g.ships[0], k.split('-')[0], .9, { see: k.endsWith('see'), ...(k === 'pass' ? { p: [9.8, 46.6] } : {}) }).then(r => { window.res = r; }); }, kind);
await p.waitForFunction('zep.flight&&zep.flight.debug.M&&!document.querySelector("#wait")', null, { timeout: 60000 });
if (kind === 'schau' || kind === 'sturm') await p.evaluate(k => { const d = zep.flight.debug, S = d.S; S.warp = 12;
  if (k === 'schau') { const l = d.M.targets[2]; for (const t of d.M.targets.slice(0, 2)) { t.r = 1e6; t.maxAlt = 1e6; } S.x = l.x - 1500; S.z = l.z + 300; S.y = 600; }
  setInterval(() => { const M = d.M, t = M && M.targets[d.ti]; if (!t) return; const e = Math.atan2(-(t.z - S.z), t.x - S.x), w = Math.atan2(Math.sin(e - S.yaw), Math.cos(e - S.yaw)), far = Math.hypot(t.x - S.x, t.z - S.z), K = d.keys, h = S.y - d.hgt(t.x, t.z), lim = t.maxAlt ? t.maxAlt - 80 : 720; K.l = w > .05; K.r = w < -.05; K.u = h < lim - 60; K.n = h > lim; if (t.maxV) S.thr = far < 700 ? .1 : .6; window.info = { ziel: d.ti, far, h, v: S.v }; }, 50); }, kind);
else await p.evaluate(() => { const d = zep.flight.debug, S = d.S; const K = d.keys;
  setInterval(() => { if (window.schnell === undefined) { window.schnell = 1; } const A = d.A, M = d.M; if (A && S.warp === 4 && M.kind !== 'abwurf') S.warp = 8; if (!A || !M || window.res) return; const t = A.ziele[d.ti]; if (!t) return; if (window.nah && !window.hin && A.zeit > 1) { window.hin = 1; const q = A.feld ?? t; } const w = M.wind, dx = t.x - S.x, dz = t.z - S.z, far = Math.hypot(dx, dz);
    const tat = () => { if (M.kind === 'abwurf' && far < 700) { const vx = Math.cos(S.yaw) * S.v + w[0], vz = -Math.sin(S.yaw) * S.v + w[1], f = Math.sqrt(2 * Math.max(1, S.y - 12 - y0) / 9.8); if (Math.hypot(S.x + vx * f * .9 - t.x, S.z + vz * f * .9 - t.z) < 26 && !A.G.userData.saecke?.some(b => b.i === A.nr)) A.taste(); } };
    let vs = M.vmax * .75, h = 400, y0 = d.hgt(t.x, t.z);
    if (M.kind === 'landung') { vs = far > 350 ? M.vmax * .7 : Math.max(Math.hypot(...w) + (far > 60 ? 3 : .8), 2); h = 30 + Math.max(0, far - 120) * .14; }
    if (M.kind === 'rettung') { vs = A.da ? (far > 400 ? M.vmax * .7 : Math.hypot(...w) + Math.min(6, far / 14)) : M.vmax * .8; h = A.da && far < 700 ? 45 : 230; }
    if (M.kind === 'abwurf') { h = 110; vs = M.vmax * .8; if (far < 260 && window.vor === A.nr) { K.l = K.r = 0; return tat(); } window.vor = far < 420 ? A.nr : -1; }
    if (M.kind === 'pass') { h = 190; vs = M.vmax * .6; }
    if (M.kind === 'sturm' && A.panne?.art === 'zelle' && S.y > 600) { K.u = K.n = K.l = K.r = 0; if (S.vy < -1 && Math.random() < .03) document.querySelector('#fballast').click(); return; } if (M.kind === 'sturm') { h = 1000; y0 = 0; vs = A.panne?.art === 'motor' ? M.vmax * .3 : M.vmax * .85; }
    // Vorhalten: gewünschte Bewegung über Grund minus Wind
    const g = Math.max(.5, Math.min(vs, far / 8 + .3)), ux = dx / (far || 1) * g - w[0], uz = dz / (far || 1) * g - w[1]; let e = Math.atan2(-uz, ux); const soll = Math.min(M.vmax, M.kind === 'landung' || M.kind === 'rettung' ? Math.hypot(ux, uz) : vs);
    const a = Math.atan2(Math.sin(e - S.yaw), Math.cos(e - S.yaw)); K.l = a > .06; K.r = a < -.06; const y = S.y - d.hgt(S.x, S.z) - (M.kind === 'landung' ? 12 : 0), H = M.kind === 'sturm' ? S.y : S.y - y0; K.u = H < h - 12; K.n = H > h + 12; S.thr = Math.max(0, Math.min(1, (soll + (soll - S.v) * 2) / M.vmax)); if (S.vy < -1 && H < h && S.bal > 0 && Math.random() < .02) document.querySelector('#fballast').click(); K.g = H > h + 60 && S.gas > 88 ? 1 : 0;
    if (M.kind === 'landung' && far < 16 && A.bereit() && Math.abs(S.vy) < 1.4) A.taste();
    tat();
    window.info = { ziel: A.nr ?? d.ti, da: A.da, panne: A.panne?.art, far: Math.round(far), H: Math.round(H), v: +S.v.toFixed(1), vy: +S.vy.toFixed(1), dmg: Math.round(d.dmg), heap: Math.round(performance.memory.usedJSHeapSize / 1e6), geo: 0, zeit: Math.round(A.zeit), gas: Math.round(S.gas), i: [A.nr, A.ziele[0].label, A.zeit|0], sagt: document.querySelector('#fmsg').textContent }; }, 40); });
for (let i = 0; i < 100 && !(await p.evaluate(() => window.res)); i++) await p.waitForTimeout(1000);
const r = await p.evaluate(() => ({ res: window.res, info: window.info })); console.log(r.res?.ok && !errs.size ? 'ok    ' : 'FEHLER', kind, JSON.stringify(r), [...errs].slice(0, 3).join('\n')); await B.close(); process.exit(r.res?.ok && !errs.size ? 0 : 1);
