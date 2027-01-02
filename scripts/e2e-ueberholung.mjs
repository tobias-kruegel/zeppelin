// Überholung in der Flotte vormerken, ansehen und absagen. E2E_URL zeigt auf den laufenden Server.
import { chromium } from 'playwright-core';
const B = await chromium.launch({ channel: process.env.E2E_CHANNEL ?? 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await B.newPage({ viewport: { width: 1600, height: 900 } }), errs = []; p.setDefaultTimeout(8000); let bad = 0;
p.on('pageerror', e => errs.push('PAGE ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 400)));
const ok = (n, v) => { if (!v) bad++; console.log(v ? 'ok    ' : 'FEHLER', n); }, shot = n => p.screenshot({ path: `e2e-bilder/${n}.png` }), act = a => p.click(`#ui .fleetship [data-act="${a}"]`), text = () => p.innerText('#ui .fleetship');
await p.goto(process.env.E2E_URL ?? 'http://localhost:5190/', { timeout: 60000 }); await p.waitForSelector('#neu'); await p.click('#neu'); await p.waitForTimeout(500);
await p.evaluate(() => {
  const { G } = zep, g = zep.g; zep.speed(0); g.cash = 5e6; const t = () => { G.tick(g); g.crises = []; g.storms = []; g.x.event = null; }; G.orderShip(g, 1, G.starterDesign(g)); g.halls[0].job.done = .9999; while (!g.ships.length) t();
  g.ports.mue = { level: 3, next: 0, ready: 0 }; const s = g.ships[0]; G.assign(g, s, G.createRoute(g, ['fri', 'mue']).id); for (let i = 0; i < 3000 && !(s.status === 'fahrt' && s.to === 'mue'); i++) t();
  s.cond = 78; s.captain.tired = 80; G.orderShip(g, 1, G.starterDesign(g)); g.x.film = null; zep.u.tab = 'flotte'; zep.u.ship = s.id; zep.render();
});
await p.waitForTimeout(600); await act('service'); await p.waitForTimeout(400); ok('Vorgemerkt, mit Grund', /Überholung vorgemerkt[^]*Die Halle baut noch etwa/.test(await text())); ok('Die Liste zeigt es auch', /Überholung, Kapitän müde/.test(await p.innerText('#ui .fleetlist'))); await shot('ui-ueberholung');
const eng = async () => p.evaluate(() => [...document.querySelectorAll('.fleetlist .card, .fleetship, .fleetship .card')].filter(e => e.scrollHeight > e.clientHeight + 2 || e.getBoundingClientRect().bottom > innerHeight).map(e => e.className + ' ' + e.scrollHeight + '/' + e.clientHeight));
console.log('zu eng bei 900:', await eng()); await p.setViewportSize({ width: 1366, height: 768 }); await p.waitForTimeout(400); console.log('zu eng bei 768:', await eng()); await shot('ui-ueberholung-768'); await p.setViewportSize({ width: 1600, height: 900 });
await act('service-ab'); ok('Absagen nimmt den Hinweis weg', !/vorgemerkt|fällig/.test(await text()) && await p.locator('.fleetship [data-act="service"]').isEnabled());
await p.evaluate(() => { zep.g.halls[0].job = null; zep.render(); }); await act('service'); ok('Freie Halle: nach der Landung heim', /Nach der Landung in München fährt das Schiff heim/.test(await text()));
ok('Das Schiff kommt in die Halle', await p.evaluate(() => { const g = zep.g, s = g.ships[0]; for (let i = 0; i < 24 * 8 && s.status !== 'werft'; i++) { zep.G.tick(g); g.crises = []; g.storms = []; g.x.event = null; } zep.render(); return s.status === 'werft'; })); ok('Die Flotte zeigt die Überholung', /Überholung in der Halle/.test(await text()));
ok('Keine Fehler in der Konsole' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''), !errs.length); await B.close(); process.exit(bad ? 1 : 0);
