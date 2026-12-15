#!/usr/bin/env node
// =====================================================================
// Hikari v31 - tools/kb-build.js
// Builds the chat knowledge base from compact source files:
//   tools/kb-src/<topic>.txt          Thai + English (writers, phase 2)
//   tools/kb-src/<lang>/<topic>.txt   one other language (translators, phase 3)
// into chat-kb/<lang>.js (10 languages, batch blocks 0..4) and chat-kb/TAXONOMY.md.
//
// Source format (one file per topic, UTF-8, '#' starts a comment line):
//   @01 act=sigh,qb            entry header: number 01..NN (= sub-situation NN in TAXONOMY.json), 1-3 card ids
//   th? user phrasing          2-4 per language: how a user might say it (q)
//   en? user phrasing
//   th= pet answer             1-2 per language, same count in every language (a); may start with "~a " (ACT) or "~c " (CBT)
//   en= pet answer
// Translator files repeat only the headers (act= is optional there and must match) and their own lines, e.g. "zh? …" / "zh= …".
//
// Usage: node tools/kb-build.js [--quiet]
// The generated files are never edited by hand: on a merge conflict in chat-kb/*.js, rerun this script.
// =====================================================================
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SRC = path.join(__dirname, "kb-src");
const OUT = path.join(ROOT, "chat-kb");
const LANGS = ["th", "en", "zh", "hi", "es", "fr", "ar", "pt", "ru", "ja"];
const BATCHES = [0, 1, 2, 3, 4];
const quiet = process.argv.includes("--quiet");

const TAX = JSON.parse(fs.readFileSync(path.join(OUT, "TAXONOMY.json"), "utf8"));
const TOPIC = {};
TAX.topics.forEach(function (t) { TOPIC[t.id] = t; });

const problems = [];
function problem(file, line, msg) { problems.push(path.relative(ROOT, file) + (line ? ":" + line : "") + "  " + msg); }

// ----- parse one source file → { "01": { act:[..]|null, line, langs: { th: {q:[],a:[]}, ... } } } -----
function parse(file, allowed) {
    const out = {};
    let cur = null;
    fs.readFileSync(file, "utf8").split(/\r?\n/).forEach(function (raw, i) {
        const line = raw.replace(/\s+$/, "");
        const n = i + 1;
        if (!line.trim() || /^\s*#/.test(line)) return;
        let m = /^@(\d{2})(?:\s+act=([\w,]*))?\s*$/.exec(line);
        if (m) {
            if (out[m[1]]) problem(file, n, "duplicate entry @" + m[1]);
            cur = out[m[1]] = { act: m[2] ? m[2].split(",").filter(Boolean) : null, line: n, langs: {} };
            return;
        }
        m = /^([a-z]{2})([?=])\s?(.*)$/.exec(line);
        if (!m) { problem(file, n, "cannot read line (expected @NN, xx? or xx=): " + line.slice(0, 40)); return; }
        if (!cur) { problem(file, n, "text before the first @NN header"); return; }
        if (allowed.indexOf(m[1]) < 0) { problem(file, n, "language '" + m[1] + "' not allowed in this file"); return; }
        const text = m[3].trim();
        if (!text) { problem(file, n, "empty text"); return; }
        const L = cur.langs[m[1]] || (cur.langs[m[1]] = { q: [], a: [] });
        (m[2] === "?" ? L.q : L.a).push(text);
    });
    return out;
}

// ----- collect -----
const data = {};   // lang -> batch -> [entries]
LANGS.forEach(function (l) { data[l] = {}; BATCHES.forEach(function (b) { data[l][b] = []; }); });
const baseFiles = fs.existsSync(SRC) ? fs.readdirSync(SRC).filter(function (f) { return /\.txt$/.test(f); }) : [];
const baseActs = {};   // id -> act (from th/en files)

TAX.topics.forEach(function (topic) {
    const file = path.join(SRC, topic.id + ".txt");
    if (!fs.existsSync(file)) return;
    const parsed = parse(file, ["th", "en"]);
    const nums = Object.keys(parsed).sort();
    nums.forEach(function (num) {
        const e = parsed[num];
        const id = topic.id + "." + num;
        if (!e.act || !e.act.length) problem(file, e.line, id + ": missing act=");
        baseActs[id] = e.act || [];
        ["th", "en"].forEach(function (l) {
            const L = e.langs[l];
            if (!L) return;   // validator reports missing languages
            data[l][topic.batch].push({ id: id, t: topic.id, tier: topic.tier, act: e.act || [], q: L.q, a: L.a });
        });
    });
    // overlays for the other 8 languages
    LANGS.slice(2).forEach(function (l) {
        const lf = path.join(SRC, l, topic.id + ".txt");
        if (!fs.existsSync(lf)) return;
        const tr = parse(lf, [l]);
        Object.keys(tr).sort().forEach(function (num) {
            const id = topic.id + "." + num;
            const e = tr[num];
            if (!parsed[num]) { problem(lf, e.line, id + ": no such entry in the Thai/English source"); return; }
            if (e.act && e.act.join(",") !== (parsed[num].act || []).join(",")) problem(lf, e.line, id + ": act= differs from the source; remove it or copy it exactly");
            const L = e.langs[l];
            if (!L) return;
            data[l][topic.batch].push({ id: id, t: topic.id, tier: topic.tier, act: (parsed[num].act || []).slice(), q: L.q, a: L.a });
        });
    });
});
baseFiles.forEach(function (f) {
    if (!TOPIC[f.replace(/\.txt$/, "")]) problem(path.join(SRC, f), 0, "file name is not a topic id in TAXONOMY.json");
});

// ----- write chat-kb/<lang>.js -----
// topic → engine intents (game-chat.js gives +0.12 when the keyword engine points to the same area)
// topic → anchor keywords per language ("keys" in TAXONOMY.json): +0.10 when the user's message contains one
const META = JSON.stringify({
    intents: TAX.topics.reduce(function (o, t) { o[t.id] = t.intents; return o; }, {}),
    keys: TAX.topics.reduce(function (o, t) { if (t.keys) o[t.id] = t.keys; return o; }, {})
});
function js(v) { return JSON.stringify(v); }
let total = {};
LANGS.forEach(function (l) {
    const lines = [
        "// =====================================================================",
        "// Hikari v31 - chat-kb/" + l + ".js  chat knowledge base (" + l + ")",
        "// GENERATED by tools/kb-build.js from tools/kb-src/ - do not edit by hand.",
        "// Schema: {id:\"<topic>.NN\", t:topic, tier:A|B|C, act:[card ids], q:[user phrasings], a:[answers]}",
        "// Answers may start with \"~a \" (ACT) or \"~c \" (CBT); placeholders {pet} and {s} only. See docs/CHAT-KB.md.",
        "// =====================================================================",
        "window.HIKARI_KB = window.HIKARI_KB || {};",
        "window.HIKARI_KB_META = window.HIKARI_KB_META || " + META + ";",
        "HIKARI_KB." + l + " = ["
    ];
    let n = 0;
    BATCHES.forEach(function (b) {
        lines.push("// ===== batch " + b + " =====");
        data[l][b].forEach(function (e) {
            n++;
            lines.push("{id:" + js(e.id) + ",t:" + js(e.t) + ",tier:" + js(e.tier) + ",act:" + js(e.act) + ",\n q:" + js(e.q) + ",\n a:" + js(e.a) + "},");
        });
        lines.push("// ===== end batch " + b + " =====");
    });
    lines.push("];", "");
    // remove the trailing comma of the last entry before "];" is not needed in JS (trailing commas are valid)
    fs.writeFileSync(path.join(OUT, l + ".js"), lines.join("\n"));
    total[l] = n;
});

// ----- write chat-kb/TAXONOMY.md -----
(function () {
    const md = [];
    md.push("# Chat knowledge base taxonomy (v31)", "");
    md.push("Generated from `chat-kb/TAXONOMY.json` by `node tools/kb-build.js`. Do not edit by hand.", "");
    md.push("Entry `<topic>.NN` covers sub-situation NN. Tier A = safe self-help; B = opt-in with care; C = refer only (act must include `help` and `talk`).", "");
    const byBatch = {};
    TAX.topics.forEach(function (t) { (byBatch[t.batch] = byBatch[t.batch] || []).push(t); });
    md.push("## Batches", "", "| Batch | Topics | Entries | Topic ids |", "|---|---|---|---|");
    BATCHES.forEach(function (b) {
        const list = byBatch[b] || [];
        const n = list.reduce(function (s, t) { return s + TAX.targets[t.tier]; }, 0);
        md.push("| " + b + " | " + list.length + " | " + n + " | " + list.map(function (t) { return "`" + t.id + "`"; }).join(" ") + " |");
    });
    md.push("");
    Object.keys(TAX.categories).forEach(function (c) {
        const list = TAX.topics.filter(function (t) { return t.cat === c; });
        md.push("## " + TAX.categories[c].en + " / " + TAX.categories[c].th + " (`" + c + "`, " + list.length + " topics)", "");
        list.forEach(function (t) {
            md.push("### `" + t.id + "` " + t.name.en + " / " + t.name.th + " — tier " + t.tier + ", batch " + t.batch, "");
            md.push("- Engine intents: " + t.intents.map(function (x) { return "`" + x + "`"; }).join(", ") + (t.allowRisk ? " · allowRisk" : "") + (t.allowAbuse ? " · allowAbuse" : ""));
            md.push("- Suggested cards: " + t.act.map(function (x) { return "`" + x + "`"; }).join(", "));
            md.push("- Skills: " + t.skills.join("; "));
            md.push("- Neighbours (do not overlap): " + t.neighbours.map(function (x) { return "`" + x + "`"; }).join(", "));
            md.push("- Risk notes: " + t.risk, "");
            t.subs.forEach(function (s, i) { md.push((i + 1) + ". `" + t.id + "." + String(i + 1).padStart(2, "0") + "` " + s); });
            md.push("");
        });
    });
    fs.writeFileSync(path.join(OUT, "TAXONOMY.md"), md.join("\n"));
})();

if (!quiet) {
    console.log("kb-build: entries per language " + LANGS.map(function (l) { return l + "=" + total[l]; }).join(" "));
}
if (problems.length) {
    console.error("kb-build: " + problems.length + " source problem(s):\n  " + problems.join("\n  "));
    process.exit(1);
}
