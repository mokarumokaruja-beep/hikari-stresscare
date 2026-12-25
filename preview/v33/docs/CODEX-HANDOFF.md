# Hikari StressCare — งานส่งต่อให้ Codex (v31 → v32 "แผนที่สวย น่าเที่ยว")

> **สรุปภาษาไทยสำหรับเจ้าของ**
> Codex รับงาน **ออกแบบภาพและหน้าตาของแผนที่** ให้สวยและน่าเที่ยว ได้แก่ ภาพที่เที่ยว 301 แห่ง ไอคอนประเภทสถานที่ แสตมป์ครบ 77 จังหวัด โปสการ์ดของจังหวัด ฉากเดินเล่น หน้าพาสปอร์ต และชื่อที่เที่ยวครบ 10 ภาษา
> ทำบน branch `codex/v32-map-design` แล้วเปิด Pull Request ไว้ **ห้าม merge เอง**
> เสร็จแล้ว Claude จะเข้ามาตรวจ ต่อเข้าระบบ ทดสอบ และปิดงานตามเงื่อนไขที่วางไว้
> งานที่ **ไม่ให้ Codex แตะ** คือ ระบบความปลอดภัย แชต คลังคำตอบ ระบบเงินและตั๋ว รวมถึงการแก้ตัวการ์ตูนเดิม

---

## 0. Before you start (read first)

- Repo: `mokarumokaruja-beep/hikari-stresscare`. The latest code is **v31** (branch `v31`). If `main` is still v30, work from `v31`.
- Read these first: `README.md`, `docs/MAPS.md`, `docs/CHAT-KB.md` (only to know what NOT to touch), `NOTICE`, `game-map.js` (section `// ===== v31 regions =====`), `game-places.js`, `game-souvenirs.js`, `geo/attractions.json`.
- Stack: static HTML/CSS/JS, **no build step, no framework**, GitHub Pages, data in `localStorage`. Owner update: runtime dependencies are permitted for exploration and multiplayer. Pin versions and document licensing, loading, privacy and fallback. See [STREETS.md](STREETS.md).
- 10 languages everywhere: `th en zh hi es fr ar pt ru ja`. Arabic is RTL. Every new piece of UI text needs all 10. Fallback chain for names: user language → en → th/native.
- Work on branch **`codex/v32-map-design`**, open a Pull Request into `v31`, and **do not merge**. Claude will review, integrate and finish.

## 1. Goal

The map works: all 77 Thai provinces, 928 districts and 7,436 subdistricts, plus 228 countries at state and town level, with search, walks and a passport. But it looks like **lists and dots**. Make it **beautiful and inviting**, so players *want* to travel. It should feel like a cozy illustrated travel journal, matching the game's existing hand-drawn soft kawaii art (see `game/img/bg_trip_*.webp`, `game/img/stamp_*.webp`, the pet sprites).

## 2. Tasks

### T1. Attraction illustrations (most important)
- `geo/attractions.json` → `a` rows: `[id, th, en, type, lat, lng, region, subdistrict, curated]` (field names in `f`). There are 301 places, 20 types.
- Make one **illustrated card image per attraction**: `game/img/attr/<id>.webp`, 480×320, ≤ 45 KB each, in the same style as `bg_trip_*`. It should be recognizable (Wat Arun's prang, Doi Inthanon's pagodas, the Eiffel Tower) but **drawn, not photographed**.
- Priority order:
  1. the 77 "best per province" (first Thai attraction of each province);
  2. the 40 curated places;
  3. the remaining world attractions.
  
  If you can't finish all 301, finish in that order and list what's missing.
- Add an optional `img` flag to each row: append a 10th column `1` when the image exists, and update `f`. **Do not change ids, order of existing columns, or coordinates.**

### T2. Type icons and map pins
- One small icon per type (20 types, list in `attractions.json`): `game/img/attr/type_<type>.webp`, 96×96, transparent.
- Attraction pins on the MapLibre map: a cute round pin with the type icon. The 40 curated places keep their current pins but can be restyled. Clustered or zoom-dependent display so the Thai map isn't cluttered at country zoom.

### T3. Province stamps (passport)
- 77 stamp images, `game/img/stamp/p<ID>.webp` (ID = province id in `geo/th/provinces.json`), 220×208 like the existing `stamp_*.webp`. Each shows a gentle motif of that province (a landmark, flower, food or craft) and the Thai province name drawn in.
- An empty-slot version for unvisited provinces (one shared image, soft grey outline).
- Restyle the passport view (`lv: "pp"` in `game-map.js`) as a passport book: pages and a grid of stamps. Milestone gifts are fixed by the owner: **max 3 light each** (`MILES` = 1/1/2/2/3). Do not change the amounts.

### T4. Region postcards
- `game-souvenirs.js` currently ignores region arrival ids (`th-p…`, `th-d…`, `th-s…`, `w-<CC>-…`, `a-<id>`). Design a **postcard per province** (front image = that province's attraction art or stamp motif plus a soft frame; back = a short kind line in 10 languages) and one generic postcard for abroad states. Wire it so arriving in a province for the first time gives that postcard once. Use the existing postcard and album UI; don't invent a new currency.

### T5. Walk scenes for top attractions
- There are 10 2.5D walk backgrounds (`bg_trip_*`, 720 px wide, portrait). Add more for the most-visited kinds: at least one per type (temple, beach, mountain, waterfall, market, oldtown, island, lake, park, viewpoint…) as `game/img/bg_type_<type>.webp`, so any walk to an attraction or region uses a fitting scene instead of the generic one. Region walks use the type of the province's first attraction.

### T6. Destination panel polish
- The "🧭 เลือกจุดหมาย" panel (search, cascade, card) works but is plain. Show the attraction image cards in "ที่เที่ยวแนะนำ", province header art, nicer list rows, and a gentle empty state. Must stay readable on a **390×844 phone** and in Arabic RTL. Respect `prefers-reduced-motion`.

### T7. Attraction names in 10 languages
- Rows have th and en only. Add a sibling file `geo/attractions-i18n.json`: `{ "<id>": { "zh": "...", "hi": "...", ... } }` with real, commonly used local names. Do not invent; leave a language out if unsure, since it falls back to en. Thai names of world places were hand-written, so fix any that look wrong.

### T8 (optional). More attractions
- More famous places are welcome, but every coordinate must pass the existing check: run `python3 tools/geo-build.py <data-dir>` (data sources are listed in `docs/MAPS.md` §7). Thai ones must fall in the claimed province by nearest subdistrict; world ones in the claimed country by nearest town. Paste the verification report in the PR.

## 3. Art and content rules (must follow)

- **Original art only.** No photos, no Google Maps or Street View imagery, no screenshots, no stock images, no copyrighted characters, logos or mascots. AI-generated art is OK if it's original and in our style. Say in the PR which tool made it.
- **Style:** match the current hand-drawn soft kawaii look, warm pastel light, soft outlines. The owner rejected a glossy 3D vinyl style, so don't change the pet sprites (`mew_*`, `pip_*`, `vcat_*`, `vdog_*`, `bunny_*`, `bird_*`, `elephant_*`, `turtle_*`, `hikari_*`).
- **Size budget:** all new images together ≤ 18 MB, as webp. Lazy-load images (only when a card or panel is shown).
- **Wellness rules** (this is a stress-care game):
  - no FOMO, no countdown pressure, no "you missed it", no gacha or loot boxes, no streak guilt;
  - copy is short, warm and never pushy;
  - no medical claims.
- **Privacy:** never store or send the player's real location. The real-walk mode keeps only total distance; keep it that way.
- **Licenses:** keep the credits in the map sheet and `NOTICE` (OpenStreetMap/OpenFreeMap, thai-province-data MIT, dr5hn ODbL).

## 4. Do NOT touch (Claude owns these)

- `safety.js`, `game-chat.js`, `chat-content.js`, `chat-kb/*`, `tools/kb-*`: crisis detection and pet chat.
- Payment, tickets, Premium, Plus: `TICKET_MODE` stays `"free"`. Tickets need a server-side check and the owner hasn't decided terms yet.
- Light economy amounts, daily caps, and save keys (`S.regionStamps`, `S.mapStamps`, `S.stamps`, `S.realWalkM`). You may **add** keys and never rename or remove them.
- The pet sprites (see §3).

## 5. Code rules

- Put new JS in its own marked section (e.g. `// ===== v32 map design =====`), or a new file `game-mapart.js` loaded after `game-map.js`. Keep script order `game-places.js` → `game-souvenirs.js` → `game-friends.js` → `game-map.js`.
- CSS: append **one** block `/* ===== v32 map design ===== */` at the end of `game.css`. Braces must balance:
  `python3 -c "import re;s=re.sub(r'/\*.*?\*/','',open('game.css').read(),flags=re.S);print(s.count('{')-s.count('}'))"` must print `0`. This broke three times in past merges.
- `node --check` every changed JS file.
- Images: webp, transparent where it makes sense, no `optimize` PNG intermediates committed.

## 6. Tests (run before opening the PR)

Serve: `python3 -m http.server 8940` in the repo root. The Playwright tests live in `tests/`. Use chromium, viewport 390×844, and seed `localStorage.hikariLang = '"th"'` and `hikariGame_guest = {"world":"cat","onboarded":true,"light":40,"day":"2020-01-01"}`.

- `BASE=http://localhost:8940/ node tests/geo-test.js` → 60/60
- `BASE=http://localhost:8940/ node tests/map-test.js` and `tests/map-test2.js` → 0 failed
- `node tests/sv-unit.js .` and `node tests/sv-pw.js http://localhost:8940` → only the 2 known stale checks may fail
- `node tools/kb-match-test.js` and `node tools/chat-unit-test.js` → must still pass (proves you didn't break chat)

Add screenshots at 390×844 (th, en, ar) of the map with pins, an attraction card, the passport and a postcard to the PR.

## 7. Hand-back checklist (PR description)

- [ ] What was done per task T1–T8, plus counts (images made per type, stamps 77/77, names per language)
- [ ] List of attractions still without art
- [ ] Tool or model used for art, and confirmation that it's original
- [ ] Test results (numbers) and screenshots
- [ ] Total added image size
- [ ] Anything that needs the owner's decision

Claude will then merge, re-run all tests, check the safety and chat paths, and release.

## Owner update for Claude · Free exploration

**ข้อกำหนดจากเจ้าของเกม** ผู้เล่นต้องพาตัวละครเดิมเข้าไปเดินสำรวจรอบสถานที่ได้ด้วยตัวเอง เมื่อเห็นทางแยก สะพาน หรือสิ่งที่น่าสนใจ ควรเดินไปหาได้จริง กล้องต้องตามตัวละครออกไปไกลกว่าหน้าจอแรก และมีสิ่งมีชีวิตที่ผู้เล่นโต้ตอบได้ การขยับตัวละครอยู่บนภาพพื้นหลังหรือเลื่อนไปตามเส้นทางตายตัวอย่างเดียวไม่ผ่านเกณฑ์นี้ โปรดคงทางเข้า “เดินสำรวจ” ไว้เมื่อรวมงานและพัฒนาสถานที่ต่อไป

### Integration and acceptance

- Keep game-explore.js after game-map.js. On any destination card, choose Explore freely. Use the stick, arrows/WASD or tap to route around obstacles. The original timed walk and opt-in real walk remain separate.
- On Wat Arun, walk east across the bridge for more than one screen. The next named stop opens the related destination card. Return home with the house button, approach the central landmark to inspect its illustration, greet a nearby animal, and try resting. Back or Escape returns to the map card. The help button remains available.
- This is a 2.5D fictional game world with deterministic repeating terrain sectors. The landmarks use a combination of individual and type-based sprites. There are no real street layouts, GPS lookups or navigation instructions. Other recommendations in the same region appear east in data order, not compass order. Expand the individual environments in future art passes.
- Preserve this mode without automatic arrival events, new save keys, rewards or ticket changes. Walk positions and temporary companions are session-only.
- Run BASE=http://localhost:8940/ node tests/explore-test.js with the section 6 setup. The dedicated test exercises four existing companion worlds, RTL, reduced motion, obstacle routing, camera travel, controls, return and re-entry.
