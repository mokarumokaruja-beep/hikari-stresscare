#!/usr/bin/env node
// =====================================================================
// Hikari v31 - tools/chat-unit-test.js   Unit tests for the pet chat (game-chat.js + safety.js + chat-content.js)
//   node tools/chat-unit-test.js [--verbose]
// Reconstructed in v31 (no earlier copy survived). Covers: safety routing in 10 languages (risk → the fixed
// CHAT_CRISIS text with only the help cards, nothing stored), "just kidding" keeps help, abuse card, intent detection
// samples, no-repeat of replies, CHAT tables complete in 10 languages, CSS files untouched since v30.
// =====================================================================
"use strict";
const H = require("./kb-harness");
const { execSync } = require("child_process");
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
    // 7) CSS untouched since v30 (b84aee6)
    try {
        const diff = execSync("git diff --name-only b84aee6 -- '*.css'", { cwd: H.ROOT }).toString().trim();
        ok(diff === "", "CSS files unchanged since v30", diff);
    } catch (e) { ok(false, "git diff for CSS", e.message); }

    console.log("\nchat-unit-test: " + pass + " passed, " + fail + " failed");
    process.exit(fail ? 1 : 0);
})().catch(function (e) { console.error(e); process.exit(1); });
