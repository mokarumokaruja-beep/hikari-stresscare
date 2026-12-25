// ===== v34 ตั๋วเที่ยวไทย =====
// กติกาที่เจ้าของกำหนด (25 ธ.ค. 2026):
// - เที่ยวได้ทีละ "สถานที่" ไม่ใช่ทั้งจังหวัด
// - ผู้เล่นเลือกสถานที่ฟรีเองได้ 10 ที่ เลือกแล้วกลับไปเที่ยวซ้ำได้ตลอด
// - ที่อื่นต้องใช้ตั๋ว 1 ใบต่อ 1 สถานที่ และปลดล็อกถาวร ได้ตั๋วจากแสงในเกมหรือเงินจริง
// - Thailand Pass เที่ยวได้ทุกสถานที่ในไทย
// - ระบบตั๋วนี้ใช้กับประเทศไทยก่อน · ต่างประเทศยังเที่ยวได้เหมือนเดิม (ไม่ตัดของเดิม) จนกว่าจะออกแบบกติกาต่างประเทศ
// - พื้นที่ (จังหวัด/อำเภอ/ตำบล) ค้นหาได้ แต่เดินทางได้เฉพาะสถานที่ท่องเที่ยวในพื้นที่นั้น
// ความปลอดภัยของเงินจริง: ตอนนี้ยังไม่เปิดขายด้วยเงินจริง ต้องตรวจสิทธิ์ที่เซิร์ฟเวอร์และร้านค้าแอปก่อน (ห้ามเชื่อค่าในเครื่อง)
// แสงเป็นของในเกมเก็บในเครื่องได้ ไม่ใช่เงิน
var HikariTickets = (function () {
    "use strict";
    const FREE_SLOTS = 10, LIGHT_PRICE = 20;
    const MONEY_ENABLED = false;          // เปิดเมื่อมีระบบจ่ายเงิน + ตรวจสิทธิ์ที่เซิร์ฟเวอร์แล้วเท่านั้น
    const TX = {
        th: { free: "สถานที่ฟรีของคุณ", ticket: "มีตั๋วแล้ว", pass: "Thailand Pass", visitedBefore: "เคยไปแล้ว เที่ยวซ้ำได้ตลอด", locked: "ต้องใช้ตั๋วหรือสิทธิ์ฟรี", useFree: "ใช้สิทธิ์ฟรี (เหลือ {n}/10)", confirmFree: "ยืนยันเลือก \"{p}\" เป็นที่ฟรี? เลือกแล้วเปลี่ยนไม่ได้", yes: "ยืนยัน", no: "ไว้ก่อน", buyLight: "แลกตั๋วด้วยแสง {n} ✨", needLight: "แสงยังไม่พอ (มี {have}/{n}) ค่อย ๆ สะสมได้ ไม่ต้องรีบ", buyMoney: "ซื้อตั๋ว", passBtn: "Thailand Pass เที่ยวได้ทุกที่", soon: "เร็ว ๆ นี้", area: "เลือกสถานที่ท่องเที่ยวในพื้นที่นี้เพื่อเดินทาง", world: "ต่างประเทศเปิดเร็ว ๆ นี้ ตอนนี้เที่ยวไทยก่อนนะ", noFree: "ใช้สิทธิ์ฟรีครบ 10 ที่แล้ว", slots: "สิทธิ์ฟรี {used}/10 · ตั๋ว {t} ใบ", gotFree: "เลือกเป็นที่ฟรีแล้ว เที่ยวได้ตลอด 🌿", gotTicket: "ได้ตั๋วแล้ว เที่ยวได้ตลอด 🎫", calm: "ไม่มีวันหมดอายุ เลือกได้ตามใจ" },
        en: { free: "One of your free places", ticket: "Ticket owned", pass: "Thailand Pass", visitedBefore: "Visited before, yours to revisit", locked: "Needs a ticket or a free pick", useFree: "Use a free pick ({n}/10 left)", confirmFree: "Make \"{p}\" a free place? This can't be changed later", yes: "Confirm", no: "Not now", buyLight: "Get a ticket for {n} light ✨", needLight: "Not enough light yet ({have}/{n}). No rush, it adds up", buyMoney: "Buy ticket", passBtn: "Thailand Pass: go anywhere", soon: "Coming soon", area: "Pick a place in this area to travel there", world: "Other countries are coming soon. Thailand first!", noFree: "All 10 free picks used", slots: "Free picks {used}/10 · tickets {t}", gotFree: "Now a free place, yours to revisit 🌿", gotTicket: "Ticket ready, yours to revisit 🎫", calm: "Never expires. Choose whenever you like" },
        zh: { free: "你的免费地点", ticket: "已有门票", pass: "泰国通行证", visitedBefore: "去过了，可随时再访", locked: "需要门票或免费名额", useFree: "使用免费名额（剩 {n}/10）", confirmFree: "把“{p}”设为免费地点？选定后不能更改", yes: "确定", no: "先不要", buyLight: "用 {n} 点光换门票 ✨", needLight: "光还不够（{have}/{n}），慢慢攒，不着急", buyMoney: "购买门票", passBtn: "泰国通行证：哪里都能去", soon: "即将推出", area: "选择这个地区的景点再出发", world: "其他国家即将开放，先游泰国吧！", noFree: "10 个免费名额已用完", slots: "免费名额 {used}/10 · 门票 {t} 张", gotFree: "已设为免费地点，可随时再访 🌿", gotTicket: "门票已到手，可随时再访 🎫", calm: "永不过期，想选就选" },
        hi: { free: "आपकी मुफ़्त जगह", ticket: "टिकट है", pass: "थाईलैंड पास", visitedBefore: "पहले जा चुके हैं, फिर कभी भी जा सकते हैं", locked: "टिकट या मुफ़्त चुनाव चाहिए", useFree: "मुफ़्त चुनाव लगाएँ ({n}/10 बचे)", confirmFree: "\"{p}\" को मुफ़्त जगह बनाएँ? बाद में बदल नहीं सकते", yes: "पक्का", no: "अभी नहीं", buyLight: "{n} रोशनी से टिकट लें ✨", needLight: "रोशनी अभी कम है ({have}/{n})। जल्दी नहीं, धीरे-धीरे जुड़ेगी", buyMoney: "टिकट खरीदें", passBtn: "थाईलैंड पास: कहीं भी जाएँ", soon: "जल्द आ रहा है", area: "जाने के लिए इस इलाके की कोई जगह चुनें", world: "दूसरे देश जल्द खुलेंगे, पहले थाईलैंड!", noFree: "10 मुफ़्त चुनाव पूरे हो गए", slots: "मुफ़्त {used}/10 · टिकट {t}", gotFree: "अब मुफ़्त जगह है, फिर कभी भी जाएँ 🌿", gotTicket: "टिकट तैयार, फिर कभी भी जाएँ 🎫", calm: "कभी खत्म नहीं होता, जब मन हो चुनें" },
        es: { free: "Uno de tus lugares gratis", ticket: "Tienes boleto", pass: "Pase Tailandia", visitedBefore: "Ya fuiste, puedes volver cuando quieras", locked: "Necesita un boleto o una elección gratis", useFree: "Usar elección gratis (quedan {n}/10)", confirmFree: "¿Hacer de \"{p}\" un lugar gratis? No se puede cambiar después", yes: "Confirmar", no: "Ahora no", buyLight: "Boleto por {n} de luz ✨", needLight: "Aún no hay suficiente luz ({have}/{n}). Sin prisa, se va juntando", buyMoney: "Comprar boleto", passBtn: "Pase Tailandia: ve a todas partes", soon: "Muy pronto", area: "Elige un lugar de esta zona para viajar", world: "Otros países llegan pronto. ¡Primero Tailandia!", noFree: "Ya usaste las 10 elecciones gratis", slots: "Gratis {used}/10 · boletos {t}", gotFree: "Ahora es gratis, vuelve cuando quieras 🌿", gotTicket: "Boleto listo, vuelve cuando quieras 🎫", calm: "No caduca. Elige cuando quieras" },
        fr: { free: "Un de tes lieux gratuits", ticket: "Billet en poche", pass: "Pass Thaïlande", visitedBefore: "Déjà visité, tu peux y retourner", locked: "Il faut un billet ou un choix gratuit", useFree: "Utiliser un choix gratuit ({n}/10 restants)", confirmFree: "Faire de « {p} » un lieu gratuit ? Impossible de changer ensuite", yes: "Confirmer", no: "Pas maintenant", buyLight: "Billet pour {n} de lumière ✨", needLight: "Pas encore assez de lumière ({have}/{n}). Rien ne presse", buyMoney: "Acheter un billet", passBtn: "Pass Thaïlande : partout", soon: "Bientôt", area: "Choisis un lieu de cette zone pour y aller", world: "Les autres pays arrivent bientôt. La Thaïlande d'abord !", noFree: "Les 10 choix gratuits sont utilisés", slots: "Gratuits {used}/10 · billets {t}", gotFree: "Lieu gratuit, à revisiter quand tu veux 🌿", gotTicket: "Billet prêt, à revisiter quand tu veux 🎫", calm: "Sans date limite. Choisis quand tu veux" },
        ar: { free: "أحد أماكنك المجانية", ticket: "لديك تذكرة", pass: "تصريح تايلاند", visitedBefore: "زرته من قبل، يمكنك العودة متى شئت", locked: "يحتاج تذكرة أو اختيارًا مجانيًا", useFree: "استخدم اختيارًا مجانيًا (متبقٍ {n}/10)", confirmFree: "هل تجعل \"{p}\" مكانًا مجانيًا؟ لا يمكن التغيير لاحقًا", yes: "تأكيد", no: "ليس الآن", buyLight: "تذكرة مقابل {n} من الضوء ✨", needLight: "الضوء لا يكفي بعد ({have}/{n}). لا عجلة، سيتجمع", buyMoney: "اشترِ تذكرة", passBtn: "تصريح تايلاند: إلى كل مكان", soon: "قريبًا", area: "اختر مكانًا في هذه المنطقة للسفر إليه", world: "الدول الأخرى قريبًا. تايلاند أولًا!", noFree: "استخدمت الاختيارات المجانية العشرة", slots: "مجاني {used}/10 · تذاكر {t}", gotFree: "صار مكانًا مجانيًا، عُد متى شئت 🌿", gotTicket: "التذكرة جاهزة، عُد متى شئت 🎫", calm: "لا تنتهي صلاحيتها. اختر متى شئت" },
        pt: { free: "Um dos seus lugares grátis", ticket: "Ingresso garantido", pass: "Passe Tailândia", visitedBefore: "Já visitou, pode voltar quando quiser", locked: "Precisa de ingresso ou escolha grátis", useFree: "Usar escolha grátis (restam {n}/10)", confirmFree: "Tornar \"{p}\" um lugar grátis? Não dá para mudar depois", yes: "Confirmar", no: "Agora não", buyLight: "Ingresso por {n} de luz ✨", needLight: "Ainda falta luz ({have}/{n}). Sem pressa, vai juntando", buyMoney: "Comprar ingresso", passBtn: "Passe Tailândia: vá a qualquer lugar", soon: "Em breve", area: "Escolha um lugar desta área para viajar", world: "Outros países em breve. Primeiro a Tailândia!", noFree: "As 10 escolhas grátis já foram usadas", slots: "Grátis {used}/10 · ingressos {t}", gotFree: "Agora é grátis, volte quando quiser 🌿", gotTicket: "Ingresso pronto, volte quando quiser 🎫", calm: "Não expira. Escolha quando quiser" },
        ru: { free: "Одно из твоих бесплатных мест", ticket: "Билет есть", pass: "Пропуск по Таиланду", visitedBefore: "Уже был здесь, можно возвращаться", locked: "Нужен билет или бесплатный выбор", useFree: "Бесплатный выбор (осталось {n}/10)", confirmFree: "Сделать «{p}» бесплатным местом? Потом изменить нельзя", yes: "Подтвердить", no: "Не сейчас", buyLight: "Билет за {n} света ✨", needLight: "Света пока мало ({have}/{n}). Не спеши, он накопится", buyMoney: "Купить билет", passBtn: "Пропуск по Таиланду: куда угодно", soon: "Скоро", area: "Выбери место в этом районе, чтобы поехать", world: "Другие страны скоро. Сначала Таиланд!", noFree: "Все 10 бесплатных выборов использованы", slots: "Бесплатно {used}/10 · билетов {t}", gotFree: "Теперь бесплатно, возвращайся когда хочешь 🌿", gotTicket: "Билет готов, возвращайся когда хочешь 🎫", calm: "Без срока. Выбирай когда хочешь" },
        ja: { free: "あなたの無料スポット", ticket: "チケットあり", pass: "タイパス", visitedBefore: "行ったことがある場所。いつでも再訪できます", locked: "チケットか無料枠が必要です", useFree: "無料枠を使う（残り {n}/10）", confirmFree: "「{p}」を無料スポットにしますか？あとで変更できません", yes: "決定", no: "いまはやめる", buyLight: "ひかり {n} でチケット ✨", needLight: "ひかりがまだ足りません（{have}/{n}）。ゆっくりで大丈夫", buyMoney: "チケットを買う", passBtn: "タイパス：どこへでも", soon: "近日公開", area: "このエリアの観光スポットを選ぶと出かけられます", world: "ほかの国は近日公開。まずはタイから！", noFree: "無料枠10か所を使い切りました", slots: "無料 {used}/10 · チケット {t} 枚", gotFree: "無料スポットになりました。いつでも再訪OK 🌿", gotTicket: "チケット準備OK。いつでも再訪OK 🎫", calm: "期限なし。好きなときに選べます" }
    };
    const lang = () => (typeof L !== "undefined" && TX[L]) ? L : "th";
    function tt(k, v) { let s = (TX[lang()] || TX.th)[k] || TX.en[k] || k; if (v) for (const n in v) s = s.split("{" + n + "}").join(v[n]); return s; }
    function st() {
        if (!S.tix || typeof S.tix !== "object") S.tix = {};
        const x = S.tix;
        if (!Array.isArray(x.free)) x.free = [];
        if (!x.own || typeof x.own !== "object") x.own = {};
        if (!x.grand || typeof x.grand !== "object") { // ผู้เล่นเดิม: ที่ไทยที่เคยไปก่อนมีตั๋ว ให้เที่ยวซ้ำได้ต่อ
            x.grand = {};
            for (const id in (S.mapStamps || {})) x.grand[id] = 1;
            const a = (S.regionStamps && S.regionStamps.a) || {};
            for (const id in a) x.grand[id] = 1;
        }
        return x;
    }
    // ชนิดของจุดหมาย: สถานที่ไทย / พื้นที่ไทย / ต่างประเทศ
    function kind(p) {
        if (!p) return "none";
        if (p.dyn) {
            if (p.dyn.aid) return p.region === "th" ? "th-place" : "world";
            return p.region === "th" ? "th-area" : "world";
        }
        return p.region === "th" || p.country === "TH" ? "th-place" : "world";
    }
    function keyOf(p) { return !p ? null : p.dyn ? (p.dyn.aid || null) : p.id; }
    function status(p) {
        const k = kind(p), x = st(), id = keyOf(p);
        if (k === "th-area") return "area";
        if (k === "world") return "world";
        if (k !== "th-place" || !id) return "none";
        if (x.free.indexOf(id) >= 0) return "free";
        if (x.own[id]) return "ticket";
        if (x.pass) return "pass";
        if (x.grand[id]) return "grand";
        return "locked";
    }
    const allows = p => ["free", "ticket", "pass", "grand", "world", "none"].indexOf(status(p)) >= 0;
    function useFree(p) {
        const x = st(), id = keyOf(p);
        if (status(p) !== "locked" || x.free.length >= FREE_SLOTS) return false;
        x.free.push(id); save(); return true;
    }
    function buyLight(p) {
        const x = st(), id = keyOf(p);
        if (status(p) !== "locked" || (S.light || 0) < LIGHT_PRICE) return false;
        S.light -= LIGHT_PRICE; x.own[id] = { via: "light", day: new Date().toISOString().slice(0, 10) };
        save(); if (typeof renderTop === "function") renderTop(); return true;
    }
    function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
    // กล่องสถานะตั๋วบนการ์ดสถานที่ · คืนค่า true ถ้าเดินทางได้
    function render(box, p, name, onChange) {
        box.textContent = "";
        const s = status(p), x = st();
        box.hidden = s === "none";
        box.className = "htk htk-" + s;
        if (s === "none") return true;
        const head = el("p", "htk-head");
        if (s === "area") { head.textContent = "🧭 " + tt("area"); box.append(head); return false; }
        if (s === "world") { box.hidden = true; return true; }          // ต่างประเทศ: ยังไม่ใช้ระบบตั๋ว
        if (s !== "locked") {
            head.textContent = s === "free" ? "🌿 " + tt("free") : s === "ticket" ? "🎫 " + tt("ticket") : s === "pass" ? "🇹🇭 " + tt("pass") : "🏅 " + tt("visitedBefore");
            box.append(head, el("small", "htk-slots", tt("slots", { used: x.free.length, t: Object.keys(x.own).length })));
            return true;
        }
        head.textContent = "🔒 " + tt("locked"); box.append(head);
        const left = FREE_SLOTS - x.free.length;
        const row = el("div", "htk-row");
        const bFree = el("button", "htk-free", left > 0 ? tt("useFree", { n: left }) : tt("noFree")); bFree.type = "button"; bFree.disabled = left <= 0;
        bFree.addEventListener("click", () => {
            row.hidden = true;
            const ask = el("div", "htk-confirm");
            ask.append(el("p", null, tt("confirmFree", { p: name })));
            const yes = el("button", "htk-yes", tt("yes")), no = el("button", "htk-no", tt("no"));
            yes.type = no.type = "button";
            yes.addEventListener("click", () => { if (useFree(p)) { onChange(tt("gotFree")); } });
            no.addEventListener("click", () => { ask.remove(); row.hidden = false; bFree.focus(); });
            ask.append(yes, no); box.append(ask); no.focus();
        });
        const have = S.light || 0;
        const bLight = el("button", "htk-light", tt("buyLight", { n: LIGHT_PRICE })); bLight.type = "button";
        const lightNote = el("small", "htk-note"); lightNote.hidden = true;
        bLight.addEventListener("click", () => {
            if (have < LIGHT_PRICE) { lightNote.textContent = tt("needLight", { have: have, n: LIGHT_PRICE }); lightNote.hidden = false; return; }
            if (buyLight(p)) onChange(tt("gotTicket"));
        });
        const bMoney = el("button", "htk-money", tt("buyMoney") + (MONEY_ENABLED ? "" : " · " + tt("soon"))); bMoney.type = "button"; bMoney.disabled = !MONEY_ENABLED;
        const bPass = el("button", "htk-pass", "🇹🇭 " + tt("passBtn") + (MONEY_ENABLED ? "" : " · " + tt("soon"))); bPass.type = "button"; bPass.disabled = !MONEY_ENABLED;
        row.append(bFree, bLight, bMoney, bPass);
        box.append(row, lightNote, el("small", "htk-calm", tt("calm")));
        return false;
    }
    return { FREE_SLOTS, LIGHT_PRICE, MONEY_ENABLED, kind, keyOf, status, allows, useFree, buyLight, render, state: st };
})();
