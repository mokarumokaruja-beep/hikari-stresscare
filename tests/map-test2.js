// v31 map: fallback (MapLibre blocked / style down / style timeout), reduced motion stepping, languages, safety scan
const { launch, newPage, sleep, SHOTS } = require('./map-common');
const results = [];
function check(name, ok, info) { results.push([ok ? 'PASS' : 'FAIL', name, info === undefined ? '' : JSON.stringify(info).slice(0, 300)]); }
const THAI = /[฀-๿]/;

(async () => {
  const b = await launch();
  const allErrors = [];

  // ---------- fallback: MapLibre blocked ----------
  {
    const { page, log, ctx } = await newPage(b, { lang: 'th', blockML: true, reduced: true });
    await page.evaluate(() => HikariMap.open());
    await page.waitForSelector('#hmSheet.hm-failed', { timeout: 8000 }).catch(() => {});
    const f = await page.evaluate(() => ({ failed: document.getElementById('hmSheet').classList.contains('hm-failed'), list: !document.querySelector('.hm-list').hidden, msg: (document.querySelector('.hm-fallback') || {}).textContent || '', items: document.querySelectorAll('.hm-item').length, attr: document.querySelector('.hm-attr').hidden }));
    check('MapLibre blocked → fallback list + message + illustrated btn', f.failed && f.list && f.msg.includes('ไม่เป็นไร') && f.msg.includes('ไปแผนที่ภาพวาด') && f.items === 20, f);
    await page.screenshot({ path: SHOTS + 'map-fallback.png' });
    // walk still works (sketch) + reduced motion: pet steps per waypoint
    await page.click('.hm-item[data-id="ayutthaya"]');
    await page.click('.hm-card .btn-primary:visible');
    await page.click('.hm-card .btn-primary:visible');
    const seen = new Set();
    for (let i = 0; i < 30; i++) {
      if (await page.isVisible('.hm-spot')) await page.click('.hm-spot .btn:not(.btn-primary)');   // skip all
      seen.add(await page.evaluate(() => { const p = document.querySelector('.hm-sk-pet'); return p.hidden ? 'hidden' : p.style.left + ',' + p.style.top; }));
      await sleep(500);
    }
    const prog = await page.evaluate(() => document.querySelector('.hm-bar i').style.width);
    check('sketch walk runs without tiles', parseFloat(prog) > 10, prog);
    const pts = await page.evaluate(() => document.querySelector('.hm-sk-route').getAttribute('points').split(' '));
    const onWaypoints = [...seen].filter((s) => s !== 'hidden').every((s) => { const [x, y] = s.split(',').map(parseFloat); return pts.some((p) => { const [a, c] = p.split(',').map(Number); return Math.abs(a - x) < 0.05 && Math.abs(c - y) < 0.05; }); });
    check('reduced motion: pet stepped exactly on waypoints', onWaypoints && seen.size >= 2, [...seen]);
    await page.screenshot({ path: SHOTS + 'map-fallback-walk.png' });
    await page.click('.hm-stop');
    check('fallback: list hidden while card/walk shown', await page.isHidden('.hm-list') && await page.isVisible('.hm-card'));
    await page.click('.hm-card-x');
    check('fallback: closing card shows list again', await page.isVisible('.hm-list'));
    await page.click('.hm-fallback .btn');
    await sleep(400);
    check('illustrated map button opens trip map', await page.isVisible('#mapSheet') && await page.isHidden('#hmSheet'));
    allErrors.push(...log.errors);
    await ctx.close();
  }
  // ---------- jsdelivr blocked → unpkg fallback (same SRI) ----------
  {
    const { page, log, ctx } = await newPage(b, { lang: 'th', blockHost: 'cdn.jsdelivr.net' });
    await page.evaluate(() => HikariMap.open());
    await page.waitForSelector('.hm-pin', { timeout: 20000 }).catch(() => {});
    check('jsdelivr blocked → unpkg loads MapLibre', (await page.$$('.hm-pin')).length === 20 && log.reqs.some((u) => u.includes('unpkg.com/maplibre-gl@5.24.2')), log.reqs.filter((u) => u.includes('maplibre')));
    allErrors.push(...log.errors);
    await ctx.close();
  }
  // ---------- fallback: style 503 ----------
  {
    const { page, log, ctx } = await newPage(b, { lang: 'en', blockStyle: true });
    await page.evaluate(() => HikariMap.open());
    await page.waitForSelector('#hmSheet.hm-failed', { timeout: 10000 }).catch(() => {});
    check('style 503 → fallback', await page.evaluate(() => document.getElementById('hmSheet').classList.contains('hm-failed')));
    allErrors.push(...log.errors);
    await ctx.close();
  }
  // ---------- fallback: style never answers → 15 s timeout ----------
  {
    const { page, log, ctx } = await newPage(b, { lang: 'en', hangStyle: true });
    const t0 = Date.now();
    await page.evaluate(() => HikariMap.open());
    await page.waitForSelector('#hmSheet.hm-failed', { timeout: 25000 }).catch(() => {});
    const ms = Date.now() - t0;
    check('style timeout → fallback at ~15 s', await page.evaluate(() => document.getElementById('hmSheet').classList.contains('hm-failed')) && ms > 14000 && ms < 19000, ms);
    await page.screenshot({ path: SHOTS + 'map-fallback-en.png' });
    allErrors.push(...log.errors);
    await ctx.close();
  }
  // ---------- reduced motion with real map: works, no errors ----------
  {
    const { page, log, ctx } = await newPage(b, { lang: 'th', reduced: true });
    await page.evaluate(() => HikariMap.open('lucerne'));
    await page.waitForSelector('.hm-pin', { timeout: 20000 });
    await page.click('.hm-card .btn-primary:visible');
    await sleep(300);
    await page.click('.hm-card .btn-primary:visible');
    await sleep(4000);
    check('reduced motion (map): walk progresses', parseFloat(await page.evaluate(() => document.querySelector('.hm-bar i').style.width)) > 0);
    await page.screenshot({ path: SHOTS + 'map-reduced.png' });
    allErrors.push(...log.errors);
    await ctx.close();
  }

  // ---------- 10 languages: no Thai leakage, RTL ----------
  for (const lang of ['th', 'en', 'zh', 'hi', 'es', 'fr', 'ar', 'pt', 'ru', 'ja']) {
    const { page, log, ctx } = await newPage(b, { lang });
    await page.click('.w-go');
    const pick = await page.textContent('.hm-pick-item');
    await page.click('.hm-pick-item');
    await page.waitForSelector('.hm-pin', { timeout: 20000 });
    await sleep(800);
    const shoot = ['th', 'en', 'ja', 'ar'].includes(lang);
    if (shoot) await page.screenshot({ path: SHOTS + 'map-lang-' + lang + '-map.png' });
    const texts = [pick, await page.innerText('#hmSheet')];
    await page.click('.hm-pin[data-id="ayutthaya"]');
    texts.push(await page.innerText('.hm-card'));
    await page.click('.hm-card .btn-primary:visible');
    await sleep(2900);
    texts.push(await page.innerText('.hm-card'));
    if (shoot) await page.screenshot({ path: SHOTS + 'map-lang-' + lang + '-card.png' });
    await page.click('.hm-real-btn');
    texts.push(await page.innerText('.hm-real'));
    if (shoot) await page.screenshot({ path: SHOTS + 'map-lang-' + lang + '-real.png' });
    await page.click('.hm-real .btn-small');
    await page.click('.hm-card .btn-primary:visible');
    await sleep(1000);
    texts.push(await page.innerText('.hm-walk'));
    await page.click('.hm-stop');
    await page.click('.hm-chip >> nth=1'); await page.click('.hm-chip >> nth=2');
    texts.push(await page.innerText('.hm-list'));
    await page.click('.hm-x');
    await page.evaluate(() => openMap(null)); await sleep(200);
    texts.push(await page.innerText('#mapSheet .hm-entry'));
    const all = texts.join('\n');
    const leak = lang === 'th' ? false : THAI.test(all);
    const rtl = await page.evaluate(() => document.documentElement.dir);
    check(`lang ${lang}: strings present, no Thai leak${lang === 'ar' ? ', RTL' : ''}`, !leak && all.length > 400 && (lang !== 'ar' || rtl === 'rtl') && log.errors.length === 0, leak ? all.match(/.{0,20}[฀-๿]+.{0,20}/)[0] : { len: all.length, rtl, err: log.errors });
    allErrors.push(...log.errors);
    await ctx.close();
  }

  // ---------- safety scan: every new string (all languages) ----------
  {
    const { page, ctx } = await newPage(b, { lang: 'th' });
    const scan = await page.evaluate(async () => {
      const src = await (await fetch('game-map.js')).text();
      const i = src.indexOf('const TX = '), j = src.indexOf('\n    function mt(');
      const TX = new Function('return ' + src.slice(i + 11, j).trim().replace(/;$/, ''))();
      const strings = [];
      Object.keys(TX).forEach((l) => Object.keys(TX[l]).forEach((k) => strings.push([l + '.' + k, TX[l][k]])));
      HIKARI_PLACES.forEach((p) => Object.keys(p.name).forEach((l) => { strings.push([p.id + '.name.' + l, p.name[l]]); strings.push([p.id + '.fact.' + l, p.fact[l]]); }));
      const hits = strings.filter((s) => HikariSafety.hasRiskText(s[1]) || HikariSafety.hasAbuseText(s[1]));
      const keys = Object.keys(TX.en);
      const missing = Object.keys(TX).flatMap((l) => keys.filter((k) => TX[l][k] === undefined).map((k) => l + '.' + k));
      // sanity: the checker itself fires on a known risk phrase
      return { n: strings.length, hits, missing, langs: Object.keys(TX), probe: HikariSafety.hasRiskText('อยากตาย'), places: HIKARI_PLACES.length };
    });
    check('safety scan: 0 risk/abuse hits in new strings', scan.hits.length === 0 && scan.probe === true && scan.n > 1200, { n: scan.n, hits: scan.hits });
    check('dictionary: 10 langs, no missing keys', scan.langs.length === 10 && scan.missing.length === 0, scan.missing);
    await ctx.close();
  }

  check('zero page errors (all runs)', allErrors.length === 0, allErrors);
  console.log(results.map((r) => r.join('  ')).join('\n'));
  console.log('PASS', results.filter((r) => r[0] === 'PASS').length, 'FAIL', results.filter((r) => r[0] === 'FAIL').length);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
