# Chat knowledge base (v31) — writer and translator guide

The pet chat ("คุยกับน้อง") answers common worries from a hand-written question/answer bank that runs on the device.
Goal: 1,000+ entries per language in all 10 languages (th, en, zh, hi, es, fr, ar, pt, ru, ja).

- Phase 1 (done): research, taxonomy, schema, build pipeline, matcher, validator, tests, batch 0 (200 entries, th + en).
- Phase 2: 4 writers write batches 1–4 in Thai + English (≈ 210 entries each).
- Phase 3: 8 translators translate all entries into one language each.

## 1. Why these topics (research, re-checked Dec 2026)

| Finding | Source |
|---|---|
| Crisis Text Line 2023: anxiety/stress 34.7%, relationships 33.4%, depression/sadness 29.8%, isolation/loneliness 17.0% of conversations | [CTL "United in Empathy" 2023 executive summary](https://www.crisistextline.org/wp-content/uploads/2024/04/CTL_2023%20United%20In%20Empathy_Executive%20Summary.pdf) |
| WHO (30 Jun 2025): 1 in 6 people worldwide is affected by loneliness; ~871,000 deaths a year linked to it; 17–21% of people aged 13–29 feel lonely | [WHO news release](https://www.who.int/news/item/30-06-2025-social-connection-linked-to-improved-heath-and-reduced-risk-of-early-death) |
| Jobsdb by SEEK 2025 Workplace Happiness Report (Thailand, 1,000+ respondents): 45% report burnout or exhaustion at work | [Nation Thailand](https://www.nationthailand.com/news/general/40065114) |
| Suan Dusit Poll, 6–9 May 2025 (n = 1,229): 48.32% have emergency savings for less than a month; 73.23% worry about rising prices | [Thairath Money, 13 May 2025](https://www.thairath.co.th/money/personal_finance/finance_banking/2857972) |
| Thai university students (n = 14,621, 33 universities, PHQ-9): 31.4% depressive symptoms, 14.2% major depression; higher odds for women, non-binary students, 4th year, Bangkok, living alone | [BJPsych Open 2025, PMC12001934](https://pmc.ncbi.nlm.nih.gov/articles/PMC12001934/) |
| "Therapy & companionship" is the top use of generative AI in 2025 (Zao-Sanders, HBR) | [summary, IP CloseUp](https://ipcloseup.com/2025/06/25/harvard-business-review-research-finds-the-top-use-of-gen-a-i-in-2025-is-companionship-therapy/) |
| Thai 1323 hotline (FY2019): ~51% stress/anxiety, ~21% relationships, ~10% depression | Thai Post report (thaipost.net/main/detail/56782). **Not re-verified in Dec 2026: the page returned an error.** A 2023 figure from Prachachat: working-age callers about stress/anxiety/unhappiness at work = 5,989 of 8,009 calls. |

So the bank leads with stress, work, sleep, worry, low mood and relationships, and adds Thai-specific situations:
saying no (เกรงใจ), sending money home (กตัญญู), in-laws, LINE messages after hours, marriage/sin-sod pressure.

## 2. Taxonomy

Source of truth: `chat-kb/TAXONOMY.json` (readable copy: `chat-kb/TAXONOMY.md`, generated). 107 topics, 12 categories:
stress 6 · work 13 · study 7 · sleep 6 · anx 9 · mood 9 · self 9 · love 9 · fam 9 · soc 9 · life 9 · care 12.

Each topic has: `id`, `cat`, `tier`, `batch`, `intents` (old keyword-engine intents that point to it), `keys` (anchor words per
language), `name`, `subs` (one sub-situation per entry: entry `<topic>.NN` covers `subs[NN-1]`), `neighbours` (topics not to
overlap), `skills`, `act` (suggested cards), `risk` (safety notes), optional `allowRisk` / `allowAbuse`.

**Tiers** (wellness-game-design): **A** safe self-help skill (87 topics); **B** opt-in with care: gentle, suggest a person,
no deep exercises (11 topics); **C** refer, never coach (9 topics, all in `care`): validate in one line, say this needs a
real person, one grounding step at most. Tier C `act` must include `help` and `talk`.

Targets: 10 entries per A/B topic, 6 per C topic → 1,034 per language.

| Batch | Who | Entries | Topics |
|---|---|---|---|
| 0 | phase 1 (done) | 200 | stress_general stress_overwhelm stress_relax work_overload work_boss work_burnout sleep_insomnia sleep_night_thoughts anx_worry anx_overthinking anx_panic mood_low mood_motivation mood_anger soc_lonely love_conflict love_breakup fam_parents self_critic life_money |
| 1 | writer 1 | 210 | stress_body stress_cant_switch_off stress_news work_colleagues work_after_hours work_presentation work_mistake study_exam study_procrast study_focus study_grades_pressure study_thesis study_future study_group mood_irritable mood_bad_day mood_guilt soc_friends_drift soc_making_friends soc_left_out soc_conflict_friend |
| 2 | writer 2 | 210 | work_job_insecurity work_job_search work_career_doubt work_boundaries_no work_toxic work_customers sleep_revenge sleep_wake_night sleep_nightmares sleep_tired_day anx_health anx_social anx_future anx_decision soc_say_no soc_social_media soc_introvert_drain soc_new_city care_seek_help care_therapy_first care_support_friend |
| 3 | writer 3 | 200 | anx_perfection anx_others_opinion mood_numb mood_crying mood_sunday self_worth self_comparison self_impostor self_body_image self_people_pleasing self_failure fam_grief life_debt life_cost_living life_big_change life_quarter_crisis life_purpose life_health_issue life_pet_loss life_time |
| 4 | writer 4 | 214 | self_identity self_care_guilt love_single love_jealousy love_long_distance love_unrequited love_moving_on love_cheated love_marriage_pressure fam_money_home fam_inlaws fam_expectations fam_siblings fam_caregiving fam_parenting fam_home_tension + all tier C: care_friend_risk care_substance care_eating care_trauma care_severe_low care_past_abuse care_unreal care_gambling care_meds |

## 3. Schema (generated files)

`chat-kb/<lang>.js`:

```js
window.HIKARI_KB = window.HIKARI_KB || {};
window.HIKARI_KB_META = window.HIKARI_KB_META || {intents:{...}, keys:{...}};   // from TAXONOMY.json
HIKARI_KB.th = [
// ===== batch 0 =====
{id:"work_boss.01", t:"work_boss", tier:"A", act:["sigh","talk"],
 q:["หัวหน้าด่าต่อหน้าคนอื่น", "..."],          // 2–4 ways a user might say it
 a:["โดนตำหนิต่อหน้าคนอื่น...", "..."]},        // 1–2 answers, same count in every language
// ===== end batch 0 =====
// ===== batch 1 ===== ... (blocks 0..4 exist in all 10 files, empty until filled)
];
```

Rules checked by the validator:
- `id` = `<topic>.NN`, NN = 01..10 (01..06 for tier C); `t` and `tier` match the taxonomy.
- `act`: 1–3 ids from `CHAT_ACTIONS`: `sigh b48 breathe qb stretch pmr walk step talk letters help web_today web_assessment web_burnout web_rootcause web_sleep web_selfcare web_moodscreen web_videos`. Ids, `act`, `tier`, answer count and `~a/~c` tags must be identical in every language.
- Answers: Thai 30–260 characters, zh/ja 30–200, others 30–360; at most one `?`; placeholders only `{pet}` (pet name) and `{s}` (pet sound); no phone numbers, links or addresses (hotline numbers live on the cards); no medical-claim words.
- An answer may start with `~a ` (ACT: step back from the thought) or `~c ` (CBT: check the thought). One chat never mixes the two. If an entry has a tagged answer it must have an `~a` + `~c` pair, or an untagged answer.
- No phrasing or answer may trigger `HikariSafety.hasRiskText` / `hasAbuseText` (those messages never reach the KB; the crisis/abuse cards answer them), unless the topic has `allowRisk` / `allowAbuse`.

## 4. Voice

The pet is a gentle friend, not a therapist. Every answer: **validate → one evidence-based micro-skill or tiny step → optional gentle question** (max one). Thai: everyday warm Thai, pet says ฉัน, user is คุณ, soft particles (นะ), no ค่ะ/ครับ in the pet's own voice. English: plain, warm, short sentences.

| Do | Don't |
|---|---|
| "โดนตำหนิต่อหน้าคนอื่นนี่ทั้งเจ็บทั้งอายเลยนะ ... ลองหายใจออกยาว ๆ ก่อน แล้วแยกให้ออกว่าเรื่องงานที่ต้องแก้คืออะไร" | "คุณต้องเข้มแข็งนะ อย่าไปคิดมาก" (dismissive) |
| "Burnout doesn't mean you're not capable. It's a sign you've been giving too much for too long." | "You have burnout syndrome and need treatment." (diagnosis, medical claim) |
| "If you've felt low most days for more than two weeks, the short screening below might help. It's a first check, not a diagnosis." | "Cheer up! Think positive!" |
| "I'm here, but I'm just a pet in a game. Connecting with a real person can help a lot." | "I'm all you need, I'll always be here." (dependency) |
| "Try telling yourself softly: I'm allowed to rest." | "You should stop being lazy." (guilt, labels) |

Safety rules: no diagnosis or treatment words (allowed: "ช่วยผ่อนคลาย", "ดูแลใจ", "a self-check, not a diagnosis"); no guilt or pressure; no selling; never mention methods of self-harm; for chest pain/fainting say it's OK to get medical help (help card); for abuse, threats or fear of a partner/parent: do not coach — the abuse filter shows 1300/191; tier C: refer only. When an answer mentions the help button, put `help` in `act`.

## 5. Pipeline

Write compact source files, never the generated JS:

```
tools/kb-src/<topic>.txt              Thai + English (writers)
tools/kb-src/<lang>/<topic>.txt       one other language (translators)
```

Source format (`#` = comment):

```
@01 act=sigh,talk
th? หัวหน้าด่าต่อหน้าคนอื่น
en? my boss yelled at me in front of everyone
th= ... (answer 1)
th= ~a ... (answer 2, ACT)      # pair with a ~c answer, or keep one untagged
en= ...
en= ...
```

Translator file (e.g. `tools/kb-src/ja/work_boss.txt`): same `@01` headers (`act=` optional; if given it must match), then `ja?` and `ja=` lines, same answer count and tag order as the source.

Commands:

```bash
node tools/kb-build.js                          # → chat-kb/<lang>.js (10) + chat-kb/TAXONOMY.md
node tools/kb-validate.js --lang th,en --partial # while batches are in progress
node tools/kb-validate.js                        # strict, all 10 languages (release gate)
node tools/kb-validate.js --md                   # count tables as Markdown
node tools/kb-match-test.js                      # matcher tests
node tools/chat-unit-test.js                     # chat safety/intent unit tests
for f in *.js chat-kb/*.js tools/*.js; do node --check $f || echo FAIL $f; done
```

Merge conflicts in `chat-kb/*.js`: never hand-merge, just rerun `node tools/kb-build.js`. Each writer owns only their topics' source files, so source conflicts should not happen. If you change `TAXONOMY.json` (e.g. add `keys`), touch only your own topics.

### How writers work (phase 2)
1. Read your topics in `TAXONOMY.md`: one entry per sub-situation, avoid neighbours' situations, follow risk notes.
2. Add `keys` (anchor words, th + en, a few strong words per topic; `*` = prefix for spaced languages) to your topics in `TAXONOMY.json` — the matcher gives +0.10 to a topic whose key is in the message and −0.10 to keyed topics that miss when another topic's key hits. Batch 0 topics already have keys.
3. Write `tools/kb-src/<topic>.txt`: 3 phrasings per language (short, how people really type: slang, no punctuation, one longer), 1–2 answers.
4. Build, validate (`--lang th,en --partial`), read the held-out misroute warnings for your topics: they show phrasings that would be answered by another topic. Add distinctive words to phrasings or keys; neighbour misroutes are acceptable when the answer still fits.
5. Run both test files. Commit only your files plus the regenerated `chat-kb/*.js`.

### How translators work (phase 3)
Translate meaning and warmth, not words. Phrasings must sound like real users in that language (casual, typos are fine); answers must keep the micro-skill, the single question and the safety wording. Keep the same answer count and `~a/~c` order. Lengths: zh/ja 30–200 characters, others 30–360. Arabic is RTL (no markup needed). Then add a few common fillers for your language to `FILLER_RAW` and check `HARM` in `game-chat.js` (marked `// v31 kb`).

## 6. Matcher (game-chat.js, marked `// v31 kb`)

Order per message: `hasRiskText` → fixed crisis card · `hasAbuseText` → abuse card (1300/191) · greeting/thanks/bye/ask_human/yes/no/kidding → old engine · chips (explicit intent) → old engine · **KB** · old keyword engine (fallback).

- Normalisation: `HikariSafety.normalize`. Features: Thai 2- and 3-character chunks (after dropping particles such as ครับ/ค่ะ/เลย/มาก); zh/ja 1–2-character chunks; other languages words + per-word character trigrams (typo-tolerant) and a one-edit typo fix against the KB vocabulary; English light stemming + stopwords. IDF weights; inverted index built once per language.
- Score = 0.8 × (0.5 Dice similarity + 0.5 coverage of the user's message, best phrasing of the entry) + 0.2 × coverage by all phrasings of the topic; +0.12 when the old intent points to the topic (`intents`), +0.10 topic key hit / −0.10 key miss, +0.04 for the previous KB topic.
- Thresholds: 0.40; 0.32 when the intent agrees; 0.70 when the old intent is positive (mood_good, good_news, gratitude). On the turn right after a KB answer, switching topic needs ≥ 0.60.
- Answer choice: a variant not used in the last 12 KB answers; one CBT/ACT strand per chat; if all variants are used, the next candidate entry is tried, else the old engine answers.
- Cards: the entry's `act`; after a risk message `help` comes first and web cards are removed; in distress (`inDistress`) `help` is added; "ok/yes" reuses the last cards.
- Vague follow-up after a KB answer (short message, no new KB match) → a listening reply + the same first card.
- Guards: **KB_HARM** — messages about hitting/slapping/kicking/killing/threatening (10 languages, regex `HARM`) never get a KB answer; **FILLER** — short fillers (th จ้า, ค่ะ, ก็ได้, แล้วไง, อืม, 555…; en idk, so what, fine, whatever, ok, lol, meh…; a few per language) never get a KB answer.
- Loading: `chat-kb/<lang>.js` is injected on first chat open; missing or empty → `en`. Without any KB the old engine works unchanged.
- Timing (node, this machine): index build ≈ 100 ms for 400 entries (th+en), ≈ 200 ms per language for 1,200 entries; per query ≈ 0.2 ms (400) and 1.0–1.4 ms (1,200 synthetic).

## 7. สรุปภาษาไทย

- คลังคำถาม-คำตอบ "คุยกับน้อง" ทำงานในเครื่อง เป้าหมาย 1,000+ ข้อต่อภาษา × 10 ภาษา หัวข้อ 107 เรื่อง 12 หมวด (`chat-kb/TAXONOMY.json`)
- เขียนที่ `tools/kb-src/<หัวข้อ>.txt` (ไทย+อังกฤษ) แล้วรัน `node tools/kb-build.js` ห้ามแก้ `chat-kb/*.js` ด้วยมือ
- น้ำเสียง: รับฟังก่อน → ทักษะเล็ก ๆ 1 อย่าง → คำถามไม่เกิน 1 ข้อ · ห้ามวินิจฉัย ห้ามอ้างว่ารักษา ห้ามทำให้รู้สึกผิด ห้ามใส่เบอร์โทร/ลิงก์ในคำตอบ (การ์ดมีเบอร์อยู่แล้ว)
- ระดับ C (เรื่องหนัก เช่น สารเสพติด การกิน บาดแผลใจ) = แนะนำให้คุยกับคนจริงเท่านั้น ต้องมีการ์ด help + talk
- ข้อความเสี่ยงและการถูกทำร้ายไม่ถึง KB เลย ระบบแสดงการ์ดช่วยเหลือที่เขียนตายตัวก่อนเสมอ
- ก่อนส่งงาน: `node tools/kb-validate.js --lang th,en --partial` ต้อง 0 error และ `node tools/kb-match-test.js` + `node tools/chat-unit-test.js` ต้องผ่านหมด
- ยังต้องให้นักจิตวิทยาคลินิกไทยและเจ้าของภาษาตรวจก่อนเปิดใช้จริง
