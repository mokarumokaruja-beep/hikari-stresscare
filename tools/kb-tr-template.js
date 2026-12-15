#!/usr/bin/env node
// =====================================================================
// Hikari v31 kb2 - tools/kb-tr-template.js   Translator starter files (phase 3)
//
//   node tools/kb-tr-template.js ja            create tools/kb-src/ja/<topic>.txt for every topic that has a Thai/English
//                                              source but no ja file yet (existing files are never overwritten)
//   node tools/kb-tr-template.js ja --update   also append blocks for entries that are new in the source (e.g. a later batch)
//   node tools/kb-tr-template.js --status      how many source entries each language has translated
//
// Each block repeats the @NN header and shows the English and Thai lines as "#" comments. The translator adds
// 2-4 "ja? …" phrasings and exactly as many "ja= …" answers as English has, in the same order and with the same
// "~a " / "~c " tags. Comment lines are ignored by tools/kb-build.js, so a half-done file still builds.
// See docs/CHAT-KB.md section 9 (translator brief).
// =====================================================================
"use strict";
const fs = require("fs");
const path = require("path");
const SRC = path.join(__dirname, "kb-src");
const LANGS = ["zh", "hi", "es", "fr", "ar", "pt", "ru", "ja"];
const args = process.argv.slice(2);

function readEntries(file, langs) {
    const out = {};
    let cur = null;
    fs.readFileSync(file, "utf8").split(/\r?\n/).forEach(function (line) {
        const h = /^@(\d{2})(?:\s+act=([\w,]*))?\s*$/.exec(line);
        if (h) { cur = out[h[1]] = { act: h[2] || "", lines: [] }; return; }
        const m = /^([a-z]{2})([?=])\s?(.*)$/.exec(line);
        if (m && cur && langs.indexOf(m[1]) >= 0) cur.lines.push(line);
    });
    return out;
}
const topics = fs.readdirSync(SRC).filter(function (f) { return /\.txt$/.test(f); }).map(function (f) { return f.replace(/\.txt$/, ""); }).sort();

if (args.indexOf("--status") >= 0) {
    let total = 0;
    const done = {};
    LANGS.forEach(function (l) { done[l] = 0; });
    topics.forEach(function (t) {
        const base = readEntries(path.join(SRC, t + ".txt"), ["en"]);
        total += Object.keys(base).length;
        LANGS.forEach(function (l) {
            const f = path.join(SRC, l, t + ".txt");
            if (!fs.existsSync(f)) return;
            const tr = readEntries(f, [l]);
            Object.keys(tr).forEach(function (n) {
                const hasQ = tr[n].lines.some(function (x) { return x.indexOf(l + "?") === 0; });
                const hasA = tr[n].lines.some(function (x) { return x.indexOf(l + "=") === 0; });
                if (base[n] && hasQ && hasA) done[l]++;
            });
        });
    });
    console.log("source entries: " + total);
    LANGS.forEach(function (l) { console.log("  " + l + ": " + done[l] + " / " + total + " translated"); });
    process.exit(0);
}

const lang = args.find(function (a) { return LANGS.indexOf(a) >= 0; });
if (!lang) { console.error("usage: node tools/kb-tr-template.js <" + LANGS.join("|") + "> [--update]   or   --status"); process.exit(1); }
const update = args.indexOf("--update") >= 0;
const dir = path.join(SRC, lang);
if (!fs.existsSync(dir)) fs.mkdirSync(dir);

function block(num, e) {
    const L = ["@" + num];
    e.lines.forEach(function (x) { L.push("# " + x); });
    L.push("# → add 2-4 \"" + lang + "? …\" lines and " + e.lines.filter(function (x) { return x.indexOf("en=") === 0; }).length +
        " \"" + lang + "= …\" line(s), same order and ~a/~c tags as en=", "");
    return L.join("\n");
}
let created = 0, appended = 0;
topics.forEach(function (t) {
    const base = readEntries(path.join(SRC, t + ".txt"), ["en", "th"]);
    const file = path.join(dir, t + ".txt");
    if (!fs.existsSync(file)) {
        const head = "# " + t + " — " + lang + " translation. Keep the @NN headers. Lines starting with # are notes (ignored by the build).\n" +
            "# Brief: docs/CHAT-KB.md section 9. Then run: node tools/kb-build.js && node tools/kb-validate.js --lang th,en," + lang + " --partial\n\n";
        fs.writeFileSync(file, head + Object.keys(base).sort().map(function (n) { return block(n, base[n]); }).join("\n"));
        created++;
        return;
    }
    if (!update) return;
    const have = readEntries(file, [lang]);
    const missing = Object.keys(base).sort().filter(function (n) { return !have[n]; });
    if (missing.length) {
        fs.appendFileSync(file, "\n" + missing.map(function (n) { return block(n, base[n]); }).join("\n"));
        appended += missing.length;
    }
});
console.log("kb-tr-template " + lang + ": " + created + " file(s) created" + (update ? ", " + appended + " block(s) appended" : "") + " in tools/kb-src/" + lang + "/");
