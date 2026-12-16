// v31 map functional test (th): filter, card, game walk, stamp + light once/day, event, real walk (stub GPS), 2.5D enter
const { launch, newPage, sleep, SHOTS } = require('./map-common');
const results = [];
function check(name, ok, info) { results.push([ok ? 'PASS' : 'FAIL', name, info === undefined ? '' : JSON.stringify(info)]); }

async function finishGameWalk(page, maxMs) {
  const t0 = Date.now(); let spots = 0, shotMid = false;
  while (Date.now() - t0 < maxMs) {
    if (await page.isVisible('.hm-spot')) {
      spots++;
      if (spots === 1) await page.screenshot({ path: SHOTS + 'map-walk-spot.png' });
      await page.click('.hm-spot .btn-primary');
    }
    if (!shotMid && Date.now() - t0 > 20000) { shotMid = true; await page.screenshot({ path: SHOTS + 'map-walk-mid.png' }); }
    if (!(await page.isVisible('.hm-walk'))) return { done: true, spots, ms: Date.now() - t0 };
    await sleep(400);
  }
  return { done: false, spots };
}

(async () => {
  const b = await launch();
  const { page, log } = await newPage(b, { lang: 'th' });
  const light0 = await page.evaluate(() => S.light);
  // open via HikariWorld picker
  await page.click('.w-go');
  await page.click('.hm-pick-item');
  await page.waitForSelector('.hm-pin', { timeout: 20000 });
  check('open: 20 Thai pins', (await page.$$('.hm-pin')).length === 20);
  check('attribution visible', await page.isVisible('.hm-attr'), await page.textContent('.hm-attr'));
  // filter
  await page.click('.hm-chip >> nth=1');
  await sleep(600);
  const worldPins = await page.$$eval('.hm-pin', (x) => x.map((p) => p.dataset.id));
  check('filter world: 20 world pins', worldPins.length === 20 && worldPins.includes('marrakech') && !worldPins.includes('krabi'));
  await sleep(1200);
  await page.screenshot({ path: SHOTS + 'map-world.png' });
  await page.click('.hm-chip >> nth=2');
  check('list view items', (await page.$$('.hm-item')).length === 20);
  await page.screenshot({ path: SHOTS + 'map-list.png' });
  await page.click('.hm-item[data-id="taipei-elephant-mountain"]');
  check('list hidden after pick', !(await page.isVisible('.hm-list')));
  // card
  const card = await page.textContent('.hm-card');
  check('card: name/fact/info/note', /Taipei|ไทเป/.test(card) && card.includes('ไทเป 101') && card.includes('0.4') && card.includes('ไม่ใช่สำหรับนำทางจริง'), card.slice(0, 160));
  await page.screenshot({ path: SHOTS + 'map-card.png' });
  await page.click('.hm-card .btn-primary:visible');           // ไปเที่ยว
  await sleep(3200);
  check('after go: walk + real buttons', await page.isVisible('text=เดินเล่น') && await page.isVisible('text=เดินจริง (เลือกเปิดเอง)'));
  await page.screenshot({ path: SHOTS + 'map-arrived.png' });
  await page.click('.hm-pace .hm-chip[data-pace="faster"]');
  check('pace label shows 50 s', (await page.textContent('.hm-pace')).includes('50'));
  await page.click('.hm-card .btn-primary:visible');           // เดินเล่น
  check('walk HUD + stop visible', await page.isVisible('.hm-walk') && await page.isVisible('.hm-stop'));
  const r = await finishGameWalk(page, 90000);
  check('game walk completes 50-60 s with 2 skippable spots', r.done && r.spots === 2 && r.ms > 45000 && r.ms < 65000, r);
  await sleep(300);
  await page.screenshot({ path: SHOTS + 'map-walk-done.png' });
  const st1 = await page.evaluate(() => ({ light: S.light, stamp: S.mapStamps['taipei-elephant-mountain'], ev: window.__ev, toast: document.getElementById('toast').textContent, ml: S.today.mapLight }));
  check('stamp saved', st1.stamp === true);
  check('+2 light first walk of day', st1.light === light0 + 2, { light0, light: st1.light });
  check('event fired after save', st1.ev.length === 1 && st1.ev[0].detail.id === 'taipei-elephant-mountain' && st1.ev[0].detail.mode === 'walk' && st1.ev[0].detail.first === true && st1.ev[0].savedStamp === true, st1.ev);
  check('toast praise', /ถึงแล้ว/.test(st1.toast) && st1.toast.includes('+2'), st1.toast);
  check('stamp count chip 1/40', (await page.textContent('.hm-count')).includes('1/40'));

  // ---- real walk #1: accuracy filter, car pause, hidden tab, stop stores only total ----
  await page.click('.hm-card-x');
  await page.click('.hm-chip >> nth=0');
  await sleep(800);
  await page.click('.hm-pin[data-id="chiang-rai-white-temple"]');
  await page.click('.hm-card .btn-primary:visible');
  await sleep(3000);
  await page.click('.hm-real-btn');
  const intro = await page.textContent('.hm-real');
  check('real intro explains GPS/privacy/safety', ['GPS', 'ไม่ถูกบันทึก', 'เงยหน้า', 'ขับรถ', 'ห่างจากถนน', '510'].every((k) => intro.includes(k)), intro.slice(0, 200));
  check('keep-screen-on off by default', !(await page.isChecked('.hm-keep input')));
  await page.screenshot({ path: SHOTS + 'map-real-intro.png' });
  await page.click('.hm-real .btn-primary');
  check('watchPosition started high accuracy', await page.evaluate(() => { const w = Object.values(__geo.geo.watches)[0]; return __geo.active() === 1 && w.o.enableHighAccuracy === true; }));
  let T = 1_700_000_000_000; const lat0 = 19.8240, lng0 = 99.7627; const dLat = 10 / 111195; // 10 m north per step
  await page.evaluate(([a, b, t]) => __geo.push(a, b, 80, t), [lat0, lng0, T]);
  check('accuracy > 50 m ignored', (await page.textContent('.hm-wnote')).includes('GPS') && (await page.textContent('.hm-wtext')).includes('0 /'));
  T += 1000; await page.evaluate(([a, b, t]) => __geo.push(a, b, 8, t), [lat0, lng0, T]);
  // car: 200 m in 10 s (72 km/h), no speed field
  T += 10000; await page.evaluate(([a, b, t]) => __geo.push(a, b, 8, t), [lat0 + 20 * dLat, lng0, T]);
  const carNote = await page.textContent('.hm-wnote');
  const mCar = await page.textContent('.hm-wtext');
  check('car speed pauses counting with gentle note', carNote.includes('รถ') && mCar.startsWith('เดินแล้ว 0 /'), { carNote, mCar });
  await page.screenshot({ path: SHOTS + 'map-real-car.png' });
  // walk 150 m at 1.4 m/s (10 m / 7 s)
  let la = lat0 + 20 * dLat;
  for (let i = 0; i < 15; i++) { T += 7000; la += dLat; await page.evaluate(([a, b, t]) => __geo.push(a, b, 8, t), [la, lng0, T]); }
  const m150 = await page.evaluate(() => document.querySelector('.hm-wtext').textContent);
  check('walking counts ~150 m', /เดินแล้ว 15\d \//.test(m150), m150);
  // hidden tab → GPS stops; visible → resumes keeping distance
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
  check('hidden tab stops GPS', await page.evaluate(() => __geo.active() === 0));
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
  check('visible again resumes GPS', await page.evaluate(() => __geo.active() === 1));
  // after resume: first fix re-anchors (a jump far away is not counted), then 150 m more
  T += 60000; la += 500 * dLat; await page.evaluate(([a, b, t]) => __geo.push(a, b, 8, t), [la, lng0, T]);
  for (let i = 0; i < 15; i++) { T += 7000; la += dLat; await page.evaluate(([a, b, t]) => __geo.push(a, b, 8, t), [la, lng0, T]); }
  // short dropout (40 s) is tolerated: next fix 50 m further counts
  T += 40000; la += 5 * dLat; await page.evaluate(([a, b, t]) => __geo.push(a, b, 8, t), [la, lng0, T]);
  const m300 = await page.textContent('.hm-wtext');
  check('~350 m kept across hide/resume + short dropout', /เดินแล้ว 3[45]\d \//.test(m300), m300);
  const before = await page.evaluate(() => S.realWalkM || 0);
  await page.click('.hm-stop');
  const st2 = await page.evaluate(() => ({ m: S.realWalkM, stamp: !!S.mapStamps['chiang-rai-white-temple'], active: __geo.active(), toast: document.getElementById('toast').textContent, raw: localStorage.getItem('hikariGame_guest') }));
  check('stop: stores only total, GPS off, praise, no stamp', st2.m - before >= 340 && st2.m - before <= 360 && !st2.stamp && st2.active === 0 && st2.toast.includes('ดีมากเลย'), { m: st2.m, toast: st2.toast });
  check('no coordinates in save', !/19\.82|99\.76|latitude|"lat"/.test(st2.raw));

  // ---- real walk #2 to finish (Nan 670 m) → stamp, event mode real, no extra light today ----
  const light2 = await page.evaluate(() => S.light);
  await page.click('.hm-card-x');
  await page.click('.hm-pin[data-id="nan"]');
  await page.click('.hm-card .btn-primary:visible');
  await sleep(3000);
  await page.click('.hm-real-btn');
  await page.click('.hm-real .btn-primary');
  la = 18.77; T += 100000;
  await page.evaluate(([a, b, t]) => __geo.push(a, b, 5, t), [la, 100.77, T]);
  for (let i = 0; i < 70 && await page.isVisible('.hm-walk'); i++) { T += 7000; la += dLat; await page.evaluate(([a, b, t]) => __geo.push(a, b, 5, t), [la, 100.77, T]); }
  await sleep(300);
  const st3 = await page.evaluate(() => ({ light: S.light, stamp: S.mapStamps.nan, ev: window.__ev.slice(-1)[0], m: S.realWalkM, active: __geo.active(), toast: document.getElementById('toast').textContent, mile1: !!(S.regionStamps && S.regionStamps.m && S.regionStamps.m[1]), provNan: !!(S.regionStamps && S.regionStamps.th.p[43]) }));
  check('real walk finishes: stamp + event real + GPS off', st3.stamp === true && st3.ev.detail.id === 'nan' && st3.ev.detail.mode === 'real' && st3.ev.detail.first === true && st3.active === 0, st3);
  // v31 regions: Nan is the first Thai province stamped → one-time "1 province" gift (+1). The daily walk light (+2) is not given again.
  check('light only once per day (+1 one-time province gift only)', st3.provNan && st3.mile1 && st3.light === light2 + 1, { light2, light: st3.light, mile1: st3.mile1 });
  await page.screenshot({ path: SHOTS + 'map-real-done.png' });

  // ---- permission denied → kind fallback to game walk ----
  await page.click('.hm-card-x');
  await page.click('.hm-pin[data-id="pai"]');
  await page.click('.hm-card .btn-primary:visible');
  await sleep(3000);
  await page.click('.hm-real-btn');
  await page.click('.hm-real .btn-primary');
  await page.evaluate(() => __geo.deny());
  await sleep(1500);
  const den = await page.evaluate(() => ({ note: document.querySelector('.hm-wnote').textContent, text: document.querySelector('.hm-wtext').textContent, active: __geo.active() }));
  check('denied → in-game walk with kind note', den.note.includes('ไม่เป็นไร') && den.text.includes('เดินเล่น') && den.active === 0, den);
  await page.screenshot({ path: SHOTS + 'map-real-denied.png' });
  await page.click('.hm-stop');
  check('stop game walk → card back, no stamp', await page.isVisible('.hm-card') && !(await page.evaluate(() => !!S.mapStamps.pai)));

  // ---- help sheet sits above the map ----
  await page.click('.hm-help');
  await sleep(300);
  const top = await page.evaluate(() => { const r = document.querySelector('#helpClose').getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e && e.id; });
  check('help sheet above map', top === 'helpClose', top);
  await page.screenshot({ path: SHOTS + 'map-help.png' });
  await page.click('#helpClose');

  // ---- trip map entry + illustrated Thai place enters 2.5D scene ----
  await page.click('.hm-x');
  check('close destroys map', !(await page.$('.hm-map canvas')) && await page.isHidden('#hmSheet'));
  await page.evaluate(() => HikariMap.open('krabi'));
  await sleep(500);
  check('enter-scene button for illustrated place', await page.isVisible('text=เข้าไปในฉาก'));
  await page.click('text=เข้าไปในฉาก');
  await sleep(1500);
  const sc = await page.evaluate(() => ({ place: S.place, stop: S.tripStop, hidden: document.getElementById('hmSheet').hidden, bg: (document.querySelector('#stage') || {}).innerHTML.includes('bg_trip_krabi') }));
  check('2.5D scene: krabi', sc.place === 'trip' && sc.stop === 1 && sc.hidden && sc.bg, sc);
  await page.screenshot({ path: SHOTS + 'map-enter-scene.png' });
  // entry inside the illustrated trip map sheet
  await page.evaluate(() => openMap(null));
  await sleep(300);
  check('entry in trip map sheet', await page.isVisible('#mapSheet .hm-entry'));
  await page.screenshot({ path: SHOTS + 'map-trip-entry.png' });
  await page.click('#mapSheet .hm-entry');
  await page.waitForSelector('.hm-pin', { timeout: 20000 });
  check('trip-map entry opens world map (mapSheet closed)', await page.isHidden('#mapSheet') && await page.isVisible('#hmSheet'));

  check('zero page errors', log.errors.length === 0, log.errors);
  console.log(results.map((r) => r.join('  ')).join('\n'));
  console.log('PASS', results.filter((r) => r[0] === 'PASS').length, 'FAIL', results.filter((r) => r[0] === 'FAIL').length);
  console.log('console errors (non-local):', log.console.length);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
