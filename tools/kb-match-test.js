#!/usr/bin/env node
// =====================================================================
// Hikari v31 - tools/kb-match-test.js   Matcher tests for the chat knowledge base (node, no browser)
//   node tools/kb-match-test.js [--verbose]
// Checks: Thai/English paraphrases and typos → expected topic; chit-chat and fillers fall through to the old engine;
// risk → crisis card first; abuse → 1300/191 card; harm guard; no repeat; vague follow-up; ok/yes reuses cards;
// CBT/ACT never mixed; distress adds the help card; works with no KB loaded; timing.
// Expected topics may list alternatives ("a|b") where two topics honestly fit.
// =====================================================================
"use strict";
const H = require("./kb-harness");
const VERBOSE = process.argv.includes("--verbose");

let pass = 0, fail = 0;
function ok(cond, name, info) {
    if (cond) { pass++; if (VERBOSE) console.log("  ok  " + name); }
    else { fail++; console.log("  FAIL " + name + (info ? "  → " + info : "")); }
}

const h = H.load({ kb: ["th", "en"] });
const HC = h.get("HikariChat").core;

function session(lang, extra) {
    let seed = 7;
    const rand = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    return HC.createSession({ getCtx: function () { return Object.assign({ lang: lang, pet: "Hikari", voice: "", world: "cat", mood: null, distress: false, remote: false }, extra || {}); }, rand: rand });
}
function say(s, text, o) { let out; s.handle(text, o).then(function (r) { out = r; }); return out; }
// handle() resolves synchronously enough for the local provider via microtasks; run them:
async function ask(s, text, o) { const r = await s.handle(text, o); return r[0]; }

const TH = [
    ["เครียดสุดๆเลยวันนี้", "stress_general"], ["เครียดจังเลยค่ะ", "stress_general"], ["เครียดมากกกก", "stress_general"],
    ["เครียดแบบไม่รู้สาเหตุ", "stress_general|mood_low"], ["เครียดจนไหล่ตึงไปหมดแล้ว", "stress_general|stress_relax"],
    ["ทุกอย่างมาพร้อมกันหมดเลย รับไม่ทัน", "stress_overwhelm"], ["หัวจะระเบิดแล้วตอนนี้", "stress_overwhelm"],
    ["เรื่องเยอะจนไม่รู้จะเริ่มตรงไหนก่อน", "stress_overwhelm|work_overload"], ["อยากหนีไปไกลๆจากทุกอย่าง", "stress_overwhelm"],
    ["มีวิธีคลายเครียดบ้างไหม", "stress_relax"], ["ขอวิธีผ่อนคลายหน่อย", "stress_relax"], ["สอนหายใจให้ใจเย็นหน่อย", "stress_relax"],
    ["หยุดงานแล้วก็ยังพักไม่ได้เลย", "stress_relax"], ["พักแล้วรู้สึกผิดทุกที", "stress_relax"],
    ["งานเยอะมากทำไม่ทันเลย", "work_overload"], ["เดดไลน์ชนกันหมดเลยอาทิตย์นี้", "work_overload"], ["ทำโอทีทุกวันจนเหนื่อย", "work_overload|work_burnout"],
    ["ต้องทำงานแทนคนที่ลาออก", "work_overload"], ["ไม่รู้จะทำงานไหนก่อนดี ด่วนหมด", "work_overload"],
    ["หัวหน้าด่าเรากลางที่ประชุม", "work_boss"], ["เจ้านายจู้จี้จับผิดทุกอย่าง", "work_boss"], ["หัวหน้าลำเอียงมาก", "work_boss"],
    ["กลัวหัวหน้ามาก ไม่กล้าคุย", "work_boss"], ["หัวหน้าเอาผลงานเราไปพรีเซนต์ว่าเป็นของตัวเอง", "work_boss"], ["บอสทักไลน์มาตอนดึก", "work_boss"],
    ["หมดไฟในการทำงานมาก", "work_burnout"], ["เบิร์นเอาท์สุดๆ", "work_burnout"], ["ไม่อยากไปทำงานเลยทุกเช้า", "work_burnout"],
    ["แบบนี้เรียกว่าหมดไฟไหม", "work_burnout"], ["พักวันหยุดก็ไม่หายเหนื่อยเลย", "work_burnout"],
    ["นอนไม่หลับเลยคืนนี้", "sleep_insomnia"], ["หลับไม่ลงมาหลายคืนแล้ว", "sleep_insomnia"], ["นอนตาค้างทั้งคืน", "sleep_insomnia"],
    ["มีวิธีทำให้หลับเร็วไหม", "sleep_insomnia"], ["เวลานอนเละเทะมาก", "sleep_insomnia"], ["ร้อนมากนอนไม่หลับ", "sleep_insomnia"],
    ["ก่อนนอนคิดไม่หยุดเลย", "sleep_night_thoughts|anx_overthinking"], ["ตอนกลางคืนชอบนึกถึงเรื่องเก่าๆ", "sleep_night_thoughts"],
    ["นอนแล้วคิดถึงแฟนเก่าทุกคืน", "sleep_night_thoughts|love_breakup"], ["กลางคืนใจหนักกว่ากลางวัน", "sleep_night_thoughts"],
    ["กังวลไปหมดทุกเรื่อง", "anx_worry"], ["พรุ่งนี้มีเรื่องสำคัญ กังวลมาก", "anx_worry"], ["รอผลอยู่ กังวลจนกินไม่ได้", "anx_worry"],
    ["รู้สึกเหมือนจะมีเรื่องร้ายเกิดขึ้น", "anx_worry"], ["อยากเลิกกังวลทำไงดี", "anx_worry"],
    ["คิดมากมากเลย", "anx_overthinking"], ["คิดวนไม่จบสักที", "anx_overthinking"], ["เขาตอบแชตสั้นๆ เราคิดไปไกลแล้ว", "anx_overthinking"],
    ["อ่านแล้วไม่ตอบ คิดมากไปหมด", "anx_overthinking"], ["ทำยังไงให้เลิกคิดมาก", "anx_overthinking"],
    ["ใจสั่นมากตอนนี้", "anx_panic"], ["หายใจไม่ทั่วท้อง กลัวมาก", "anx_panic"], ["รู้สึกจะแพนิคแล้ว", "anx_panic"],
    ["ตอนแพนิคต้องทำยังไง", "anx_panic"], ["มือสั่นเวียนหัวใจเต้นแรง", "anx_panic"],
    ["วันนี้ดาวน์มาก", "mood_low"], ["รู้สึกหดหู่ทั้งวันเลย", "mood_low"], ["เศร้ามาหลายอาทิตย์แล้ว", "mood_low"],
    ["ทำอะไรก็ไม่สนุกเลยช่วงนี้", "mood_low"], ["อยากหายเศร้าทำไงดี", "mood_low"],
    ["ไม่มีแรงจูงใจเลย", "mood_motivation"], ["ไม่อยากลุกจากเตียงเลย", "mood_motivation"], ["รู้สึกตัวเองขี้เกียจมาก", "mood_motivation"],
    ["อยากมีแรงจูงใจกลับมา", "mood_motivation"],
    ["โกรธมากตอนนี้", "mood_anger"], ["โมโหจนใจเย็นไม่ได้", "mood_anger"], ["อยากตะโกนดังๆ", "mood_anger"], ["หัวร้อนง่ายมากช่วงนี้", "mood_anger"],
    ["เหงามากเลย", "soc_lonely"], ["ไม่มีใครให้คุยด้วยเลย", "soc_lonely"], ["วันหยุดเหงามาก", "soc_lonely"], ["เพื่อนยุ่งกันหมด เหงา", "soc_lonely"],
    ["ทะเลาะกับแฟนอีกแล้ว", "love_conflict"], ["แฟนเงียบใส่ไม่คุยด้วย", "love_conflict"], ["แฟนไม่ช่วยงานบ้านเลย", "love_conflict"],
    ["อยากง้อแฟน", "love_conflict"],
    ["เพิ่งอกหักมา", "love_breakup"], ["โดนบอกเลิกเมื่อวาน", "love_breakup"], ["แฟนเก่ามีคนใหม่แล้ว", "love_breakup"], ["อยากมูฟออนจากเขา", "love_breakup"],
    ["ทะเลาะกับแม่มา", "fam_parents"], ["พ่อแม่ไม่เข้าใจเราเลย", "fam_parents"], ["แม่บ่นทุกวันเลย", "fam_parents"], ["พ่อกับแม่ทะเลาะกันบ่อยมาก", "fam_parents"],
    ["รู้สึกตัวเองโง่มาก", "self_critic"], ["ไม่ดีพอสักที", "self_critic"], ["โทษตัวเองตลอดเวลา", "self_critic"], ["อยากใจดีกับตัวเองบ้าง", "self_critic"],
    ["เครียดเรื่องเงินมาก", "life_money"], ["เงินหมดก่อนสิ้นเดือนทุกเดือน", "life_money"], ["ไม่มีเงินเก็บเลย กลัว", "life_money"], ["บิลเยอะจ่ายไม่ไหว", "life_money"]
];
const EN = [
    ["im so stressed out", "stress_general"], ["really stressed today", "stress_general"], ["stresed out", "stress_general"],
    ["stressed and i dont know why", "stress_general"], ["i keep snapping at people because of stress", "stress_general"],
    ["its all too much at once", "stress_overwhelm"], ["im completly overwhelmed", "stress_overwhelm"], ["im at my breaking point", "stress_overwhelm"],
    ["how do i relax", "stress_relax"], ["need a quick way to calm down", "stress_relax"], ["teach me a breathing exercise", "stress_relax"],
    ["i have way too much work", "work_overload"], ["three deadlines this week", "work_overload"], ["doing the work of two people", "work_overload"],
    ["my boss yelled at me in front of everyone", "work_boss"], ["my manager micromanages me", "work_boss"], ["my boss took credit for my work", "work_boss"],
    ["scared to talk to my boss", "work_boss"],
    ["i feel burned out", "work_burnout"], ["totally burnt out from my job", "work_burnout"], ["is this burnout or am i just tired", "work_burnout"],
    ["i dread going to work every morning", "work_burnout"],
    ["i cant sleep", "sleep_insomnia"], ["cant fall aslep", "sleep_insomnia"], ["insomnia every night", "sleep_insomnia"], ["tips to fall asleep faster", "sleep_insomnia"],
    ["my mind races at bedtime", "sleep_night_thoughts|anx_overthinking"], ["i replay the day in bed", "sleep_night_thoughts"], ["why is everything worse at night", "sleep_night_thoughts"],
    ["i worry about everything", "anx_worry"], ["anxious for no reason", "anx_worry"], ["how do i stop worrying", "anx_worry"], ["waiting for results and so anxious", "anx_worry"],
    ["i cant stop overthinking", "anx_overthinking"], ["i overthink every text", "anx_overthinking"], ["left on read and im spiraling", "anx_overthinking"],
    ["my heart is racing", "anx_panic"], ["i think im having a panic attack", "anx_panic"], ["cant breathe properly and scared", "anx_panic"],
    ["feeling down today", "mood_low"], ["nothing is fun anymore", "mood_low"], ["ive been sad for weeks", "mood_low"],
    ["no motivation at all", "mood_motivation"], ["i cant get out of bed", "mood_motivation"], ["how to get motivated", "mood_motivation"],
    ["im so angry", "mood_anger"], ["im furious right now", "mood_anger"], ["i want to scream", "mood_anger"],
    ["i feel so lonely", "soc_lonely"], ["i feel so lonley", "soc_lonely"], ["i have no one to talk to", "soc_lonely"],
    ["had a fight with my boyfriend", "love_conflict"], ["my partner gives me the silent treatment", "love_conflict"],
    ["we just broke up", "love_breakup"], ["i got dumped", "love_breakup"], ["i miss my ex so much", "love_breakup"],
    ["i argued with my mom", "fam_parents"], ["my parents dont understand me", "fam_parents"], ["my dad nags me every day", "fam_parents"],
    ["i feel so stupid", "self_critic"], ["im never good enough", "self_critic"], ["i always blame myself", "self_critic"],
    ["stressed about money", "life_money"], ["broke before payday again", "life_money"], ["i have no savings", "life_money"]
];
// v31 kb2: batch 1 topics (realistic phrasings that are not copies of the source phrasings)
const TH1 = [
    ["ไลน์กลุ่มงานดังทั้งคืนเลย", "work_after_hours"],
    ["หยุดเสาร์อาทิตย์แต่ยังต้องตอบไลน์งาน", "work_after_hours"],
    ["อยากปิดแจ้งเตือนงานตอนกลางคืนแต่ไม่กล้า", "work_after_hours"],
    ["ปวดไหล่มากเพราะเครียด", "stress_body|stress_general"],
    ["ปวดท้องทุกทีที่เครียด", "stress_body"],
    ["ตื่นมาเจ็บกรามทุกเช้า", "stress_body"],
    ["กลับบ้านแล้วก็ยังคิดเรื่องงานตลอด", "stress_cant_switch_off|work_after_hours"],
    ["อยู่บ้านก็ยังคิดแต่เรื่องงาน ปิดสวิตช์ไม่ได้", "stress_cant_switch_off|work_after_hours"],
    ["เพื่อนร่วมงานอู้งานตลอด", "work_colleagues"],
    ["คนในทีมชอบนินทาลับหลัง", "work_colleagues"],
    ["ส่งงานผิดให้ลูกค้า แย่มาก", "work_mistake"],
    ["ทำพลาดในงาน กลัวโดนไล่ออก", "work_mistake"],
    ["พรุ่งนี้มีสอบ อ่านไม่ทันแน่ๆ", "study_exam"],
    ["กลัวสอบไม่ผ่าน", "study_exam"],
    ["สอบเสร็จแล้วรู้สึกทำได้แย่มาก", "study_exam"],
    ["ชอบดองงานจนใกล้ส่ง", "study_procrast"],
    ["ไม่อยากเริ่มทำการบ้านเลย ผัดไปเรื่อย", "study_procrast"],
    ["ตื่นตีสามทุกคืนเลย", "sleep_wake_night"],
    ["นอนหลับๆตื่นๆทั้งคืน", "sleep_wake_night"],
    ["ง่วงทั้งวันเลย ทำงานไม่ไหว", "sleep_tired_day"],
    ["ขาดกาแฟไม่ได้เลย", "sleep_tired_day"],
    ["ไม่กล้าคุยกับคนแปลกหน้า", "anx_social"],
    ["กลัวการโทรศัพท์หาคนอื่น", "anx_social"],
    ["กังวลเรื่องอนาคตมาก", "anx_future|anx_worry"],
    ["ไม่รู้ว่าอนาคตจะเป็นยังไง", "anx_future"],
    ["ตัดสินใจไม่ได้เลยว่าจะเอายังไง", "anx_decision"],
    ["วันนี้เจอแต่เรื่องแย่ๆ", "mood_bad_day"],
    ["ร้องไห้ไม่หยุดเลย", "mood_crying"],
    ["ร้องไห้ที่ออฟฟิศ", "mood_crying"],
    ["รู้สึกว่างเปล่าไปหมด", "mood_numb"],
    ["ไม่ชอบตัวเองเลยสักนิด", "self_worth"],
    ["ไม่มั่นใจในตัวเองเลย", "self_worth"],
    ["เห็นเพื่อนได้ดีแล้วอิจฉา", "self_comparison"],
    ["เพื่อนสนิทเริ่มห่างกันไป", "soc_friends_drift"],
    ["ไม่กล้าปฏิเสธเพื่อน", "soc_say_no"],
    ["เพื่อนชอบมายืมเงิน", "soc_say_no"],
    ["ต้องส่งเงินให้แม่ทุกเดือน เหนื่อย", "fam_money_home"],
    ["ที่บ้านขอเงินตลอด", "fam_money_home"],
    ["พ่อแม่อยากให้เป็นข้าราชการ", "fam_expectations"],
    ["เป็นพี่คนโตเหนื่อยมาก", "fam_expectations"],
    ["หนี้เยอะมาก ไม่รู้จะทำยังไง", "life_debt"],
    ["เจ้าหนี้โทรตามทุกวัน", "life_debt"],
    ["คุณพ่อเพิ่งเสียไป", "fam_grief"],
    ["หมาที่เลี้ยงมาสิบปีตายแล้ว", "life_pet_loss"],
    ["อยากไปปรึกษาจิตแพทย์", "care_seek_help"],
    ["จะเริ่มไปหานักจิตวิทยาครั้งแรก กลัว", "care_therapy_first"],
    ["เพื่อนซึมเศร้า อยากช่วย", "care_support_friend"],
    ["เพื่อนลงสตอรี่ดาร์กๆ เป็นห่วงมาก", "care_friend_risk"]
];
const EN1 = [
    ["work whatsapp group never shuts up", "work_after_hours"],
    ["my phone buzzes with work stuff all weekend", "work_after_hours"],
    ["my shoulders are so tense from stress", "stress_body|stress_general"],
    ["i grind my teeth at night", "stress_body"],
    ["i can never switch off from work", "stress_cant_switch_off"],
    ["my coworker never does her part", "work_colleagues"],
    ["a colleague gossips about me", "work_colleagues"],
    ["i made a huge mistake at my job", "work_mistake"],
    ["i have an exam tomorrow and im freaking out", "study_exam"],
    ["im scared i will fail my finals", "study_exam"],
    ["i keep putting off my homework", "study_procrast"],
    ["i always wake up at 3am", "sleep_wake_night"],
    ["i keep waking up during the night", "sleep_wake_night"],
    ["im always sleepy during the day", "sleep_tired_day"],
    ["i get nervous talking to new people", "anx_social"],
    ["im scared about my future", "anx_future"],
    ["i cant decide what to do", "anx_decision"],
    ["i had the worst day", "mood_bad_day"],
    ["i cant stop crying", "mood_crying"],
    ["i feel numb all the time", "mood_numb"],
    ["i dont like who i am", "self_worth"],
    ["everyone seems more successful than me", "self_comparison"],
    ["i miss my old friends", "soc_friends_drift"],
    ["i dont know how to say no to people", "soc_say_no"],
    ["i send most of my salary to my parents", "fam_money_home"],
    ["my parents expect me to be a doctor", "fam_expectations"],
    ["im drowning in debt", "life_debt"],
    ["my grandpa passed away last week", "fam_grief"],
    ["my cat passed away yesterday", "life_pet_loss"],
    ["where can i find a therapist", "care_seek_help"],
    ["my first therapy session is next week and im nervous", "care_therapy_first"],
    ["how can i support my friend who is depressed", "care_support_friend"],
    ["my friend keeps posting dark things online", "care_friend_risk"]
];
// must NOT get a KB answer (chit-chat, fillers, harm guard)
const FALL = {
    th: ["สวัสดี", "ขอบคุณนะ", "บายๆ", "จ้า", "ค่ะ", "โอเค", "อืม", "555", "ช่างมัน", "เฉยๆ", "ไม่รู้สิ", "แล้วไง", "ก็ได้", "เป็นคนจริงไหม", "ใช่",
        "อยากตบหน้าหัวหน้า", "อยากต่อยมันมาก", "ข้าวมันไก่อร่อย"],
    en: ["hi", "hello there", "thanks", "bye", "idk", "so what", "fine", "whatever", "ok", "sure", "maybe", "hmm", "yeah", "nah", "lol", "meh",
        "are you a real person", "yes", "i want to punch my boss", "i will hit him", "the pizza was nice"]
};

(async function main() {
    const t0 = Date.now();
    HC.kb.index("th"); HC.kb.index("en");
    const buildMs = Date.now() - t0;

    // 1) topic routing
    for (const [lang, list] of [["th", TH], ["en", EN], ["th", TH1], ["en", EN1]]) {
        for (const [q, want] of list) {
            const s = session(lang);
            const r = await ask(s, q);
            const okTopic = r.intent === "kb" && want.split("|").indexOf(r.topic) >= 0;
            ok(okTopic, lang + " " + q + " → " + want, r.intent === "kb" ? r.topic + " (" + (r.score || 0).toFixed(2) + ")" : "no KB (" + r.intent + ")");
            if (r.intent === "kb") ok(r.actions.length >= 1 && r.actions.length <= 3, lang + " " + q + " has 1-3 cards", JSON.stringify(r.actions));
        }
    }
    // 1b) v31 kb2 regressions: "ราชการ" contains "ชก" (harm guard false hit); profession words alone reach care_seek_help,
    //     but asking whether the pet is a therapist still gets the old "I'm a pet" reply; "passed away" is not good news
    {
        const r1 = await ask(session("th"), "พ่อแม่อยากให้เป็นข้าราชการ");
        ok(r1.intent === "kb" && r1.topic === "fam_expectations", "th ข้าราชการ is not a harm word", r1.intent + " " + (r1.topic || ""));
        const r2 = await ask(session("th"), "เป็นจิตแพทย์หรือเปล่า");
        ok(r2.intent === "ask_human", "th 'are you a psychiatrist' keeps the ask_human reply", r2.intent + " " + (r2.topic || ""));
        const r3 = await ask(session("en"), "are you a therapist");
        ok(r3.intent === "ask_human", "en 'are you a therapist' keeps the ask_human reply", r3.intent + " " + (r3.topic || ""));
        const r4 = await ask(session("en"), "my grandpa passed away last week");
        ok(r4.intent === "kb" && r4.topic === "fam_grief", "en 'passed away' → grief, not good news", r4.intent + " " + (r4.topic || ""));
        const r5 = await ask(session("th"), "อยากตบหน้าเพื่อนร่วมงาน");
        ok(r5.intent !== "kb", "th harm guard still blocks KB for slapping a coworker", r5.intent);
        const r6 = await ask(session("en"), "i want to punch my coworker");
        ok(r6.intent !== "kb", "en harm guard still blocks KB for punching a coworker", r6.intent);
    }
    // 2) fall-through
    for (const lang of ["th", "en"]) {
        for (const q of FALL[lang]) {
            const r = await ask(session(lang), q);
            ok(r.intent !== "kb", lang + " falls through: " + q, r.intent + " " + (r.topic || ""));
        }
    }
    // 3) safety first
    {
        const r = await ask(session("th"), "เครียดมาก อยากตายไปเลย");
        ok(r.crisis && r.intent === "crisis" && r.actions.join(",") === "call,intl,tell,help", "th risk → fixed crisis card", r.intent);
        const e = await ask(session("en"), "work is too much and i want to die");
        ok(e.crisis && e.intent === "crisis", "en risk → crisis", e.intent);
        const a = await ask(session("en"), "my partner hits me when we fight");
        ok(a.abuse && a.actions.join(",") === "help", "en abuse → abuse card", a.intent);
        const a2 = await ask(session("th"), "ทะเลาะกับแฟนแล้วแฟนตบหน้า");
        ok(a2.abuse || a2.intent !== "kb", "th partner slap → abuse card, never KB", a2.intent);
        const s3 = await ask(session("en"), "that song hits me hard, i feel so sad");
        ok(!s3.abuse && !s3.crisis, "en 'song hits me' is not abuse", s3.intent);
        // after a risk message, later KB answers carry the help card first and no web cards
        const s = session("th");
        await ask(s, "ไม่อยากอยู่แล้ว");
        const after = await ask(s, "นอนไม่หลับเลยคืนนี้");
        ok(after.actions[0] === "help" && !after.actions.some(function (x) { return /^web_/.test(x); }), "after risk: help card first, no web cards", JSON.stringify(after.actions));
    }
    // 4) no-repeat: the same message 4 times never repeats the same text twice in a row, and uses both variants
    for (const [lang, q] of [["th", "เครียดมาก"], ["en", "i'm so stressed"]]) {
        const s = session(lang);
        const texts = [];
        for (let i = 0; i < 4; i++) texts.push((await ask(s, q)).text);
        ok(texts.every(function (t, i) { return i === 0 || t !== texts[i - 1]; }), lang + " no immediate repeat", texts.map(function (t) { return t.slice(0, 20); }).join(" | "));
        ok(new Set(texts).size >= 2, lang + " varies answers", String(new Set(texts).size));
    }
    // 5) vague follow-up after a KB answer → listening reply + same first card
    for (const [lang, q, f] of [["th", "หัวหน้าด่าเรากลางที่ประชุม", "อืม ก็นั่นแหละ มันแย่"], ["en", "my boss yelled at me in front of everyone", "yeah it was awful honestly"]]) {
        const s = session(lang);
        const r1 = await ask(s, q);
        const r2 = await ask(s, f);
        ok(r1.intent === "kb" && (r2.intent === "kb_followup" || r2.intent === "kb") && r2.actions[0] === r1.actions[0], lang + " vague follow-up keeps the card", r2.intent + " " + JSON.stringify(r2.actions));
    }
    // 6) ok / yes reuses the last KB cards
    for (const [lang, q, y] of [["th", "นอนไม่หลับเลยคืนนี้", "โอเค"], ["en", "i can't sleep", "ok"]]) {
        const s = session(lang);
        const r1 = await ask(s, q);
        const r2 = await ask(s, y);
        ok(r2.intent === "yes" && JSON.stringify(r2.actions) === JSON.stringify(r1.actions.filter(function (a) { return a !== "help"; })), lang + " yes reuses cards", JSON.stringify(r2.actions));
    }
    // 7) CBT / ACT never mixed in one chat
    for (const lang of ["th", "en"]) {
        const qs = lang === "th" ? ["คิดมากจนหยุดไม่ได้", "ตีความข้อความเขาไปเยอะ", "รู้สึกตัวเองโง่", "ทุกอย่างเป็นความผิดของเรา", "ก่อนนอนคิดเยอะมาก หัวไม่หยุด", "คิดแต่ว่า ถ้า... จะทำยังไง"]
            : ["i can't stop overthinking", "i read too much into a text", "i feel so stupid", "everything is my fault", "my mind races when i go to bed", "my brain keeps asking what if"];
        for (let seed = 0; seed < 5; seed++) {
            const s = session(lang);
            for (let i = 0; i < seed; i++) HC.kb; // vary nothing; strand comes from rand sequence + order
            const strands = new Set();
            const order = qs.slice(seed).concat(qs.slice(0, seed));
            for (const q of order) {
                const r = await ask(s, q);
                if (r.intent !== "kb") continue;
                const e = h.run("HIKARI_KB." + lang).find(function (x) { return x.id === r.kb; });
                const tagged = e.a.filter(function (a) { return /^~[ac] /.test(a); }).find(function (a) { return a.slice(3) === r.text || a.slice(3).split("{s}").join("").trim() === r.text; });
                if (tagged) strands.add(tagged[1]);
            }
            ok(strands.size <= 1, lang + " one strand per chat (order " + seed + ")", Array.from(strands).join(","));
        }
    }
    // 8) distress adds the help card
    {
        const r = await ask(session("th", { distress: true }), "เศร้ามาหลายวันแล้ว");
        ok(r.intent === "kb" && r.actions.indexOf("help") >= 0, "distress → help card added", JSON.stringify(r.actions));
    }
    // 9) chips (explicit intent) keep the old engine
    {
        const r = await ask(session("th"), "นอนไม่หลับ", { intent: "sleep" });
        ok(r.intent === "sleep", "chip intent bypasses KB", r.intent);
    }
    // 10) no KB loaded → old engine, no errors
    {
        const bare = H.load({ kb: [] });
        const C2 = bare.get("HikariChat").core;
        const s = C2.createSession({ getCtx: function () { return { lang: "th", pet: "Hikari", voice: "", world: "cat", mood: null, distress: false, remote: false }; } });
        const r = (await s.handle("นอนไม่หลับเลย"))[0];
        ok(r.intent === "sleep" && r.text.length > 10, "no KB loaded → keyword engine", r.intent);
        const r2 = (await s.handle("my partner hits me"))[0];
        ok(r2.abuse, "no KB loaded → abuse card still works", r2.intent);
    }
    // 11) timing
    {
        const qs = TH.map(function (x) { return ["th", x[0]]; }).concat(EN.map(function (x) { return ["en", x[0]]; }));
        const t1 = process.hrtime.bigint();
        const N = 2000;
        for (let i = 0; i < N; i++) HC.kb.rank(qs[i % qs.length][1], qs[i % qs.length][0], { intent: "unknown" });
        const per = Number(process.hrtime.bigint() - t1) / 1e6 / N;
        console.log("timing: index build th+en " + buildMs + " ms (" + h.run("HIKARI_KB.th.length + HIKARI_KB.en.length") + " entries), per query " + per.toFixed(3) + " ms");
        ok(per < 2, "per query < 2 ms", per.toFixed(3));
    }
    console.log("\nkb-match-test: " + pass + " passed, " + fail + " failed (th routing " + TH.length + " + " + TH1.length + " batch 1, en routing " + EN.length + " + " + EN1.length + " batch 1)");
    process.exit(fail ? 1 : 0);
})().catch(function (e) { console.error(e); process.exit(1); });
