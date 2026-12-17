// BASE=http://localhost:8940/ node tests/scene3d-test.js · โลก 3D วัดอรุณ
const { launch, newPage, sleep, SHOTS } = require("./map-common");
const assert = require("node:assert/strict");
(async () => {
    const browser = await launch();
    try {
        for (const [lang, world] of [["th", "cat"], ["en", "dog"], ["ar", "small"]]) {
            const { page, ctx, log } = await newPage(browser, { lang, blockML: true, reduced: lang === "ar", seed: { world } });
            page.setDefaultTimeout(30000);
            const save = () => page.evaluate(() => JSON.stringify([S.light, S.realWalkM, S.mapStamps, S.regionStamps]));
            await page.evaluate(() => HikariMap.open());
            await page.click(".hm-destbar");
            await page.fill(".hm-q", "Wat Arun");
            await page.click('.hm-ditem[data-id="wat-arun"]');
            assert.equal(await page.locator(".hm-e3d").isVisible(), true, "3D button on Wat Arun");
            const before = await save();
            await page.click(".hm-e3d");
            await page.waitForFunction(() => window.__h3d, null, { timeout: 60000 });
            await sleep(2500);
            await page.screenshot({ path: SHOTS + "3d-" + lang + "-start.png" });
            if (lang === "th") {
                const p0 = await page.evaluate(() => [__h3d.P.x, __h3d.P.z]);
                await page.keyboard.down("ArrowUp"); await sleep(1800); await page.keyboard.up("ArrowUp");
                const p1 = await page.evaluate(() => [__h3d.P.x, __h3d.P.z, __h3d.P.y]);
                assert.ok(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 2, "walked forward " + JSON.stringify([p0, p1]));
                // climb the east stairs to the top terrace
                await page.evaluate(() => __h3d.place(36, 0, Math.PI / 2));
                await page.keyboard.down("ArrowUp");
                await page.waitForFunction(() => __h3d.P.y >= 8.9 || __h3d.P.x < 9, null, { timeout: 90000 });
                await page.keyboard.up("ArrowUp");
                const top = await page.evaluate(() => [__h3d.P.x, __h3d.P.y]);
                assert.ok(top[1] >= 8.9, "reached the top terrace " + JSON.stringify(top));
                await page.screenshot({ path: SHOTS + "3d-th-terrace.png" });
                assert.equal(await page.evaluate(() => __h3d.ctx()), "look");
                await page.click(".hx-act"); await page.waitForSelector(".h3d-info:not([hidden])");
                await page.screenshot({ path: SHOTS + "3d-th-info.png" });
                await page.click(".h3d-info");
                // a wide view at dusk, then night and rain
                await page.evaluate(() => { __h3d.place(40, -24, Math.atan2(40, -24)); __h3d.cam.dist = 24; __h3d.cam.pitch = .38; __h3d.setTime(1); });
                await sleep(1200); await page.screenshot({ path: SHOTS + "3d-th-dusk.png" });
                await page.evaluate(() => __h3d.setTime(2)); await sleep(1200);
                await page.screenshot({ path: SHOTS + "3d-th-night.png" });
                await page.evaluate(() => { __h3d.setTime(0); __h3d.setRain(true); }); await sleep(1200);
                await page.screenshot({ path: SHOTS + "3d-th-rain.png" });
                await page.evaluate(() => __h3d.setRain(false));
                // greet a temple cat
                await page.evaluate(() => __h3d.place(9, 21.6, 0)); await sleep(500);
                assert.equal(await page.evaluate(() => __h3d.ctx()), "greet");
                await page.waitForFunction(() => /💗/.test(document.querySelector(".hx-act").textContent), null, { timeout: 30000 }); await page.click(".hx-act"); await sleep(600);
                await page.screenshot({ path: SHOTS + "3d-th-greet.png" });
                // rest with breathing
                await page.evaluate(() => __h3d.place(42, 60, 0)); await sleep(400);
                await page.click(".hx-act"); await page.waitForSelector(".h3d-breath:not([hidden])");
                await page.click(".hx-act"); await page.waitForSelector(".h3d-breath", { state: "hidden" });
                // ferry at the pier
                await page.evaluate(() => __h3d.place(53, -36, -Math.PI / 2)); await sleep(500);
                assert.equal(await page.evaluate(() => __h3d.ctx()), "ferry");
                // blocked: cannot walk into the river
                await page.evaluate(() => __h3d.place(45, 50, -Math.PI / 2));
                await page.keyboard.down("ArrowUp"); await sleep(4000); await page.keyboard.up("ArrowUp");
                assert.ok(await page.evaluate(() => __h3d.P.x < 46.3), "river edge blocks");
            }
            await page.keyboard.press("Escape");
            await page.waitForSelector(".h3d", { state: "detached" });
            assert.equal(before, await save(), "no save changes");
            assert.deepEqual(log.errors, []);
            console.log("PASS", lang, world);
            await ctx.close();
        }
    } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
