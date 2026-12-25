// BASE=http://localhost:8940/ node tests/tickets-test.js · ตั๋วเที่ยวไทย (สถานที่ฟรี 10 ที่ / ตั๋วจากแสง / พื้นที่ / ต่างประเทศ)
const { launch, newPage, sleep, SHOTS } = require("./map-common");
const assert = require("node:assert/strict");
(async () => {
    const browser = await launch();
    try {
        const { page, ctx, log } = await newPage(browser, { lang: "th", blockML: true, seed: { world: "cat", light: 25, tix: null } });
        page.setDefaultTimeout(30000);
        const find = async (q, id) => { await page.evaluate(() => HikariMap.open()); await page.click(".hm-destbar"); await page.fill(".hm-q", q); await page.click('.hm-ditem[data-id="' + id + '"]'); await page.waitForSelector(".htk:not([hidden])"); };
        await find("Wat Arun", "wat-arun");
        assert.match(await page.textContent(".htk-head"), /ต้องใช้ตั๋ว/);
        assert.equal(await page.locator(".hm-e3d").isDisabled(), true, "3D locked");
        await page.screenshot({ path: SHOTS + "tix-locked.png" });
        await page.click(".htk-free"); await page.waitForSelector(".htk-confirm");
        await page.screenshot({ path: SHOTS + "tix-confirm.png" });
        await page.click(".htk-yes"); await page.waitForSelector(".htk-free .htk-head, .htk.htk-free");
        assert.equal(await page.locator(".hm-e3d").isDisabled(), false, "3D open after free pick");
        assert.deepEqual(await page.evaluate(() => S.tix.free), ["wat-arun"]);
        await page.screenshot({ path: SHOTS + "tix-free.png" });
        // ticket with light (25 ≥ 20)
        await page.keyboard.press("Escape");
        await find("Ayutthaya", (await page.evaluate(() => fetch("geo/attractions.json").then(r => r.json()).then(d => d.a.find(a => /Ayutthaya/.test(a[2]) && a[6].startsWith("th"))[0]))));
        await page.click(".htk-light");
        await page.waitForSelector(".htk.htk-ticket");
        assert.equal(await page.evaluate(() => S.light), 5);
        // not enough light now
        await page.keyboard.press("Escape");
        await find("Sukhothai", (await page.evaluate(() => fetch("geo/attractions.json").then(r => r.json()).then(d => d.a.find(a => /Sukhothai/.test(a[2]) && a[6].startsWith("th"))[0]))));
        await page.click(".htk-light"); await page.waitForSelector(".htk-note:not([hidden])");
        assert.match(await page.textContent(".htk-note"), /ไม่ต้องรีบ/);
        assert.equal(await page.locator(".htk-money").isDisabled(), true, "money off until server");
        // area: a province is searchable but not travelable
        await page.keyboard.press("Escape");
        await page.evaluate(() => HikariMap.open()); await page.click(".hm-destbar"); await page.fill(".hm-q", "บางรัก");
        await page.click('.hm-ditem[data-k="ts"][data-id="100404"]'); await page.waitForSelector(".htk.htk-area");
        assert.equal(await page.locator(".hm-card .btn-primary").first().isDisabled(), true, "area not travelable");
        await page.screenshot({ path: SHOTS + "tix-area.png" });
        // world: coming soon
        await page.keyboard.press("Escape");
        await page.evaluate(() => HikariMap.open()); await page.click(".hm-destbar"); await page.fill(".hm-q", "Eiffel");
        await page.click(".hm-ditem"); await sleep(800);
        assert.equal(await page.evaluate(() => document.querySelector(".htk").hidden), true, "world unchanged for now");
        // free slots cap at 10
        const cap = await page.evaluate(() => { const T = HikariTickets; S.tix.free = Array.from({ length: 10 }, (_, i) => "x" + i); return T.useFree({ dyn: { aid: "zzz" }, region: "th" }); });
        assert.equal(cap, false);
        assert.deepEqual(log.errors, []);
        console.log("PASS tickets");
        await ctx.close();
    } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
