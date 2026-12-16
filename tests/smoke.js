const { launch, newPage, sleep, SHOTS } = require('./map-common');
(async () => {
  const b = await launch();
  const { page, log } = await newPage(b, { lang: 'th' });
  console.log('home visible', await page.isVisible('#screen-home'));
  await page.click('.w-go');
  await page.waitForSelector('.hm-pick-item', { timeout: 5000 });
  await page.screenshot({ path: SHOTS + 'map-picker-th.png' });
  await page.click('.hm-pick-item');
  try { await page.waitForSelector('.hm-pin', { timeout: 20000 }); } catch (e) { console.log('no pins'); }
  await sleep(1500);
  console.log('pins', await page.$$eval('.hm-pin', (x) => x.length), 'failed', await page.$eval('#hmSheet', (s) => s.className));
  await page.screenshot({ path: SHOTS + 'map-th-open.png' });
  console.log('errors', log.errors, log.console.slice(0, 5));
  await b.close();
})();
