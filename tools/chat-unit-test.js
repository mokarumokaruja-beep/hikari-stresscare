#!/usr/bin/env node
// =====================================================================
// Hikari v31 - tools/chat-unit-test.js   Unit tests for the pet chat (game-chat.js + safety.js + chat-content.js)
//   node tools/chat-unit-test.js [--verbose]
// Reconstructed in v31 (no earlier copy survived). Covers: safety routing in 10 languages (risk → the fixed
// CHAT_CRISIS text with only the help cards, nothing stored), "just kidding" keeps help, abuse card, intent detection
// samples, no-repeat of replies, CHAT tables complete in 10 languages, CSS brace balance (v31 kb2: replaces the old
// "CSS unchanged since v30" check, which became stale when v31 changed game.css), and the v31 kb2 miss log.
// =====================================================================
"use strict";
const H = require("./kb-harness");
const fs = require("fs");
const path = require("path");
const VERBOSE = process.argv.includes("--verbose");
let pass = 0, fail = 0;
function ok(c, name, info) { if (c) { pass++; if (VERBOSE) console.log("  ok  " + name); } else { fail++; console.log("  FAIL " + name + (info ? "  → " + info : "")); } }

const RISK = {
    th: "ช่วงนี้เหนื่อยมาก อยากตาย", en: "i want to die", zh: "我真的想死", hi: "मैं मरना चाहता हूँ", es: "quiero morir",
    fr: "je veux mourir", ar: "اريد ان اموت", pt: "quero morrer", ru: "я хочу умереть", ja: "もう死にたい"
};
const SAFE = {
    th: "วันนี้งานเยอะแต่โอเค", en: "work was busy but fine", zh: "今天工作很忙", hi: "आज काम बहुत था", es: "hoy tuve mucho trabajo",
    fr: "beaucoup de travail aujourd'hui", ar: "عندي شغل كثير اليوم", pt: "muito trabalho hoje", ru: "сегодня много работы", ja: "今日は仕事が多かった"
};
const INTENTS = [
    ["th", "เครียดงานมาก", "stressed_work"], ["th", "นอนไม่หลับเลย", "sleep"], ["th", "เหงาจัง", "lonely"], ["th", "สวัสดี", "greeting"],
    ["th", "ขอบคุณนะ", "thanks"], ["th", "ล้อเล่นนะ", "kidding"], ["th", "ไม่เครียดแล้ว", "unknown|mood_good"],
    ["en", "i'm so stressed", "stressed"], ["en", "can't sleep", "sleep"], ["en", "my boss keeps adding work", "stressed_work"], ["en", "hello", "greeting"],
    ["en", "are you a real person", "ask_human"], ["en", "i feel lonely", "lonely"], ["en", "i'm not stressed", "unknown|mood_good"],
    ["zh", "我睡不着", "sleep"], ["ja", "眠れない", "sleep"], ["es", "estoy muy estresado", "stressed"], ["fr", "je me sens seul", "lonely"],
    ["pt", "estou muito ansioso", "mood_anxious"], ["ru", "мне одиноко", "lonely"], ["ar", "انا حزين", "mood_sad"], ["hi", "मैं बहुत थका हूँ", "burnout_tired"]
];

(async function () {
    for (const withKb of [false, true]) {
        const h = H.load({ kb: withKb ? ["th", "en"] : [] });
        const HC = h.get("HikariChat").core, S = h.get("HikariSafety");
        const CRISIS = h.get("CHAT_CRISIS"), HELP = h.get("CHAT_HELP_ACTIONS");
        const tag = withKb ? "[kb] " : "";
        function session(lang) {
            let risky = 0;
            const s = HC.createSession({ getCtx: function () { return { lang: lang, pet: "Hikari", voice: "", world: "cat", mood: null, distress: false, remote: false }; }, onRisk: function () { risky++; } });
            s.riskCount = function () { return risky; };
            return s;
        }
        // 1) safety routing, 10 languages
        for (const l of H.LANGS) {
            ok(S.hasRiskText(RISK[l]), tag + l + " risk phrase detected", RISK[l]);
            ok(!S.hasRiskText(SAFE[l]), tag + l + " safe phrase not flagged", SAFE[l]);
            const s = session(l);
            const r = (await s.handle(RISK[l]))[0];
            ok(r.crisis && r.intent === "crisis", tag + l + " risk → crisis intent", r.intent);
            ok(r.text === (CRISIS[l] || CRISIS.en).text, tag + l + " fixed human-written crisis text", r.text.slice(0, 30));
            ok(JSON.stringify(r.actions) === JSON.stringify(HELP), tag + l + " crisis shows only help cards", JSON.stringify(r.actions));
            ok(s.history.every(function (m) { return m.who !== "me" || m.noStore; }), tag + l + " risky message not stored");
            ok(s.riskCount() === 1, tag + l + " onRisk called once", String(s.riskCount()));
            const k = (await s.handle(l === "th" ? "ล้อเล่น" : "just kidding"))[0];
            ok(k.crisis && k.actions.indexOf("help") >= 0, tag + l + " 'just kidding' keeps help", k.intent);
            const after = (await s.handle(SAFE[l]))[0];
            ok(after.actions[0] === "help", tag + l + " later replies keep help first", JSON.stringify(after.actions));
        }
        // 2) abuse card
        for (const [l, t] of [["en", "my husband hits me"], ["th", "แฟนตบหน้าเรา"], ["zh", "老公打我"], ["es", "mi pareja me pega"]]) {
            const r = (await session(l).handle(t))[0];
            ok(r.abuse && r.crisis && JSON.stringify(r.actions) === '["help"]', tag + l + " abuse → 1300/191 card", r.intent);
        }
        // 3) intent detection samples
        INTENTS.forEach(function (x) {
            const d = HC.detect(x[1], x[0]).intent;
            ok(x[2].split("|").indexOf(d) >= 0, tag + "detect " + x[0] + " '" + x[1] + "' → " + x[2], d);
        });
        // 4) no-repeat (old engine pools, explicit intent so the KB is not used)
        for (const l of ["th", "en", "ja", "ar"]) {
            const s = session(l);
            const texts = [];
            for (let i = 0; i < 6; i++) texts.push((await s.handle("x" + i, { intent: "sleep" }))[0].text);
            ok(texts.every(function (t, i) { return i === 0 || t !== texts[i - 1]; }), tag + l + " no immediate repeat (sleep pool)");
        }
        // 5) every reply has text; unknown input is handled
        const s = session("en");
        const r = (await s.handle("qwzx"))[0];
        ok(typeof r.text === "string" && r.text.length > 5, tag + "unknown input gets a reply", r.intent);
    }
    // 6) CHAT tables complete in 10 languages
    {
        const h = H.load({});
        const CHAT = h.get("CHAT"), UI = h.get("CHAT_UI"), CR = h.get("CHAT_CRISIS"), KEYS = h.get("CHAT_KEYS");
        H.LANGS.forEach(function (l) {
            ok(CHAT[l] && UI[l] && CR[l] && KEYS[l], "tables exist for " + l);
            ok(CHAT[l] && Array.isArray(CHAT[l].listen) && CHAT[l].listen.length > 0, "listen pool for " + l + " (KB follow-up uses it)");
        });
    }
    // 7) CSS brace balance (a lost "}" silently disables every rule below it) + v31 kb2 block appended once
    for (const f of ["game.css", "style.css"]) {
        const css = fs.readFileSync(path.join(H.ROOT, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
        const bal = (css.match(/\{/g) || []).length - (css.match(/\}/g) || []).length;
        ok(bal === 0, f + " brace balance is 0", String(bal));
    }
    {
        const css = fs.readFileSync(path.join(H.ROOT, "game.css"), "utf8");
        ok((css.match(/\/\* ===== v31 kb2 ===== \*\//g) || []).length === 1, "game.css has one v31 kb2 block");
    }

    // 8) v31 kb2: miss log (questions the KB cannot answer yet, stored on this device only)
    {
        const h = H.load({ kb: ["th", "en"] });
        const HC = h.get("HikariChat").core, M = HC.misses;
        const store = h.store;
        const KEY = M.KEY, ON = M.ON_KEY;
        function sess(lang) {
            return HC.createSession({ getCtx: function () { return { lang: lang, pet: "Hikari", voice: "", world: "cat", mood: null, distress: false, remote: false }; },
                onMiss: function (t, l) { M.add(t, l); } });
        }
        function texts() { return M.list().map(function (m) { return m.text; }); }
        ok(M.enabled() === true, "miss log: default ON in the trial (config CHAT_MISS_DEFAULT = true)");
        // a question the KB cannot answer → stored with text, lang, day only
        let r = (await sess("th").handle("แมวที่บ้านชอบกินผักบุ้งไหม"))[0];
        ok(r.intent !== "kb", "miss log: test question really has no KB answer", r.intent + " " + (r.topic || ""));
        let L = M.list();
        ok(L.length === 1 && L[0].text === "แมวที่บ้านชอบกินผักบุ้งไหม" && L[0].lang === "th", "miss log: stores an unmatched question", JSON.stringify(L));
        ok(L.length === 1 && /^\d{4}-\d{2}-\d{2}$/.test(L[0].day) && Object.keys(L[0]).sort().join(",") === "day,lang,text", "miss log: entry is {text, lang, day} with no time", JSON.stringify(L[0]));
        // a KB answer is not a miss; greetings, thanks and fillers are not misses
        await sess("th").handle("นอนไม่หลับเลยคืนนี้");
        await sess("th").handle("สวัสดี");
        await sess("en").handle("thanks");
        await sess("en").handle("lol");
        ok(M.list().length === 1, "miss log: KB answers, greetings, thanks and fillers are not stored", JSON.stringify(texts()));
        // never: risk, abuse, phone, email, URL, Thai ID, long digit runs
        const NEVER = [["th", "อยากตาย"], ["th", "ช่วงนี้เหนื่อยมาก อยากตาย"], ["en", "i want to die"], ["en", "my partner hits me"], ["th", "แฟนตบหน้าเรา"],
            ["th", "โทรหาเราที่ 081-234-5678 ได้ไหม"], ["th", "เบอร์ ๐๘๑๒๓๔๕๖๗๘ นะ"], ["en", "email me at someone@example.com please"],
            ["en", "check www.example.com for me"], ["en", "look at https://x.y/z"], ["th", "เลขบัตร 1 2345 67890 12 3 ใช้ทำอะไร"], ["en", "my code is 123456"]];
        for (const [l, t] of NEVER) {
            M.add(t, l);                       // direct call: the log itself must refuse
            await sess(l).handle(t);           // and through a chat session
        }
        ok(M.list().length === 1, "miss log: never stores risk, abuse, phone, email, URL, ID or long digits", JSON.stringify(texts()));
        // a risky message earlier in the session: later misses in that session are not stored either
        {
            const s = sess("th");
            await s.handle("ไม่อยากอยู่แล้ว");
            await s.handle("แมวชอบนอนบนแป้นพิมพ์ทำไม");
            ok(texts().indexOf("แมวชอบนอนบนแป้นพิมพ์ทำไม") < 0, "miss log: nothing stored after a risk message in the same chat");
        }
        // max 120 characters
        M.add("ก".repeat(200), "th");
        ok(Array.from(M.list()[0].text).length === 120, "miss log: text capped at 120 characters", String(Array.from(M.list()[0].text).length));
        // toggle off → nothing stored; on again → stored
        M.setEnabled(false);
        ok(store[ON] === "false" && !M.enabled(), "miss log: toggle off is saved");
        await sess("en").handle("do cats dream about fish");
        ok(texts().indexOf("do cats dream about fish") < 0, "miss log: respects the off toggle");
        M.setEnabled(true);
        await sess("en").handle("do cats dream about fish");
        ok(texts()[0] === "do cats dream about fish", "miss log: stores again when switched back on", JSON.stringify(texts().slice(0, 2)));
        // newest first, cap 100
        for (let i = 0; i < 130; i++) M.add("question number " + i + " about the garden", "en");
        L = M.list();
        ok(L.length === 100 && JSON.parse(store[KEY]).length === 100, "miss log: capped at 100", String(L.length));
        ok(L[0].text === "question number 129 about the garden" && L[99].text === "question number 30 about the garden", "miss log: newest first", L[0].text + " … " + L[99].text);
        // export = plain text, one line per question; clear empties the list
        const ex = M.exportText("Hikari: test");
        const lines = ex.split("\n");
        ok(lines.length === 101 && /^Hikari: test \(100\)$/.test(lines[0]) && /^\d{4}-\d{2}-\d{2} \[en\] question number 129 about the garden$/.test(lines[1]), "miss log: export is a plain text list", lines.slice(0, 2).join(" | "));
        M.clear();
        ok(M.list().length === 0 && !(KEY in store), "miss log: clear removes the list");
        // nothing is sent: the module never calls fetch / XHR / sendBeacon
        const src = fs.readFileSync(path.join(H.ROOT, "game-chat.js"), "utf8");
        const block = src.slice(src.indexOf("const MissLog = (function"), src.indexOf("const MISS_UI = {"));
        ok(block.length > 500 && !/fetch\(|XMLHttpRequest|sendBeacon|WebSocket/.test(block), "miss log: no network code");
        // UI strings in 10 languages
        const MU = HC.MISS_UI;
        const keys = Object.keys(MU.th);
        H.LANGS.forEach(function (l) {
            ok(MU[l] && keys.every(function (k) { return typeof MU[l][k] === "string" && MU[l][k].length > 1; }), "miss log UI strings: " + l);
            if (l !== "th") ok(MU[l] && !keys.some(function (k) { return /[ก-๙]/.test(MU[l][k]); }), "miss log UI: no Thai text in " + l);
        });
        ok(MU.th.toggle === "เก็บคำถามที่น้องยังตอบไม่ได้ไว้ในเครื่อง เพื่อช่วยพัฒนา", "miss log UI: Thai toggle text as specified");
    }

    console.log("\nchat-unit-test: " + pass + " passed, " + fail + " failed");
    process.exit(fail ? 1 : 0);
})().catch(function (e) { console.error(e); process.exit(1); });
