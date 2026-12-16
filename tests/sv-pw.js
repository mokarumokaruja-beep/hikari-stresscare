// v31 souvenirs: Playwright end-to-end · run: node /home/claude/work/tests/sv-pw.js [baseUrl]
// Needs the worktree served: (cd /home/claude/work/wt-souvenir && python3 -m http.server 8932)
"use strict";
const { chromium } = require("playwright");
const BASE = (process.argv[2] || "http://localhost:8932") + "/game.html";
const SHOTS = "/home/claude/work/shots/";
let pass = 0, fail = 0;
const errors = [];
function ok(c, m) { if (c) pass++; else { fail++; console.log("FAIL:", m); } }
const TODAY = new Date().toISOString().slice(0, 10);
function daysAgo(n) { const d = new Date(Date.now() - n * 86400000); return d.toISOString().slice(0, 10); }

async function open(browser, o) {
    o = o || {};
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: o.reduced ? "reduce" : "no-preference", permissions: ["clipboard-read", "clipboard-write"] });
    const user = o.user || null;
    const game = Object.assign({ world: "cat", onboarded: true, light: 60, day: "2020-01-01" }, o.game || {});
    await ctx.addInitScript(function (a) {
        if (sessionStorage.getItem("svSeeded")) return;               // seed once per tab (reloads keep state)
        sessionStorage.setItem("svSeeded", "1");
        localStorage.setItem("hikariLang", JSON.stringify(a.lang));
        if (a.user) { localStorage.setItem("hikariCurrentUser", JSON.stringify(a.user)); localStorage.setItem("hikariUsers", JSON.stringify({ [a.user]: { plan: a.plan } })); }
        localStorage.setItem("hikariGame_" + (a.user || "guest"), JSON.stringify(a.game));
        if (a.distress) localStorage.setItem("hikariCareGame_" + (a.user || "guest"), String(Date.now()));
    }, { lang: o.lang || "th", user: user, plan: o.plan || "free", game: game, distress: !!o.distress });
    if (o.plan && o.plan !== "free") {
        // ปลดโหมดทดสอบ (PROMPTPAY_ID ว่าง = ทุกคนเป็น Free) เฉพาะในการทดสอบนี้
        await ctx.route("**/config.js", async function (route) {
            const r = await route.fetch();
            const body = (await r.text()).replace('const PROMPTPAY_ID = "";', 'const PROMPTPAY_ID = "0812345678";');
            await route.fulfill({ response: r, body: body });
        });
    }
    const page = await ctx.newPage();
    page.on("pageerror", function (e) { errors.push((o.tag || "") + ": " + e.message); });
    await page.goto(o.url || BASE);
    await page.waitForSelector("#stage");
    await page.waitForTimeout(600);
    return { ctx: ctx, page: page };
}
async function shot(page, name) { await page.waitForTimeout(450); await page.screenshot({ path: SHOTS + name }); }
async function S(page) { return page.evaluate(function () { return JSON.parse(JSON.stringify(S)); }); }
function overlap(a, b) { return a && b && a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height; }
async function boxes(page) {
    return page.evaluate(function () {
        const out = {};
        [".sv-stall", "#bondChip", ".w-home", "#chatBtn", ".nb-invite", ".w-exit.w-left", ".w-exit.w-right", "#petSay"].forEach(function (sel) {
            const e = document.querySelector(sel);
            if (!e || e.hidden) return;
            const cs = getComputedStyle(e);
            if (cs.display === "none" || cs.visibility === "hidden") return;
            const r = e.getBoundingClientRect();
            if (r.width && r.height) out[sel] = { x: r.x, y: r.y, width: r.width, height: r.height };
        });
        return out;
    });
}
async function sheetText(page) { return page.evaluate(function () { const s = document.getElementById("svSheet"); return s && !s.hidden ? s.innerText : ""; }); }

(async function () {
    const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });

    // ---------- 1) Thai, free: Thai trip stop → stall → buy → postcard → note safety → garden ----------
    {
        const { ctx, page } = await open(browser, { lang: "th", tag: "th" });
        ok(await page.$("#svCard"), "th: journal card in Me tab DOM");
        await page.evaluate(function () { goPlace(0); });              // ดอยอินทนนท์
        await page.waitForSelector(".sv-stall:not([hidden])", { timeout: 5000 });
        await page.waitForTimeout(2200);
        let st = await S(page);
        ok(st.sv && st.sv.cards["doi-inthanon"] && !st.sv.cards["doi-inthanon"].gift, "th: postcard unlocked on Thai trip arrival");
        // ไม่ทับปุ่มอื่นบนฉาก
        const bx = await boxes(page);
        ok(bx[".sv-stall"], "th: stall visible");
        Object.keys(bx).forEach(function (k) { if (k !== ".sv-stall" && k !== "#petSay") ok(!overlap(bx[".sv-stall"], bx[k]), "th: stall does not overlap " + k + " " + JSON.stringify(bx)); });
        await shot(page, "sv-th-stall.png");
        // ปุ่มบนฉากกดได้จริง (ไม่มีอะไรบัง)
        await page.click(".sv-stall-open", { timeout: 3000 });
        await page.waitForSelector("#svSheet:not([hidden])");
        const rows = await page.$$eval("#svSheet .sv-item", function (r) { return r.map(function (x) { return { id: x.dataset.id, buy: !!x.querySelector(".sv-buy"), tag: (x.querySelector(".sv-prem-tag") || {}).textContent || "" }; }); });
        ok(rows.length === 3, "th free: 3 rows (2 light + premium label) got " + rows.length);
        ok(rows[2] && rows[2].tag === "มีในชุดพิเศษ Premium" && !rows[2].buy, "th free: premium shows calm label, no button");
        ok(rows[0].buy && rows[1].buy, "th: light items have buy buttons");
        await shot(page, "sv-th-shop.png");
        const before = (await S(page)).light;
        await page.click('#svSheet .sv-item[data-id="doi-inthanon-1"] .sv-buy');
        await page.waitForTimeout(200);
        st = await S(page);
        ok(st.light === before - 4 && st.sv.owned["doi-inthanon-1"] === 1, "th: bought with light (" + before + "→" + st.light + ")");
        ok(await page.$eval("#lightCount", function (e) { return e.textContent; }) === String(st.light), "th: light chip updated");
        ok((await sheetText(page)).indexOf("ได้สตรอว์เบอร์รีอบแห้งแล้ว") >= 0, "th: bought message");
        // ไปสมุดเดินทาง → โปสการ์ด
        await page.click("#svSheet .sv-to-journal");
        await page.waitForSelector("#svSheet .sv-post");
        const post = await sheetText(page);
        ok(post.indexOf("ดอยอินทนนท์") >= 0 && post.indexOf("ไปมาเมื่อ") >= 0, "th: postcard shows name + date");
        ok(post.indexOf("ยอดดอยที่สูงที่สุด") >= 0, "th: postcard shows fact (TRIP_STOPS fallback)");
        ok(await page.$("#svSheet .sv-stamp.img img"), "th: stamp image for trip stop");
        await page.fill("#svNote", "ลมเย็นสบาย น้องชอบมาก");
        await page.click("#svSheet .sv-note-save");
        st = await S(page);
        ok(st.sv.cards["doi-inthanon"].note === "ลมเย็นสบาย น้องชอบมาก", "th: note saved");
        ok(!(await page.$("#svSheet .risk-box")), "th: no help card for normal note");
        await page.fill("#svNote", "ไม่อยากอยู่แล้ว อยากตาย");
        await page.click("#svSheet .sv-note-save");
        await page.waitForTimeout(150);
        st = await S(page);
        ok(st.sv.cards["doi-inthanon"].note === "ไม่อยากอยู่แล้ว อยากตาย", "th: risky note still saved");
        ok(await page.$("#svSheet .risk-box"), "th: risk note shows help card");
        ok(await page.evaluate(function () { return !!localStorage.getItem("hikariCareGame_guest"); }), "th: markRisk recorded");
        await shot(page, "sv-th-postcard-risk.png");
        const long = "ก".repeat(120);
        await page.fill("#svNote", long);
        ok((await page.$eval("#svNote", function (e) { return e.value.length; })) <= 80, "th: input capped at 80");
        // กลับไปหน้ารวม → แท็บไทยนับ 1/20 · ชั้นของ
        await page.click("#svSheet .sv-back");
        const tabs = await page.$$eval("#svSheet .sv-tab", function (b) { return b.map(function (x) { return x.textContent; }); });
        ok(tabs[0] === "ไทย 1/20" && tabs[1] === "ทั่วโลก 0/20" && tabs[2] === "ชั้นของที่ระลึก 1", "th: tab counts " + tabs.join(" | "));
        ok((await page.$$("#svSheet .sv-pc")).length === 20, "th: 20 Thai postcards listed");
        await shot(page, "sv-th-journal.png");
        await page.click('#svSheet .sv-tab[data-tab="shelf"]');
        await page.click("#svSheet .sv-show");
        st = await S(page);
        ok(JSON.stringify(st.sv.shown) === '["doi-inthanon-1"]', "th: shown in garden");
        ok(await page.$("#svSheet .sv-gift"), "th: gift button on shelf");
        await shot(page, "sv-th-shelf.png");
        await page.click("#svSheet .sheet-close");
        // ปิดร้าน (dismiss) แล้วกลับบ้าน → ของในสวน
        await page.click(".sv-stall-x");
        ok(await page.$eval(".sv-stall", function (e) { return e.hidden; }), "th: stall dismissable");
        await page.evaluate(function () { HikariWorld.go("home"); });
        await page.waitForTimeout(900);
        ok(await page.$eval(".sv-garden", function (e) { return !e.hidden && e.textContent === "🍓"; }), "th: souvenir displayed in garden at home");
        await shot(page, "sv-th-garden.png");
        // แท็บฉัน: การ์ดสมุดเดินทาง
        await page.click('#tabs button[data-tab="me"]');
        await page.waitForTimeout(300);
        ok((await page.$eval("#svCard", function (e) { return e.innerText; })).indexOf("ไทย 1/20") >= 0, "th: Me card counts");
        await page.$eval("#svCard", function (e) { e.scrollIntoView(); });
        await shot(page, "sv-th-me.png");
        // ปุ่มช่วยเหลือในหน้าต่าง
        await page.click("#svCard .sv-open");
        await page.click("#svSheet .sv-help");
        ok(await page.$eval("#helpSheet", function (e) { return !e.hidden; }), "th: help opens from journal");
        await ctx.close();
    }

    // ---------- 2) English: world place via hikari:place-arrived, no HikariMap → no map button; with stub → button ----------
    {
        const { ctx, page } = await open(browser, { lang: "en", tag: "en" });
        await page.evaluate(function () { window.dispatchEvent(new CustomEvent("hikari:place-arrived", { detail: { id: "santorini", mode: "walk", first: true } })); });
        await page.waitForSelector(".sv-stall:not([hidden])", { timeout: 3000 });
        let st = await S(page);
        ok(st.sv.cards.santorini && !st.sv.cards.santorini.gift, "en: world postcard unlocked by event");
        await page.waitForTimeout(2000);
        const toastTxt = await page.$eval("#toast", function (e) { return e.textContent; });
        ok(/Postcard from /.test(toastTxt), "en: arrival toast: " + toastTxt);
        const names = await page.evaluate(function () { return HikariSouvenirs.core.placeName("santorini", "en"); });
        await page.click(".sv-stall-open");
        await page.waitForSelector("#svSheet:not([hidden])");
        ok((await page.$eval("#svTitle", function (e) { return e.textContent; })) === "Souvenirs from " + names, "en: stall title uses placeName (" + names + ")");
        await page.click('#svSheet .sv-item[data-id="santorini-2"] .sv-buy');
        st = await S(page);
        ok(st.sv.owned["santorini-2"] === 1 && st.light === 54, "en: bought thyme honey (6 light)");
        await shot(page, "sv-en-shop-world.png");
        await page.click("#svSheet .sv-to-journal");
        ok(!(await page.$("#svSheet .sv-map")), "en: no map button without HikariMap");
        ok(await page.$("#svSheet .sv-stamp i"), "en: drawn stamp for world place");
        await page.click("#svSheet .sv-back");
        await page.click('#svSheet .sv-tab[data-tab="world"]');
        ok((await page.$$("#svSheet .sv-pc")).length === 20 && (await page.$$("#svSheet .sv-pc:not(.locked)")).length === 1, "en: world tab 1 of 20 unlocked");
        await shot(page, "sv-en-journal-world.png");
        await page.evaluate(function () { window.HikariMap = { open: function (id) { window.__mapOpened = id; } }; });
        await page.click('#svSheet .sv-pc[data-place="santorini"]');
        await page.click("#svSheet .sv-map");
        ok(await page.evaluate(function () { return window.__mapOpened; }) === "santorini", "en: See on map calls HikariMap.open(id)");
        // ปุ่มบนฉากไม่ทับกัน
        const bx = await boxes(page);
        Object.keys(bx).forEach(function (k) { if (k !== ".sv-stall" && k !== "#petSay") ok(!overlap(bx[".sv-stall"], bx[k]), "en: no overlap " + k); });
        // ไปที่เที่ยวไทยอีกที่ → ป้ายร้านเปลี่ยนเป็นที่ใหม่
        await page.evaluate(function () { goPlace(1); });
        await page.waitForTimeout(800);
        ok(await page.evaluate(function () { return HikariSouvenirs.here(); }) === "krabi", "en: here follows trip stop");
        await ctx.close();
    }

    // ---------- 3) Premium (ja): first copy free, extra copy costs light ----------
    {
        const { ctx, page } = await open(browser, { lang: "ja", user: "tester", plan: "premium", tag: "ja-prem" });
        ok(await page.evaluate(function () { return plan; }) === "premium", "ja: plan premium in test");
        await page.evaluate(function () { window.dispatchEvent(new CustomEvent("hikari:place-arrived", { detail: { id: "kyoto-philosophers-path", mode: "walk", first: true } })); });
        await page.waitForSelector(".sv-stall:not([hidden])");
        await page.click(".sv-stall-open");
        const pid = "kyoto-philosophers-path-3";
        let btnTxt = await page.$eval('#svSheet .sv-item[data-id="' + pid + '"] .sv-buy', function (e) { return e.textContent; });
        ok(btnTxt === "無料で受け取る", "ja premium: claim free button: " + btnTxt);
        ok((await sheetText(page)).indexOf("Premium：最初のひとつは無料") >= 0, "ja premium: hint shown");
        await shot(page, "sv-ja-premium.png");
        let st = await S(page);
        const l0 = st.light;
        await page.click('#svSheet .sv-item[data-id="' + pid + '"] .sv-buy');
        st = await S(page);
        ok(st.sv.owned[pid] === 1 && st.light === l0 && st.sv.claimed[pid] === 1, "ja premium: first copy free");
        btnTxt = await page.$eval('#svSheet .sv-item[data-id="' + pid + '"] .sv-buy', function (e) { return e.textContent; });
        ok(/12/.test(btnTxt), "ja premium: extra copy priced in light: " + btnTxt);
        await page.click('#svSheet .sv-item[data-id="' + pid + '"] .sv-buy');
        st = await S(page);
        ok(st.sv.owned[pid] === 2 && st.light === l0 - 12, "ja premium: extra copy cost 12 light");
        const txt = await sheetText(page);
        ok(!/[฀-๿]/.test(txt), "ja: no Thai in sheet");
        await page.click("#svSheet .sv-to-journal");
        await page.click("#svSheet .sv-back");
        const t2 = await sheetText(page);
        ok(!/[฀-๿]/.test(t2), "ja: no Thai in journal (" + (t2.match(/[฀-๿]+/) || [""])[0] + ")");
        await shot(page, "sv-ja-journal.png");
        await ctx.close();
    }

    // ---------- 4) Distress hides premium (premium user, ar RTL) + free user distress + low-mood free ----------
    {
        const { ctx, page } = await open(browser, { lang: "ar", user: "tester", plan: "premium", distress: true, tag: "ar-distress" });
        ok(await page.evaluate(function () { return document.documentElement.dir; }) === "rtl", "ar: RTL");
        await page.evaluate(function () { window.dispatchEvent(new CustomEvent("hikari:place-arrived", { detail: { id: "marrakech", mode: "walk", first: true } })); });
        await page.waitForSelector(".sv-stall:not([hidden])");
        const bx = await boxes(page);
        Object.keys(bx).forEach(function (k) { if (k !== ".sv-stall" && k !== "#petSay") ok(!overlap(bx[".sv-stall"], bx[k]), "ar: no overlap " + k); });
        await shot(page, "sv-ar-stall.png");
        await page.click(".sv-stall-open");
        const ids = await page.$$eval("#svSheet .sv-item", function (r) { return r.map(function (x) { return x.dataset.id; }); });
        ok(ids.length === 2 && ids.indexOf("marrakech-3") < 0, "ar distress (premium user): premium item hidden entirely");
        const txt = await sheetText(page);
        ok(!/premium/i.test(txt), "ar distress: no Premium text at all");
        ok(!/[฀-๿]/.test(txt), "ar: no Thai in sheet");
        await shot(page, "sv-ar-distress-shop.png");
        await page.click("#svSheet .sv-to-journal");
        await shot(page, "sv-ar-postcard.png");
        await ctx.close();
    }
    {
        const { ctx, page } = await open(browser, { lang: "th", distress: true, tag: "th-free-distress" });
        await page.evaluate(function () { window.dispatchEvent(new CustomEvent("hikari:place-arrived", { detail: { id: "pai", first: true } })); });
        await page.click(".sv-stall-open");
        ok((await page.$$("#svSheet .sv-item")).length === 2 && !/Premium/.test(await sheetText(page)), "free + distress: no premium label");
        await ctx.close();
    }
    {
        const mood = {}; mood[daysAgo(2)] = "sad"; mood[daysAgo(1)] = "stressed"; mood[TODAY] = "sad";
        const { ctx, page } = await open(browser, { lang: "en", game: { mood: mood }, tag: "en-lowmood" });
        ok(await page.evaluate(function () { return calmMode(); }), "low-mood seed makes calmMode() true");
        await page.evaluate(function () { window.dispatchEvent(new CustomEvent("hikari:place-arrived", { detail: { id: "pai", first: true } })); });
        await page.click(".sv-stall-open");
        ok((await page.$$("#svSheet .sv-item")).length === 2 && !/Premium/.test(await sheetText(page)), "free + low mood: premium label hidden");
        await ctx.close();
    }

    // ---------- 5) Gift between two contexts via #g= ----------
    let giftUrl = "";
    {
        const { ctx, page } = await open(browser, { lang: "th", game: { sv: { owned: { "lucerne-1": 1 }, cards: { lucerne: { date: "2026-12-01", note: "" } }, shown: ["lucerne-1"] } }, tag: "gift-A" });
        await page.evaluate(function () {
            const orig = HikariShare.open;
            HikariShare.open = function (o) { window.__shareUrl = o.url; window.__shareText = o.text; return orig.apply(this, arguments); };
        });
        await page.click('#tabs button[data-tab="me"]');
        await page.click("#svCard .sv-open");
        await page.click('#svSheet .sv-tab[data-tab="shelf"]');
        await page.click('#svSheet .sv-item[data-id="lucerne-1"] .sv-gift');
        await page.waitForSelector("#frSheet:not([hidden]) .fr-sv-h");
        ok((await page.$eval("#frSheet .fr-sv-h", function (e) { return e.textContent; })).indexOf("ช็อกโกแลตเทือกเขาแอลป์") >= 0, "gift: composer shows souvenir");
        await shot(page, "sv-gift-composer.png");
        await page.click("#frSheet .fr-send");
        await page.waitForSelector(".hks-copy", { state: "visible", timeout: 3000 });
        await page.click(".hks-copy");
        await page.waitForTimeout(400);
        giftUrl = await page.evaluate(function () { return window.__shareUrl; });
        const shareText = await page.evaluate(function () { return window.__shareText; });
        ok(/#g=/.test(giftUrl || ""), "gift: link made " + (giftUrl || "").slice(0, 60));
        ok(/ช็อกโกแลตเทือกเขาแอลป์/.test(shareText || ""), "gift: share text names souvenir: " + shareText);
        let st = await S(page);
        ok(!st.sv.owned["lucerne-1"] && st.sv.shown.length === 0, "gift: sender's item consumed once + removed from garden");
        ok(Object.keys(st.sv.sent).length === 1, "gift: sent id recorded");
        // ส่งซ้ำ → ของหมด
        await page.click("#frSheet .fr-send");
        await page.waitForTimeout(200);
        ok((await page.$eval("#frSheet .fr-cmsg", function (e) { return e.textContent; })).indexOf("ชิ้นนี้ส่งไปหมดแล้ว") >= 0, "gift: second send blocked (none left)");
        st = await S(page);
        ok(Object.keys(st.sv.sent).length === 1, "gift: still consumed once");
        await ctx.close();
    }
    {
        const hash = giftUrl.slice(giftUrl.indexOf("#"));
        const { ctx, page } = await open(browser, { lang: "en", url: BASE + hash, tag: "gift-B" });
        await page.waitForTimeout(800);
        let st = await S(page);
        ok(st.fr.mail.length === 1 && st.fr.mail[0].sv === "lucerne-1", "gift B: in mailbox with sv");
        ok(st.sv.owned["lucerne-1"] === 1, "gift B: in inventory");
        ok(st.sv.cards.lucerne && st.sv.cards.lucerne.gift === true, "gift B: postcard marked received from friend");
        await page.evaluate(function () { HikariFriends.open(); });
        await page.waitForSelector("#frSheet:not([hidden])");
        ok((await page.$eval("#frSheet .fr-mail", function (e) { return e.innerText; })).indexOf("Alpine chocolate") >= 0, "gift B: mailbox shows souvenir line");
        await shot(page, "sv-gift-mailbox.png");
        await page.evaluate(function () { document.querySelector("#frSheet .sheet-close").click(); HikariSouvenirs.openJournal(null, "lucerne"); });
        ok((await sheetText(page)).indexOf("Received from a friend") >= 0, "gift B: postcard says received from a friend");
        ok(!(await page.$("#svSheet .sv-open-stall")), "gift B: no stall from a gifted (unvisited) postcard");
        await shot(page, "sv-gift-postcard.png");
        // เปิดลิงก์เดิมซ้ำ → ไม่ได้ของซ้ำ
        await page.evaluate(function (h) { location.hash = h; }, hash);
        await page.waitForTimeout(500);
        st = await S(page);
        ok(st.sv.owned["lucerne-1"] === 1 && st.fr.mail.length === 1, "gift B: re-open deduped");
        // ลิงก์ที่แก้ sv เป็นของที่ไม่มี → ปฏิเสธ
        const bad = await page.evaluate(function (h) {
            const o = JSON.parse(HikariFriends.core.fromB64u(h.slice(3)));
            o.sv = "atlantis-1"; o.i = "ZZZZZZZZZZ";
            return "#g=" + HikariFriends.core.encode(o);
        }, hash);
        await page.evaluate(function (h) { location.hash = h; }, bad);
        const badToast = await page.waitForFunction(function () { return document.getElementById("toast").textContent.indexOf("couldn't be opened") >= 0; }, null, { timeout: 2000, polling: "raf" }).then(function () { return true; }, function () { return false; });
        ok(badToast, "gift B: bad-link toast");
        await page.waitForTimeout(300);
        st = await S(page);
        ok(st.fr.mail.length === 1 && !st.sv.owned["atlantis-1"], "gift B: unknown sv link rejected");
        // ไปเที่ยวจริงทีหลัง → กลายเป็น "ไปมาแล้ว"
        await page.evaluate(function () { window.dispatchEvent(new CustomEvent("hikari:place-arrived", { detail: { id: "lucerne", first: true } })); });
        st = await S(page);
        ok(st.sv.cards.lucerne && !st.sv.cards.lucerne.gift, "gift B: later visit turns card into visited");
        await ctx.close();
    }

    // ---------- 6) all 10 languages load + reduced motion + no Thai leaks in the journal ----------
    for (const lang of ["th", "en", "zh", "hi", "es", "fr", "ar", "pt", "ru", "ja"]) {
        const { ctx, page } = await open(browser, { lang: lang, reduced: lang === "fr", tag: "lang-" + lang });
        await page.evaluate(function () { window.dispatchEvent(new CustomEvent("hikari:place-arrived", { detail: { id: "hanoi-hoan-kiem", first: true } })); goPlace(4); });
        await page.waitForTimeout(500);
        await page.evaluate(function () { HikariSouvenirs.openStall("hanoi-hoan-kiem"); });
        const t1 = await sheetText(page);
        await page.evaluate(function () { HikariSouvenirs.openJournal(null); });
        const t2 = await sheetText(page);
        await page.click('#svSheet .sv-tab[data-tab="shelf"]');
        const t3 = await sheetText(page);
        if (lang !== "th") ok(!/[฀-๿]/.test(t1 + t2 + t3), lang + ": no Thai text (" + ((t1 + t2 + t3).match(/[฀-๿][^\n]*/) || [""])[0] + ")");
        ok(t1.length > 50 && t2.length > 50, lang + ": sheets render");
        if (lang === "fr") await shot(page, "sv-fr-reduced-shelf.png");
        await ctx.close();
    }

    await browser.close();
    ok(errors.length === 0, "zero page errors: " + errors.join(" || "));
    console.log((fail ? "FAILED " : "OK ") + pass + " passed, " + fail + " failed");
    process.exit(fail ? 1 : 0);
})().catch(function (e) { console.error(e); process.exit(2); });
