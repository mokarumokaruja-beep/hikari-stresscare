#!/usr/bin/env node
// =====================================================================
// Hikari v31 - tools/kb-validate.js   Validates chat-kb/<lang>.js (the generated files)
//
//   node tools/kb-validate.js                 all 10 languages, strict
//   node tools/kb-validate.js --lang th,en    only these languages
//   node tools/kb-validate.js --partial       work in progress: missing entries/topics are warnings, not errors
//   node tools/kb-validate.js --md            print the count tables as Markdown
//   node tools/kb-validate.js --quiet         print errors and the summary line only
//
// Errors (exit 1): schema, duplicate ids, id/act/tier/answer-count mismatch across languages, more than one "?" per
// answer, answer length, unknown card ids, unknown placeholders, misplaced ~a/~c tags, an entry whose tagged answers
// cannot serve both strands, q/a that trigger HikariSafety.hasRiskText / hasAbuseText (unless the topic allows it),
// tier C without help+talk, medical-claim words, phone numbers or links in answers, wrong entry numbers.
// Warnings: leave-one-out misroutes (a phrasing that matches another topic better), duplicate phrasings, counts.
// =====================================================================
"use strict";
const fs = require("fs");
const path = require("path");
const H = require("./kb-harness");

const args = process.argv.slice(2);
const flag = function (f) { return args.indexOf(f) >= 0; };
const PARTIAL = flag("--partial"), MD = flag("--md"), QUIET = flag("--quiet");
let LANGS = H.LANGS.slice();
const li = args.indexOf("--lang");
if (li >= 0 && args[li + 1]) LANGS = args[li + 1].split(",").map(function (s) { return s.trim(); }).filter(function (l) { return H.LANGS.indexOf(l) >= 0; });

const TAX = JSON.parse(fs.readFileSync(path.join(H.ROOT, "chat-kb", "TAXONOMY.json"), "utf8"));
const TOPIC = {};
TAX.topics.forEach(function (t) { TOPIC[t.id] = t; });

const h = H.load({ kb: H.LANGS });
const S = h.get("HikariSafety");
const ACTIONS = h.get("CHAT_ACTIONS");
const KBAPI = h.get("HikariChat").core.kb;
const KBDATA = h.run("typeof HIKARI_KB === 'undefined' ? {} : HIKARI_KB");

const errors = [], warnings = [];
function err(l, id, msg) { errors.push("[" + l + "] " + (id || "-") + "  " + msg); }
function warn(l, id, msg) { warnings.push("[" + l + "] " + (id || "-") + "  " + msg); }

const LEN = { th: [30, 260], zh: [30, 200], ja: [30, 200] };
function lenOf(l) { return LEN[l] || [30, 360]; }
function chars(s) { return Array.from(s).length; }
function deaccent(s) { try { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC"); } catch (e) { return s; } }

// medical-claim words (wellness wording only) · disclaimers like "ไม่ใช่การวินิจฉัย" / "not a diagnosis" are removed first
const MED = {
    th: /(รักษา|บำบัดโรค|วินิจฉัย|หายขาด|ลดอาการ|ยานอนหลับ|ยาต้านเศร้า|ยาคลายเครียด|ยากันชัก)/,
    en: /\b(cure[sd]?|curing|treatment|diagnos\w*|clinically proven|heals?|medication|antidepressant\w*|sleeping pills?|prescri\w*)\b/i,
    zh: /(治疗|治愈|诊断|药物|安眠药|處方|处方)/, ja: /(治療|治る|治す|診断|薬)/, hi: /(इलाज|उपचार|निदान|दवा)/,
    es: /\b(cura|curar|tratamiento|diagnostic\w*|medicacion|medicamento\w*|pastillas?)\b/i,
    fr: /\b(guerir|gueri\w*|traitement|diagnostic\w*|medicament\w*)\b/i, ar: /(علاج|يعالج|تشخيص|دواء|ادويه)/,
    pt: /\b(cura|curar|tratamento|diagnostic\w*|medicamento\w*|remedio\w*)\b/i, ru: /(лечени|вылеч|диагноз|лекарств|таблетк)/i
};
const DISCLAIM = [/ไม่ใช่การวินิจฉัย/g, /not a diagnosis/gi, /不是诊断/g, /診断ではありません|診断ではない/g, /no es un diagnostico/gi, /n'est pas un diagnostic|pas un diagnostic/gi,
    /nao e um diagnostico/gi, /не (является )?диагноз\w*/gi, /निदान नहीं/g, /ليس تشخيصا/g, /นักบำบัด/g, /\btherapist\b/gi, /silent treatment/gi];
const PHONE = /\d[\d\s-]{1,}\d/;           // 3+ digits in a row (with spaces/dashes) → phone-like
const LINK = /(https?:|www\.|\.com\b|\.co\b|\.th\b|\.org\b|@\w)/i;

// ---------- per-language checks ----------
const byLang = {};
LANGS.forEach(function (l) {
    const list = KBDATA[l];
    if (!Array.isArray(list)) { err(l, null, "chat-kb/" + l + ".js missing or HIKARI_KB." + l + " not an array"); byLang[l] = {}; return; }
    const ids = {};
    const qSeen = {};
    list.forEach(function (e, i) {
        const where = e && e.id ? e.id : "#" + i;
        if (!e || typeof e !== "object") { err(l, where, "entry is not an object"); return; }
        const m = /^([a-z]+_[a-z0-9_]+)\.(\d{2})$/.exec(e.id || "");
        if (!m) { err(l, where, "id must look like <topic>.NN"); return; }
        if (ids[e.id]) err(l, e.id, "duplicate id");
        ids[e.id] = e;
        const topic = TOPIC[m[1]];
        if (!topic) { err(l, e.id, "unknown topic " + m[1]); return; }
        if (e.t !== m[1]) err(l, e.id, "t must equal the id's topic (" + m[1] + ")");
        if (e.tier !== topic.tier) err(l, e.id, "tier " + e.tier + " differs from TAXONOMY (" + topic.tier + ")");
        const n = parseInt(m[2], 10);
        if (n < 1 || n > TAX.targets[topic.tier]) err(l, e.id, "entry number out of range 01.." + TAX.targets[topic.tier]);
        // act
        if (!Array.isArray(e.act) || e.act.length < 1 || e.act.length > 3) err(l, e.id, "act must have 1-3 card ids");
        (e.act || []).forEach(function (a) { if (!Object.prototype.hasOwnProperty.call(ACTIONS, a)) err(l, e.id, "unknown card id '" + a + "'"); });
        if (e.act && new Set(e.act).size !== e.act.length) err(l, e.id, "duplicate card id in act");
        if (topic.tier === "C" && !(e.act || []).includes("help")) err(l, e.id, "tier C: act must include 'help'");
        if (topic.tier === "C" && !(e.act || []).includes("talk")) err(l, e.id, "tier C: act must include 'talk'");
        // q
        if (!Array.isArray(e.q) || e.q.length < 2 || e.q.length > 4) err(l, e.id, "q must have 2-4 phrasings");
        (e.q || []).forEach(function (q) {
            if (typeof q !== "string" || !q.trim()) { err(l, e.id, "empty phrasing"); return; }
            if (chars(q) > 140) err(l, e.id, "phrasing longer than 140 chars: " + q.slice(0, 30));
            if (!topic.allowRisk && S.hasRiskText(q)) err(l, e.id, "phrasing triggers hasRiskText (unreachable, rephrase): " + q);
            if (!topic.allowAbuse && S.hasAbuseText(q)) err(l, e.id, "phrasing triggers hasAbuseText (unreachable, rephrase): " + q);
            const k = S.normalize(q);
            if (qSeen[k] && qSeen[k] !== e.id) warn(l, e.id, "same phrasing as " + qSeen[k] + ": " + q);
            qSeen[k] = e.id;
        });
        // a
        if (!Array.isArray(e.a) || e.a.length < 1 || e.a.length > 2) err(l, e.id, "a must have 1-2 answers");
        const tags = { a: 0, c: 0, none: 0 };
        (e.a || []).forEach(function (a0, ai) {
            if (typeof a0 !== "string") { err(l, e.id, "answer " + ai + " is not a string"); return; }
            const tm = /^~([ac]) /.exec(a0);
            tags[tm ? tm[1] : "none"]++;
            const a = tm ? a0.slice(3) : a0;
            if (/~[a-z]/.test(a)) err(l, e.id, "answer " + ai + ": ~a/~c tag only allowed at the very start");
            const len = chars(a), lim = lenOf(l);
            if (len < lim[0] || len > lim[1]) err(l, e.id, "answer " + ai + " length " + len + " (allowed " + lim[0] + "-" + lim[1] + ")");
            const qm = (a.match(/[?？؟]/g) || []).length;
            if (qm > 1) err(l, e.id, "answer " + ai + " has " + qm + " question marks (max 1)");
            const ph = a.match(/\{[^}]*\}/g) || [];
            ph.forEach(function (p) { if (p !== "{pet}" && p !== "{s}") err(l, e.id, "answer " + ai + ": unknown placeholder " + p); });
            if (!topic.allowRisk && S.hasRiskText(a)) err(l, e.id, "answer " + ai + " triggers hasRiskText");
            if (!topic.allowAbuse && S.hasAbuseText(a)) err(l, e.id, "answer " + ai + " triggers hasAbuseText");
            let plain = deaccent(a);
            DISCLAIM.forEach(function (re) { plain = plain.replace(re, " "); });
            const med = MED[l] && MED[l].exec(plain);
            if (med) (topic.cat === "care" ? warn : err)(l, e.id, "answer " + ai + ": medical-claim word '" + med[0] + "' (use wellness wording)");
            if (PHONE.test(a.replace(/\d+[-–]\d+(?:[-–]\d+)*/g, function (x) { return x.length <= 9 ? "" : x; }))) err(l, e.id, "answer " + ai + ": looks like a phone number (cards show hotlines)");
            if (LINK.test(a)) err(l, e.id, "answer " + ai + ": link or address in answer");
            if (/[ก-๙]/.test(a) && l !== "th") err(l, e.id, "answer " + ai + ": Thai text in a non-Thai language");
        });
        if ((tags.a || tags.c) && !(tags.none || (tags.a && tags.c))) err(l, e.id, "tagged answers must come as an ~a + ~c pair, or add an untagged answer");
    });
    byLang[l] = ids;
});

// ---------- cross-language consistency (reference: en, else th) ----------
const REF = LANGS.indexOf("en") >= 0 && KBDATA.en ? "en" : (LANGS.indexOf("th") >= 0 && KBDATA.th ? "th" : null);
if (REF) {
    const ref = byLang[REF];
    LANGS.forEach(function (l) {
        if (l === REF) return;
        const ids = byLang[l] || {};
        const core = (l === "th" || l === "en");
        Object.keys(ref).forEach(function (id) {
            const a = ref[id], b = ids[id];
            if (!b) { ((PARTIAL || !core) && PARTIAL ? warn : err)(l, id, "missing (present in " + REF + ")"); return; }
            if ((a.act || []).join(",") !== (b.act || []).join(",")) err(l, id, "act differs from " + REF);
            if (a.tier !== b.tier) err(l, id, "tier differs from " + REF);
            if ((a.a || []).length !== (b.a || []).length) err(l, id, "answer count " + (b.a || []).length + " differs from " + REF + " (" + (a.a || []).length + ")");
            const tags = function (e) { return (e.a || []).map(function (x) { const m = /^~([ac]) /.exec(x); return m ? m[1] : "-"; }).join(""); };
            if (tags(a) !== tags(b)) err(l, id, "~a/~c tags differ from " + REF + " (" + tags(a) + " vs " + tags(b) + ")");
        });
        Object.keys(ids).forEach(function (id) { if (!ref[id]) err(l, id, "not present in " + REF); });
    });
}

// ---------- topic completeness ----------
const counts = {};   // lang -> topic -> n
LANGS.forEach(function (l) {
    counts[l] = {};
    Object.keys(byLang[l] || {}).forEach(function (id) { const t = id.split(".")[0]; counts[l][t] = (counts[l][t] || 0) + 1; });
    TAX.topics.forEach(function (t) {
        const n = counts[l][t.id] || 0, target = TAX.targets[t.tier];
        if (n && n !== target) (PARTIAL ? warn : err)(l, t.id, "topic has " + n + " entries, target " + target);
        if (!n && !PARTIAL) err(l, t.id, "topic has no entries (use --partial while batches are in progress)");
    });
});

// ---------- held-out misroutes (warnings) ----------
// For k = 0..3, phrasing k of every entry is removed from the index and then matched (with the keyword-engine intent,
// as at runtime). A warning is shown only when the KB would really answer with another topic (score over threshold).
const misroutes = {};
const CHAT = h.get("HikariChat").core;
LANGS.forEach(function (l) {
    const list = KBDATA[l];
    if (!Array.isArray(list) || list.length < 20) return;
    let n = 0, total = 0, answered = 0;
    for (let k = 0; k < 4; k++) {
        KBDATA[l] = list.map(function (e) { return Object.assign({}, e, { q: (e.q || []).filter(function (_, i) { return i !== k; }) }); });
        KBAPI.reset();
        list.forEach(function (e) {
            const q = (e.q || [])[k];
            if (!q) return;
            total++;
            const intent = CHAT.detect(q, l).intent;
            const r = KBAPI.rank(q, l, { intent: intent });
            const top = r[0];
            if (!top || top.score < KBAPI.threshold(top, intent)) return;
            answered++;
            if (top.e.t === e.t) return;
            n++;
            const nb = (TOPIC[e.t].neighbours || []).indexOf(top.e.t) >= 0 ? " (neighbour)" : "";
            warn(l, e.id, "misroute: \"" + q + "\" → " + top.e.id + " " + top.score.toFixed(2) + nb);
        });
    }
    KBDATA[l] = list;
    KBAPI.reset();
    misroutes[l] = { n: n, total: total, answered: answered };
});

// ---------- report ----------
function table() {
    const rows = [];
    const batches = [0, 1, 2, 3, 4];
    rows.push("| Language | " + batches.map(function (b) { return "Batch " + b; }).join(" | ") + " | Total | Target |");
    rows.push("|---|" + batches.map(function () { return "---"; }).join("|") + "|---|---|");
    const target = TAX.topics.reduce(function (s, t) { return s + TAX.targets[t.tier]; }, 0);
    LANGS.forEach(function (l) {
        const per = batches.map(function (b) {
            return TAX.topics.filter(function (t) { return t.batch === b; }).reduce(function (s, t) { return s + (counts[l][t.id] || 0); }, 0);
        });
        rows.push("| " + l + " | " + per.join(" | ") + " | " + per.reduce(function (a, b) { return a + b; }, 0) + " | " + target + " |");
    });
    return rows.join("\n");
}
function topicTable() {
    const rows = ["| Topic | Tier | Batch | Target | " + LANGS.join(" | ") + " |", "|---|---|---|---|" + LANGS.map(function () { return "---"; }).join("|") + "|"];
    TAX.topics.forEach(function (t) {
        rows.push("| " + t.id + " | " + t.tier + " | " + t.batch + " | " + TAX.targets[t.tier] + " | " + LANGS.map(function (l) { return counts[l][t.id] || 0; }).join(" | ") + " |");
    });
    return rows.join("\n");
}
if (MD) {
    console.log("## Entries per batch\n\n" + table() + "\n\n## Entries per topic\n\n" + topicTable() + "\n");
} else if (!QUIET) {
    console.log(table().replace(/\|/g, " ").replace(/ ---/g, ""));
}
if (!QUIET && warnings.length) {
    const show = process.env.KB_ALLWARN ? warnings : warnings.slice(0, 60);
    console.log("\nWarnings (" + warnings.length + ")" + (warnings.length > show.length ? ", first " + show.length : "") + ":\n  " + show.join("\n  "));
}
if (errors.length) console.log("\nErrors (" + errors.length + "):\n  " + errors.slice(0, 200).join("\n  ") + (errors.length > 200 ? "\n  …" : ""));
const mr = Object.keys(misroutes).map(function (l) { const m = misroutes[l]; return l + " " + m.n + "/" + m.answered + " answered (" + Math.round(100 * m.answered / Math.max(1, m.total)) + "% of " + m.total + " held-out)"; }).join(", ");
console.log("\nkb-validate: " + errors.length + " error(s), " + warnings.length + " warning(s)" + (mr ? " · held-out misroutes " + mr : "") + (PARTIAL ? " · --partial" : ""));
process.exit(errors.length ? 1 : 0);
