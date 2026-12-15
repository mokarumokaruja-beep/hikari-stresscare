// =====================================================================
// Hikari v31 - tools/kb-harness.js
// Loads the browser chat modules into a node vm context (no DOM) so the validator and tests
// can use the real HikariSafety, CHAT_* tables, HikariChat.core and the knowledge base.
//   const H = require("./kb-harness"); const ctx = H.load({ kb: ["th", "en"] });
//   ctx.get("HikariChat").core.kb.rank("เครียดมาก", "th")
// =====================================================================
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const LANGS = ["th", "en", "zh", "hi", "es", "fr", "ar", "pt", "ru", "ja"];

function load(opts) {
    opts = opts || {};
    const store = {};
    const sandbox = {
        console: console,
        localStorage: {
            getItem: function (k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
            setItem: function (k, v) { store[k] = String(v); },
            removeItem: function (k) { delete store[k]; }
        },
        navigator: { onLine: true, language: "th" },
        setTimeout: setTimeout, clearTimeout: clearTimeout
    };
    sandbox.window = sandbox;
    sandbox.globalThis = sandbox;
    const ctx = vm.createContext(sandbox);
    const files = ["config.js", "safety.js", "chat-content.js"];
    if (opts.chat !== false) files.push("game-chat.js");
    files.forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f }); });
    (opts.kb || []).forEach(function (l) {
        const f = path.join(ROOT, "chat-kb", l + ".js");
        if (fs.existsSync(f)) vm.runInContext(fs.readFileSync(f, "utf8"), ctx, { filename: "chat-kb/" + l + ".js" });
    });
    return {
        ctx: ctx,
        get: function (name) { return vm.runInContext(name, ctx); },
        run: function (code) { return vm.runInContext(code, ctx); },
        store: store
    };
}

module.exports = { load: load, ROOT: ROOT, LANGS: LANGS };
