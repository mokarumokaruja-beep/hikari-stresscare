// Hikari v31 regions: สร้าง tools/country-names.json (ชื่อประเทศ 10 ภาษา จาก CLDR ผ่าน Intl.DisplayNames ของ Node)
// ใช้: node tools/geo-country-names.js <states.json>   (รันครั้งเดียว แล้ว commit ไฟล์ผลลัพธ์)
"use strict";
const fs = require("fs"), path = require("path");
const LANGS = ["th", "en", "zh", "hi", "es", "fr", "ar", "pt", "ru", "ja"];
const states = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const codes = Array.from(new Set(states.map((s) => s.country_code))).sort();
const out = {};
codes.forEach((cc) => {
    const row = LANGS.map((l) => { try { return new Intl.DisplayNames([l], { type: "region", style: "short" }).of(cc) || ""; } catch (e) { return ""; } });
    const en = states.find((s) => s.country_code === cc).country_name;
    if (!row[1] || row[1] === cc) row[1] = en;
    for (let i = 0; i < row.length; i++) if (!row[i] || row[i] === cc) row[i] = row[1];
    out[cc] = row;
});
fs.writeFileSync(path.join(__dirname, "country-names.json"), JSON.stringify({ langs: LANGS, src: "Unicode CLDR via Intl.DisplayNames", c: out }, null, 0));
console.log(codes.length, "countries");
