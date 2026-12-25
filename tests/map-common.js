// Shared Playwright helpers for v31 map tests
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const ML = path.join(__dirname, 'node_modules/maplibre-gl/dist/');
const BASE = ''+(process.env.BASE||'http://localhost:8931/')+'';
const SHOTS = '/home/claude/work/shots/';

// minimal local style: background + a few simple geojson shapes (no glyphs/sprites needed)
const STYLE = {
  version: 8, name: 'test-local',
  sources: { land: { type: 'geojson', data: { type: 'FeatureCollection', features: [
    { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[97, 5], [106, 5], [106, 21], [97, 21], [97, 5]]] } }] } } },
  layers: [
    { id: 'bg', type: 'background', paint: { 'background-color': '#cfe6f2' } },
    { id: 'land', type: 'fill', source: 'land', paint: { 'fill-color': '#e9f1e4' } }
  ]
};

async function launch() {
  return chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
}

// opts: { lang, blockML, blockStyle, reduced, seed }
async function newPage(browser, opts) {
  opts = opts || {};
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, reducedMotion: opts.reduced ? 'reduce' : 'no-preference', serviceWorkers: 'block' });
  const log = { errors: [], console: [], reqs: [] };
  await ctx.route('**/*', async (route) => {
    const u = route.request().url();
    if (u.startsWith(BASE) || u.startsWith('data:') || u.startsWith('blob:')) return route.continue();
    log.reqs.push(u);
    const cors = { 'Access-Control-Allow-Origin': '*' };
    if (/maplibre-gl@5\.24\.2\/dist\/maplibre-gl\.(js|css)$/.test(u)) {
      if (opts.blockML || (opts.blockHost && u.includes(opts.blockHost))) return route.abort();
      const f = u.endsWith('.js') ? 'maplibre-gl.js' : 'maplibre-gl.css';
      return route.fulfill({ status: 200, headers: cors, contentType: f.endsWith('.js') ? 'application/javascript' : 'text/css', body: fs.readFileSync(ML + f) });
    }
    if (u.startsWith('https://tiles.openfreemap.org/styles/liberty')) {
      if (opts.blockStyle) return route.fulfill({ status: 503, headers: cors, body: 'down' });
      if (opts.hangStyle) return; // never answer → 15 s timeout path
      return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify(STYLE) });
    }
    if (u.includes('qrcode-generator')) return route.fulfill({ status: 200, contentType: 'application/javascript', body: '/* stub */' });
    return route.abort();
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => log.errors.push(String(e && e.stack || e)));
  page.on('console', (m) => { if (m.type() === 'error') log.console.push(m.text()); });
  const seed = Object.assign({ world: 'cat', onboarded: true, light: 40, day: '2020-01-01', tix: { free: [], own: {}, pass: true } }, opts.seed || {});   // v34: older suites test travel mechanics with a Pass
  await page.addInitScript(([lang, seed]) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.clear();
      localStorage.setItem('hikariLang', JSON.stringify(lang));
      localStorage.setItem('hikariGame_guest', JSON.stringify(seed));
      sessionStorage.setItem('seeded', '1');
    }
    window.__ev = [];
    window.addEventListener('hikari:place-arrived', (e) => {
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem('hikariGame_guest')); } catch (x) {}
      window.__ev.push({ detail: e.detail, savedStamp: !!(saved && saved.mapStamps && saved.mapStamps[e.detail.id]) });
    });
    // controllable geolocation stub
    const geo = { watches: {}, next: 1, calls: 0, cleared: 0,
      watchPosition(ok, err, o) { const id = this.next++; this.calls++; this.watches[id] = { ok, err, o }; return id; },
      clearWatch(id) { if (this.watches[id]) { delete this.watches[id]; this.cleared++; } },
      getCurrentPosition() {} };
    window.__geo = {
      geo,
      active() { return Object.keys(geo.watches).length; },
      push(lat, lng, acc, t, speed) { Object.values(geo.watches).forEach((w) => w.ok({ coords: { latitude: lat, longitude: lng, accuracy: acc, speed: speed === undefined ? null : speed }, timestamp: t })); },
      deny() { Object.values(geo.watches).forEach((w) => w.err && w.err({ code: 1, message: 'denied' })); }
    };
    Object.defineProperty(navigator, 'geolocation', { value: geo, configurable: true });
  }, [opts.lang || 'th', seed]);
  await page.goto(BASE + 'game.html');
  await page.waitForTimeout(800);
  return { ctx, page, log };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
module.exports = { launch, newPage, sleep, SHOTS };
