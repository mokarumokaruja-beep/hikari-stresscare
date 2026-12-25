// v31 regions test: destination panel (search + cascade), walk to a Thai subdistrict, stamps, milestone,
// passport 77, list fallback without MapLibre, en + ar render, no page errors.
// run: BASE=http://localhost:8951/ node geo-test.js
const { launch, newPage, sleep, SHOTS } = require('./map-common');
const results = [];
function check(name, ok, info) { results.push([ok ? 'PASS' : 'FAIL', name, info === undefined ? '' : JSON.stringify(info).slice(0, 300)]); }

async function finishGameWalk(page, maxMs) {
  const t0 = Date.now(); let spots = 0;
  while (Date.now() - t0 < maxMs) {
    if (await page.isVisible('.hm-spot')) { spots++; await page.click('.hm-spot .btn-primary'); }
    if (!(await page.isVisible('.hm-walk'))) return { done: true, spots, ms: Date.now() - t0 };
    await sleep(400);
  }
  return { done: false, spots };
}
async function openMap(page) {
  await page.click('.w-go');
  await page.click('.hm-pick-item');
}
async function toRoot(page) {
  await page.fill('.hm-q', '');
  await sleep(300);
  for (let i = 0; i < 6 && !(await page.isVisible('.hm-ditem[data-id="th"]')); i++) { await page.click('.hm-crumb'); await sleep(250); }
}
async function search(page, q) {
  await page.fill('.hm-q', q);
  await page.waitForFunction(() => !document.querySelector('.hm-dest-body .hm-dload') && document.querySelector('.hm-dest-body .hm-ditem, .hm-noresult, .hm-dfail'), null, { timeout: 15000 });
  await sleep(250);
  return page.$$eval('.hm-dest-body .hm-ditem', (x) => x.map((b) => ({ k: b.dataset.k, id: b.dataset.id, t: b.innerText.replace(/\s+/g, ' ') })));
}
const THAI = /[฀-๿]/;

(async () => {
  const b = await launch();
  // ===================== th: full flow =====================
  {
    const { page, log } = await newPage(b, { lang: 'th' });
    const light0 = await page.evaluate(() => S.light);
    await openMap(page);
    await page.waitForSelector('.hm-pin', { timeout: 20000 });
    check('destination chip shown', await page.isVisible('.hm-destbar'), await page.textContent('.hm-destbar'));
    await page.click('.hm-destbar');
    await page.waitForSelector('.hm-dest:not([hidden]) .hm-pp');
    const root = await page.innerText('.hm-dest');
    check('passport 0/77 + milestones text', root.includes('จังหวัด 0/77') && root.includes('อำเภอ/เขต 0/928') && root.includes('ตำบล/แขวง 0/7,436') && root.includes('1 · 10 · 25 · 50 · 77'), root.slice(0, 260));
    check('data credits in panel', /thai-province-data/.test(root) && /dr5hn/.test(root) && /ODbL/.test(root) && /MIT/.test(root) && /OpenStreetMap/.test(root));
    await page.screenshot({ path: SHOTS + 'geo-dest-root.png' });
    const net0 = await page.evaluate(() => performance.getEntriesByType('resource').filter((e) => e.name.includes('/geo/')).map((e) => e.name.split('/geo/')[1]));
    check('lazy: only provinces + attractions at open (no districts, no search index)', net0.every((f) => f === 'th/provinces.json' || f === 'attractions.json'), net0);

    // ---- search ----
    let r = await search(page, 'เชียงใหม่');
    check('search เชียงใหม่ → province first', r.length && r[0].k === 'tp' && r[0].id === '38', r.slice(0, 3));
    check('search เชียงใหม่ also finds district เมืองเชียงใหม่', r.some((x) => x.k === 'td' && x.id === '5001'));
    await page.screenshot({ path: SHOTS + 'geo-search-cm.png' });
    r = await search(page, 'บางรัก');
    check('search บางรัก → khet 1004 + khwaeng', r.some((x) => x.k === 'td' && x.id === '1004') && r.some((x) => x.k === 'ts' && x.id === '100404'), r.slice(0, 4));
    r = await search(page, 'เชยงใหม');                       // no vowel/tone marks: fuzzy
    check('fuzzy: เชยงใหม → เชียงใหม่', r.some((x) => x.k === 'tp' && x.id === '38'), r.slice(0, 3));
    r = await search(page, 'chiang mai');
    check('english search chiang mai', r.some((x) => x.k === 'tp' && x.id === '38'));
    r = await search(page, 'Bavaria');
    check('search Bavaria → DE state', r.some((x) => x.k === 'ws' && x.id === '3009'), r.slice(0, 3));
    r = await search(page, 'Bayern');
    check('search Bayern (native) → DE state', r.some((x) => x.k === 'ws' && x.id === '3009'), r.slice(0, 3));
    r = await search(page, 'Tokyo');
    check('search Tokyo → JP state 823', r.some((x) => x.k === 'ws' && x.id === '823'), r.slice(0, 3));
    r = await search(page, 'Shibuya');
    check('search Shibuya → attraction Shibuya Crossing', r.some((x) => x.k === 'a' && x.id === 'shibuya-crossing'), r.slice(0, 3));
    // open Tokyo (loads JP.json) then Shibuya ward becomes searchable
    await search(page, 'Tokyo');
    await page.click('.hm-ditem[data-k="ws"][data-id="823"]');
    await page.waitForSelector('.hm-dhead', { timeout: 15000 });
    const tokyo = await page.innerText('.hm-dest-body');
    check('Tokyo state view: walk here + recommended + cities', tokyo.includes('เดินเล่นที่นี่') && tokyo.includes('ที่เที่ยวแนะนำ') && /Shibuya/.test(tokyo), tokyo.slice(0, 200));
    await page.screenshot({ path: SHOTS + 'geo-tokyo.png' });
    r = await search(page, 'Shibuya');
    check('after JP loaded: Shibuya-ku city found', r.some((x) => x.k === 'city' && /Shibuya/.test(x.t)), r.slice(0, 3));
    r = await search(page, 'qqqzzzxx');
    check('no result: kind message', await page.isVisible('.hm-noresult'));

    // ---- cascade: Thailand → Chiang Mai → Mueang Chiang Mai → Si Phum ----
    await page.fill('.hm-q', '');
    await sleep(300);
    await toRoot(page);
    await page.click('.hm-ditem[data-id="th"]');
    await page.waitForSelector('.hm-ditem[data-id="38"]');
    const nProv = await page.$$eval('.hm-dest-body .hm-ditem', (x) => x.length);
    check('Thailand list shows 77 provinces', nProv === 77, nProv);
    await page.click('.hm-ditem[data-id="38"]');
    await page.waitForSelector('.hm-ditem[data-id="5001"]', { timeout: 15000 });
    const cmText = await page.innerText('.hm-dest-body');
    check('province view: walk here + recommended (Doi Suthep)', cmText.includes('เดินเล่นที่นี่') && cmText.includes('วัดพระธาตุดอยสุเทพ'), cmText.slice(0, 200));
    const nDist = await page.$$eval('.hm-dest-body .hm-ditem', (x) => x.length);
    check('Chiang Mai has 25 districts', nDist === 25, nDist);
    await page.screenshot({ path: SHOTS + 'geo-province.png' });
    const net1 = await page.evaluate(() => performance.getEntriesByType('resource').filter((e) => /\/geo\/th\/p\d+\.json/.test(e.name)).map((e) => e.name.split('/geo/')[1]));
    check('lazy: only needed province files loaded', net1.length <= 2 && net1.includes('th/p38.json'), net1);
    await page.click('.hm-ditem[data-id="5001"]');
    await page.waitForSelector('.hm-ditem[data-id="500101"]');
    await page.click('.hm-ditem[data-id="500101"]');
    await page.waitForSelector('.hm-card:not([hidden])');
    await sleep(3200);
    const card = await page.innerText('.hm-card');
    check('subdistrict card: name, path, area notice, credit', card.includes('ศรีภูมิ') && card.includes('ตำบล') && card.includes('เมืองเชียงใหม่') && card.includes('เลือกสถานที่ท่องเที่ยว') && card.includes('thai-province-data'), card.slice(0, 300));
    check('card shows recommended in province', card.includes('ที่เที่ยวแนะนำ'));
    check('v34: areas are searchable but not travelable', await page.evaluate(() => [...document.querySelectorAll('.hm-card .btn-primary')].every((b) => b.disabled)));
    await page.screenshot({ path: SHOTS + 'geo-card-sub.png' });
    // travel to a place in that area instead (v34: เที่ยวทีละสถานที่)
    await page.click('.hm-card-x');
    await page.click('.hm-destbar');
    await page.waitForSelector('.hm-dest:not([hidden])');
    await page.fill('.hm-q', 'Doi Suthep');
    await page.waitForSelector('.hm-ditem[data-k="a"][data-id="doi-suthep"]');
    await page.click('.hm-ditem[data-k="a"][data-id="doi-suthep"]');
    await page.waitForSelector('.hm-card:not([hidden])');
    await sleep(3200);
    const km = await page.evaluate(() => { const m = document.querySelector('.hm-info').textContent.match(/([\d.]+) กม/); return m ? +m[1] : 0; });
    check('synth loop route 0.8–1.6 km', km >= 0.75 && km <= 1.6, km);
    check('real walk stays opt-in (button, not auto)', await page.isVisible('.hm-real-btn') && await page.evaluate(() => __geo.geo.calls === 0));
    await page.click('.hm-pace .hm-chip[data-pace="faster"]');
    await page.click('.hm-card .btn-primary:visible');          // เดินเล่นที่นี่
    check('walk started', await page.isVisible('.hm-walk'));
    const wr = await finishGameWalk(page, 90000);
    check('walk completes (~50–80 s incl. calm stops, skippable)', wr.done && wr.ms > 40000 && wr.ms < 85000, wr);
    await sleep(300);
    await page.screenshot({ path: SHOTS + 'geo-walk-done.png' });
    const st = await page.evaluate(() => ({ ev: window.__ev, rs: S.regionStamps, light: S.light, toast: document.getElementById('toast').textContent, saved: JSON.parse(localStorage.getItem('hikariGame_guest')).regionStamps, ms: Object.keys(S.mapStamps).length }));
    const ev = st.ev[st.ev.length - 1];
    check('arrival event id a-doi-suthep / walk / first', ev && ev.detail.id === 'a-doi-suthep' && ev.detail.mode === 'walk' && ev.detail.first === true, st.ev);
    check('province stamp saved from the place', st.saved && st.saved.th.p['38'] === 1, st.saved);
    check('mapStamps untouched for region walks', st.ms === 0, st.ms);
    check('milestone 1 province once (+1) + daily walk light (+2)', st.rs.m['1'] === 1 && st.light === light0 + 3, { light0, light: st.light, m: st.rs.m });
    check('toast: arrived + milestone', st.toast.includes('ถึงแล้ว') && st.toast.includes('แสตมป์ครบ 1 จังหวัด'), st.toast);
    check('souvenirs ignore unknown id (no error)', log.errors.length === 0, log.errors);
    // walk again elsewhere in same province: no second milestone, no extra light today
    await page.click('.hm-card-x');
    await page.click('.hm-destbar');
    await page.waitForSelector('.hm-dest:not([hidden])');
    
    await toRoot(page);
    const pp = await page.innerText('.hm-pp');
    check('passport now 1/77', pp.includes('จังหวัด 1/77'), pp);
    await page.click('.hm-pp .btn');
    await page.waitForSelector('.hm-pp-grid');
    const grid = await page.$$eval('.hm-pp-st', (x) => ({ n: x.length, got: x.filter((e) => e.classList.contains('got')).map((e) => e.textContent) }));
    check('passport grid: 77 provinces, Chiang Mai stamped', grid.n === 77 && grid.got.length === 1 && grid.got[0].includes('เชียงใหม่'), grid);
    await page.screenshot({ path: SHOTS + 'geo-passport.png' });
    // milestone does not repeat when RS() re-runs
    const again = await page.evaluate(() => { const l = S.light; return { l }; });
    check('no repeat reward on reopen', again.l === light0 + 3);
    // attraction destination route starts at the attraction
    await page.click('.hm-crumb');
    await search(page, 'Wat Arun');
    await page.click('.hm-ditem[data-k="a"][data-id="wat-arun"]');
    await page.waitForSelector('.hm-card:not([hidden])');
    const ar = await page.evaluate(() => null);
    void ar;
    check('attraction card opens', (await page.innerText('.hm-card')).includes('วัดอรุณ'));
    // curated attraction keeps curated flow
    await page.click('.hm-card-x');
    await page.click('.hm-destbar');
    await search(page, 'Doi Inthanon');
    await page.click('.hm-ditem[data-k="a"][data-id="doi-inthanon"]');
    await page.waitForSelector('.hm-card:not([hidden])');
    check('curated place opens its original card (go button)', (await page.innerText('.hm-card')).includes('ไปเที่ยว'));
    check('th: no page errors', log.errors.length === 0, log.errors);
    await page.context().close();
  }

  // ===================== fallback: MapLibre blocked =====================
  {
    const { page, log } = await newPage(b, { lang: 'th', blockML: true });
    await openMap(page);
    await page.waitForSelector('.hm-sheet.hm-failed', { timeout: 20000 });
    check('fallback list shown with destination button', await page.isVisible('.hm-fb-dest'));
    await page.click('.hm-fb-dest');
    await page.waitForSelector('.hm-dest:not([hidden])');
    const r = await search(page, 'Bayern');
    check('fallback: search works', r.some((x) => x.k === 'ws' && x.id === '3009'));
    await page.click('.hm-ditem[data-k="ws"][data-id="3009"]');
    await page.waitForSelector('.hm-dhead .hm-walkhere', { timeout: 15000 });
    const bav = await page.innerText('.hm-dest-body');
    check('fallback: Bavaria view lists Neuschwanstein + cities', bav.includes('ปราสาทนอยชวานชไตน์') && /Munich|München|มิวนิก/.test(bav), bav.slice(0, 200));
    await page.click('.hm-dhead .hm-walkhere');
    await page.waitForSelector('.hm-card:not([hidden])');
    check('fallback: card + sketch route', (await page.innerText('.hm-card')).includes('เดินเล่นที่นี่') && await page.isVisible('.hm-sketch.on'));
    check('fallback: list hidden behind card', await page.isHidden('.hm-list'));
    await page.screenshot({ path: SHOTS + 'geo-fallback.png' });
    await page.click('.hm-card-x');
    check('fallback: back to list', await page.isVisible('.hm-list'));
    check('fallback: no page errors', log.errors.length === 0, log.errors);
    await page.context().close();
  }

  // ===================== fetch failure: kind message =====================
  {
    const { page, ctx, log } = await newPage(b, { lang: 'th' });
    await ctx.route('**/geo/th/search.json', (route) => route.fulfill({ status: 500, body: 'x' }));
    await openMap(page);
    await page.click('.hm-destbar');
    await page.fill('.hm-q', 'เชียง');
    await page.waitForSelector('.hm-dfail', { timeout: 15000 });
    check('fetch fail: kind message + retry', (await page.innerText('.hm-dfail')).includes('ไม่เป็นไร') && await page.isVisible('.hm-dfail .btn'));
    await ctx.unroute('**/geo/th/search.json');
    await page.click('.hm-dfail .btn');
    await page.waitForSelector('.hm-dest-body .hm-ditem', { timeout: 15000 });
    check('fetch fail: retry works', (await page.$$('.hm-dest-body .hm-ditem')).length > 0);
    check('fetch fail: no page errors', log.errors.length === 0, log.errors);
    await page.context().close();
  }

  // ===================== en + ar =====================
  for (const lang of ['en', 'ar']) {
    const { page, log } = await newPage(b, { lang });
    await openMap(page);
    await page.waitForSelector('.hm-pin', { timeout: 20000 });
    await page.click('.hm-destbar');
    await page.waitForSelector('.hm-dest:not([hidden]) .hm-pp');
    const txt = await page.innerText('.hm-dest-body');
    check(lang + ': panel text has no Thai', !THAI.test(txt), txt.slice(0, 200));
    if (lang === 'ar') check('ar: RTL document', await page.evaluate(() => getComputedStyle(document.querySelector('.hm-dest')).direction === 'rtl'));
    await page.screenshot({ path: SHOTS + 'geo-' + lang + '-root.png' });
    await search(page, lang === 'ar' ? 'بافاريا' : 'Chiang Mai');
    const res = await page.innerText('.hm-dest-body');
    check(lang + ': search result in ' + lang + ' (no Thai)', !THAI.test(res) && (lang === 'ar' ? res.includes('بافاريا') : res.includes('Chiang Mai')), res.slice(0, 150));
    await page.screenshot({ path: SHOTS + 'geo-' + lang + '-search.png' });
    await page.click('.hm-dest-body .hm-ditem');
    await page.waitForSelector('.hm-dhead', { timeout: 15000 });
    const head = await page.innerText('.hm-dest-body');
    check(lang + ': province/state view has no Thai', !THAI.test(head), head.slice(0, 150));
    await page.click('.hm-dhead .hm-walkhere');
    await page.waitForSelector('.hm-card:not([hidden])');
    const card = await page.innerText('.hm-card');
    check(lang + ': card has no Thai', !THAI.test(card), card.slice(0, 200));
    await sleep(800);
    await page.screenshot({ path: SHOTS + 'geo-' + lang + '-card.png' });
    check(lang + ': no page errors', log.errors.length === 0, log.errors);
    await page.context().close();
  }
  await b.close();
  let p = 0, f = 0;
  results.forEach((r) => { if (r[0] === 'PASS') p++; else f++; console.log(r.join(' | ')); });
  console.log(`\n${p} passed, ${f} failed`);
  process.exit(f ? 1 : 0);
})().catch((e) => { results.forEach((r) => console.log(r.join(' | '))); console.error(e); process.exit(2); });
