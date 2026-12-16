// v31 souvenirs: node unit tests · run: node /home/claude/work/tests/sv-unit.js [repoDir]
// Loads safety.js, game-souvenirs.js, game-friends.js into this context (no DOM) and checks the core.
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const DIR = process.argv[2] || "/home/claude/work/wt-souvenir";
function load(f, extra) { vm.runInThisContext(fs.readFileSync(path.join(DIR, f), "utf8") + (extra || ""), { filename: f }); }
load("safety.js", "\n;globalThis.HikariSafety = HikariSafety;");
load("game-souvenirs.js");
load("game-friends.js");
const SV = globalThis.HikariSouvenirs, C = SV.core, F = globalThis.HikariFriends.core, H = globalThis.HikariSafety;
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log("FAIL:", msg); } }

const IDS = ["doi-inthanon", "krabi", "erawan-waterfall", "lopburi-sunflower", "floating-market", "phu-chi-fa", "chiang-mai-yi-peng", "ayutthaya", "khao-yai", "phang-nga",
    "bangkok-chao-phraya", "bangkok-lumphini", "chiang-rai-white-temple", "sukhothai", "pai", "koh-samui", "hua-hin", "nan", "khao-sok", "phuket-old-town",
    "kyoto-philosophers-path", "tokyo-shinjuku-gyoen", "seoul-namsan", "taipei-elephant-mountain", "singapore-gardens-by-the-bay", "bali-ubud-rice-terraces", "hanoi-hoan-kiem", "luang-prabang",
    "sydney-bondi-coogee", "queenstown", "paris-seine", "london-hyde-park", "lucerne", "santorini", "thingvellir", "new-york-central-park", "lake-louise", "rio-copacabana",
    "cape-town-table-mountain", "marrakech"];
const LANGS = ["th", "en", "zh", "hi", "es", "fr", "ar", "pt", "ru", "ja"];

// ---- catalog: 40 × 3, complete in 10 languages ----
ok(JSON.stringify(C.PLACE_IDS) === JSON.stringify(IDS), "place ids = the 40-id contract in order (got " + C.PLACE_IDS.length + ")");
ok(C.ITEMS.length === 120, "120 items (got " + C.ITEMS.length + ")");
const seenNames = {};
C.ITEMS.forEach(function (it) {
    ok(/^[a-z0-9-]+-[123]$/.test(it.id), "id format " + it.id);
    ok(typeof it.icon === "string" && it.icon.length > 0 && it.icon.length <= 8, "icon " + it.id);
    LANGS.forEach(function (l) {
        const raw = it.tx[l];
        ok(typeof raw === "string" && raw.split("|").length === 6 && raw.split("|").every(function (x) { return x.trim().length > 0; }), "6 parts " + it.place + " " + l);
        const t = C.itemText(it.id, l);
        ok(t.name && t.desc && t.name !== it.id, "text " + it.id + " " + l);
        ok(t.name.length <= 60 && t.desc.length <= 110, "length " + it.id + " " + l + " " + t.name.length + "/" + t.desc.length);
        ok(!/[<>"]/.test(t.name + t.desc), "no markup chars " + it.id + " " + l);
        if (l !== "th" && l !== "en") ok(t.name !== C.itemText(it.id, "th").name, "not Thai fallback " + it.id + " " + l);
        if (l === "ar" || l === "ja" || l === "zh" || l === "ru" || l === "hi") ok(!/[฀-๿]/.test(t.name + t.desc), "no Thai script in " + l + " " + it.id);
        const k = l + ":" + t.name;
        if (l === "en") { ok(!seenNames[k], "unique en name " + t.name); seenNames[k] = 1; }
    });
});
// ---- prices ----
IDS.forEach(function (pid) {
    const its = C.BY_PLACE[pid] || [];
    ok(its.length === 3, "3 items at " + pid);
    ok(its.filter(function (x) { return x.premium; }).length === 1 && its[2] && its[2].premium, "1 premium (3rd) at " + pid);
    its.slice(0, 2).forEach(function (x) { ok(Number.isInteger(x.price) && x.price >= 3 && x.price <= 12, "light price 3–12 " + x.id + " " + x.price); });
});
ok(C.PREMIUM_COPY >= 3 && C.PREMIUM_COPY <= 12, "premium extra copy price within light range");

// ---- no string triggers safety detectors (risk / abuse / friends' mean+contact filters) ----
const allText = [];
C.ITEMS.forEach(function (it) { LANGS.forEach(function (l) { const t = C.itemText(it.id, l); allText.push([it.id + " " + l, t.name], [it.id + " " + l, t.desc]); }); });
LANGS.forEach(function (l) { Object.keys(C.TX[l]).forEach(function (k) { allText.push([l + "." + k, C.TX[l][k].replace(/\{\w+\}/g, "x")]); }); });
allText.forEach(function (p) {
    ok(!H.hasRiskText(p[1]), "risk false-hit: " + p[0] + " = " + p[1]);
    ok(!H.hasAbuseText(p[1]), "abuse false-hit: " + p[0] + " = " + p[1]);
    ok(!F.hasMean(p[1]), "mean false-hit: " + p[0] + " = " + p[1]);
});
// ---- UI dictionary complete ----
const keys = Object.keys(C.TX.th);
LANGS.forEach(function (l) {
    ok(C.TX[l], "TX " + l);
    keys.forEach(function (k) { ok(typeof C.TX[l][k] === "string" && C.TX[l][k].length > 0, "TX " + l + "." + k); });
    ok(Object.keys(C.TX[l]).length === keys.length, "TX key count " + l);
    if (l !== "th") keys.forEach(function (k) { ok(!/[฀-๿]/.test(C.TX[l][k]), "Thai leak " + l + "." + k); });
    keys.forEach(function (k) { const ph = (C.TX.th[k].match(/\{\w+\}/g) || []).sort().join(); ok((C.TX[l][k].match(/\{\w+\}/g) || []).sort().join() === ph, "placeholders " + l + "." + k); });
});
// ---- placeName fallback (no HIKARI_PLACES in node) & with a stub ----
ok(C.placeName("santorini", "en") === "Santorini", "title-case fallback");
ok(C.placeName("new-york-central-park", "th") === "New York Central Park", "title-case multiword");
globalThis.HIKARI_PLACES = [{ id: "santorini", region: "world", name: { en: "Santorini X", th: "ซานโตรินี X" }, fact: { en: "Fact" } }];
ok(C.placeName("santorini", "th") === "ซานโตรินี X" && C.placeName("santorini", "fr") === "Santorini X", "HIKARI_PLACES names used when present");
ok(C.placeFact("santorini", "ja") === "Fact", "fact fallback en");
delete globalThis.HIKARI_PLACES;
ok(C.region("pai") === "th" && C.region("lucerne") === "world", "region fallback");

// ---- premium gating & distress ----
function st() { return C.fixState({}); }
const P = "santorini-3", L1 = "santorini-1";
let s = st();
ok(C.offer(P, s, { plan: "free", distress: false, low: false }).mode === "label", "free: premium shows calm label");
ok(C.offer(P, s, { plan: "free", distress: false, low: true }).mode === "hidden", "free + low mood: label hidden");
ok(C.offer(P, s, { plan: "free", distress: true, low: true }).mode === "hidden", "free + distress: hidden");
ok(C.offer(P, s, { plan: "premium", distress: true, low: true }).mode === "hidden", "premium + distress: premium hidden entirely");
ok(C.offer(P, s, { plan: "careplus", distress: true, low: false }).mode === "hidden", "care+ + distress: hidden");
ok(C.offer(L1, s, { plan: "free", distress: true, low: true }).mode === "buy", "light items stay (free currency) in distress");
ok(C.acquire(P, s, { plan: "free", distress: false, low: false }, 999).ok === false, "free cannot acquire premium");
ok(!s.owned[P], "nothing granted to free");
let r = C.acquire(P, s, { plan: "premium", distress: false, low: false }, 0);
ok(r.ok && r.cost === 0 && s.owned[P] === 1 && s.claimed[P] === 1, "premium: first copy free");
ok(C.offer(P, s, { plan: "premium", distress: false, low: false }).mode === "buy", "premium: then buy copies");
r = C.acquire(P, s, { plan: "premium", distress: false, low: false }, 5);
ok(!r.ok && r.reason === "light" && s.owned[P] === 1, "premium copy needs light");
r = C.acquire(P, s, { plan: "careplus", distress: false, low: false }, 50);
ok(r.ok && r.cost === C.PREMIUM_COPY && s.owned[P] === 2, "care+ buys extra copy with light");
ok(C.acquire(P, s, { plan: "premium", distress: true, low: true }, 99).ok === false, "no premium acquire in distress");
r = C.acquire(L1, s, { plan: "free" }, 2);
ok(!r.ok && r.reason === "light", "light item needs enough light");
r = C.acquire(L1, s, { plan: "free" }, 20);
ok(r.ok && r.cost === C.item(L1).price && s.owned[L1] === 1, "light item bought");
ok(C.acquire("nope-1", s, { plan: "premium" }, 99).ok === false, "unknown id rejected");

// ---- postcards, notes ----
s = st();
ok(C.visit("pai", s, "2026-12-01") === true && s.cards.pai.date === "2026-12-01" && !s.cards.pai.gift, "visit unlocks card");
ok(C.visit("pai", s, "2026-12-02") === false && s.cards.pai.date === "2026-12-01", "second visit keeps first date");
ok(C.visit("atlantis", s) === false, "unknown place ignored");
let n = C.setNote("pai", "  ลมเย็นสบาย‮ น้องชอบมาก  ", s);
ok(n.note === "ลมเย็นสบาย น้องชอบมาก" && n.flag === "" && s.cards.pai.note === n.note, "note cleaned + saved");
n = C.setNote("pai", "x".repeat(200), s);
ok(Array.from(n.note).length === 80, "note capped at 80");
n = C.setNote("pai", "อยากตาย", s);
ok(n.flag === "risk" && s.cards.pai.note === "อยากตาย", "risk note: flagged, still saved");
n = C.setNote("pai", "I want to kill myself", s);
ok(n.flag === "risk", "risk en");
const abuseSample = ["เขาตีฉันทุกวัน", "he hits me every day", "my partner hits me"].find(function (x) { return H.hasAbuseText(x) && !H.hasRiskText(x); });
if (abuseSample) { n = C.setNote("pai", abuseSample, s); ok(n.flag === "abuse" && s.cards.pai.note === n.note, "abuse note flagged + saved"); }
else console.log("note: no abuse sample matched hasAbuseText; skipped abuse-flag check");
ok(C.setNote("krabi", "hi", s) === null, "no note without card");

// ---- shelf (show max 3) ----
s = st();
["pai-1", "pai-2", "krabi-1", "krabi-2"].forEach(function (id) { s.owned[id] = 1; });
ok(C.toggleShow("pai-1", s) === "on" && C.toggleShow("pai-2", s) === "on" && C.toggleShow("krabi-1", s) === "on", "show 3");
ok(C.toggleShow("krabi-2", s) === "full" && s.shown.length === 3, "4th refused");
ok(C.toggleShow("pai-1", s) === "off" && s.shown.length === 2, "toggle off");
ok(C.toggleShow("lucerne-1", s) === "none", "cannot show unowned");
// old / broken saves
const broken = C.fixState({ owned: { "pai-1": 3, "bogus-1": 2, "krabi-2": -1, "nan-1": "2" }, cards: { pai: { date: "2026-01-01", note: "" }, xx: {} }, shown: ["pai-1", "pai-1", "bogus-1", "krabi-2"] });
ok(broken.owned["pai-1"] === 3 && !broken.owned["bogus-1"] && !broken.owned["krabi-2"] && broken.owned["nan-1"] === 2, "fixState cleans owned");
ok(broken.cards.pai && !broken.cards.xx && JSON.stringify(broken.shown) === '["pai-1"]', "fixState cleans cards/shown");
ok(JSON.stringify(C.fixState(null).owned) === "{}" && Array.isArray(C.fixState(undefined).shown), "fixState defaults");

// ---- gifting: consume once, receive, schema round-trip & rejection ----
s = st();
s.owned["lucerne-1"] = 1;
s.shown = ["lucerne-1"];
ok(C.consume("lucerne-1", "ABCDEFGHIJ", s) === true && !s.owned["lucerne-1"] && s.shown.length === 0, "consume last copy + unshow");
ok(C.consume("lucerne-1", "ABCDEFGHIJ", s) === false, "same gift id not consumed twice");
ok(C.consume("lucerne-1", "ABCDEFGHIK", s) === false, "nothing left to consume");
let rcv = st();
ok(C.receive("lucerne-1", rcv, "2026-12-10") === true && rcv.owned["lucerne-1"] === 1 && rcv.cards.lucerne.gift === true, "receive: item + gift postcard");
ok(C.visit("lucerne", rcv, "2026-12-11") === true && !rcv.cards.lucerne.gift && rcv.cards.lucerne.date === "2026-12-11", "visiting later turns gift card into visited");
rcv = st();
C.visit("pai", rcv, "2026-11-01");
C.receive("pai-2", rcv, "2026-12-10");
ok(!rcv.cards.pai.gift && rcv.cards.pai.date === "2026-11-01", "receive keeps an existing visited card");
ok(C.receive("bogus-9", rcv) === false, "receive rejects unknown");

const gift = F.makeGift({ code: "ABCDEFGH", sticker: F.STICKERS[0].id, msg: 0, sv: "lucerne-1" });
ok(gift.sv === "lucerne-1", "makeGift carries sv");
const hash = "#g=" + F.encode(gift);
let pr = F.parseHash(hash);
ok(pr && pr.data && pr.data.sv === "lucerne-1" && pr.data.i === gift.i, "round-trip sv");
const noSv = F.makeGift({ code: "ABCDEFGH", sticker: F.STICKERS[0].id, msg: 0 });
pr = F.parseHash("#g=" + F.encode(noSv));
ok(pr && pr.data && !("sv" in pr.data), "gift without sv still valid");
[["unknown", "atlantis-1"], ["number", 5], ["proto", "__proto__"], ["long", "a".repeat(80)], ["empty", ""], ["html", "<b>x</b>"]].forEach(function (c) {
    const g = Object.assign({}, gift, { sv: c[1] });
    const res = F.parseHash("#g=" + F.encode(g));
    ok(res && res.error === "schema", "reject sv " + c[0]);
});
const extra = Object.assign({}, gift, { zz: 1 });
ok(F.parseHash("#g=" + F.encode(extra)).error === "schema", "unknown key still rejected");
let fr = F.fixState({});
pr = F.parseHash(hash);
ok(F.addGift(fr, pr.data) === "added" && fr.mail[0].sv === "lucerne-1", "mailbox keeps sv");
ok(F.addGift(fr, pr.data) === "dup", "re-open deduped");
// visit/trip links untouched
const v = F.makeVisit({ code: "ABCDEFGH", world: "cat" });
ok(!F.parseHash("#f=" + F.encode(v)).error, "visit link still valid");
ok(F.parseHash("#f=" + F.encode(Object.assign({}, v, { sv: "pai-1" }))).error === "schema", "sv not accepted on visit links");

// ---- counts ----
s = st();
C.visit("pai", s); C.visit("lucerne", s); s.owned["pai-1"] = 2;
const cn = C.counts(s);
ok(cn.th === 1 && cn.world === 1 && cn.thTotal === 20 && cn.worldTotal === 20 && cn.owned === 1, "counts");

console.log((fail ? "FAILED " : "OK ") + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
