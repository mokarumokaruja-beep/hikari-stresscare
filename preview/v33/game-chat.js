// =====================================================================
// Hikari - game-chat.js (v28)  "คุยกับน้อง" แชตกับสัตว์เลี้ยง
// โหลดหลัง config.js, safety.js, game-data.js, chat-content.js (เริ่มทำงานตอน DOMContentLoaded หลัง game.js)
//
// หลักการ (wellness-game-design 7 ข้อ):
//   1) ไม่ใช่การบำบัด: น้องเป็นเพื่อนสัตว์เลี้ยง บอกตรง ๆ ว่าไม่ใช่คน/นักบำบัด ไม่วินิจฉัย ไม่อ้างว่ารักษา
//   2) ความปลอดภัยฟรีและมาก่อน: ทุกข้อความผ่าน HikariSafety.hasRiskText ก่อนอย่างอื่น → ข้อความตายตัว (CHAT_CRISIS)
//      + โทร 1323/1669 + สายด่วนทั่วโลก + บอกคนที่ไว้ใจ + หน้าต่างช่วยเหลือ ไม่มีเสียงน้อง ไม่มีการ์ดอื่น ไม่ส่ง AI
//   3) ไม่กล่าวหาว่าโกหก · บอก "ล้อเล่น" ภายหลัง = ไม่ถอนการ์ดช่วยเหลือ (กฎไม่สมมาตร)
//   4) ไม่ทำให้รู้สึกผิด ไม่ขายของในแชตเลย · คุยครบ 15 ข้อความ น้องชวนพักหรือคุยกับคนจริง (ไม่สร้างการพึ่งพา)
//   5) PDPA: ข้อความอยู่ในหน่วยความจำ · เก็บในเครื่องเฉพาะเมื่อผู้ใช้เปิด "จำ 30 ข้อความ" (hikariChat_<ผู้ใช้>)
//      ข้อความที่เสี่ยงและข้อความวิกฤตไม่ถูกเก็บ · LocalProvider ไม่ส่งอะไรออกจากเครื่อง
//   6) พร้อมต่อ AI: ChatProvider = { name, reply(history, context) → Promise<{text, actions[]}> }
//      LocalProvider (ค่าเริ่มต้น) · RemoteProvider ใช้ได้เมื่อ config.js มี CHAT_ENDPOINT และผู้ใช้เปิดเอง
//      (ตรวจความเสี่ยงก่อนส่งและตรวจคำตอบที่ได้กลับมา · ส่งแค่ภาษา ชื่อน้อง ข้อความล่าสุด ≤ 10 ไม่มีชื่อผู้ใช้ · 8 วินาทีไม่ตอบ = ใช้ Local)
//   7) v31 kb2: คำถามที่ KB ยังตอบไม่ได้ → เก็บในเครื่อง (hikariChatMisses, ≤ 100, ไม่มีเวลา ไม่มีข้อความเสี่ยง/ข้อมูลส่วนตัว)
//      ปิดได้ในแชต · ไม่ส่งออกเอง ผู้ใช้กดแชร์เอง · ดู MissLog และ docs/CHAT-KB.md หัวข้อ 8
// =====================================================================

const HikariChat = (function () {
    "use strict";
    const MAX_IN = 300;          // ตัวอักษรต่อข้อความ
    const KEEP_MAX = 30;         // เก็บในเครื่องได้สูงสุด
    const NUDGE_EVERY = 15;      // คุยครบกี่ข้อความแล้วชวนพัก/คุยกับคนจริง
    const REMOTE_MAX = 10;       // ข้อความล่าสุดที่ส่งให้ AI
    const REMOTE_TIMEOUT = 8000;
    const SPACELESS = { th: true, zh: true, ja: true };   // ภาษาที่ไม่เว้นวรรคระหว่างคำ: เทียบแบบสตริงย่อย
    // คำปฏิเสธที่อยู่ "หน้า" คำ (เช่น not stressed / ไม่เครียด) → ไม่นับเรื่องนั้น (ใช้เฉพาะเรื่องความรู้สึก)
    const NEG_BEFORE = {
        en: ["not", "no", "never", "t", "dont", "nothing"], es: ["no", "nunca", "ni"], fr: ["pas", "ne", "n", "jamais", "plus"],
        pt: ["nao", "nunca", "nem"], ru: ["не", "ни", "нет"], ar: ["مش", "مو", "ما", "لا", "ليس", "لست", "مب"], hi: ["न", "ना"]
    };
    const NEG_AFTER = { hi: ["नहीं", "नही", "nahi", "nahin"] };
    const NEGATABLE = { mood_good: 1, mood_sad: 1, mood_anxious: 1, stressed: 1, burnout_tired: 1, lonely: 1, anger: 1, bored: 1, good_news: 1 };
    // ลำดับความสำคัญเมื่อคะแนนเท่ากัน (บนสุด = เฉพาะเจาะจงที่สุด)
    const PRIORITY = ["self_criticism", "overthinking", "procrastination", "burnout_tired", "sleep", "lonely", "anger", "relationship",
        "mood_anxious", "mood_sad", "good_news", "gratitude", "stressed_work", "stressed", "bored", "vent", "ask_break", "ask_mission", "mood_good"];
    // เรื่องทักทาย/สั้น ๆ: ชนะเฉพาะเมื่อไม่มีเรื่องอื่น หรือคำยาวกว่าชัดเจน (เช่น "ไปนอนแล้ว ฝันดี" = บาย ไม่ใช่เรื่องนอนไม่หลับ)
    const SOCIAL = ["mood_meh", "ask_pet", "greeting", "thanks", "bye", "yes", "no", "kidding"];
    const SHORT_ONLY = { yes: true, no: true };          // ใช้เมื่อทั้งข้อความสั้น ๆ เท่านั้น
    const DISTRESS_HELP = { mood_sad: 1, mood_anxious: 1, stressed: 1, burnout_tired: 1, lonely: 1, self_criticism: 1 };
    const TOPICS = (typeof CHAT_TOPICS !== "undefined") ? CHAT_TOPICS : [];

    // ---------- ทำข้อความให้อยู่รูปเดียวกัน (ทั้งข้อความผู้ใช้และรายการคำ) ----------
    const T2S = {
        "難": "难", "過": "过", "傷": "伤", "壓": "压", "開": "开", "謝": "谢", "著": "着", "獨": "独", "慮": "虑", "擔": "担", "憤": "愤",
        "氣": "气", "煩": "烦", "見": "见", "嗎": "吗", "麼": "么", "會": "会", "們": "们", "個": "个", "說": "说", "話": "话", "覺": "觉",
        "憂": "忧", "鬱": "郁", "緊": "紧", "張": "张", "鬆": "松", "誰": "谁", "愛": "爱", "媽": "妈", "項": "项", "闆": "板", "導": "导",
        "議": "议", "職": "职", "錯": "错", "敗": "败", "對": "对", "歡": "欢", "樂": "乐", "興": "兴", "輕": "轻", "無": "无", "變": "变",
        "夠": "够", "討": "讨", "厭": "厌", "經": "经", "業": "业", "獎": "奖", "進": "进", "實": "实", "現": "现", "頭": "头", "潰": "溃",
        "夢": "梦", "惡": "恶", "機": "机", "醫": "医", "師": "师", "諮": "咨", "詢": "询", "療": "疗", "傾": "倾", "訴": "诉", "務": "务",
        "薦": "荐", "該": "该", "試": "试", "來": "来", "認": "认", "時": "时", "間": "间", "沒": "没", "賴": "赖", "懶": "懒", "勁": "劲",
        "於": "于", "家": "家", "爸": "爸", "婆": "婆", "鬧": "闹", "吵": "吵", "隨": "随", "幫": "帮", "這": "这", "裡": "里", "麗": "丽"
    };
    const T2S_RE = new RegExp("[" + Object.keys(T2S).join("") + "]", "g");
    function base(text) {
        let s = String(text == null ? "" : text);
        try { s = s.normalize("NFKC"); } catch (e) { /* เบราว์เซอร์เก่า */ }
        s = s.toLowerCase().replace(/[​-‏⁠﻿­]/g, "").replace(/ํา/g, "ำ");
        try {
            // ตัดเครื่องหมายละติน (é ñ ã) / อาหรับ / นุกตาเทวนาครี · รัสเซีย й→и ё→е ได้จากขั้นนี้ด้วย
            s = s.normalize("NFD").replace(/[̀-ًͯ-ٰٟۖ-़ۭ]/g, "").normalize("NFC");
        } catch (e) { /* เบราว์เซอร์เก่า */ }
        return s.replace(/ـ/g, "")
            .replace(/[آأإٱ]/g, "ا").replace(/[ىی]/g, "ي").replace(/ة/g, "ه")
            .replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ک/g, "ك")
            .replace(/ँ/g, "ं").replace(/ё/g, "е").replace(/й/g, "и")
            .replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); })
            .replace(T2S_RE, function (c) { return T2S[c]; })
            .replace(/[ๆฯ]/g, " ")                 // ๆ ฯ
            .replace(/(.)\1+/g, "$1");                       // ตัวซ้ำติดกัน (เครียดดดด / soooo)
    }
    let NONWORD;
    try { NONWORD = new RegExp("[^\\p{L}\\p{M}\\p{N}]+", "gu"); } catch (e) { NONWORD = /[\s.,!?;:'"`’‘“”()\[\]{}\-_~*+=\/\\|<>@#$%^&…。、！？¿¡«»„–—·•「」『』【】〜～・،؛؟।]+/g; }
    function forms(text) {
        const b = base(text);
        const spaced = b.replace(NONWORD, " ").replace(/\s+/g, " ").trim();
        return { spaced: spaced, padded: " " + spaced + " ", tight: spaced.replace(/ /g, "") };
    }

    // ---------- เดาเรื่อง (intent) จากคำในรายการ ----------
    const compiled = {};
    function compile(lang) {
        if (compiled[lang]) return compiled[lang];
        const table = (typeof CHAT_KEYS !== "undefined" && CHAT_KEYS[lang]) || {};
        const tight = !!SPACELESS[lang];
        const out = [];
        Object.keys(table).forEach(function (intent) {
            (table[intent] || []).forEach(function (raw) {
                const prefix = /\*$/.test(raw);
                const f = forms(String(raw).replace(/\*$/, ""));
                const k = tight ? f.tight : f.spaced;
                if (!k) return;
                out.push({ intent: intent, k: k, prefix: prefix, tight: tight, lang: lang });
            });
        });
        compiled[lang] = out;
        return out;
    }
    function negatedSpaced(f, at, end, lang) {
        const before = f.padded.slice(0, at).trim().split(" ").slice(-2);
        const nb = NEG_BEFORE[lang] || [];
        if (before.some(function (w) { return nb.indexOf(w) >= 0; })) return true;
        const na = NEG_AFTER[lang] || [];
        const after = f.padded.slice(end).trim().split(" ")[0];
        return na.indexOf(after) >= 0;
    }
    function negatedTight(s, at, end, lang) {
        const pre = s.slice(Math.max(0, at - 6), at), post = s.slice(end, end + 4);
        if (lang === "th") return /ไม่(ได้|ค่อย)?$/.test(pre);
        if (lang === "zh") return /(不|没有?|别)$/.test(pre);
        if (lang === "ja") return /^(じゃない|ではない|ない|なく|ません)/.test(post);
        return false;
    }
    // v31 kb es: English keys that are everyday words in another language ("yo" = I in Spanish, not a greeting)
    const EN_FALSE_FRIENDS = { es: { yo: 1 } };
    function detect(text, lang) {
        // v31 kb3: Hinglish "hi" means "just/only" ("mann hi nahi karta"); only a message-initial "hi" is the English greeting
        const f = forms(lang === "hi" ? String(text == null ? "" : text).replace(/(\S\s+)hi(?=\s|$)/gi, "$1") : text);
        if (!f.tight) return { intent: "unknown", score: 0 };
        const langs = [lang];
        if (lang !== "en") langs.push("en");             // พิมพ์อังกฤษปนได้เสมอ
        const hits = {};
        langs.forEach(function (lg) {
            compile(lg).forEach(function (e) {
                if (lg === "en" && lang !== "en" && EN_FALSE_FRIENDS[lang] && EN_FALSE_FRIENDS[lang][e.k]) return;
                if (SHORT_ONLY[e.intent]) {
                    // ใช่/ไม่: ทั้งข้อความต้องสั้นและขึ้นต้นด้วยคำนั้น
                    const whole = e.tight ? f.tight : f.spaced;
                    const ok = whole.indexOf(e.k) === 0 && whole.length <= e.k.length + 6 &&
                        (e.tight || whole.length === e.k.length || whole.charAt(e.k.length) === " ");
                    if (ok) add(hits, e.intent, e.k.length, e.k);
                    return;
                }
                if (e.tight) {
                    let at = f.tight.indexOf(e.k);
                    while (at !== -1) {
                        if (!(NEGATABLE[e.intent] && negatedTight(f.tight, at, at + e.k.length, lg))) { add(hits, e.intent, e.k.length, e.k); break; }
                        at = f.tight.indexOf(e.k, at + 1);
                    }
                } else {
                    let at = f.padded.indexOf(" " + e.k);
                    while (at !== -1) {
                        const end = at + 1 + e.k.length;
                        const boundary = e.prefix || f.padded.charAt(end) === " ";
                        if (boundary && !(NEGATABLE[e.intent] && negatedSpaced(f, at, end, lg))) { add(hits, e.intent, e.k.length, e.k); break; }
                        at = f.padded.indexOf(" " + e.k, at + 1);
                    }
                }
            });
        });
        if (hits.ask_human) return { intent: "ask_human", score: hits.ask_human.len, hits: hits };
        function best(list) {
            let b = null;
            list.forEach(function (intent) {
                const h = hits[intent];
                if (!h) return;
                const score = h.len + 2 * (h.keys.length - 1);
                const pr = PRIORITY.indexOf(intent) >= 0 ? PRIORITY.indexOf(intent) : 50 + SOCIAL.indexOf(intent);
                if (!b || score > b.score || (score === b.score && pr < b.pr)) b = { intent: intent, score: score, pr: pr };
            });
            return b;
        }
        const content = best(PRIORITY), social = best(SOCIAL);
        if (content && (!social || social.score < content.score + 3)) return { intent: content.intent, score: content.score, hits: hits };
        if (social) return { intent: social.intent, score: social.score, hits: hits };
        return { intent: "unknown", score: 0, hits: hits };
    }
    function add(hits, intent, len, k) {
        const h = hits[intent] || (hits[intent] = { len: 0, keys: [] });
        if (h.keys.indexOf(k) < 0) h.keys.push(k);
        if (len > h.len) h.len = len;
    }

    // คำตอบจาก AI: ห้ามพูดถึงการทำร้ายตนเอง/ฆ่าตัวตายเอง (เรื่องนี้ใช้ข้อความตายตัวเท่านั้น) · รวมรูปบุรุษที่ 2 ที่ safety.js ไม่ได้ตรวจ
    const REPLY_BLOCK = /suicid|kill (your|him|her)sel|end (your|ur) life|hurt yourself|self[ -]?harm|overdose|ฆ่าตัว|ทำร้ายตัวเอง|ปลิดชีพ|自杀|自殺|自残|自傷|死にたい|आत्महत्या|suicidio|suicide|suicídio|суицид|самоубий|انتحار/i;
    function isRiskReply(text) { return isRisk(text) || REPLY_BLOCK.test(String(text || "")); }
    function isAbuse(text) {
        try { return typeof HikariSafety !== "undefined" && HikariSafety.hasAbuseText && HikariSafety.hasAbuseText(String(text || "")); } catch (e) { return false; }
    }
    function isRisk(text) {
        try { return typeof HikariSafety !== "undefined" && HikariSafety.hasRiskText(String(text || "")); } catch (e) { return false; }
    }
    function cleanInput(text) {
        return String(text == null ? "" : text).replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").replace(/\s+/g, " ").trim().slice(0, MAX_IN);
    }

    // =================================================================
    // v31 kb: คลังคำถาม-คำตอบ (chat-kb/<lang>.js → window.HIKARI_KB[lang]) · ดู docs/CHAT-KB.md
    //   ลำดับต่อข้อความ: เสี่ยง → การ์ดวิกฤต · ถูกทำร้าย → การ์ด 1300/191 (createSession) · ทักทาย/ขอบคุณ/บาย/ถามว่าเป็นคนไหม/
    //   ใช่/ไม่/ล้อเล่น → ระบบเดิม · KB · ระบบคำสำคัญเดิม (fallback)
    //   คะแนน = 0.5 × ความคล้าย (Dice ถ่วง IDF) + 0.5 × ส่วนของข้อความผู้ใช้ที่ครอบคลุม · +0.12 ถ้า intent เดิมชี้หมวดเดียวกัน
    //   +0.04 ถ้าเป็นหัวข้อเดียวกับคำตอบ KB ก่อนหน้า · ผ่านเกณฑ์ 0.40 (0.32 ถ้า intent ตรง · 0.70 ถ้า intent เป็นเรื่องบวก)
    // =================================================================
    const KB = (function () {
        const MIN = 0.40, MIN_AGREE = 0.32, MIN_POSITIVE = 0.70, AGREE_BONUS = 0.12, PREV_BONUS = 0.04, KEY_BONUS = 0.10, KEY_MISS = 0.10;
        const POSITIVE = { mood_good: 1, good_news: 1, gratitude: 1 };
        const CJK = { zh: true, ja: true };
        const G_WEIGHT = 0.35;          // น้ำหนัก char-trigram เทียบกับคำเต็ม (ภาษาที่เว้นวรรค)
        // คำเติม/ลงท้ายภาษาไทยที่ตัดก่อนแบ่งชิ้น (เลือกเฉพาะคำที่ไม่ใช่ส่วนของคำอื่นบ่อย ๆ)
        const TH_DROP = ["ครับ", "ค่ะ", "ค้าบ", "จ้า", "จังเลย", "เลย", "มากๆ", "มาก", "รู้สึก", "หน่อย", "ตอนนี้", "ช่วงนี้", "จัง", "ไปหมด", "แล้ว"];
        const cfg = { topicW: 0.2, th2: 0.5, th4: 0, keyMiss: KEY_MISS };    // น้ำหนักความครอบคลุมระดับหัวข้อ (รวมทุกประโยคของหัวข้อ)
        const STOP = {
            en: "i me my im ive id a an the to and or but is am are was were be been being so really just of in on at for it its this that with about do does did dont have has had very too all what how why can could would should you your we our they them he she his her him there here then than if when out up get got some any one thing things feel feeling felt lot lots much also again still even now today right keep keeps".split(" "),
            es: "yo me mi mis el la los las un una y o pero es soy estoy esta de del en con por para que lo muy mas ya".split(" "),
            fr: "je me moi mon ma mes le la les un une et ou mais est suis de du des en avec pour que qui tres ne pas".split(" "),
            pt: "eu me meu minha o a os as um uma e ou mas e sou estou de do da em com por para que muito ja".split(" "),
            ru: "я меня мне мой моя и а но в на с по для что это очень уже не".split(" "),
            hi: "मैं मुझे मेरा मेरी है हूँ हूं हैं और का की के को में से पर बहुत भी".split(" ")
                // v31 kb3: Hinglish (romanised) function words + more Devanagari ones, so they do not decide the topic
                .concat("रहा रही रहे था थी थे हो तो ही यह ये वो वह कुछ एक अब बस ना नहीं क्या कर करता करती hai hain ho hoon hu hun tha thi the main mai mujhe mujhse mera meri mere ye yeh wo woh ka ki ke ko me mein se par pe bhi aur to toh hi bahut bohot bahot kya raha rahi rahe hota hoti hote kar karta karti nahi nahin na ek kuch ab abhi bas yaar".split(" ")),
            ar: "انا انني لي في من على عن و او لكن هذا هذه جدا".split(" ")
                // v31 kb3: common dialect function words (Gulf, Egyptian, Levantine) and negations
                .concat("ما مش مو مب بس شي شيء اي ايش وش ليش ليه انت انتي هو هي مع كل كان كانت عشان علشان لان الحين دايما دايم مره كثير اوي قوي يعني حتى لسه اللي الي التي الذي ده دي هذي كذا والله وانا عندي فيه".split(" "))
        };
        // v31 kb: ข้อความที่พูดถึงการตี/ตบ/ข่มขู่/ทำร้ายคนอื่น → ไม่ใช้คำตอบ KB (ไปที่ระบบเดิม)
        // v31 kb2: ชก(?!าร) — "ราชการ" มี "ชก" อยู่ข้างใน (ข้าราชการ ≠ ชกต่อย)
        // v31 kb fr/ru: ru เดิม /бь|бить/ ไปโดน "расслабиться" (ผ่อนคลาย), "любить" (รัก), "бьётся" (หัวใจเต้น) → ตรวจทั้งคำแทน
        //   en stab\w* ไปโดน "stable" (fr/en) → stab(s|bed|bing|ber|bers)?
        const HARM = {
            th: /(ตบ|ต่อย|เตะ|ทำร้าย|ฆ่า|ขู่|ชก(?!าร)|ทุบ|บีบคอ|แทง|อยากตี|ตีหัว|ตีเขา|ตีมัน|ตีแฟน|ตีลูก|ตีแม่|ตีพ่อ|ตีฉัน|ตีเรา|โดนตี|ถูกตี|ไปตี|จะตี)/,
            en: /\b(hit|hits|hitting|slap\w*|punch\w*|kick\w*|beat|beats|beating|beaten|chok\w*|strangl\w*|stab(s|bed|bing|ber|bers)?|kill\w*|murder\w*|threat\w*|hurt (him|her|them|someone|somebody|people|my|his|their)|weapon|knife|gun)\b/,
            zh: /(打我|打他|打她|打人|打死|杀|揍|威胁|伤害|掐)/, ja: /(殴|叩か|叩い|殺|蹴|脅|傷つけ)/,
        // v31 kb es: "no pego ojo" (= no puedo dormir) no es violencia → pego(?! ojo)
            es: /\b(pegar|pego(?! (un )?ojo)|pega|pegue|golpe\w*|matar|mato|mata|amenaz\w*|bofet\w*)\b/, fr: /\b(frapp\w*|tu(er|e|es)|menac\w*|gifl\w*|cogn\w*)\b/,
            pt: /\b(bat(er|e|i|eu)|matar|mato|matei|ameac\w*|socar|soco|agred\w*)\b/, ru: /(^|\s)((из|по|за|при|у)?бь(ю|ет|ешь|ют|ете|ем)|(из|по|за)?би(ть|л|ла|ли)|(из|по)бива[а-я]*|удар(ил|ила|или|ит|ить|ишь|ю|ять|ял|яла|ь)|уби(л|ла|ли|ть|ваю|вает|вают)|убь(ю|ет|ешь|ют)|угрож[а-я]*)(\s|$)/,
            hi: /(मारता|मारती|मारना|मारूं|मारूँ|पीट|धमकी|maar|peet)/, ar: /(يضرب|اضرب|ضرب(?!ات قلب)|اقتل|يقتل|يهدد|تهديد)/
        };
        // v31 kb: คำสั้น ๆ ที่ไม่มีเนื้อหา → ไม่ใช้คำตอบ KB
        const FILLER_RAW = {
            th: ["จ้า", "จ้ะ", "ค่ะ", "ครับ", "คับ", "ก็ได้", "แล้วไง", "อืม", "อือ", "อ๋อ", "โอเค", "โอเคค่ะ", "โอเคครับ", "ไม่รู้สิ", "ไม่รู้", "เฉยๆ", "ช่างมัน", "555", "55", "ฮ่าๆ", "งั้นเหรอ", "เหรอ", "จริงดิ", "ok"],
            en: ["idk", "i dont know", "dunno", "so what", "fine", "whatever", "ok", "okay", "k", "sure", "maybe", "hmm", "hm", "yeah", "yea", "nah", "lol", "lmao", "meh", "cool", "right", "true", "i see", "oh", "ah", "huh", "what", "really"],
            zh: ["嗯", "哦", "好", "好吧", "随便", "不知道", "哈哈", "是吗", "然后呢"], ja: ["うん", "へえ", "そう", "そっか", "別に", "わからない", "まあ", "はい", "笑"],
            es: ["vale", "bueno", "no se", "pues", "jaja", "ok", "da igual"], fr: ["bof", "ouais", "ok", "je sais pas", "mouais", "mdr", "bah", "jsp", "chais pas", "osef", "ptdr", "pff", "bref", "ah bon"],
            pt: ["ta", "sei la", "kkk", "ok", "tanto faz", "beleza"], ru: ["ну", "ок", "ладно", "не знаю", "хм", "ага", "пофиг", "хз", "ясно", "понятно", "ну да", "мда", "лол", "без разницы"],
            hi: ["ठीक", "हम्म", "पता नहीं", "ok", "acha", "theek"], ar: ["طيب", "اوكي", "مش عارف", "يمكن", "هههه", "تمام"]
        };
        let FILLER = null;
        const cache = {};          // lang → index
        function norm(s) {
            try { if (typeof HikariSafety !== "undefined" && HikariSafety.normalize) return HikariSafety.normalize(s); } catch (e) { /* */ }
            return forms(s).tight;
        }
        function stemEn(w) {
            if (w.length >= 5 && /ies$/.test(w)) return w.slice(0, -3) + "y";
            if (/ied$/.test(w)) return w.slice(0, -3) + "y";
            if (/sses$/.test(w)) return w.slice(0, -2);
            if (w.length >= 5 && /ing$/.test(w)) return w.slice(0, -3);
            if (w.length >= 5 && /ed$/.test(w)) return w.slice(0, -2);
            if (w.length >= 6 && /(ful|ness)$/.test(w)) return w.replace(/(ful|ness)$/, "");
            if (w.length >= 5 && /ly$/.test(w)) return w.slice(0, -2);
            if (w.length >= 4 && /s$/.test(w) && !/(ss|us|is)$/.test(w)) return w.slice(0, -1);
            return w;
        }
        const stopN = {};
        function stops(lang) {
            if (stopN[lang]) return stopN[lang];
            const o = {};
            (STOP[lang] || []).forEach(function (w) { o[norm(lang === "en" ? stemEn(w) : w)] = 1; });
            return (stopN[lang] = o);
        }
        // ข้อความ → { feature: น้ำหนักชนิด } (ยังไม่คูณ IDF)
        // ระยะแก้คำ ≤ 1 (แทน/ตก/เกิน/สลับตัวติดกัน) · คืนรากคำ (stem) ของคำในคลัง
        function within1(a, b) {
            const la = a.length, lb = b.length;
            if (Math.abs(la - lb) > 1 || a === b) return a === b;
            let i = 0;
            while (i < la && i < lb && a[i] === b[i]) i++;
            if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
            return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
        }
        function nearWord(w, vocab) {
            if (w.length < 4) return null;
            if (Object.prototype.hasOwnProperty.call(vocab.fix, w)) return vocab.fix[w];
            // ชอบแบบ "ตกตัวอักษร" ก่อน (พิมพ์ผิดบ่อยที่สุด) → สลับ → แทน → เกิน
            let hit = null, rank = 9;
            for (let i = 0; i < vocab.words.length; i++) {
                const v = vocab.words[i];
                if (!within1(w, v[0])) continue;
                const d = v[0].length - w.length;
                const r = d === 1 ? 0 : d === -1 ? 3 : (w.split("").sort().join("") === v[0].split("").sort().join("") ? 1 : 2);
                if (r < rank) { rank = r; hit = v[1]; if (r === 0) break; }
            }
            vocab.fix[w] = hit;
            return hit;
        }
        let TH_DROP_N = null;
        function features(text, lang, vocab) {
            const out = {};
            const raw = String(text || "").toLowerCase().replace(/['’`´]/g, "");
            if (lang === "th") {
                let s = norm(raw);
                if (!TH_DROP_N) TH_DROP_N = TH_DROP.map(norm).filter(Boolean);
                TH_DROP_N.forEach(function (n) { s = s.split(n).join(" "); });
                s.split(" ").forEach(function (part) {
                    for (let i = 0; i < part.length - 1; i++) {
                        if (cfg.th2) out["2" + part.substr(i, 2)] = cfg.th2;
                        if (i < part.length - 2) out["3" + part.substr(i, 3)] = 1;
                        if (cfg.th4 && i < part.length - 3) out["4" + part.substr(i, 4)] = cfg.th4;
                    }
                    if (part.length === 1) out["1" + part] = 0.3;
                });
                return out;
            }
            if (CJK[lang]) {
                const s = norm(raw);
                for (let i = 0; i < s.length; i++) {
                    if (!/[\s\d]/.test(s[i])) out["1" + s[i]] = 0.4;
                    if (i < s.length - 1) out["2" + s.substr(i, 2)] = 1;
                }
                return out;
            }
            const st = stops(lang);
            raw.split(NONWORD).forEach(function (w0) {
                if (!w0) return;
                let w = norm(lang === "en" ? stemEn(w0) : w0);
                if (!w || st[w]) return;
                // คำที่สะกดผิดเล็กน้อย (ตกหล่น/สลับ/เกิน 1 ตัว) → ใช้คำในคลังที่ใกล้ที่สุด
                if (vocab && !vocab.has["w" + w]) {
                    const fix = nearWord(norm(w0), vocab);
                    if (fix && !st[fix]) { out["w" + fix] = 0.8; w = fix; }
                }
                out["w" + w] = out["w" + w] || 1;
                if (w.length >= 3) {
                    const p = "^" + w + "$";
                    for (let i = 0; i < p.length - 2; i++) out["g" + p.substr(i, 3)] = Math.max(out["g" + p.substr(i, 3)] || 0, G_WEIGHT);
                }
            });
            return out;
        }
        // คำหลักของหัวข้อ (TAXONOMY.json "keys") เขียนแบบ CHAT_KEYS: "*" ท้ายคำ = ขึ้นต้นด้วย · ไทย/จีน/ญี่ปุ่นเทียบสตริงย่อย (คงวรรณยุกต์)
        const keyCache = {};
        function topicKeys(lang) {
            if (keyCache[lang]) return keyCache[lang];
            let meta = {};
            try { meta = (typeof HIKARI_KB_META !== "undefined" && HIKARI_KB_META.keys) || {}; } catch (e) { meta = {}; }
            const tight = !!SPACELESS[lang], out = [], has = {};
            Object.keys(meta).forEach(function (t) {
                ((meta[t] || {})[lang] || []).forEach(function (raw) {
                    const prefix = /\*$/.test(raw);
                    const f = forms(String(raw).replace(/\*$/, ""));
                    const k = tight ? f.tight : f.spaced;
                    if (k) { out.push({ t: t, k: k, prefix: prefix }); has[t] = 1; }
                });
            });
            return (keyCache[lang] = { tight: tight, list: out, has: has });
        }
        function keyTopics(text, lang) {
            const K = topicKeys(lang), f = forms(text), hit = { any: false, has: K.has };
            K.list.forEach(function (x) {
                if (hit[x.t]) return;
                if (K.tight) { if (f.tight.indexOf(x.k) >= 0) hit[x.t] = hit.any = true; return; }
                const at = f.padded.indexOf(" " + x.k);
                if (at >= 0 && (x.prefix || f.padded.charAt(at + 1 + x.k.length) === " ")) hit[x.t] = hit.any = true;
            });
            return hit;
        }
        function intentsMeta() {
            try { return (typeof HIKARI_KB_META !== "undefined" && HIKARI_KB_META.intents) || {}; } catch (e) { return {}; }
        }
        function build(lang) {
            const list = (typeof HIKARI_KB !== "undefined" && HIKARI_KB[lang]) || [];
            const t0 = Date.now();
            const df = {}, rows = [];
            const words = {};
            list.forEach(function (e, ei) {
                (e.q || []).forEach(function (q, qi) {
                    const f = features(q, lang);
                    if (lang !== "th" && !CJK[lang]) {
                        String(q).toLowerCase().replace(/['’`´]/g, "").split(NONWORD).forEach(function (w0) {
                            if (w0.length >= 4) words[norm(w0)] = norm(lang === "en" ? stemEn(w0) : w0);
                        });
                    }
                    rows.push({ ei: ei, qi: qi, f: f });
                    Object.keys(f).forEach(function (k) { df[k] = (df[k] || 0) + 1; });
                });
            });
            const N = rows.length || 1;
            const idf = {};
            Object.keys(df).forEach(function (k) { idf[k] = Math.log(1 + N / df[k]); });
            const unseen = Math.log(1 + N);
            const inv = {};
            rows.forEach(function (r, ri) {
                let W = 0;
                r.keys = Object.keys(r.f);
                r.kw = {};
                r.keys.forEach(function (k) {
                    const w = r.f[k] * idf[k];
                    W += w;
                    r.kw[k] = w;
                    (inv[k] || (inv[k] = [])).push(ri, w);
                });
                r.W = W;
                delete r.f;
            });
            // หัวข้อ: รวม feature ของทุกประโยคในหัวข้อ (น้ำหนักสูงสุด) → ใช้วัดว่าข้อความผู้ใช้ "อยู่ในเรื่องนี้" แค่ไหน
            const tinv = {};
            const tfeat = {};
            rows.forEach(function (r, ri) {
                const t = list[r.ei].t;
                const tf = tfeat[t] || (tfeat[t] = {});
                (r.keys || []).forEach(function (k) { if (!tf[k] || tf[k] < r.kw[k]) tf[k] = r.kw[k]; });
                delete r.keys; delete r.kw;
            });
            Object.keys(tfeat).forEach(function (t) { Object.keys(tfeat[t]).forEach(function (k) { (tinv[k] || (tinv[k] = [])).push(t, tfeat[t][k]); }); });
            const vocab = { has: {}, fix: {}, raw: {}, words: Object.keys(words).map(function (w) { return [w, words[w]]; }) };
            Object.keys(idf).forEach(function (k) { if (k[0] === "w") vocab.has[k] = 1; });
            return { lang: lang, list: list, rows: rows, inv: inv, idf: idf, unseen: unseen, size: list.length, vocab: vocab, tinv: tinv, ms: Date.now() - t0 };
        }
        function index(lang) {
            const list = (typeof HIKARI_KB !== "undefined" && HIKARI_KB[lang]) || null;
            if (!list || !list.length) return null;
            const ix = cache[lang];
            if (ix && ix.list === list && ix.size === list.length) return ix;
            return (cache[lang] = build(lang));
        }
        function pickIndex(lang) { return index(lang) || (lang !== "en" ? index("en") : null); }
        // ข้อความผู้ใช้ → รายการ { e, score, raw } เรียงจากมากไปน้อย (หนึ่งแถวต่อรายการ KB) · opts.exclude = "ei:qi" (ใช้ทดสอบ)
        function rank(text, lang, opts) {
            opts = opts || {};
            const ix = pickIndex(lang);
            if (!ix) return [];
            const f = features(text, ix.lang, ix.vocab);
            let WU = 0;
            const acc = {}, tacc = {};
            Object.keys(f).forEach(function (k) {
                const idf = ix.idf[k];
                const w = f[k] * (idf === undefined ? ix.unseen * 0.5 : idf);
                WU += w;
                const post = ix.inv[k];
                if (post) {
                    for (let i = 0; i < post.length; i += 2) {
                        const ri = post[i];
                        acc[ri] = (acc[ri] || 0) + Math.min(w, post[i + 1]);
                    }
                }
                const tp = cfg.topicW && ix.tinv[k];
                if (tp) for (let i = 0; i < tp.length; i += 2) tacc[tp[i]] = (tacc[tp[i]] || 0) + Math.min(w, tp[i + 1]);
            });
            if (!WU) return [];
            const best = {};
            Object.keys(acc).forEach(function (ri) {
                const r = ix.rows[ri];
                if (opts.exclude && opts.exclude === r.ei + ":" + r.qi) return;
                const inter = acc[ri];
                const s = 0.5 * (2 * inter / (WU + r.W)) + 0.5 * (inter / WU);
                if (!best[r.ei] || s > best[r.ei]) best[r.ei] = s;
            });
            const meta = intentsMeta();
            const keyHit = keyTopics(text, ix.lang);
            const out = Object.keys(best).map(function (ei) {
                const e = ix.list[ei];
                let score = (1 - cfg.topicW) * best[ei] + cfg.topicW * ((tacc[e.t] || 0) / WU);
                const agree = !!(opts.intent && meta[e.t] && meta[e.t].indexOf(opts.intent) >= 0);
                if (agree) score += AGREE_BONUS;
                if (opts.prevTopic && opts.prevTopic === e.t) score += PREV_BONUS;
                if (keyHit[e.t]) score += KEY_BONUS;
                else if (keyHit.any && keyHit.has[e.t]) score -= cfg.keyMiss;   // มีคำหลักของหัวข้ออื่น แต่ไม่มีของหัวข้อนี้
                return { e: e, score: score, raw: best[ei], agree: agree };
            });
            out.sort(function (a, b) { return b.score - a.score; });
            return out;
        }
        function threshold(c, intent) {
            if (intent && POSITIVE[intent]) return MIN_POSITIVE;
            return c.agree ? MIN_AGREE : MIN;
        }
        function isFiller(text, lang) {
            if (!FILLER) {
                FILLER = {};
                Object.keys(FILLER_RAW).forEach(function (l) { FILLER_RAW[l].forEach(function (w) { FILLER[norm(w)] = 1; }); });
            }
            const s = norm(text);
            return s.length < 2 || !!FILLER[s];
        }
        function isHarm(text) {
            const raw = String(text || "").toLowerCase();
            const sp = forms(text).spaced;
            return Object.keys(HARM).some(function (l) { return HARM[l].test(l === "th" ? raw : sp); });
        }
        return { cfg: cfg, reset: function () { [cache, keyCache].forEach(function (c) { Object.keys(c).forEach(function (k) { delete c[k]; }); }); TH_DROP_N = null; }, rank: rank, threshold: threshold, isFiller: isFiller, isHarm: isHarm, index: index, pickIndex: pickIndex, features: features,
            MIN: MIN, MIN_AGREE: MIN_AGREE, MIN_POSITIVE: MIN_POSITIVE, POSITIVE: POSITIVE };
    })();
    // v31 kb: ข้อความที่ให้ระบบเดิมตอบก่อน KB
    const KB_SKIP_INTENTS = { greeting: 1, thanks: 1, bye: 1, ask_human: 1, yes: 1, no: 1, kidding: 1, stay: 1 };
    const KB_RECENT = 12;         // จำคำตอบ KB ล่าสุดกี่อัน (ไม่ซ้ำ)
    // v31 kb2: คำว่า "จิตแพทย์ / นักจิตวิทยา / therapist" อย่างเดียว = อยากหาความช่วยเหลือ (care_seek_help) ไม่ใช่ถามว่า "เป็นคนจริงไหม"
    //   ตัดคำอาชีพออกแล้วตรวจใหม่: ยังเป็น ask_human (เช่น "เป็นหมอหรือเปล่า", "are you a therapist") → ระบบเดิมตอบว่าน้องไม่ใช่คน/นักบำบัด
    const ASK_PRO = {
        th: ["นักจิตวิทยา", "นักบำบัด", "จิตแพทย์"], en: ["therapist", "psychologist", "counselor", "counsellor", "psychiatrist"],
        zh: ["心理医生", "咨询师", "治疗师", "心理师"], hi: ["थेरेपिस्ट", "मनोवैज्ञानिक", "काउंसलर"],
        es: ["terapeuta", "psicologo", "psicologa", "psiquiatra", "consejero", "consejera"], fr: ["therapeute", "psychologue", "psychiatre", "psy"],
        ar: ["معالجه نفسيه", "اخصائي نفسي", "طبيب نفسي", "معالج"], pt: ["terapeuta", "psicologo", "psicologa", "psiquiatra"],
        ru: ["психотерапевт", "психолог", "психиатр", "мозгоправ"], ja: ["カウンセラー", "セラピスト", "心理士", "精神科医"]
    };
    // ถามน้องตรง ๆ ("เป็นจิตแพทย์หรือเปล่า", "are you a therapist", "eres terapeuta") → ยังเป็นคำถามว่าน้องคือใคร
    const ASK_YOU = {
        th: /(เป็น|คุณ|น้อง|ตัวเอง)\s*(จิตแพทย์|นักจิตวิทยา|นักบำบัด|หมอ)|(จิตแพทย์|นักจิตวิทยา|นักบำบัด)\s*(หรือเปล่า|รึเปล่า|หรือไม่|ใช่ไหม|ใช่มั้ย|เหรอ|หรอ)/,
        en: /\b(are|r) (you|u)\b|\byou a\b|\bis this an? (bot|ai|therapist|human|person)\b/, zh: /你是/, ja: /(あなた|君|きみ)は|ですか|なの/,
        es: /\beres\b/, fr: /\b(tu es|es tu|t es|vous etes)\b/, pt: /\b(voce|vc) e\b|\be voce\b/, ru: /(^|\s)(ты|вы)(\s|$)/,
        ar: /(انت|انتي)/, hi: /(तुम|आप)/
    };
    function askingAboutPet(text, lang) {
        let b = base(text);
        if ((ASK_YOU[lang] && ASK_YOU[lang].test(b)) || ASK_YOU.en.test(b)) return true;
        [lang, "en"].forEach(function (l) {
            (ASK_PRO[l] || []).forEach(function (w) { b = b.split(base(w)).join(" "); });
        });
        return detect(b, lang).intent === "ask_human";
    }

    // ---------- สมอง (คำตอบในเครื่อง): เลือกคำตอบไม่ซ้ำ จำเรื่องล่าสุด 1 ตา ใช้แนว CBT หรือ ACT สายเดียวต่อรอบ ----------
    function createBrain(getCtx, rand) {
        rand = rand || Math.random;
        const st = { recent: {}, strand: null, lastTopic: null, lastTopicTurn: -9, lastActions: [], turn: 0, vent: false, risk: false,
            kbRecent: [], kbLast: null };   // v31 kb
        function lang() { const l = getCtx().lang; return CHAT[l] ? l : "en"; }
        function variants(l, key) {
            const p = CHAT[l] && CHAT[l][key];
            return p && p.length ? p : (CHAT.en[key] || CHAT.th[key] || []);
        }
        function pick(key) {
            const l = lang();
            let list = variants(l, key).map(function (v, i) {
                const m = /^~([ac]) /.exec(v);
                return { i: i, tag: m ? m[1] : null, v: m ? v.slice(3) : v };
            });
            if (!list.length) return "";
            if (st.strand) {
                const same = list.filter(function (x) { return !x.tag || x.tag === st.strand; });
                if (same.length) list = same;
            }
            const rk = l + ":" + key;
            let used = st.recent[rk] || [];
            let pool = list.filter(function (x) { return used.indexOf(x.i) < 0; });
            if (!pool.length) {                                  // ใช้ครบทุกแบบแล้ว: เริ่มใหม่ แต่ไม่ซ้ำอันล่าสุด
                const last = used[used.length - 1];
                used = [last];
                pool = list.filter(function (x) { return x.i !== last; });
                if (!pool.length) pool = list;
            }
            const c = pool[Math.floor(rand() * pool.length) % pool.length];
            used.push(c.i);
            st.recent[rk] = used;
            if (c.tag && !st.strand) st.strand = c.tag;
            return c.v;
        }
        function fill(s, extra) {
            const c = getCtx();
            const ui = (CHAT_UI[lang()] || CHAT_UI.en);
            let out = String(s)
                .split("{pet}").join(c.pet || "")
                .split("{s}").join(st.risk ? "" : (c.voice || ""))
                .split("{topic}").join(extra && extra.topic ? (ui["topic_" + extra.topic] || "") : "");
            return out.replace(/\s{2,}/g, " ").replace(/^\s+|\s+$/g, "").replace(/^[,.!?]\s*/, "");
        }
        function crisis(kind) {
            const l = lang();
            const pack = CHAT_CRISIS[l] || CHAT_CRISIS.en;
            st.risk = true;
            st.lastActions = [];
            return { text: pack[kind] || pack.text, actions: CHAT_HELP_ACTIONS.slice(), intent: "crisis" + (kind === "text" ? "" : "_" + kind), crisis: true };
        }
        // v31 kb: ลองตอบจากคลัง KB · คืน null ถ้าไม่มีรายการที่ผ่านเกณฑ์ (ให้ระบบเดิมตอบ)
        function kbReply(text, intent, c) {
            if (KB_SKIP_INTENTS[intent] || KB.isFiller(text, c.lang) || KB.isHarm(text)) return null;
            const ranked = KB.rank(text, c.lang, { intent: intent, prevTopic: st.kbLast && st.kbLast.t });
            for (let i = 0; i < ranked.length && i < 6; i++) {
                const cand = ranked[i];
                // ข้อความถัดจากคำตอบ KB: จะเปลี่ยนหัวข้อต้องได้อย่างน้อย 0.60 (ข้อความตอบต่อสั้น ๆ มักยังเป็นเรื่องเดิม)
                const sticky = st.kbLast && st.turn - st.kbLast.turn === 1 && cand.e.t !== st.kbLast.t;
                const need = sticky ? Math.max(KB.threshold(cand, intent), KB.MIN + 0.20) : KB.threshold(cand, intent);
                if (cand.score < need) { if (sticky) continue; break; }
                const e = cand.e;
                let opts2 = (e.a || []).map(function (v, ai) {
                    const m = /^~([ac]) /.exec(v);
                    return { ai: ai, tag: m ? m[1] : null, v: m ? v.slice(3) : v };
                }).filter(function (x) { return st.kbRecent.indexOf(e.id + "#" + x.ai) < 0; });
                if (st.strand) opts2 = opts2.filter(function (x) { return !x.tag || x.tag === st.strand; });
                if (!opts2.length) continue;
                const ch = opts2[Math.floor(rand() * opts2.length) % opts2.length];
                if (ch.tag && !st.strand) st.strand = ch.tag;
                st.kbRecent.push(e.id + "#" + ch.ai);
                if (st.kbRecent.length > KB_RECENT) st.kbRecent.shift();
                st.kbLast = { id: e.id, t: e.t, act: (e.act || []).slice(), turn: st.turn };
                return { text: fill(ch.v), actions: (e.act || []).filter(function (a) { return CHAT_ACTIONS[a]; }).slice(0, 3), intent: "kb", kb: e.id, topic: e.t, score: cand.score };
            }
            return null;
        }
        function finishKb(r, c) {
            let actions = r.actions;
            if (st.risk) actions = ["help"].concat(actions.filter(function (a) { return !/^web_/.test(a) && a !== "help"; })).slice(0, 2);
            else if (c.distress && actions.indexOf("help") < 0) actions = actions.slice(0, 2).concat("help");
            st.lastActions = actions.filter(function (a) { return a !== "help"; });
            st.lastTopic = null;           // ระบบเดิมไม่ต้องตอบต่อเรื่องเดิม (KB ดูแล follow-up เอง)
            st.vent = false;
            r.actions = actions;
            return r;
        }
        function reply(text, opts) {
            opts = opts || {};
            const c = getCtx();
            st.turn++;
            let intent = opts.intent || detect(text, lang()).intent;
            let miss = false;   // v31 kb2: KB ไม่มีคำตอบที่มั่นใจ → ระบบเดิมตอบ (บันทึกเป็น "คำถามที่ยังตอบไม่ได้" ได้)
            // v31 kb: ข้อความที่พิมพ์เอง (ไม่ใช่ชิป) → ลอง KB ก่อนระบบคำสำคัญเดิม
            if (!opts.intent && text) {
                const kbIntent = (intent === "ask_human" && !askingAboutPet(text, lang())) ? "unknown" : intent;   // v31 kb2
                const k = kbReply(text, kbIntent, c);
                if (k) return finishKb(k, c);
                miss = !KB_SKIP_INTENTS[kbIntent] && !KB.POSITIVE[kbIntent] && !KB.isFiller(text, c.lang) && !KB.isHarm(text) &&
                    !st.risk && !!KB.pickIndex(c.lang) && forms(text).tight.length >= 2;
                // ตอบต่อแบบคลุมเครือหลังคำตอบ KB ("ใช่ มันแย่มาก", "ก็นั่นแหละ") → ฟังต่อ + การ์ดใบเดิม
                if (st.kbLast && st.turn - st.kbLast.turn === 1 && !KB_SKIP_INTENTS[intent] && !KB.isHarm(text) &&
                    (intent === "unknown" || intent === "vent" || intent === "mood_meh" || forms(text).tight.length <= 40)) {
                    const last = st.kbLast;
                    st.kbLast = Object.assign({}, last, { turn: st.turn });
                    return finishKb({ text: fill(pick("listen")), actions: last.act.slice(0, 1), intent: "kb_followup", topic: last.t }, c);
                }
            }
            if (intent === "stay") return crisis("stay");
            if (intent === "kidding") {
                if (st.risk) return crisis("kidding");           // ไม่ถอนความช่วยเหลือ
                intent = "listen";
            }
            let actions;
            if (intent === "yes") {
                if (st.lastActions.length) actions = st.lastActions.slice();
                else intent = "listen";
            }
            let topic = null;
            if (intent === "unknown") {
                if (st.lastTopic && st.turn - st.lastTopicTurn === 1) { intent = "followup"; topic = st.lastTopic; }
                else if (st.vent) intent = "listen";
            }
            if (intent === "vent") st.vent = true;
            else if (["listen", "unknown", "followup", "yes", "no"].indexOf(intent) < 0) st.vent = false;
            if (!actions) {
                if (intent === "followup") actions = (CHAT_INTENT_ACTIONS[topic] || []).slice(0, 1);
                else actions = (CHAT_INTENT_ACTIONS[intent] || []).slice();
            }
            let out = fill(pick(intent), { topic: topic });
            if (intent === "ask_human" && c.remote) out += " " + fill((CHAT_UI[lang()] || CHAT_UI.en).aiNote);
            if (TOPICS.indexOf(intent) >= 0) { st.lastTopic = intent; st.lastTopicTurn = st.turn; }
            else if (intent === "followup") st.lastTopic = null;
            // หลังพบสัญญาณเสี่ยงในรอบนี้ / ช่วงนี้กำลังหนัก: ปุ่มช่วยเหลืออยู่ในทุกคำตอบ ไม่เสนอหน้าเว็บ
            if (st.risk) actions = ["help"].concat(actions.filter(function (a) { return !/^web_/.test(a) && a !== "help"; })).slice(0, 2);
            else if (c.distress && DISTRESS_HELP[intent] && actions.indexOf("help") < 0) actions = actions.slice(0, 2).concat("help");
            st.lastActions = actions.filter(function (a) { return a !== "help"; });
            const res = { text: out, actions: actions, intent: intent };
            if (miss && intent !== "kb_followup") res.miss = true;   // v31 kb2
            return res;
        }
        function greet() {
            const c = getCtx();
            const key = (c.mood === "sad" || c.mood === "stressed") ? "greet_low" : (c.mood === "great" || c.mood === "good") ? "greet_high" : "greet_none";
            return { text: fill(pick(key)), actions: [], intent: key };
        }
        function say(key) { return { text: fill(pick(key)), actions: (CHAT_INTENT_ACTIONS[key] || []).slice(), intent: key }; }
        function reset() {
            st.recent = {}; st.strand = null; st.lastTopic = null; st.lastTopicTurn = -9; st.lastActions = []; st.turn = 0; st.vent = false; st.risk = false;
            st.kbRecent = []; st.kbLast = null;   // v31 kb
        }
        return { reply: reply, crisis: crisis, greet: greet, say: say, fill: fill, reset: reset, state: st };
    }

    // ---------- ผู้ให้คำตอบ (Provider) ----------
    function lastUserText(history) {
        for (let i = history.length - 1; i >= 0; i--) if (history[i].who === "me") return history[i].text;
        return "";
    }
    function createLocalProvider(brain) {
        return { name: "local", reply: function (history, context) { return Promise.resolve(brain.reply(lastUserText(history), context && context.opts)); } };
    }
    function remoteEndpoint() {
        try { return (typeof CHAT_ENDPOINT === "string" && /^https:\/\/[^\s]+$/.test(CHAT_ENDPOINT)) ? CHAT_ENDPOINT : ""; } catch (e) { return ""; }
    }
    function cleanActions(list) {
        if (!Array.isArray(list)) return [];
        return list.filter(function (a, i) {
            return typeof a === "string" && Object.prototype.hasOwnProperty.call(CHAT_ACTIONS, a) && list.indexOf(a) === i;
        }).slice(0, 2);
    }
    // AI ภายนอก: ตรวจความเสี่ยงก่อนส่ง (ทุกข้อความของผู้ใช้ที่จะส่ง) และตรวจคำตอบ · ไม่ส่ง id ผู้ใช้ · 8 วินาที → Local
    function createRemoteProvider(endpoint, brain, fetchFn) {
        const local = createLocalProvider(brain);
        fetchFn = fetchFn || (typeof fetch === "function" ? fetch.bind(null) : null);
        return {
            name: "remote",
            reply: function (history, context) {
                const msgs = history.filter(function (m) { return (m.who === "me" || m.who === "pet") && !m.crisis && !m.sys; })
                    .slice(-REMOTE_MAX).map(function (m) { return { role: m.who === "me" ? "user" : "assistant", text: String(m.text).slice(0, MAX_IN) }; });
                if (!fetchFn || !msgs.length || msgs.some(function (m) { return m.role === "user" && isRisk(m.text); })) return local.reply(history, context);
                let timer = null, ctrl = null;
                try { ctrl = new AbortController(); } catch (e) { ctrl = null; }
                const timeout = new Promise(function (_, rej) { timer = setTimeout(function () { if (ctrl) ctrl.abort(); rej(new Error("timeout")); }, REMOTE_TIMEOUT); });
                const req = fetchFn(endpoint, {
                    method: "POST", headers: { "Content-Type": "application/json" }, credentials: "omit", cache: "no-store",
                    referrerPolicy: "no-referrer", signal: ctrl ? ctrl.signal : undefined,
                    body: JSON.stringify({ lang: context.lang, pet: context.pet, world: context.world, messages: msgs })
                }).then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); });
                return Promise.race([req, timeout]).then(function (d) {
                    clearTimeout(timer);
                    if (d && d.crisis === true) return brain.crisis("text");
                    const text = String((d && d.text) || "").replace(/\s+/g, " ").trim().slice(0, 600);
                    if (!text || isRiskReply(text)) return local.reply(history, context);   // คำตอบมีคำเสี่ยง → ไม่แสดง ใช้ข้อความในเครื่อง
                    return { text: text, actions: cleanActions(d.actions), intent: "remote", remote: true };
                }).catch(function () {
                    clearTimeout(timer);
                    return local.reply(history, context);
                });
            }
        };
    }

    // ---------- รอบการคุย: ความปลอดภัยก่อนเสมอ → provider → ชวนพักเมื่อคุยนาน ----------
    function createSession(opts) {
        const getCtx = opts.getCtx;
        const brain = createBrain(getCtx, opts.rand);
        const local = createLocalProvider(brain);
        const history = [];
        let userCount = 0;
        function provider() {
            const c = getCtx();
            if (opts.provider) return opts.provider;
            const ep = remoteEndpoint();
            return (c.remote && ep) ? createRemoteProvider(ep, brain, opts.fetch) : local;
        }
        function push(m) { history.push(m); return m; }
        function handle(text, o) {
            o = o || {};
            text = cleanInput(text);
            if (!text) return Promise.resolve([]);
            const risky = isRisk(text);
            push({ who: "me", text: text, crisis: risky, noStore: risky || brain.state.risk });
            userCount++;
            if (risky) {
                if (opts.onRisk) { try { opts.onRisk(); } catch (e) { /* เก็บเวลาไม่ได้ก็ตอบต่อ */ } }
                return Promise.resolve([push(asPet(brain.crisis("text")))]);
            }
            // v29: เล่าว่าถูกทำร้าย/ถูกข่มขู่ → ข้อความตายตัว (safety.js) + 1300 / 191 · ไม่เก็บข้อความ ไม่ส่ง AI
            if (isAbuse(text)) {
                history[history.length - 1].noStore = true;
                if (opts.onRisk) { try { opts.onRisk(); } catch (e) { /* */ } }
                brain.state.risk = true;
                return Promise.resolve([push(asPet({ text: hkAbuseText("care"), actions: ["help"], intent: "abuse", crisis: true, abuse: true }))]);
            }
            const c = getCtx();
            const d = o.intent ? { intent: o.intent } : detect(text, c.lang);
            // ตอบในเครื่องเสมอ: ชิปที่แตะ / ถามว่าเป็นคนไหม / หลังพบความเสี่ยง / ล้อเล่น / ออฟไลน์
            const useLocal = o.intent || d.intent === "ask_human" || d.intent === "kidding" || brain.state.risk ||
                (typeof navigator !== "undefined" && navigator.onLine === false);
            const p = useLocal ? local : provider();
            const ctxForP = Object.assign({}, c, { opts: o.intent ? { intent: o.intent } : null });
            return p.reply(history, ctxForP).catch(function () { return brain.reply(text, o); }).then(function (r) {
                if (r.crisis && opts.onRisk && r.intent === "crisis") { try { opts.onRisk(); } catch (e) { /* */ } }
                // v31 kb2: KB ตอบไม่ได้ → บันทึกในเครื่อง (ถ้าผู้ใช้เปิดไว้) · ข้อความเสี่ยง/ถูกทำร้ายไม่มาถึงตรงนี้ · MissLog ตรวจซ้ำอีกชั้น
                if (r.miss && !r.crisis && !brain.state.risk && opts.onMiss) { try { opts.onMiss(text, c.lang); } catch (e) { /* */ } }
                const out = [push(asPet(r))];
                if (!brain.state.risk && userCount % NUDGE_EVERY === 0) out.push(push(asPet(brain.say("nudge"))));
                return out;
            });
        }
        function asPet(r) {
            const m = { who: "pet", text: r.text, actions: (r.actions || []).slice(), intent: r.intent, crisis: !!r.crisis, abuse: !!r.abuse, noStore: !!r.crisis || brain.state.risk };
            if (r.kb || r.topic) { m.kb = r.kb; m.topic = r.topic; m.score = r.score; }   // v31 kb
            return m;
        }
        function greet() { return push(asPet(brain.greet())); }
        function intro() { return push(asPet(brain.say("intro"))); }
        function restore(list) { list.forEach(function (m) { history.push(m); }); }
        function clear() { history.length = 0; userCount = 0; brain.reset(); }
        return { handle: handle, greet: greet, intro: intro, restore: restore, clear: clear, history: history, brain: brain,
            get risk() { return brain.state.risk; }, get count() { return userCount; }, providerName: function () { return provider().name; } };
    }

    // =================================================================
    // v31 kb2: คำถามที่น้องยังตอบไม่ได้ (เก็บในเครื่องเท่านั้น เพื่อให้เจ้าของส่งให้ทีมเขียนคำตอบเพิ่มเอง)
    //   เก็บเมื่อ KB ไม่มีคำตอบที่มั่นใจ (ระบบคำสำคัญเดิมตอบแทน) · localStorage "hikariChatMisses" ใหม่สุดก่อน สูงสุด 100 ข้อ
    //   แต่ละข้อ = { text ≤ 120 ตัวอักษร, lang, day "YYYY-MM-DD" (ไม่มีเวลา) }
    //   ไม่เก็บเด็ดขาด: ข้อความเสี่ยง/ถูกทำร้าย (HikariSafety.hasRiskText / hasAbuseText), เบอร์โทร, อีเมล, ลิงก์,
    //   เลขบัตรประชาชน หรือเลขติดกัน ≥ 6 หลัก · ไม่ส่งอะไรออกจากเครื่องเอง ผู้ใช้กด "แชร์" เองเท่านั้น
    //   เปิด/ปิด: "hikariChatMissOn" (ไม่มีค่า = CHAT_MISS_DEFAULT ใน config.js, ช่วงทดลอง = เปิด)
    // =================================================================
    const MissLog = (function () {
        const KEY = "hikariChatMisses", ON_KEY = "hikariChatMissOn", MAX = 100, LEN = 120;
        // ตัวเลขทุกระบบ → 0-9 (ไทย อารบิก เปอร์เซีย เทวนาครี · เลขเต็มความกว้างได้จาก NFKC)
        const DIGITS = [[0x0E50, "๐-๙"], [0x0660, "٠-٩"], [0x06F0, "۰-۹"], [0x0966, "०-९"]];
        function asciiDigits(s) {
            try { s = s.normalize("NFKC"); } catch (e) { /* */ }
            DIGITS.forEach(function (d) {
                s = s.replace(new RegExp("[" + d[1] + "]", "g"), function (c) { return String(c.charCodeAt(0) - d[0]); });
            });
            return s;
        }
        const EMAIL = /[^\s@]+\s*@\s*[^\s@]+\.[^\s@]{2,}/;
        const AT_HANDLE = /(^|\s)@[\w.]{3,}/;                          // @line_id / @handle
        const URL = /(https?:\/\/|www\.|\b[\w-]+\.(com|net|org|info|biz|io|me|ly|app|link|co|th|jp|cn|ru|br|es|fr|ae|sa|xyz|gov|edu|ac)\b|line\.me|bit\.ly)/i;
        const LONG_DIGITS = /\d(?:[\s\-.()\/+]{0,2}\d){5,}/;           // เบอร์โทร (08x-xxx-xxxx) · เลขบัตร 13 หลัก · เลขบัญชี · เลขยาว ≥ 6 หลัก
        function hasPersonal(text) {
            const s = asciiDigits(String(text || ""));
            return EMAIL.test(s) || AT_HANDLE.test(s) || URL.test(s) || LONG_DIGITS.test(s);
        }
        function unsafe(text) {
            try { if (HikariSafety.hasRiskText(text)) return true; } catch (e) { return true; }   // ตรวจไม่ได้ = ไม่เก็บ
            try { if (HikariSafety.hasAbuseText && HikariSafety.hasAbuseText(text)) return true; } catch (e) { return true; }
            return false;
        }
        function store() { try { return typeof localStorage !== "undefined" ? localStorage : null; } catch (e) { return null; } }
        function read(k, f) { const ls = store(); if (!ls) return f; try { const v = ls.getItem(k); return v === null ? f : JSON.parse(v); } catch (e) { return f; } }
        function write(k, v) { const ls = store(); if (!ls) return false; try { ls.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
        function defaultOn() { try { return typeof CHAT_MISS_DEFAULT === "undefined" ? false : !!CHAT_MISS_DEFAULT; } catch (e) { return false; } }
        function enabled() { const v = read(ON_KEY, null); return v === null ? defaultOn() : v === true; }
        function setEnabled(on) { write(ON_KEY, !!on); }
        function today(d) {
            d = d || new Date();
            return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
        }
        function list() {
            const v = read(KEY, []);
            return Array.isArray(v) ? v.filter(function (m) { return m && typeof m.text === "string" && m.text; }).slice(0, MAX) : [];
        }
        // คืน true เมื่อเก็บ · false = ปิดอยู่ / ข้อความเสี่ยง / มีข้อมูลส่วนตัว / ว่าง
        function add(text, lang, now) {
            if (!enabled()) return false;
            const clean = String(text == null ? "" : text).replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
            if (!clean || unsafe(clean) || hasPersonal(clean)) return false;
            const item = { text: Array.from(clean).slice(0, LEN).join(""), lang: String(lang || "").slice(0, 5), day: today(now) };
            const rest = list().filter(function (m) { return !(m.text === item.text && m.lang === item.lang); });   // ซ้ำ → ย้ายขึ้นบนสุด
            return write(KEY, [item].concat(rest).slice(0, MAX));
        }
        function clear() { const ls = store(); if (ls) { try { ls.removeItem(KEY); } catch (e) { /* */ } } }
        // ข้อความธรรมดาสำหรับแชร์/คัดลอก: บรรทัดละข้อ "YYYY-MM-DD [lang] ข้อความ" (tools/kb-misses.html อ่านรูปแบบนี้)
        function exportText(head) {
            const items = list();
            return [(head || "Hikari chat misses") + " (" + items.length + ")"].concat(items.map(function (m) {
                return m.day + " [" + m.lang + "] " + m.text;
            })).join("\n");
        }
        return { add: add, list: list, clear: clear, enabled: enabled, setEnabled: setEnabled, exportText: exportText,
            hasPersonal: hasPersonal, KEY: KEY, ON_KEY: ON_KEY, MAX: MAX, LEN: LEN };
    })();
    // v31 kb2: ข้อความหน้าจอของ "คำถามที่ยังตอบไม่ได้" (10 ภาษา, เก็บในไฟล์นี้)
    const MISS_UI = {
        th: { toggle: "เก็บคำถามที่น้องยังตอบไม่ได้ไว้ในเครื่อง เพื่อช่วยพัฒนา", view: "ดูคำถามที่เก็บไว้", title: "คำถามที่น้องยังตอบไม่ได้",
            note: "เก็บไว้ในเครื่องนี้เท่านั้น ไม่ส่งไปไหนเอง ไม่เก็บข้อความที่มีเบอร์โทร อีเมล ลิงก์ หรือเรื่องที่น่าเป็นห่วง ถ้าอยากช่วยให้น้องตอบเก่งขึ้น กดแชร์แล้วส่งให้ทีมงานได้",
            off: "ตอนนี้ปิดการเก็บอยู่", empty: "ยังไม่มีคำถามที่เก็บไว้", share: "แชร์รายการ", clear: "ล้างรายการ", cleared: "ล้างรายการแล้ว",
            close: "ปิด", copied: "คัดลอกรายการแล้ว วางส่งให้ทีมงานได้เลย", head: "Hikari: คำถามที่น้องยังตอบไม่ได้" },
        en: { toggle: "Keep questions the pet can't answer yet on this device, to help improve it", view: "See saved questions", title: "Questions the pet can't answer yet",
            note: "Saved on this device only and never sent anywhere by itself. Messages with phone numbers, emails, links or worrying words are never saved. To help the pet get better, tap Share and send the list to the team.",
            off: "Saving is off right now", empty: "No saved questions yet", share: "Share list", clear: "Clear list", cleared: "List cleared",
            close: "Close", copied: "List copied. Paste it to the team.", head: "Hikari: questions the pet can't answer yet" },
        zh: { toggle: "在本设备上保存小伙伴还答不上的问题，帮助改进", view: "查看已保存的问题", title: "小伙伴还答不上的问题",
            note: "只保存在这台设备上，不会自动发送到任何地方。含有电话号码、邮箱、链接或令人担心内容的消息不会被保存。想帮小伙伴变得更好，可以点“分享”把列表发给团队。",
            off: "目前已关闭保存", empty: "还没有保存的问题", share: "分享列表", clear: "清除列表", cleared: "列表已清除",
            close: "关闭", copied: "列表已复制，粘贴发给团队即可。", head: "Hikari：小伙伴还答不上的问题" },
        hi: { toggle: "जिन सवालों का जवाब पालतू अभी नहीं दे पाता, उन्हें सुधार के लिए इसी डिवाइस पर रखें", view: "सहेजे गए सवाल देखें", title: "जिन सवालों का जवाब अभी नहीं है",
            note: "सिर्फ़ इसी डिवाइस पर सहेजा जाता है, अपने-आप कहीं नहीं भेजा जाता। फ़ोन नंबर, ईमेल, लिंक या चिंता वाले शब्दों वाले संदेश कभी नहीं सहेजे जाते। मदद करना चाहें तो शेयर दबाकर सूची टीम को भेजें।",
            off: "अभी सहेजना बंद है", empty: "अभी कोई सवाल सहेजा नहीं गया", share: "सूची शेयर करें", clear: "सूची मिटाएँ", cleared: "सूची मिटा दी गई",
            close: "बंद करें", copied: "सूची कॉपी हो गई। इसे टीम को पेस्ट करें।", head: "Hikari: जिन सवालों का जवाब अभी नहीं है" },
        es: { toggle: "Guardar en este dispositivo las preguntas que la mascota aún no sabe responder, para mejorarla", view: "Ver preguntas guardadas", title: "Preguntas que la mascota aún no sabe responder",
            note: "Se guardan solo en este dispositivo y nunca se envían solas. Nunca se guardan mensajes con teléfonos, correos, enlaces o palabras preocupantes. Si quieres ayudar, toca Compartir y envía la lista al equipo.",
            off: "Ahora no se está guardando", empty: "Aún no hay preguntas guardadas", share: "Compartir lista", clear: "Borrar lista", cleared: "Lista borrada",
            close: "Cerrar", copied: "Lista copiada. Pégala para el equipo.", head: "Hikari: preguntas que la mascota aún no sabe responder" },
        fr: { toggle: "Garder sur cet appareil les questions auxquelles le compagnon ne sait pas encore répondre, pour l'améliorer", view: "Voir les questions gardées", title: "Questions sans réponse pour l'instant",
            note: "Gardées sur cet appareil uniquement, jamais envoyées toutes seules. Les messages avec un numéro, un e-mail, un lien ou des mots inquiétants ne sont jamais gardés. Pour aider, touche Partager et envoie la liste à l'équipe.",
            off: "L'enregistrement est désactivé", empty: "Aucune question gardée pour l'instant", share: "Partager la liste", clear: "Effacer la liste", cleared: "Liste effacée",
            close: "Fermer", copied: "Liste copiée. Colle-la pour l'équipe.", head: "Hikari : questions sans réponse pour l'instant" },
        ar: { toggle: "احتفظ على هذا الجهاز بالأسئلة التي لا يعرف الرفيق إجابتها بعد، للمساعدة في تحسينه", view: "عرض الأسئلة المحفوظة", title: "أسئلة لا يعرف الرفيق إجابتها بعد",
            note: "تُحفظ على هذا الجهاز فقط ولا تُرسل إلى أي مكان تلقائيًا. لا تُحفظ أبدًا الرسائل التي فيها أرقام هواتف أو بريد إلكتروني أو روابط أو كلمات مقلقة. إن أردت المساعدة، اضغط مشاركة وأرسل القائمة إلى الفريق.",
            off: "الحفظ متوقف الآن", empty: "لا توجد أسئلة محفوظة بعد", share: "مشاركة القائمة", clear: "مسح القائمة", cleared: "تم مسح القائمة",
            close: "إغلاق", copied: "تم نسخ القائمة. الصقها للفريق.", head: "Hikari: أسئلة لا يعرف الرفيق إجابتها بعد" },
        pt: { toggle: "Guardar neste aparelho as perguntas que o pet ainda não sabe responder, para ajudar a melhorar", view: "Ver perguntas guardadas", title: "Perguntas que o pet ainda não sabe responder",
            note: "Ficam só neste aparelho e nunca são enviadas sozinhas. Mensagens com telefone, e-mail, links ou palavras preocupantes nunca são guardadas. Se quiser ajudar, toque em Compartilhar e envie a lista para a equipe.",
            off: "O salvamento está desligado agora", empty: "Ainda não há perguntas guardadas", share: "Compartilhar lista", clear: "Limpar lista", cleared: "Lista limpa",
            close: "Fechar", copied: "Lista copiada. Cole para a equipe.", head: "Hikari: perguntas que o pet ainda não sabe responder" },
        ru: { toggle: "Сохранять на этом устройстве вопросы, на которые питомец пока не умеет отвечать, чтобы его улучшить", view: "Посмотреть сохранённые вопросы", title: "Вопросы, на которые пока нет ответа",
            note: "Хранятся только на этом устройстве и никуда не отправляются сами. Сообщения с номерами телефонов, почтой, ссылками или тревожными словами никогда не сохраняются. Чтобы помочь, нажмите «Поделиться» и отправьте список команде.",
            off: "Сохранение сейчас выключено", empty: "Сохранённых вопросов пока нет", share: "Поделиться списком", clear: "Очистить список", cleared: "Список очищен",
            close: "Закрыть", copied: "Список скопирован. Вставьте его для команды.", head: "Hikari: вопросы, на которые пока нет ответа" },
        ja: { toggle: "まだ答えられない質問をこの端末に保存して、改善に役立てる", view: "保存した質問を見る", title: "まだ答えられない質問",
            note: "この端末だけに保存され、勝手にどこかへ送られることはありません。電話番号・メール・リンク・心配な言葉を含むメッセージは保存しません。協力してくれるなら「共有」でチームに送ってね。",
            off: "いまは保存をオフにしています", empty: "保存した質問はまだありません", share: "リストを共有", clear: "リストを消す", cleared: "リストを消しました",
            close: "閉じる", copied: "リストをコピーしました。チームに貼り付けて送ってね。", head: "Hikari：まだ答えられない質問" }
    };

    // v31 kb: โหลด chat-kb/<lang>.js ตอนเปิดแชตครั้งแรก (ไม่มีไฟล์/ว่าง → en) · ไม่โหลดซ้ำ
    const kbLoading = {};
    function loadKb(lang, done) {
        done = done || function () {};
        if (typeof document === "undefined") { done(); return; }
        function has(l) { return typeof HIKARI_KB !== "undefined" && HIKARI_KB[l] && HIKARI_KB[l].length; }
        function one(l, next) {
            if (has(l) || kbLoading[l] === "fail") { next(); return; }
            if (kbLoading[l]) { kbLoading[l].push(next); return; }
            kbLoading[l] = [next];
            const s = document.createElement("script");
            s.src = "chat-kb/" + l + ".js";
            s.async = true;
            function fin(ok) { const q = kbLoading[l]; kbLoading[l] = ok ? "done" : "fail"; (Array.isArray(q) ? q : []).forEach(function (f) { f(); }); }
            s.onload = function () { fin(true); };
            s.onerror = function () { fin(false); };
            document.head.appendChild(s);
        }
        one(lang, function () {
            if (has(lang) || lang === "en") { try { KB.index(lang); } catch (e) { /* */ } done(); return; }
            one("en", function () { try { KB.index("en"); } catch (e) { /* */ } done(); });
        });
    }

    const core = { forms: forms, detect: detect, isRisk: isRisk, createBrain: createBrain, createSession: createSession, kb: KB, loadKb: loadKb,
        createLocalProvider: createLocalProvider, createRemoteProvider: createRemoteProvider, cleanInput: cleanInput,
        MAX_IN: MAX_IN, NUDGE_EVERY: NUDGE_EVERY, KEEP_MAX: KEEP_MAX, misses: MissLog, MISS_UI: MISS_UI };   // v31 kb2: misses

    // =================================================================
    // หน้าจอแชต (เฉพาะในเบราว์เซอร์ที่มีเกม)
    // =================================================================
    let ui = null;
    function initUI() {
        if (typeof document === "undefined" || !document.getElementById("stage") || typeof S === "undefined") return;
        const $id = function (id) { return document.getElementById(id); };
        const LG = (typeof L !== "undefined" && CHAT_UI[L]) ? L : "en";
        const U = CHAT_UI[LG];
        const STORE = "hikariChat_" + (typeof USER_KEY !== "undefined" ? USER_KEY : "guest");
        const AI_KEY = "hikariChatAI_" + (typeof USER_KEY !== "undefined" ? USER_KEY : "guest");
        const SEEN_KEY = "hikariChatSeen_" + (typeof USER_KEY !== "undefined" ? USER_KEY : "guest");
        function readLS(k, f) { try { const v = localStorage.getItem(k); return v === null ? f : JSON.parse(v); } catch (e) { return f; } }
        function writeLS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* เก็บไม่ได้ก็คุยต่อได้ */ } }
        function delLS(k) { try { localStorage.removeItem(k); } catch (e) { /* */ } }
        function pet() { return (typeof petName === "function" && S.world) ? petName() : "Hikari"; }
        function voice() { return S.world ? ((PET_VOICE[L] || PET_VOICE.en)[S.world] || "") : ""; }
        function f(s) { return String(s || "").split("{pet}").join(pet()).split("{s}").join(voice()); }
        function distress() { try { return HikariSafety.inDistress(typeof USER_KEY !== "undefined" ? USER_KEY : "guest"); } catch (e) { return false; } }
        let aiOn = !!readLS(AI_KEY, false) && !!remoteEndpoint();
        const getCtx = function () {
            return { lang: LG, pet: pet(), voice: voice(), world: S.world, mood: S.mood ? S.mood[S.day] : null, distress: distress(), remote: aiOn };
        };
        const session = createSession({
            getCtx: getCtx,
            onRisk: function () { try { HikariSafety.markRisk(typeof USER_KEY !== "undefined" ? USER_KEY : "guest", "game"); } catch (e) { /* */ } },
            onMiss: function (text, lang) { MissLog.add(text, lang); }     // v31 kb2: ตรวจเปิด/ปิด เสี่ยง ข้อมูลส่วนตัว ในนั้นอีกชั้น
        });
        const MU = MISS_UI[LG] || MISS_UI.en;   // v31 kb2

        // ----- ปุ่มเปิดแชตข้างน้อง -----
        const fab = document.createElement("button");
        fab.type = "button";
        fab.className = "chat-fab";
        fab.id = "chatBtn";
        fab.setAttribute("aria-haspopup", "dialog");
        fab.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z" fill="currentColor"/><circle cx="8.5" cy="9.5" r="1.2" fill="#fff"/><circle cx="12" cy="9.5" r="1.2" fill="#fff"/><circle cx="15.5" cy="9.5" r="1.2" fill="#fff"/></svg><span></span>';
        fab.querySelector("span").textContent = U.btn;
        fab.addEventListener("click", function (e) { e.stopPropagation(); open(); });
        $id("stage").appendChild(fab);

        // ----- หน้าต่างแชต -----
        const sheet = document.createElement("div");
        sheet.className = "sheet chat-sheet";
        sheet.id = "chatSheet";
        sheet.hidden = true;
        sheet.innerHTML =
            '<div class="sheet-box chat-box" role="dialog" aria-modal="true" aria-labelledby="chatTitle" aria-describedby="chatSub">' +
            '<header class="chat-head"><img class="chat-ava" id="chatAva" alt="">' +
            '<div class="chat-id"><h2 id="chatTitle" tabindex="-1"></h2><p id="chatSub"></p></div>' +
            '<button class="chat-hbtn chat-helpbtn" type="button" id="chatHelp"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" fill="currentColor"/></svg></button>' +
            '<button class="chat-hbtn" type="button" id="chatClose">×</button></header>' +
            '<div class="chat-log" id="chatLog" role="log" aria-live="polite" aria-relevant="additions"></div>' +
            '<div class="chat-chips" id="chatChips" role="group"></div>' +
            '<form class="chat-form" id="chatForm" autocomplete="off"><label class="chat-sr" for="chatInput" id="chatInputLabel"></label>' +
            '<input class="field chat-input" id="chatInput" type="text" maxlength="' + MAX_IN + '" enterkeyhint="send" autocomplete="off" spellcheck="false">' +
            '<button class="btn btn-primary chat-send" type="submit" id="chatSend"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z" fill="currentColor"/></svg></button></form>' +
            '<div class="chat-foot"><label class="chat-keep"><input type="checkbox" id="chatKeep"> <span id="chatKeepTxt"></span></label>' +
            '<label class="chat-keep" id="chatAiRow" hidden><input type="checkbox" id="chatAi"> <span id="chatAiTxt"></span></label>' +
            '<button class="link-btn" type="button" id="chatClear"></button>' +
            // v31 kb2: เก็บคำถามที่น้องยังตอบไม่ได้ (ในเครื่อง) + ดู/ล้าง/แชร์
            '<label class="chat-keep chat-miss-row"><input type="checkbox" id="chatMissOn"> <span id="chatMissOnTxt"></span></label>' +
            '<button class="link-btn" type="button" id="chatMissView" aria-controls="chatMiss"></button></div>' +
            '<section class="chat-miss" id="chatMiss" hidden aria-labelledby="chatMissTitle">' +
            '<div class="chat-miss-head"><h3 id="chatMissTitle" tabindex="-1"></h3><button class="chat-hbtn" type="button" id="chatMissClose">×</button></div>' +
            '<p class="chat-miss-note" id="chatMissNote"></p><p class="chat-miss-off" id="chatMissOff" hidden></p>' +
            '<ol class="chat-miss-list" id="chatMissList"></ol><p class="chat-miss-empty" id="chatMissEmpty" hidden></p>' +
            '<p class="chat-miss-msg" id="chatMissMsg" role="status" aria-live="polite"></p>' +
            '<div class="chat-miss-btns"><button class="btn btn-small btn-primary" type="button" id="chatMissShare"></button>' +
            '<button class="btn btn-small" type="button" id="chatMissClear"></button></div></section></div>';
        ($id("app") || document.body).appendChild(sheet);
        const log = $id("chatLog"), input = $id("chatInput"), chips = $id("chatChips");
        $id("chatHelp").setAttribute("aria-label", U.help);
        $id("chatHelp").title = U.help;
        $id("chatClose").setAttribute("aria-label", U.close);
        $id("chatSend").setAttribute("aria-label", U.send);
        $id("chatInputLabel").textContent = f(U.input);
        $id("chatKeepTxt").textContent = U.keep;
        $id("chatAiTxt").textContent = U.aiToggle;
        $id("chatClear").textContent = U.clear;
        chips.setAttribute("aria-label", U.chips);
        $id("chatAiRow").hidden = !remoteEndpoint();      // ไม่มี CHAT_ENDPOINT = ไม่มีตัวเลือก AI เลย
        $id("chatAi").checked = aiOn;

        let opener = null, busy = false, started = false;
        let keep = !!readLS(STORE, null);
        $id("chatKeep").checked = keep;

        // ----- v31 kb2: คำถามที่น้องยังตอบไม่ได้ -----
        const missPanel = $id("chatMiss");
        $id("chatMissOnTxt").textContent = MU.toggle;
        $id("chatMissTitle").textContent = MU.title;
        $id("chatMissNote").textContent = MU.note;
        $id("chatMissOff").textContent = MU.off;
        $id("chatMissEmpty").textContent = MU.empty;
        $id("chatMissShare").textContent = MU.share;
        $id("chatMissClear").textContent = MU.clear;
        $id("chatMissClose").setAttribute("aria-label", MU.close);
        $id("chatMissClose").title = MU.close;
        $id("chatMissOn").checked = MissLog.enabled();
        function missCount() {
            const n = MissLog.list().length;
            $id("chatMissView").textContent = MU.view + " (" + n + ")";
            return n;
        }
        function renderMisses(msg) {
            const items = MissLog.list();
            const ol = $id("chatMissList");
            ol.innerHTML = "";
            items.forEach(function (m) {
                const li = document.createElement("li");
                const d = document.createElement("small");
                d.textContent = m.day + " · " + m.lang;
                const t = document.createElement("span");
                t.textContent = m.text;          // textContent เท่านั้น (ข้อความผู้ใช้)
                li.append(t, d);
                ol.appendChild(li);
            });
            $id("chatMissEmpty").hidden = items.length > 0;
            $id("chatMissOff").hidden = MissLog.enabled();
            $id("chatMissShare").disabled = !items.length;
            $id("chatMissClear").disabled = !items.length;
            $id("chatMissMsg").textContent = msg || "";
            missCount();
        }
        // แผงแทนที่ช่องแชตชั่วคราว (หัวแชตกับปุ่มช่วยเหลือยังอยู่ที่เดิม)
        function openMisses() { renderMisses(); missPanel.hidden = false; missPanel.parentNode.classList.add("is-miss"); $id("chatMissTitle").focus(); }
        function closeMisses() { missPanel.hidden = true; missPanel.parentNode.classList.remove("is-miss"); $id("chatMissView").focus(); }
        function shareMisses() {
            const text = MissLog.exportText(MU.head);
            // ผู้ใช้กดเองเท่านั้น: แผงแชร์เดิม (share.js) → แชร์ของเครื่อง → คัดลอก
            if (typeof HikariShare !== "undefined" && HikariShare.open) { HikariShare.open({ text: text, kind: "private", lang: LG }); return; }
            if (typeof navigator !== "undefined" && navigator.share) { navigator.share({ text: text }).catch(function () { /* ยกเลิก */ }); return; }
            if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(function () { renderMisses(MU.copied); }, function () { /* */ });
            }
        }
        $id("chatMissOn").addEventListener("change", function () { MissLog.setEnabled(this.checked); if (!missPanel.hidden) renderMisses(); });
        $id("chatMissView").addEventListener("click", openMisses);
        $id("chatMissClose").addEventListener("click", closeMisses);
        $id("chatMissShare").addEventListener("click", shareMisses);
        $id("chatMissClear").addEventListener("click", function () { MissLog.clear(); renderMisses(MU.cleared); });
        missCount();

        // ----- เก็บในเครื่อง (เฉพาะเมื่อเปิด "จำ 30 ข้อความ") -----
        function persist() {
            if (!keep) return;
            const msgs = session.history.filter(function (m) { return !m.noStore && !m.sys && (m.who === "me" || m.who === "pet"); })
                .slice(-KEEP_MAX).map(function (m) { return { w: m.who, t: m.text, a: (m.actions || []).filter(function (a) { return CHAT_ACTIONS[a]; }) }; });
            writeLS(STORE, { v: 1, msgs: msgs });
        }
        $id("chatKeep").addEventListener("change", function () {
            keep = this.checked;
            if (keep) persist(); else delLS(STORE);
        });
        $id("chatAi").addEventListener("change", function () {
            aiOn = this.checked && !!remoteEndpoint();
            if (aiOn) writeLS(AI_KEY, true); else delLS(AI_KEY);
        });
        $id("chatClear").addEventListener("click", function () {
            session.clear();
            log.innerHTML = "";
            delLS(STORE);
            sysNote(U.cleared);
            renderChips();
            input.focus();
        });

        // ----- วาดข้อความ -----
        function petImg() { return (typeof img === "function" && S.world) ? img(WORLDS[S.world].pet.sit) : ""; }
        function sr(text) { const s = document.createElement("span"); s.className = "chat-sr"; s.textContent = text; return s; }
        function sysNote(text) {
            const p = document.createElement("p");
            p.className = "chat-sys";
            p.textContent = text;
            log.appendChild(p);
            scroll();
        }
        function bubble(m) {
            const row = document.createElement("div");
            row.className = "chat-msg " + (m.who === "me" ? "is-me" : "is-pet") + (m.crisis && m.who === "pet" ? " crisis" : "");
            if (m.who === "pet") {
                const a = document.createElement("img");
                a.className = "chat-mava";
                a.alt = "";
                a.src = petImg();
                row.appendChild(a);
            }
            const col = document.createElement("div");
            col.className = "chat-col";
            const b = document.createElement("div");
            b.className = "chat-bub";
            b.appendChild(sr((m.who === "me" ? U.you : pet()) + ": "));
            const t = document.createElement("span");
            if (m.who === "pet" && typeof setText === "function") setText(t, m.text); else t.textContent = m.text;
            b.appendChild(t);
            col.appendChild(b);
            if (m.who === "pet" && m.actions && m.actions.length) col.appendChild(actionsEl(m));
            row.appendChild(col);
            log.appendChild(row);
            scroll();
        }
        function scroll() { log.scrollTop = log.scrollHeight; }
        function iconImg(name) {
            const i = document.createElement("img");
            i.alt = "";
            i.src = typeof img === "function" ? img(name) : "game/img/" + name + ".webp";
            return i;
        }
        function actionsEl(m) {
            const box = document.createElement("div");
            box.className = "chat-acts";
            if (m.crisis) {
                // ข้อความวิกฤต: โทร 1323/1669 · สายด่วนทั่วโลก (นอกไทยขึ้นก่อน) · บอกคนที่ไว้ใจ · หน้าต่างช่วยเหลือ
                const calls = m.abuse ? hkAbuseCalls("btn btn-small") :           // v29: ถูกทำร้าย → 1300 / 191
                    (typeof callList === "function" ? callList([HK_LINES.mental, HK_LINES.emergency], true) : document.createElement("div"));
                const intl = hkIntlLink("btn btn-small chat-intl");
                const tell = document.createElement("button");
                tell.type = "button";
                tell.className = "btn btn-small";
                tell.textContent = hkHelpText("tell");
                tell.addEventListener("click", function () { run("talk"); });
                const help = document.createElement("button");
                help.type = "button";
                help.className = "btn btn-small help-btn";
                help.textContent = U.act_help;
                help.addEventListener("click", function () { run("help"); });
                if (hkIntlFirst()) box.append(intl, calls, tell, help); else box.append(calls, intl, tell, help);
                box.classList.add("crisis-acts");
                return box;
            }
            m.actions.forEach(function (id) {
                const def = CHAT_ACTIONS[id];
                if (!def) return;
                const el = document.createElement(def.href ? "a" : "button");
                el.className = "chat-act" + (id === "help" ? " is-help" : "");
                if (def.href) el.href = def.href; else el.type = "button";
                el.appendChild(iconImg(def.icon));
                const s = document.createElement("span");
                const b = document.createElement("b");
                b.textContent = U["act_" + id] || id;
                const small = document.createElement("small");
                small.textContent = id === "web_moodscreen" ? U.sub_web_moodscreen : def.href ? U.sub_web : U.sub_game;
                s.append(b, small);
                el.appendChild(s);
                if (!def.href) el.addEventListener("click", function () { run(def.run); });
                box.appendChild(el);
            });
            return box;
        }

        // ----- การ์ด: เปิดสิ่งที่อยู่ในเกม (หน้าต่างพักสั้น/ช่วยเหลืออยู่ "เหนือ" แชต ปิดแล้วกลับมาที่แชตได้) -----
        function quick(btnId) { openQuick(); const b = $id(btnId); if (b) b.click(); }
        const RUN = {
            sigh: function () { close(true); quickBreathe("sigh"); },
            b48: function () { close(true); quickBreathe("b48"); },
            breathe: function () { close(true); if (typeof setBreatheMode === "function") setBreatheMode("calm"); showTab("breathe"); },
            qb: function () { openQuick(); },
            stretch: function () { quick("qbStretch"); },
            pmr: function () { quick("qbPmr"); },
            walk: function () { quick("qbWalk"); },
            step: function () { quick("qbStep"); },
            talk: function () { close(true); openTalk(); },
            letters: function () { close(true); showTab("letters"); },
            help: function () { openHelp(); }
        };
        function run(name) { try { (RUN[name] || function () {})(); } catch (e) { /* ฟีเจอร์นั้นยังไม่พร้อม: แชตยังใช้ได้ */ } }

        // ----- ชิป -----
        const MOOD_INTENT = { great: "mood_good", good: "mood_good", meh: "mood_meh", sad: "mood_sad", stressed: "stressed" };
        function chip(label, fn, cls) {
            const b = document.createElement("button");
            b.type = "button";
            if (cls) b.className = cls;
            b.textContent = label;
            b.addEventListener("click", fn);
            chips.appendChild(b);
        }
        function renderChips() {
            chips.innerHTML = "";
            if (session.risk) {
                chip(U.chip_stay, function () { send(U.chip_stay, "stay"); });
                chip(U.act_help, function () { run("help"); }, "is-help");
                return;
            }
            const moodToday = S.mood && S.mood[S.day];
            if (!moodToday && typeof MOODS !== "undefined") {
                MOODS.forEach(function (m) {
                    const label = t("mood_" + m.id);
                    chip(label, function () { send(label, MOOD_INTENT[m.id]); }, "is-mood");
                });
            }
            [["chip_vent", "vent"], ["chip_work", "stressed_work"], ["chip_sleep", "sleep"], ["chip_lonely", "lonely"], ["chip_break", "ask_break"]].forEach(function (c) {
                chip(U[c[0]], function () { send(U[c[0]], c[1]); });
            });
        }

        // ----- ส่ง / พิมพ์ -----
        function typingEl() {
            const d = document.createElement("div");
            d.className = "chat-msg is-pet chat-typing";
            d.setAttribute("aria-hidden", "true");
            d.innerHTML = '<img class="chat-mava" alt=""><div class="chat-bub"><i></i><i></i><i></i></div>';
            d.querySelector("img").src = petImg();
            d.title = f(U.typing);
            return d;
        }
        function delayFor(text) { return Math.max(400, Math.min(900, 400 + String(text || "").length * 4)); }
        function send(text, intent) {
            if (busy) return;
            const clean = cleanInput(text);
            if (!clean) return;
            busy = true;
            const before = session.history.length;
            const p = session.handle(clean, intent ? { intent: intent } : null);
            bubble(session.history[before]);                  // ข้อความของผู้ใช้
            const tEl = typingEl();
            log.appendChild(tEl);
            scroll();
            const t0 = Date.now();
            p.then(function (replies) {
                const first = replies[0] || {};
                const wait = first.crisis ? 400 : delayFor(first.text);
                setTimeout(function () {
                    tEl.remove();
                    replies.forEach(bubble);
                    busy = false;
                    persist();
                    missCount();   // v31 kb2
                    renderChips();
                }, Math.max(0, wait - (Date.now() - t0)));
            }, function () { tEl.remove(); busy = false; });
        }
        $id("chatForm").addEventListener("submit", function (e) {
            e.preventDefault();
            const v = input.value;
            if (!cleanInput(v) || busy) return;
            input.value = "";
            send(v);
        });

        // ----- เปิด / ปิด / โฟกัส -----
        function start() {
            if (started) return;
            started = true;
            sysNote(f(U.disclose));
            const saved = keep ? readLS(STORE, null) : null;
            if (saved && Array.isArray(saved.msgs) && saved.msgs.length) {
                const list = saved.msgs.slice(-KEEP_MAX).filter(function (m) { return m && (m.w === "me" || m.w === "pet") && typeof m.t === "string"; })
                    .map(function (m) { return { who: m.w, text: m.t.slice(0, 600), actions: cleanActions(m.a), restored: true }; });
                session.restore(list);
                list.forEach(bubble);
            }
            if (!readLS(SEEN_KEY, false)) { bubble(session.intro()); writeLS(SEEN_KEY, true); }
            bubble(session.greet());
            renderChips();
        }
        function open() {
            opener = document.activeElement;
            $id("chatAva").src = petImg();
            $id("chatAva").alt = pet();
            $id("chatTitle").textContent = f(U.title);
            $id("chatSub").textContent = U.sub;
            input.placeholder = f(U.placeholder);
            sheet.hidden = false;
            loadKb(LG);            // v31 kb: โหลดคลังคำตอบครั้งแรกที่เปิดแชต
            start();
            renderChips();
            scroll();
            // คอมพิวเตอร์: โฟกัสช่องพิมพ์ · มือถือ: โฟกัสหัวข้อ (ไม่ให้คีย์บอร์ดเด้งบังข้อความ)
            let fine = false;
            try { fine = window.matchMedia("(pointer: fine)").matches; } catch (e) { fine = false; }
            (fine ? input : $id("chatTitle")).focus();
        }
        function close(silent) {
            if (sheet.hidden) return;
            sheet.hidden = true;
            if (!silent) {
                if (opener && opener.focus && document.contains(opener)) opener.focus(); else fab.focus();
                const talked = session.history.some(function (m) { return m.who === "me" && !m.restored; });
                if (talked && !session.risk && typeof Pet !== "undefined" && Pet.say) Pet.say(f(U.after));
            }
        }
        $id("chatClose").addEventListener("click", function () { close(); });
        $id("chatHelp").addEventListener("click", function () { run("help"); });
        sheet.addEventListener("click", function (e) { if (e.target === sheet) close(); });
        sheet.addEventListener("keydown", function (e) {
            if (e.key === "Escape") { e.preventDefault(); if (!missPanel.hidden) closeMisses(); else close(); return; }   // v31 kb2
            if (e.key !== "Tab") return;
            const scope = missPanel.hidden ? sheet : missPanel;   // v31 kb2: แผงคำถามเปิดอยู่ → วน Tab ในแผง
            const items = Array.prototype.filter.call(scope.querySelectorAll("button, a[href], input"), function (el) {
                return !el.disabled && el.offsetParent !== null;
            });
            if (!items.length) return;
            const first = items[0], last = items[items.length - 1];
            if (e.shiftKey && (document.activeElement === first || document.activeElement === $id("chatTitle"))) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        });
        ui = { open: open, close: close, send: send, session: session, openMisses: openMisses };   // v31 kb2: openMisses
    }
    if (typeof document !== "undefined" && document.addEventListener) {
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initUI);
        else setTimeout(initUI, 0);
    }

    return {
        core: core,
        open: function () { if (ui) ui.open(); },
        close: function () { if (ui) ui.close(); },
        get ui() { return ui; }
    };
})();
