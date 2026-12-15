# Chat knowledge base taxonomy (v31)

Generated from `chat-kb/TAXONOMY.json` by `node tools/kb-build.js`. Do not edit by hand.

Entry `<topic>.NN` covers sub-situation NN. Tier A = safe self-help; B = opt-in with care; C = refer only (act must include `help` and `talk`).

## Batches

| Batch | Topics | Entries | Topic ids |
|---|---|---|---|
| 0 | 20 | 200 | `stress_general` `stress_overwhelm` `stress_relax` `work_overload` `work_boss` `work_burnout` `sleep_insomnia` `sleep_night_thoughts` `anx_worry` `anx_overthinking` `anx_panic` `mood_low` `mood_motivation` `mood_anger` `self_critic` `love_conflict` `love_breakup` `fam_parents` `soc_lonely` `life_money` |
| 1 | 21 | 210 | `stress_body` `stress_cant_switch_off` `stress_news` `work_colleagues` `work_after_hours` `work_presentation` `work_mistake` `study_exam` `study_procrast` `study_focus` `study_grades_pressure` `study_thesis` `study_future` `study_group` `mood_irritable` `mood_bad_day` `mood_guilt` `soc_friends_drift` `soc_making_friends` `soc_left_out` `soc_conflict_friend` |
| 2 | 21 | 210 | `work_job_insecurity` `work_job_search` `work_career_doubt` `work_boundaries_no` `work_toxic` `work_customers` `sleep_revenge` `sleep_wake_night` `sleep_nightmares` `sleep_tired_day` `anx_health` `anx_social` `anx_future` `anx_decision` `soc_say_no` `soc_social_media` `soc_introvert_drain` `soc_new_city` `care_seek_help` `care_therapy_first` `care_support_friend` |
| 3 | 20 | 200 | `anx_perfection` `anx_others_opinion` `mood_numb` `mood_crying` `mood_sunday` `self_worth` `self_comparison` `self_impostor` `self_body_image` `self_people_pleasing` `self_failure` `fam_grief` `life_debt` `life_cost_living` `life_big_change` `life_quarter_crisis` `life_purpose` `life_health_issue` `life_pet_loss` `life_time` |
| 4 | 25 | 214 | `self_identity` `self_care_guilt` `love_single` `love_jealousy` `love_long_distance` `love_unrequited` `love_moving_on` `love_cheated` `love_marriage_pressure` `fam_money_home` `fam_inlaws` `fam_expectations` `fam_siblings` `fam_caregiving` `fam_parenting` `fam_home_tension` `care_friend_risk` `care_substance` `care_eating` `care_trauma` `care_severe_low` `care_past_abuse` `care_unreal` `care_gambling` `care_meds` |

## Stress / ความเครียด (`stress`, 6 topics)

### `stress_general` General stress / เครียดทั่วไป — tier A, batch 0

- Engine intents: `stressed`
- Suggested cards: `sigh`, `qb`, `web_assessment`
- Skills: completing the stress cycle (Nagoski); physiological sigh; naming the stressor vs the stress; body scan lite
- Neighbours (do not overlap): `stress_overwhelm`, `stress_relax`, `work_overload`, `mood_bad_day`
- Risk notes: If stress comes with hopeless wording, risk filter runs first. Do not say 'stress is bad for you' (no health threats).

1. `stress_general.01` just says 'I'm stressed'
2. `stress_general.02` stressed but cannot say why
3. `stress_general.03` stress has built up for weeks
4. `stress_general.04` stressed about many small things at once
5. `stress_general.05` stress shows in the body (tight chest, shoulders)
6. `stress_general.06` stressed and snapping at people
7. `stress_general.07` stressed with no time to rest
8. `stress_general.08` asks why they get stressed so easily
9. `stress_general.09` stressed after a bad day, wants to unload
10. `stress_general.10` stressed and eating or scrolling to cope

### `stress_overwhelm` Overwhelm / รับไม่ไหว ท่วมท้น — tier A, batch 0

- Engine intents: `stressed`
- Suggested cards: `sigh`, `step`, `web_selfcare`
- Skills: brain dump then pick one; 5-4-3-2-1 grounding; physiological sigh; shrink the next step
- Neighbours (do not overlap): `stress_general`, `work_overload`, `anx_panic`, `mood_crying`
- Risk notes: 'Can't take it anymore' wording may be risk; risk filter handles explicit phrases. Never say 'just calm down'.

1. `stress_overwhelm.01` everything at once, can't cope
2. `stress_overwhelm.02` too many tasks, don't know where to start
3. `stress_overwhelm.03` feels like drowning / head will explode
4. `stress_overwhelm.04` about to break down
5. `stress_overwhelm.05` overwhelmed by others' demands
6. `stress_overwhelm.06` overwhelmed by a big life event
7. `stress_overwhelm.07` overwhelmed and frozen, doing nothing
8. `stress_overwhelm.08` overwhelmed and wants to quit everything
9. `stress_overwhelm.09` overwhelmed by noise and people (sensory)
10. `stress_overwhelm.10` overwhelmed and crying

### `stress_relax` How to relax / วิธีผ่อนคลาย — tier A, batch 0

- Engine intents: `ask_break`, `stressed`
- Suggested cards: `qb`, `sigh`, `pmr`
- Skills: physiological sigh; progressive muscle relaxation; walk / movement; savoring; stress cycle menu
- Neighbours (do not overlap): `stress_general`, `stress_cant_switch_off`, `sleep_insomnia`
- Risk notes: None special. Offer, never prescribe.

1. `stress_relax.01` asks how to relax
2. `stress_relax.02` asks for a quick way to calm down now
3. `stress_relax.03` can't relax even on days off
4. `stress_relax.04` asks for a breathing exercise
5. `stress_relax.05` asks what to do on a short break at work
6. `stress_relax.06` asks for relaxing activities after work
7. `stress_relax.07` feels guilty when relaxing
8. `stress_relax.08` wants to calm down before bed
9. `stress_relax.09` asks how to release body tension
10. `stress_relax.10` asks for something fun to lift the mood

### `stress_body` Stress in the body / เครียดลงร่างกาย — tier A, batch 1

- Engine intents: `stressed`
- Suggested cards: `pmr`, `stretch`, `sigh`
- Skills: progressive muscle relaxation; desk stretch; exhale-longer breathing; body check
- Neighbours (do not overlap): `stress_general`, `anx_health`, `anx_panic`
- Risk notes: Never diagnose. Chest pain, fainting, severe or new symptoms: suggest seeing a doctor (no medical claims). Do not promise symptoms will go away.

1. `stress_body.01` tight shoulders and neck from stress
2. `stress_body.02` tension headaches when stressed
3. `stress_body.03` jaw clenching / teeth grinding
4. `stress_body.04` stomach knots when stressed
5. `stress_body.05` heart beats fast when stressed (no chest pain)
6. `stress_body.06` feels shaky and restless
7. `stress_body.07` always tense, can't loosen up
8. `stress_body.08` back pain from sitting all day stressed
9. `stress_body.09` stress makes appetite disappear
10. `stress_body.10` body feels heavy and tired from stress

### `stress_cant_switch_off` Can't switch off / พักไม่เป็น ปิดสวิตช์ไม่ได้ — tier A, batch 1

- Engine intents: `stressed`, `overthinking`
- Suggested cards: `walk`, `qb`, `web_selfcare`
- Skills: transition ritual; scheduled worry/plan time; savoring; permission to rest (self-compassion)
- Neighbours (do not overlap): `stress_relax`, `work_after_hours`, `self_care_guilt`
- Risk notes: None special.

1. `stress_cant_switch_off.01` always 'on', even at home
2. `stress_cant_switch_off.02` feels guilty when not productive
3. `stress_cant_switch_off.03` checks phone/work constantly
4. `stress_cant_switch_off.04` weekend goes by without rest
5. `stress_cant_switch_off.05` vacation feels stressful
6. `stress_cant_switch_off.06` mind keeps planning tomorrow
7. `stress_cant_switch_off.07` can't sit still doing nothing
8. `stress_cant_switch_off.08` rest feels like wasted time
9. `stress_cant_switch_off.09` keeps busy to avoid feelings
10. `stress_cant_switch_off.10` doesn't know how to rest anymore

### `stress_news` News and doomscrolling / เครียดจากข่าวและโซเชียล — tier A, batch 1

- Engine intents: `stressed`, `mood_anxious`
- Suggested cards: `walk`, `sigh`, `web_selfcare`
- Skills: news window; circle of control; grounding; replace scroll with tiny action
- Neighbours (do not overlap): `soc_social_media`, `anx_future`, `sleep_revenge`
- Risk notes: Disasters/violence in news: no graphic detail. Political neutrality.

1. `stress_news.01` stressed by bad news
2. `stress_news.02` can't stop doomscrolling
3. `stress_news.03` feels helpless about world events
4. `stress_news.04` upset by online arguments
5. `stress_news.05` news about disasters makes them anxious
6. `stress_news.06` economy news makes them worried
7. `stress_news.07` angry at comments online
8. `stress_news.08` phone first thing in the morning
9. `stress_news.09` scrolling until late at night
10. `stress_news.10` wants a social media break

## Work / งาน (`work`, 13 topics)

### `work_overload` Work overload / งานล้นมือ — tier A, batch 0

- Engine intents: `stressed_work`
- Suggested cards: `step`, `stretch`, `web_rootcause`
- Skills: brain dump + pick top 1; time-boxing; asking to reprioritise; micro-breaks
- Neighbours (do not overlap): `stress_overwhelm`, `work_burnout`, `work_boundaries_no`
- Risk notes: Do not blame the user; overload is often a system problem.

1. `work_overload.01` too much work, can't finish
2. `work_overload.02` many deadlines at the same time
3. `work_overload.03` boss keeps adding work
4. `work_overload.04` doing the work of two people
5. `work_overload.05` working overtime every day
6. `work_overload.06` work piles up after leave
7. `work_overload.07` urgent tasks keep interrupting
8. `work_overload.08` doesn't know what to do first
9. `work_overload.09` no lunch break, eats at desk
10. `work_overload.10` feels behind all the time

### `work_boss` Difficult boss / ปัญหากับหัวหน้า — tier A, batch 0

- Engine intents: `stressed_work`
- Suggested cards: `sigh`, `talk`, `web_rootcause`
- Skills: DEAR-style request (describe, express, ask); I-statements; calming before replying; separating feedback from self-worth
- Neighbours (do not overlap): `work_toxic`, `work_after_hours`, `work_colleagues`
- Risk notes: Harassment, threats or violence from boss: harm guard + abuse filter take over; suggest HR/labour help, not coaching.

1. `work_boss.01` boss scolded them in front of others
2. `work_boss.02` boss is never satisfied
3. `work_boss.03` boss micromanages
4. `work_boss.04` boss gives unclear instructions
5. `work_boss.05` boss takes credit for their work
6. `work_boss.06` boss favours others
7. `work_boss.07` scared to talk to the boss
8. `work_boss.08` boss messages at night
9. `work_boss.09` boss mood swings
10. `work_boss.10` wants to ask boss for help or a change

### `work_burnout` Burnout / หมดไฟในการทำงาน — tier A, batch 0

- Engine intents: `burnout_tired`
- Suggested cards: `pmr`, `web_burnout`, `talk`
- Skills: recovery micro-breaks; one thing to put down; values check; self-compassion; CBI burnout check
- Neighbours (do not overlap): `work_overload`, `mood_motivation`, `mood_low`, `sleep_tired_day`
- Risk notes: Do not diagnose burnout; offer the CBI check as 'a self-check, not a diagnosis'. If low most days >2 weeks, mention 2Q screening.

1. `work_burnout.01` feels burnt out
2. `work_burnout.02` exhausted even after sleeping
3. `work_burnout.03` doesn't care about work anymore
4. `work_burnout.04` dreads going to work
5. `work_burnout.05` feels useless at work lately
6. `work_burnout.06` wants to quit but can't
7. `work_burnout.07` burnt out and cynical
8. `work_burnout.08` burnout from caring job (nurse, service)
9. `work_burnout.09` weekend not enough to recover
10. `work_burnout.10` asks if this is burnout

### `work_colleagues` Coworkers / เพื่อนร่วมงาน — tier A, batch 1

- Engine intents: `stressed_work`, `relationship`
- Suggested cards: `sigh`, `talk`, `web_rootcause`
- Skills: I-statements; assertive request; pause before reply; seek ally
- Neighbours (do not overlap): `work_boss`, `work_toxic`, `soc_left_out`
- Risk notes: Bullying/harassment: suggest HR or trusted person.

1. `work_colleagues.01` coworker doesn't do their share
2. `work_colleagues.02` coworker gossips about them
3. `work_colleagues.03` left out of the team
4. `work_colleagues.04` conflict with a coworker
5. `work_colleagues.05` coworker takes credit
6. `work_colleagues.06` annoying coworker habits
7. `work_colleagues.07` new team, hard to fit in
8. `work_colleagues.08` coworker dumps work on them
9. `work_colleagues.09` passive-aggressive messages
10. `work_colleagues.10` wants to set a boundary with a coworker

### `work_after_hours` After-hours messages / งานตามมาหลังเลิกงาน (LINE) — tier A, batch 1

- Engine intents: `stressed_work`
- Suggested cards: `walk`, `step`, `web_rootcause`
- Skills: reply-hours boundary script; notification schedule; transition ritual; worry postponement
- Neighbours (do not overlap): `work_boss`, `stress_cant_switch_off`, `work_boundaries_no`
- Risk notes: None special. Respect job realities; suggest small, safe steps.

1. `work_after_hours.01` boss sends LINE messages at night
2. `work_after_hours.02` work group chat never stops
3. `work_after_hours.03` feels must reply instantly
4. `work_after_hours.04` weekend work calls
5. `work_after_hours.05` on holiday but still answering
6. `work_after_hours.06` anxious when phone buzzes
7. `work_after_hours.07` afraid to mute work chat
8. `work_after_hours.08` clients message late
9. `work_after_hours.09` can't sleep because of work messages
10. `work_after_hours.10` wants to set reply hours

### `work_presentation` Presentation and meeting nerves / ตื่นเต้นพรีเซนต์/ประชุม — tier A, batch 1

- Engine intents: `mood_anxious`, `stressed_work`
- Suggested cards: `sigh`, `step`, `web_selfcare`
- Skills: physiological sigh; reframe arousal as readiness; rehearse first 30 seconds; grounding feet
- Neighbours (do not overlap): `anx_social`, `anx_worry`, `work_mistake`
- Risk notes: None special.

1. `work_presentation.01` nervous before a presentation
2. `work_presentation.02` mind goes blank when speaking
3. `work_presentation.03` afraid of questions in meetings
4. `work_presentation.04` voice shakes when presenting
5. `work_presentation.05` dreads speaking up in meetings
6. `work_presentation.06` job interview nerves
7. `work_presentation.07` afraid of being judged by seniors
8. `work_presentation.08` presentation went badly
9. `work_presentation.09` must speak English at work
10. `work_presentation.10` video calls make them nervous

### `work_mistake` Made a mistake at work / ทำงานพลาด — tier A, batch 1

- Engine intents: `self_criticism`, `stressed_work`
- Suggested cards: `breathe`, `step`, `talk`
- Skills: self-compassion break; repair steps; decatastrophising (CBT) or defusion (ACT)
- Neighbours (do not overlap): `self_critic`, `self_failure`, `work_boss`
- Risk notes: Avoid 'it's nothing'; validate then repair.

1. `work_mistake.01` made a mistake at work
2. `work_mistake.02` afraid of getting fired after a mistake
3. `work_mistake.03` boss found their error
4. `work_mistake.04` keeps replaying the mistake
5. `work_mistake.05` mistake affected a client
6. `work_mistake.06` afraid to admit the mistake
7. `work_mistake.07` small mistake but feels huge
8. `work_mistake.08` mistake made public
9. `work_mistake.09` repeating the same mistake
10. `work_mistake.10` how to fix and move on

### `work_job_insecurity` Job insecurity / กลัวตกงาน/เลิกจ้าง — tier A, batch 2

- Engine intents: `mood_anxious`, `stressed_work`
- Suggested cards: `step`, `talk`, `web_rootcause`
- Skills: circle of control; plan B small step; worry time; talk to someone
- Neighbours (do not overlap): `life_money`, `anx_future`, `work_job_search`
- Risk notes: Financial despair can co-occur with risk; risk filter first. No financial or legal advice; suggest official labour office for rights.

1. `work_job_insecurity.01` rumours of layoffs
2. `work_job_insecurity.02` company is cutting staff
3. `work_job_insecurity.03` contract may not be renewed
4. `work_job_insecurity.04` afraid AI will take their job
5. `work_job_insecurity.05` probation period worry
6. `work_job_insecurity.06` colleague got laid off
7. `work_job_insecurity.07` just got laid off
8. `work_job_insecurity.08` unpaid salary worries
9. `work_job_insecurity.09` afraid to ask about job security
10. `work_job_insecurity.10` worried about supporting family if jobless

### `work_job_search` Job searching / หางาน — tier A, batch 2

- Engine intents: `stressed_work`, `mood_sad`
- Suggested cards: `step`, `letters`, `talk`
- Skills: tiny daily action; self-compassion after rejection; behavioural activation; values
- Neighbours (do not overlap): `work_job_insecurity`, `work_career_doubt`, `self_worth`
- Risk notes: Long unemployment + hopelessness: risk filter; gently mention 2Q if low >2 weeks.

1. `work_job_search.01` applied many jobs, no reply
2. `work_job_search.02` rejected after interview
3. `work_job_search.03` unemployed for months
4. `work_job_search.04` doesn't know what job to look for
5. `work_job_search.05` resume feels weak
6. `work_job_search.06` comparing with friends who have jobs
7. `work_job_search.07` interview anxiety
8. `work_job_search.08` family asks when they'll find work
9. `work_job_search.09` considering career switch
10. `work_job_search.10` burnt out from job hunting

### `work_career_doubt` Career doubts / ไม่แน่ใจเส้นทางอาชีพ — tier A, batch 2

- Engine intents: `stressed_work`
- Suggested cards: `step`, `talk`, `web_today`
- Skills: values compass; small experiments; pros/cons with feelings; talk to someone in the field
- Neighbours (do not overlap): `life_quarter_crisis`, `life_purpose`, `work_job_search`
- Risk notes: None special. No career advice as fact.

1. `work_career_doubt.01` not sure this job is right
2. `work_career_doubt.02` job doesn't match their values
3. `work_career_doubt.03` wants to change career but scared
4. `work_career_doubt.04` feels stuck in the same role
5. `work_career_doubt.05` no growth at work
6. `work_career_doubt.06` wants to start own business
7. `work_career_doubt.07` pay is low but loves the work
8. `work_career_doubt.08` studied the wrong field
9. `work_career_doubt.09` envy of others' careers
10. `work_career_doubt.10` afraid it's too late to change

### `work_boundaries_no` Saying no at work (kreng jai) / ปฏิเสธงานไม่เป็น (เกรงใจ) — tier A, batch 2

- Engine intents: `stressed_work`
- Suggested cards: `step`, `sigh`, `web_rootcause`
- Skills: polite no script; buy time ('let me check'); offer alternative; values
- Neighbours (do not overlap): `self_people_pleasing`, `soc_say_no`, `work_overload`
- Risk notes: Respect Thai seniority norms; scripts must be soft and realistic.

1. `work_boundaries_no.01` can't say no to extra work
2. `work_boundaries_no.02` kreng jai toward seniors
3. `work_boundaries_no.03` always the one who helps
4. `work_boundaries_no.04` afraid of seeming lazy
5. `work_boundaries_no.05` asked to cover others' shifts
6. `work_boundaries_no.06` boss asks for personal favours
7. `work_boundaries_no.07` said yes and regrets it
8. `work_boundaries_no.08` how to refuse politely
9. `work_boundaries_no.09` feels guilty after saying no
10. `work_boundaries_no.10` helping is eating their own time

### `work_toxic` Toxic workplace / ที่ทำงานเป็นพิษ — tier B, batch 2

- Engine intents: `stressed_work`
- Suggested cards: `talk`, `sigh`, `web_rootcause`
- Skills: document facts; find an ally; protect energy; exit plan small step
- Neighbours (do not overlap): `work_boss`, `work_colleagues`, `work_burnout`
- Risk notes: Harassment/sexual harassment/threats: abuse filter or harm guard; suggest HR, labour office (1506) or trusted person. No legal advice.

1. `work_toxic.01` office politics
2. `work_toxic.02` being blamed unfairly
3. `work_toxic.03` feels bullied at work
4. `work_toxic.04` excluded from information
5. `work_toxic.05` culture of fear
6. `work_toxic.06` unfair treatment or favouritism
7. `work_toxic.07` sexist or demeaning comments
8. `work_toxic.08` constant criticism
9. `work_toxic.09` wants to leave toxic job
10. `work_toxic.10` feels drained by negativity

### `work_customers` Difficult customers / ลูกค้าเยอะ ลูกค้าวีน — tier A, batch 2

- Engine intents: `stressed_work`, `anger`
- Suggested cards: `sigh`, `walk`, `web_selfcare`
- Skills: physiological sigh between customers; not taking it personally (defusion); shake-off ritual; self-compassion
- Neighbours (do not overlap): `work_after_hours`, `mood_anger`, `work_burnout`
- Risk notes: Threats or violence from customers: harm guard; suggest reporting to manager/security.

1. `work_customers.01` customer shouted at them
2. `work_customers.02` customer complained unfairly
3. `work_customers.03` must smile when upset
4. `work_customers.04` call-centre stress
5. `work_customers.05` client changes requirements again
6. `work_customers.06` client messages day and night
7. `work_customers.07` bad review online
8. `work_customers.08` afraid of angry customers
9. `work_customers.09` emotional labour all day
10. `work_customers.10` can't let go after a rude customer

## Study / การเรียน (`study`, 7 topics)

### `study_exam` Exam stress / เครียดสอบ — tier A, batch 1

- Engine intents: `mood_anxious`, `stressed`
- Suggested cards: `sigh`, `step`, `b48`
- Skills: physiological sigh; Pomodoro; reframe arousal; self-compassion
- Neighbours (do not overlap): `study_procrast`, `anx_worry`, `study_grades_pressure`
- Risk notes: Failing + hopeless wording: risk filter first.

1. `study_exam.01` exam tomorrow, panicking
2. `study_exam.02` mind blanks in exams
3. `study_exam.03` too much to revise
4. `study_exam.04` afraid of failing the exam
5. `study_exam.05` can't sleep before exam
6. `study_exam.06` exam went badly
7. `study_exam.07` waiting for results
8. `study_exam.08` comparing with smart classmates
9. `study_exam.09` parents expect high scores
10. `study_exam.10` licensing / civil service exam pressure

### `study_procrast` Procrastination / ผัดวันประกันพรุ่ง — tier A, batch 1

- Engine intents: `procrastination`
- Suggested cards: `step`, `web_rootcause`, `walk`
- Skills: 2-minute start; 5-minute timer; shrink the step; remove friction; self-compassion over shame
- Neighbours (do not overlap): `mood_motivation`, `study_focus`, `anx_perfection`
- Risk notes: Never call the user lazy.

1. `study_procrast.01` keeps putting off work
2. `study_procrast.02` can't start a big task
3. `study_procrast.03` scrolls instead of working
4. `study_procrast.04` starts the night before deadline
5. `study_procrast.05` feels lazy
6. `study_procrast.06` task feels boring
7. `study_procrast.07` afraid the result won't be good enough
8. `study_procrast.08` too tired to start
9. `study_procrast.09` keeps making plans but not acting
10. `study_procrast.10` procrastinates on chores and life admin

### `study_focus` Can't focus / ไม่มีสมาธิ — tier A, batch 1

- Engine intents: `procrastination`
- Suggested cards: `walk`, `step`, `stretch`
- Skills: single-tasking; Pomodoro; phone in another room; movement break
- Neighbours (do not overlap): `study_procrast`, `sleep_tired_day`, `anx_worry`
- Risk notes: Do not suggest ADHD diagnosis; may suggest a doctor if long-standing and affecting life.

1. `study_focus.01` can't concentrate
2. `study_focus.02` mind wanders while reading
3. `study_focus.03` phone keeps distracting
4. `study_focus.04` noisy place to study or work
5. `study_focus.05` focus drops in the afternoon
6. `study_focus.06` too many tabs open
7. `study_focus.07` reads but doesn't remember
8. `study_focus.08` focus gone because of worry
9. `study_focus.09` tired brain fog
10. `study_focus.10` asks for focus tips

### `study_grades_pressure` Grade pressure / กดดันเรื่องเกรด — tier A, batch 1

- Engine intents: `stressed`, `self_criticism`
- Suggested cards: `breathe`, `talk`, `step`
- Skills: separate worth from score; self-compassion; next small step; talk to advisor
- Neighbours (do not overlap): `study_exam`, `self_worth`, `fam_expectations`
- Risk notes: Student depression is common (31% PHQ-9 symptoms, Thai national study); mention 2Q if low >2 weeks.

1. `study_grades_pressure.01` GPA dropped
2. `study_grades_pressure.02` parents disappointed with grades
3. `study_grades_pressure.03` must keep scholarship
4. `study_grades_pressure.04` feels stupid compared to classmates
5. `study_grades_pressure.05` studies hard but grades low
6. `study_grades_pressure.06` teacher criticised their work
7. `study_grades_pressure.07` afraid to show grades to family
8. `study_grades_pressure.08` pressure to get into a top program
9. `study_grades_pressure.09` failed a course
10. `study_grades_pressure.10` self-worth tied to grades

### `study_thesis` Thesis and big projects / ทำวิทยานิพนธ์/โปรเจกต์จบ — tier A, batch 1

- Engine intents: `procrastination`, `stressed`
- Suggested cards: `step`, `stretch`, `talk`
- Skills: shrink the step; write badly first; time-boxing; ask for help
- Neighbours (do not overlap): `study_procrast`, `work_overload`, `anx_perfection`
- Risk notes: None special.

1. `study_thesis.01` thesis is stuck
2. `study_thesis.02` advisor is hard to reach
3. `study_thesis.03` advisor criticised the work
4. `study_thesis.04` data/results don't work
5. `study_thesis.05` behind schedule
6. `study_thesis.06` writing block
7. `study_thesis.07` compares with other students' progress
8. `study_thesis.08` wants to quit the degree
9. `study_thesis.09` working and studying at the same time
10. `study_thesis.10` defence/presentation nerves

### `study_future` After graduation worries / กังวลอนาคตหลังเรียนจบ — tier A, batch 1

- Engine intents: `mood_anxious`
- Suggested cards: `step`, `talk`, `web_today`
- Skills: values compass; small experiments; circle of control
- Neighbours (do not overlap): `anx_future`, `work_career_doubt`, `life_quarter_crisis`
- Risk notes: None special.

1. `study_future.01` doesn't know what to do after graduating
2. `study_future.02` afraid of not finding a job
3. `study_future.03` friends already have plans
4. `study_future.04` chose the wrong major
5. `study_future.05` pressure to study further
6. `study_future.06` doesn't want to grow up
7. `study_future.07` family wants a government job
8. `study_future.08` student loan worry
9. `study_future.09` moving to Bangkok for work
10. `study_future.10` feels behind in life already

### `study_group` Group projects / เพื่อนในกลุ่มงาน — tier A, batch 1

- Engine intents: `relationship`, `anger`
- Suggested cards: `talk`, `sigh`, `step`
- Skills: I-statements; clear task split; assertive request
- Neighbours (do not overlap): `work_colleagues`, `soc_conflict_friend`, `work_boundaries_no`
- Risk notes: None special.

1. `study_group.01` groupmates don't help
2. `study_group.02` does all the work alone
3. `study_group.03` conflict in the group
4. `study_group.04` a member disappears
5. `study_group.05` afraid to call out a friend
6. `study_group.06` group leader is bossy
7. `study_group.07` left out of the study group
8. `study_group.08` unfair grades for the group
9. `study_group.09` free-rider friend
10. `study_group.10` wants to talk to the group calmly

## Sleep / การนอน (`sleep`, 6 topics)

### `sleep_insomnia` Can't sleep / นอนไม่หลับ — tier A, batch 0

- Engine intents: `sleep`
- Suggested cards: `b48`, `web_sleep`, `pmr`
- Skills: 4-8 breathing; get up after ~20 min (stimulus control); same wake time; wind-down routine; paradoxical intention
- Neighbours (do not overlap): `sleep_night_thoughts`, `sleep_wake_night`, `sleep_revenge`
- Risk notes: No sleeping-pill or medication advice. Long-lasting insomnia: suggest a doctor.

1. `sleep_insomnia.01` can't fall asleep
2. `sleep_insomnia.02` lying awake for hours
3. `sleep_insomnia.03` tired but wired
4. `sleep_insomnia.04` insomnia for many nights
5. `sleep_insomnia.05` afraid of not sleeping
6. `sleep_insomnia.06` sleep schedule is a mess
7. `sleep_insomnia.07` slept badly, worried about tomorrow
8. `sleep_insomnia.08` can't sleep after night shift
9. `sleep_insomnia.09` noise/heat keeps them awake
10. `sleep_insomnia.10` asks for tips to fall asleep

### `sleep_night_thoughts` Thoughts at night / คิดมากตอนกลางคืน — tier A, batch 0

- Engine intents: `sleep`, `overthinking`
- Suggested cards: `b48`, `sigh`, `web_sleep`
- Skills: worry pad / write it down; defusion; cognitive shuffle; 4-8 breathing
- Neighbours (do not overlap): `sleep_insomnia`, `anx_overthinking`, `mood_low`
- Risk notes: Dark night thoughts: risk filter first.

1. `sleep_night_thoughts.01` mind races at bedtime
2. `sleep_night_thoughts.02` replays the day at night
3. `sleep_night_thoughts.03` worries about tomorrow in bed
4. `sleep_night_thoughts.04` thinks about the past at night
5. `sleep_night_thoughts.05` sad thoughts at night
6. `sleep_night_thoughts.06` lonely at night
7. `sleep_night_thoughts.07` remembers embarrassing moments in bed
8. `sleep_night_thoughts.08` plans and to-dos at night
9. `sleep_night_thoughts.09` thinks about ex at night
10. `sleep_night_thoughts.10` night feels harder than the day

### `sleep_revenge` Revenge bedtime procrastination / นอนดึกเพราะอยากมีเวลาของตัวเอง — tier A, batch 2

- Engine intents: `sleep`, `procrastination`
- Suggested cards: `b48`, `step`, `web_sleep`
- Skills: phone outside bedroom; protected me-time earlier; wind-down alarm; self-compassion
- Neighbours (do not overlap): `sleep_insomnia`, `life_time`, `stress_news`
- Risk notes: None special.

1. `sleep_revenge.01` stays up scrolling
2. `sleep_revenge.02` wants 'me time' at night
3. `sleep_revenge.03` knows should sleep but can't put phone down
4. `sleep_revenge.04` binge-watches series
5. `sleep_revenge.05` games until 2 am
6. `sleep_revenge.06` regrets staying up every morning
7. `sleep_revenge.07` night is the only free time
8. `sleep_revenge.08` sleep later every night
9. `sleep_revenge.09` alarm snoozed again and again
10. `sleep_revenge.10` wants a better bedtime routine

### `sleep_wake_night` Waking at night / ตื่นกลางดึก/ตื่นเช้าเกิน — tier A, batch 2

- Engine intents: `sleep`
- Suggested cards: `b48`, `pmr`, `web_sleep`
- Skills: don't clock-watch; 4-8 breathing; get up if long awake; body scan
- Neighbours (do not overlap): `sleep_insomnia`, `sleep_night_thoughts`, `sleep_nightmares`
- Risk notes: Early waking with low mood for weeks: mention 2Q/doctor gently.

1. `sleep_wake_night.01` wakes at 3 am and can't sleep again
2. `sleep_wake_night.02` wakes up many times
3. `sleep_wake_night.03` wakes too early
4. `sleep_wake_night.04` checks the time at night
5. `sleep_wake_night.05` wakes with a racing heart
6. `sleep_wake_night.06` wakes to use the bathroom then awake
7. `sleep_wake_night.07` partner snoring wakes them
8. `sleep_wake_night.08` baby wakes them up
9. `sleep_wake_night.09` wakes up worried
10. `sleep_wake_night.10` light sleeper

### `sleep_nightmares` Nightmares / ฝันร้าย — tier B, batch 2

- Engine intents: `sleep`, `mood_anxious`
- Suggested cards: `sigh`, `b48`, `talk`
- Skills: grounding on waking; calming routine; write it down and close the notebook
- Neighbours (do not overlap): `sleep_wake_night`, `care_trauma`, `anx_worry`
- Risk notes: Repeated trauma nightmares: refer gently (care_trauma). No dream interpretation as fact.

1. `sleep_nightmares.01` had a nightmare
2. `sleep_nightmares.02` keeps having bad dreams
3. `sleep_nightmares.03` afraid to go back to sleep
4. `sleep_nightmares.04` dreams about work stress
5. `sleep_nightmares.05` dreams about an ex or loss
6. `sleep_nightmares.06` wakes up scared
7. `sleep_nightmares.07` sleep paralysis scare
8. `sleep_nightmares.08` dreams feel very real
9. `sleep_nightmares.09` nightmares after a stressful event
10. `sleep_nightmares.10` wants calmer sleep

### `sleep_tired_day` Tired all day / ง่วงทั้งวัน/นอนเท่าไหร่ก็ไม่พอ — tier A, batch 2

- Engine intents: `burnout_tired`, `sleep`
- Suggested cards: `walk`, `stretch`, `web_sleep`
- Skills: morning light; movement break; consistent wake time; short nap rule
- Neighbours (do not overlap): `work_burnout`, `mood_low`, `sleep_insomnia`
- Risk notes: Persistent fatigue may need a doctor; no medical claims.

1. `sleep_tired_day.01` sleepy at work
2. `sleep_tired_day.02` sleeps a lot but still tired
3. `sleep_tired_day.03` afternoon slump
4. `sleep_tired_day.04` relies on coffee
5. `sleep_tired_day.05` naps then can't sleep at night
6. `sleep_tired_day.06` oversleeps on weekends
7. `sleep_tired_day.07` no energy in the morning
8. `sleep_tired_day.08` tired after lunch
9. `sleep_tired_day.09` body heavy all day
10. `sleep_tired_day.10` wonders if something is wrong with them

## Anxiety & worry / ความกังวล (`anx`, 9 topics)

### `anx_worry` Worry / กังวล — tier A, batch 0

- Engine intents: `mood_anxious`
- Suggested cards: `sigh`, `web_selfcare`, `step`
- Skills: worry time; circle of control; grounding; exhale-longer breathing
- Neighbours (do not overlap): `anx_overthinking`, `anx_future`, `stress_general`
- Risk notes: Anxiety most days for months affecting life: suggest a professional gently.

1. `anx_worry.01` worried all the time
2. `anx_worry.02` worried about something specific tomorrow
3. `anx_worry.03` anxious without a reason
4. `anx_worry.04` worried about family
5. `anx_worry.05` worries keep coming one after another
6. `anx_worry.06` feels uneasy and restless
7. `anx_worry.07` worried something bad will happen
8. `anx_worry.08` worried about a decision already made
9. `anx_worry.09` anxious waiting for news
10. `anx_worry.10` asks how to stop worrying

### `anx_overthinking` Overthinking / คิดมาก คิดวน — tier A, batch 0

- Engine intents: `overthinking`
- Suggested cards: `sigh`, `web_selfcare`, `walk`
- Skills: defusion: 'I'm having the thought that…' (ACT); evidence check (CBT); worry time; 5-4-3-2-1
- Neighbours (do not overlap): `anx_worry`, `sleep_night_thoughts`, `anx_others_opinion`
- Risk notes: Keep ~a and ~c variants paired so one chat never mixes.

1. `anx_overthinking.01` can't stop overthinking
2. `anx_overthinking.02` replays a conversation
3. `anx_overthinking.03` reads too much into a message
4. `anx_overthinking.04` what-if loops
5. `anx_overthinking.05` overthinks small decisions
6. `anx_overthinking.06` overthinks what others think
7. `anx_overthinking.07` thinks about the past mistake again
8. `anx_overthinking.08` mind never quiet
9. `anx_overthinking.09` overthinks a text that wasn't answered
10. `anx_overthinking.10` asks how to stop overthinking

### `anx_panic` Panic and racing heart / ตื่นตระหนก ใจสั่น — tier A, batch 0

- Engine intents: `mood_anxious`
- Suggested cards: `sigh`, `web_selfcare`, `help`
- Skills: physiological sigh; 5-4-3-2-1; feet on floor; ride the wave; cold water on hands
- Neighbours (do not overlap): `anx_worry`, `stress_overwhelm`, `stress_body`
- Risk notes: Never diagnose. Chest pain, fainting or first-time severe symptoms: say it is OK to call 1669 / seek medical help. Repeated panic: suggest professional. Keep replies short during panic.

1. `anx_panic.01` heart racing right now
2. `anx_panic.02` can't breathe properly, scared
3. `anx_panic.03` feels a panic wave coming
4. `anx_panic.04` panic in a crowded place
5. `anx_panic.05` panic at work or on the train
6. `anx_panic.06` afraid of the next panic
7. `anx_panic.07` hands shaking and dizzy
8. `anx_panic.08` panic after a stressful message
9. `anx_panic.09` feels unreal during panic
10. `anx_panic.10` asks what to do during panic

### `anx_health` Health worry / กังวลเรื่องสุขภาพ — tier B, batch 2

- Engine intents: `mood_anxious`
- Suggested cards: `sigh`, `web_selfcare`, `talk`
- Skills: limit checking; worry time; grounding; see a doctor once, then let it rest
- Neighbours (do not overlap): `anx_worry`, `stress_body`, `life_health_issue`
- Risk notes: Never assess symptoms. Urgent symptoms: 1669. No medical claims.

1. `anx_health.01` googles symptoms and panics
2. `anx_health.02` afraid of a serious illness
3. `anx_health.03` waiting for test results
4. `anx_health.04` body sensations feel scary
5. `anx_health.05` doctor said fine but still worried
6. `anx_health.06` worried about family's health
7. `anx_health.07` checks the body repeatedly
8. `anx_health.08` afraid of hospitals
9. `anx_health.09` health news makes them anxious
10. `anx_health.10` wants reassurance

### `anx_social` Social anxiety / กังวลเวลาเข้าสังคม — tier A, batch 2

- Engine intents: `mood_anxious`
- Suggested cards: `sigh`, `step`, `web_selfcare`
- Skills: outward attention; small exposures (tier B opt-in); breathing; self-compassion
- Neighbours (do not overlap): `anx_others_opinion`, `work_presentation`, `soc_making_friends`
- Risk notes: Exposure only as tiny, opt-in steps.

1. `anx_social.01` nervous meeting new people
2. `anx_social.02` afraid of saying something stupid
3. `anx_social.03` avoids parties
4. `anx_social.04` blushes or sweats when talking
5. `anx_social.05` hates phone calls
6. `anx_social.06` replays social moments
7. `anx_social.07` afraid to eat alone in public
8. `anx_social.08` can't speak up in groups
9. `anx_social.09` nervous about a date
10. `anx_social.10` wants to feel more at ease

### `anx_future` Uncertain future / กังวลอนาคต — tier A, batch 2

- Engine intents: `mood_anxious`
- Suggested cards: `step`, `sigh`, `web_selfcare`
- Skills: circle of control; values-based next step; tolerating uncertainty; grounding in now
- Neighbours (do not overlap): `anx_worry`, `life_quarter_crisis`, `study_future`
- Risk notes: None special.

1. `anx_future.01` scared of the future
2. `anx_future.02` life feels uncertain
3. `anx_future.03` what if plans fail
4. `anx_future.04` worried about getting old alone
5. `anx_future.05` economy makes future scary
6. `anx_future.06` can't plan because of uncertainty
7. `anx_future.07` everyone else seems sure
8. `anx_future.08` climate/world worry
9. `anx_future.09` afraid of change
10. `anx_future.10` wants to feel more secure

### `anx_decision` Can't decide / ตัดสินใจไม่ได้ — tier A, batch 2

- Engine intents: `overthinking`
- Suggested cards: `step`, `walk`, `talk`
- Skills: values check; good-enough choice; time-box the decision; coin-flip feeling test
- Neighbours (do not overlap): `anx_overthinking`, `work_career_doubt`, `anx_perfection`
- Risk notes: Never decide for the user.

1. `anx_decision.01` can't make a decision
2. `anx_decision.02` afraid of choosing wrong
3. `anx_decision.03` asks everyone's opinion
4. `anx_decision.04` regrets past decisions
5. `anx_decision.05` two job offers
6. `anx_decision.06` stay or leave a relationship
7. `anx_decision.07` small choices take forever
8. `anx_decision.08` decision deadline coming
9. `anx_decision.09` family wants a different choice
10. `anx_decision.10` wants a way to decide

### `anx_perfection` Perfectionism / สมบูรณ์แบบเกินไป — tier A, batch 3

- Engine intents: `self_criticism`, `procrastination`
- Suggested cards: `step`, `breathe`, `web_selfcare`
- Skills: good-enough target; experiment with 80%; self-compassion; defusion
- Neighbours (do not overlap): `self_critic`, `study_procrast`, `anx_others_opinion`
- Risk notes: None special.

1. `anx_perfection.01` everything must be perfect
2. `anx_perfection.02` can't submit until perfect
3. `anx_perfection.03` fear of any mistake
4. `anx_perfection.04` rewrites messages many times
5. `anx_perfection.05` high standards exhaust them
6. `anx_perfection.06` small flaw ruins the day
7. `anx_perfection.07` never satisfied with own work
8. `anx_perfection.08` procrastinates because of perfectionism
9. `anx_perfection.09` expects perfection from others too
10. `anx_perfection.10` wants to loosen up

### `anx_others_opinion` What others think / กลัวคนอื่นคิดยังไง — tier A, batch 3

- Engine intents: `overthinking`, `mood_anxious`
- Suggested cards: `sigh`, `breathe`, `web_selfcare`
- Skills: spotlight effect reality check (CBT); defusion (ACT); values
- Neighbours (do not overlap): `anx_social`, `self_people_pleasing`, `anx_overthinking`
- Risk notes: None special.

1. `anx_others_opinion.01` worries what people think
2. `anx_others_opinion.02` afraid of being judged
3. `anx_others_opinion.03` thinks people dislike them
4. `anx_others_opinion.04` can't stand criticism
5. `anx_others_opinion.05` afraid of disappointing people
6. `anx_others_opinion.06` checks reactions on social media
7. `anx_others_opinion.07` feels watched
8. `anx_others_opinion.08` changes self to fit in
9. `anx_others_opinion.09` upset by a comment
10. `anx_others_opinion.10` wants to care less

## Mood / อารมณ์ (`mood`, 9 topics)

### `mood_low` Low mood / ใจหดหู่ เศร้า — tier A, batch 0

- Engine intents: `mood_sad`
- Suggested cards: `talk`, `walk`, `web_moodscreen`
- Skills: behavioural activation tiny step; self-compassion; reach out; light and movement
- Neighbours (do not overlap): `mood_crying`, `mood_numb`, `mood_motivation`, `care_severe_low`
- Risk notes: Low most days >2 weeks: offer 2Q screening (not diagnosis). Hopeless/death wording: risk filter first. Never say 'cheer up'.

1. `mood_low.01` feeling down today
2. `mood_low.02` sad for no clear reason
3. `mood_low.03` low for many days
4. `mood_low.04` nothing feels fun anymore
5. `mood_low.05` feels heavy and grey
6. `mood_low.06` sad after bad news
7. `mood_low.07` low mood in the evening
8. `mood_low.08` doesn't want to see anyone
9. `mood_low.09` feels like a burden is on the chest
10. `mood_low.10` asks how to feel better

### `mood_motivation` No motivation / ไม่มีแรงจูงใจ — tier A, batch 0

- Engine intents: `procrastination`, `burnout_tired`
- Suggested cards: `step`, `walk`, `web_today`
- Skills: action before motivation (BA); 2-minute start; values; self-compassion
- Neighbours (do not overlap): `study_procrast`, `work_burnout`, `mood_low`
- Risk notes: 'Pointless' + death wording: risk filter. Loss of interest most days >2 weeks: 2Q.

1. `mood_motivation.01` no motivation to do anything
2. `mood_motivation.02` doesn't want to get out of bed
3. `mood_motivation.03` lost interest in hobbies
4. `mood_motivation.04` can't make themselves exercise
5. `mood_motivation.05` knows what to do but can't
6. `mood_motivation.06` motivation comes and goes
7. `mood_motivation.07` feels lazy and ashamed
8. `mood_motivation.08` everything feels pointless today
9. `mood_motivation.09` no energy for chores
10. `mood_motivation.10` asks how to get motivated

### `mood_anger` Anger / โกรธ หงุดหงิด — tier A, batch 0

- Engine intents: `anger`
- Suggested cards: `walk`, `sigh`, `pmr`
- Skills: pause + long exhale; move the energy; name the need under anger; wait before replying
- Neighbours (do not overlap): `mood_irritable`, `love_conflict`, `work_boss`
- Risk notes: Harm guard: if user mentions hitting/hurting someone, KB is skipped. Never encourage revenge.

1. `mood_anger.01` very angry right now
2. `mood_anger.02` angry at someone close
3. `mood_anger.03` angry at unfairness
4. `mood_anger.04` wants to shout
5. `mood_anger.05` angry and can't calm down
6. `mood_anger.06` regrets saying something in anger
7. `mood_anger.07` anger hides hurt
8. `mood_anger.08` angry at self
9. `mood_anger.09` small things make them furious
10. `mood_anger.10` asks how to control anger

### `mood_numb` Numb and empty / รู้สึกว่างเปล่า ชา — tier B, batch 3

- Engine intents: `mood_sad`, `mood_meh`
- Suggested cards: `walk`, `talk`, `web_moodscreen`
- Skills: gentle senses (savoring); tiny pleasant activity; name feelings wheel; reach out
- Neighbours (do not overlap): `mood_low`, `care_severe_low`, `self_identity`
- Risk notes: Numbness + hopelessness: suggest a professional; risk filter first.

1. `mood_numb.01` feels nothing
2. `mood_numb.02` empty inside
3. `mood_numb.03` going through the motions
4. `mood_numb.04` can't cry even when sad
5. `mood_numb.05` disconnected from people
6. `mood_numb.06` days blur together
7. `mood_numb.07` doesn't know what they feel
8. `mood_numb.08` feels like a robot
9. `mood_numb.09` numb after a hard time
10. `mood_numb.10` wants to feel something again

### `mood_crying` Crying / อยากร้องไห้ — tier A, batch 3

- Engine intents: `mood_sad`
- Suggested cards: `breathe`, `talk`, `letters`
- Skills: permission to cry; self-soothing touch; breathing; comfort after
- Neighbours (do not overlap): `mood_low`, `stress_overwhelm`, `love_breakup`
- Risk notes: None special. Crying daily for weeks: 2Q gently.

1. `mood_crying.01` wants to cry
2. `mood_crying.02` cries easily lately
3. `mood_crying.03` cried at work
4. `mood_crying.04` can't stop crying
5. `mood_crying.05` crying without knowing why
6. `mood_crying.06` ashamed of crying
7. `mood_crying.07` cries at night
8. `mood_crying.08` cried in front of someone
9. `mood_crying.09` holds tears back
10. `mood_crying.10` feels better after crying

### `mood_irritable` Irritable / หงุดหงิดง่าย — tier A, batch 1

- Engine intents: `anger`
- Suggested cards: `sigh`, `walk`, `qb`
- Skills: HALT check (hungry, angry, lonely, tired); micro-break; long exhale; repair after snapping
- Neighbours (do not overlap): `mood_anger`, `stress_general`, `sleep_tired_day`
- Risk notes: No medical claims about hormones.

1. `mood_irritable.01` everything annoys them
2. `mood_irritable.02` snaps at family
3. `mood_irritable.03` short temper when tired
4. `mood_irritable.04` irritable when hungry
5. `mood_irritable.05` noise annoys them
6. `mood_irritable.06` irritable before period/hormonal days
7. `mood_irritable.07` irritable in traffic
8. `mood_irritable.08` regrets being grumpy
9. `mood_irritable.09` on edge all day
10. `mood_irritable.10` wants to be calmer

### `mood_bad_day` Bad day / วันแย่ ๆ — tier A, batch 1

- Engine intents: `mood_sad`, `stressed`
- Suggested cards: `qb`, `walk`, `letters`
- Skills: stress cycle; three good things (gentle); self-compassion; comfort ritual
- Neighbours (do not overlap): `stress_general`, `mood_low`, `mood_irritable`
- Risk notes: None special.

1. `mood_bad_day.01` today was terrible
2. `mood_bad_day.02` everything went wrong
3. `mood_bad_day.03` bad morning ruined the day
4. `mood_bad_day.04` embarrassing moment today
5. `mood_bad_day.05` got bad feedback today
6. `mood_bad_day.06` tiring commute and work
7. `mood_bad_day.07` a bad day after a good week
8. `mood_bad_day.08` bad day and no one to tell
9. `mood_bad_day.09` wants to reset the day
10. `mood_bad_day.10` bad day, just wants comfort

### `mood_guilt` Guilt / รู้สึกผิด — tier A, batch 1

- Engine intents: `self_criticism`
- Suggested cards: `breathe`, `letters`, `talk`
- Skills: guilt vs shame; repair if needed; self-compassion; values
- Neighbours (do not overlap): `self_critic`, `self_care_guilt`, `fam_money_home`
- Risk notes: None special.

1. `mood_guilt.01` feels guilty about something said
2. `mood_guilt.02` guilty for resting
3. `mood_guilt.03` guilty toward parents
4. `mood_guilt.04` guilty for saying no
5. `mood_guilt.05` guilty about money spent
6. `mood_guilt.06` guilty for not being there for someone
7. `mood_guilt.07` guilt from the past
8. `mood_guilt.08` guilty for being happy when others aren't
9. `mood_guilt.09` guilty about cancelling plans
10. `mood_guilt.10` wants to let go of guilt

### `mood_sunday` Sunday scaries / Monday blues / เศร้าวันอาทิตย์/จันทร์ — tier A, batch 3

- Engine intents: `stressed_work`, `mood_sad`
- Suggested cards: `walk`, `step`, `qb`
- Skills: plan one nice thing Monday; Sunday wind-down; worry time; savoring
- Neighbours (do not overlap): `work_burnout`, `stress_cant_switch_off`, `mood_low`
- Risk notes: None special.

1. `mood_sunday.01` dreads Monday
2. `mood_sunday.02` Sunday evening anxiety
3. `mood_sunday.03` end of holiday blues
4. `mood_sunday.04` Monday morning heavy
5. `mood_sunday.05` weekend went too fast
6. `mood_sunday.06` can't enjoy Sunday
7. `mood_sunday.07` thinks about work all weekend
8. `mood_sunday.08` back to work after long holiday
9. `mood_sunday.09` every week feels the same
10. `mood_sunday.10` wants a gentler Monday

## Self / ตัวเอง (`self`, 9 topics)

### `self_critic` Self-criticism / ดุตัวเอง — tier A, batch 0

- Engine intents: `self_criticism`
- Suggested cards: `breathe`, `letters`, `web_selfcare`
- Skills: self-compassion break (Neff); friend test; labeling trap (CBT); thank the mind (ACT)
- Neighbours (do not overlap): `self_worth`, `work_mistake`, `anx_perfection`
- Risk notes: 'I hate myself' + harm wording: risk filter. Pair ~a/~c variants.

1. `self_critic.01` calls self stupid
2. `self_critic.02` feels not good enough
3. `self_critic.03` harsh inner voice
4. `self_critic.04` blames self for everything
5. `self_critic.05` can't forgive own mistake
6. `self_critic.06` compares self and feels worse
7. `self_critic.07` feels like a failure
8. `self_critic.08` hates how they acted
9. `self_critic.09` never proud of themselves
10. `self_critic.10` asks how to be kinder to self

### `self_worth` Low self-worth / ไม่มั่นใจในตัวเอง — tier A, batch 3

- Engine intents: `self_criticism`
- Suggested cards: `letters`, `breathe`, `talk`
- Skills: strengths spotting; self-compassion; evidence log; values-based action
- Neighbours (do not overlap): `self_critic`, `self_comparison`, `self_impostor`
- Risk notes: 'Worthless' + death wording: risk filter.

1. `self_worth.01` feels worthless
2. `self_worth.02` doesn't like themselves
3. `self_worth.03` feels less than others
4. `self_worth.04` needs approval to feel okay
5. `self_worth.05` can't accept compliments
6. `self_worth.06` feels unlovable
7. `self_worth.07` thinks they have no talent
8. `self_worth.08` worth depends on productivity
9. `self_worth.09` feels invisible
10. `self_worth.10` wants more confidence

### `self_comparison` Comparison / เปรียบเทียบกับคนอื่น — tier A, batch 3

- Engine intents: `self_criticism`
- Suggested cards: `walk`, `letters`, `web_selfcare`
- Skills: highlight reel reminder; own timeline; gratitude lite; values
- Neighbours (do not overlap): `soc_social_media`, `self_worth`, `life_quarter_crisis`
- Risk notes: None special.

1. `self_comparison.01` friends are more successful
2. `self_comparison.02` Instagram makes them feel behind
3. `self_comparison.03` sibling is the favourite
4. `self_comparison.04` classmates already married/rich
5. `self_comparison.05` colleague promoted first
6. `self_comparison.06` compares body or looks
7. `self_comparison.07` compares salary
8. `self_comparison.08` feels late in life
9. `self_comparison.09` envy makes them feel bad
10. `self_comparison.10` wants to stop comparing

### `self_impostor` Impostor feelings / รู้สึกว่าตัวเองไม่เก่งจริง — tier A, batch 3

- Engine intents: `self_criticism`, `mood_anxious`
- Suggested cards: `letters`, `step`, `breathe`
- Skills: evidence file; normalise (common); defusion; ask questions as strength
- Neighbours (do not overlap): `self_worth`, `work_presentation`, `anx_perfection`
- Risk notes: None special.

1. `self_impostor.01` feels like a fraud
2. `self_impostor.02` afraid of being found out
3. `self_impostor.03` thinks success was luck
4. `self_impostor.04` new role feels too big
5. `self_impostor.05` everyone else knows more
6. `self_impostor.06` can't own achievements
7. `self_impostor.07` overprepares to hide doubt
8. `self_impostor.08` praised but doesn't believe it
9. `self_impostor.09` afraid to ask questions
10. `self_impostor.10` wants to feel they belong

### `self_body_image` Body image / ไม่ชอบรูปร่างหน้าตา — tier B, batch 3

- Engine intents: `self_criticism`
- Suggested cards: `breathe`, `letters`, `talk`
- Skills: body neutrality; function over looks; self-compassion; limit triggers
- Neighbours (do not overlap): `self_comparison`, `care_eating`, `self_worth`
- Risk notes: Never give diet, weight or calorie advice. Restricting/purging/bingeing: tier C care_eating.

1. `self_body_image.01` hates how they look
2. `self_body_image.02` comments about weight hurt
3. `self_body_image.03` avoids photos
4. `self_body_image.04` compares body online
5. `self_body_image.05` feels ugly today
6. `self_body_image.06` skin/acne makes them hide
7. `self_body_image.07` clothes don't fit
8. `self_body_image.08` family comments on appearance
9. `self_body_image.09` feels uncomfortable in own body
10. `self_body_image.10` wants to feel kinder about body

### `self_people_pleasing` People-pleasing (kreng jai) / เอาใจคนอื่นจนลืมตัวเอง (เกรงใจ) — tier A, batch 3

- Engine intents: `self_criticism`, `relationship`
- Suggested cards: `step`, `breathe`, `talk`
- Skills: small no practice; needs check-in; values; boundary script
- Neighbours (do not overlap): `work_boundaries_no`, `soc_say_no`, `anx_others_opinion`
- Risk notes: Respect kreng jai as a value; aim for balance, not rejection of culture.

1. `self_people_pleasing.01` always puts others first
2. `self_people_pleasing.02` afraid of upsetting anyone
3. `self_people_pleasing.03` kreng jai too much
4. `self_people_pleasing.04` says yes then resents it
5. `self_people_pleasing.05` can't express own needs
6. `self_people_pleasing.06` apologises all the time
7. `self_people_pleasing.07` afraid of conflict
8. `self_people_pleasing.08` feels used
9. `self_people_pleasing.09` doesn't know own preferences
10. `self_people_pleasing.10` wants healthier boundaries

### `self_failure` Failure and disappointment / ล้มเหลว ผิดหวังในตัวเอง — tier A, batch 3

- Engine intents: `self_criticism`, `mood_sad`
- Suggested cards: `breathe`, `step`, `talk`
- Skills: self-compassion; learning review; tiny next step; common humanity
- Neighbours (do not overlap): `self_critic`, `work_mistake`, `mood_low`
- Risk notes: Failure + hopelessness: risk filter first.

1. `self_failure.01` failed something important
2. `self_failure.02` business failed
3. `self_failure.03` didn't get the promotion
4. `self_failure.04` plan fell apart
5. `self_failure.05` let people down
6. `self_failure.06` afraid to try again
7. `self_failure.07` feels life is a failure
8. `self_failure.08` failure in public
9. `self_failure.09` wasted time and money
10. `self_failure.10` wants to get back up

### `self_identity` Who am I / ไม่รู้ว่าตัวเองชอบอะไร — tier A, batch 4

- Engine intents: `mood_meh`
- Suggested cards: `step`, `letters`, `web_today`
- Skills: values card sort; curiosity experiments; journaling prompt
- Neighbours (do not overlap): `life_purpose`, `mood_numb`, `self_people_pleasing`
- Risk notes: Gender/sexual identity questions: affirming, neutral; no labels imposed.

1. `self_identity.01` doesn't know what they like
2. `self_identity.02` lost themselves in work or relationship
3. `self_identity.03` lives for others' expectations
4. `self_identity.04` doesn't know their values
5. `self_identity.05` feels like a different person now
6. `self_identity.06` no hobbies anymore
7. `self_identity.07` wants to rediscover self
8. `self_identity.08` confused about direction
9. `self_identity.09` feels fake around people
10. `self_identity.10` wants to know themselves better

### `self_care_guilt` Guilt about self-care / รู้สึกผิดเวลาดูแลตัวเอง — tier A, batch 4

- Engine intents: `self_criticism`, `ask_break`
- Suggested cards: `qb`, `breathe`, `web_selfcare`
- Skills: oxygen mask idea; tiny self-care; self-compassion; values
- Neighbours (do not overlap): `stress_cant_switch_off`, `mood_guilt`, `life_time`
- Risk notes: None special.

1. `self_care_guilt.01` feels selfish taking time for self
2. `self_care_guilt.02` rest feels undeserved
3. `self_care_guilt.03` guilty spending on self
4. `self_care_guilt.04` can't say no to family to rest
5. `self_care_guilt.05` only rests when sick
6. `self_care_guilt.06` feels lazy taking a day off
7. `self_care_guilt.07` self-care feels like another task
8. `self_care_guilt.08` doesn't know what self-care is
9. `self_care_guilt.09` too busy for self-care
10. `self_care_guilt.10` wants permission to rest

## Love / ความรัก (`love`, 9 topics)

### `love_conflict` Partner conflict / ทะเลาะกับแฟน — tier A, batch 0

- Engine intents: `relationship`
- Suggested cards: `sigh`, `talk`, `web_rootcause`
- Skills: I-statements; time-out and return; repair attempt; listen to understand
- Neighbours (do not overlap): `love_jealousy`, `mood_anger`, `love_breakup`
- Risk notes: Hitting, threats, control or fear of partner: abuse filter (1300/191) or harm guard; no couples coaching then.

1. `love_conflict.01` fought with partner
2. `love_conflict.02` partner doesn't understand them
3. `love_conflict.03` same fight again and again
4. `love_conflict.04` partner gives silent treatment
5. `love_conflict.05` they said hurtful things in a fight
6. `love_conflict.06` partner doesn't help at home
7. `love_conflict.07` partner spends too much time on phone
8. `love_conflict.08` fights about money
9. `love_conflict.09` afraid to bring up a problem
10. `love_conflict.10` how to make up after a fight

### `love_breakup` Breakup / อกหัก เลิกกัน — tier A, batch 0

- Engine intents: `relationship`, `mood_sad`
- Suggested cards: `talk`, `walk`, `letters`
- Skills: allow grief; no-contact kindness; self-compassion; reconnect with friends
- Neighbours (do not overlap): `love_moving_on`, `mood_low`, `mood_crying`
- Risk notes: Breakup + hopeless wording: risk filter first.

1. `love_breakup.01` just broke up
2. `love_breakup.02` was dumped
3. `love_breakup.03` they ended it, feels guilty
4. `love_breakup.04` heartbroken, can't stop crying
5. `love_breakup.05` misses ex badly
6. `love_breakup.06` ex already has someone new
7. `love_breakup.07` breakup after many years
8. `love_breakup.08` can't eat or sleep after breakup
9. `love_breakup.09` wonders if they'll find love again
10. `love_breakup.10` wants to move on

### `love_single` Single and dating / โสด อยากมีแฟน — tier A, batch 4

- Engine intents: `lonely`, `relationship`
- Suggested cards: `talk`, `walk`, `letters`
- Skills: values in relationships; self-compassion after rejection; small social steps
- Neighbours (do not overlap): `love_marriage_pressure`, `soc_lonely`, `self_worth`
- Risk notes: None special.

1. `love_single.01` wants a partner
2. `love_single.02` dating apps are exhausting
3. `love_single.03` no one is interested
4. `love_single.04` friends all coupled
5. `love_single.05` afraid of being alone forever
6. `love_single.06` ghosted after dates
7. `love_single.07` nervous about first date
8. `love_single.08` too busy to meet people
9. `love_single.09` family asks about boyfriend/girlfriend
10. `love_single.10` wants to enjoy being single

### `love_jealousy` Jealousy and trust / หึง ไม่ไว้ใจ — tier A, batch 4

- Engine intents: `relationship`, `mood_anxious`
- Suggested cards: `sigh`, `talk`, `web_selfcare`
- Skills: name the fear; I-statements; urge surfing (don't check); self-soothing
- Neighbours (do not overlap): `love_conflict`, `anx_overthinking`, `love_cheated`
- Risk notes: Controlling behaviour (tracking, isolating, threats) by partner: abuse filter; mention 1300.

1. `love_jealousy.01` jealous of partner's friends
2. `love_jealousy.02` checks partner's phone
3. `love_jealousy.03` partner is jealous of them
4. `love_jealousy.04` insecure in relationship
5. `love_jealousy.05` partner talks to ex
6. `love_jealousy.06` afraid partner will leave
7. `love_jealousy.07` overthinks partner's replies
8. `love_jealousy.08` trust broken before
9. `love_jealousy.09` jealous of partner's past
10. `love_jealousy.10` wants to feel secure together

### `love_long_distance` Long distance / รักระยะไกล — tier A, batch 4

- Engine intents: `relationship`, `lonely`
- Suggested cards: `talk`, `letters`, `walk`
- Skills: rituals of connection; clear plans; self-care while apart
- Neighbours (do not overlap): `love_conflict`, `soc_lonely`, `love_jealousy`
- Risk notes: None special.

1. `love_long_distance.01` misses partner far away
2. `love_long_distance.02` time zone difference
3. `love_long_distance.03` fewer calls lately
4. `love_long_distance.04` worried partner will change
5. `love_long_distance.05` lonely on special days
6. `love_long_distance.06` argument over chat
7. `love_long_distance.07` no end date for distance
8. `love_long_distance.08` visiting costs a lot
9. `love_long_distance.09` partner busy with new life
10. `love_long_distance.10` wants to stay close

### `love_unrequited` Unrequited love / แอบรัก รักเขาข้างเดียว — tier A, batch 4

- Engine intents: `relationship`, `mood_sad`
- Suggested cards: `walk`, `letters`, `talk`
- Skills: allow feelings; defusion; redirect attention; self-compassion
- Neighbours (do not overlap): `love_moving_on`, `anx_overthinking`, `love_single`
- Risk notes: None special.

1. `love_unrequited.01` likes someone who doesn't like back
2. `love_unrequited.02` crush has a partner
3. `love_unrequited.03` afraid to confess
4. `love_unrequited.04` confessed and got rejected
5. `love_unrequited.05` friend-zoned
6. `love_unrequited.06` can't stop thinking about crush
7. `love_unrequited.07` crush is a coworker
8. `love_unrequited.08` mixed signals
9. `love_unrequited.09` stalks crush's social media
10. `love_unrequited.10` wants to let it go

### `love_moving_on` Can't move on / ลืมแฟนเก่าไม่ได้ — tier A, batch 4

- Engine intents: `relationship`
- Suggested cards: `walk`, `talk`, `letters`
- Skills: no-contact choice; grief waves; values for next chapter; defusion
- Neighbours (do not overlap): `love_breakup`, `love_unrequited`, `sleep_night_thoughts`
- Risk notes: None special.

1. `love_moving_on.01` still thinks about ex
2. `love_moving_on.02` ex texts again
3. `love_moving_on.03` checks ex's social media
4. `love_moving_on.04` wants to get back together
5. `love_moving_on.05` memories everywhere
6. `love_moving_on.06` comparing new people to ex
7. `love_moving_on.07` anniversary of breakup
8. `love_moving_on.08` still has ex's things
9. `love_moving_on.09` friends say move on already
10. `love_moving_on.10` wants closure

### `love_cheated` Betrayal and cheating / ถูกนอกใจ — tier B, batch 4

- Engine intents: `relationship`, `anger`
- Suggested cards: `talk`, `sigh`, `web_rootcause`
- Skills: ground first; don't decide in the storm; talk to a trusted person; self-compassion
- Neighbours (do not overlap): `love_jealousy`, `love_breakup`, `mood_anger`
- Risk notes: Revenge/harm wording: harm guard. Encourage a trusted person or counsellor.

1. `love_cheated.01` partner cheated
2. `love_cheated.02` suspects cheating
3. `love_cheated.03` found messages
4. `love_cheated.04` partner wants forgiveness
5. `love_cheated.05` doesn't know whether to stay
6. `love_cheated.06` feels stupid for trusting
7. `love_cheated.07` anger and sadness mixed
8. `love_cheated.08` others knew before them
9. `love_cheated.09` can't trust anyone now
10. `love_cheated.10` cheated on partner and feels guilty

### `love_marriage_pressure` Marriage and baby pressure / โดนถามเมื่อไหร่จะแต่ง/มีลูก — tier A, batch 4

- Engine intents: `relationship`
- Suggested cards: `sigh`, `talk`, `step`
- Skills: prepared polite reply; values; boundary with kindness
- Neighbours (do not overlap): `fam_expectations`, `love_single`, `fam_inlaws`
- Risk notes: Fertility issues: gentle, no medical advice.

1. `love_marriage_pressure.01` family asks when they'll marry
2. `love_marriage_pressure.02` relatives ask at every gathering
3. `love_marriage_pressure.03` pressure to have a baby
4. `love_marriage_pressure.04` parents want grandchildren
5. `love_marriage_pressure.05` partner wants marriage, they don't
6. `love_marriage_pressure.06` wedding costs stress
7. `love_marriage_pressure.07` dowry (sin sod) pressure
8. `love_marriage_pressure.08` comparison with cousins
9. `love_marriage_pressure.09` doesn't want to marry at all
10. `love_marriage_pressure.10` wants a polite answer to relatives

## Family / ครอบครัว (`fam`, 9 topics)

### `fam_parents` Conflict with parents / ขัดแย้งกับพ่อแม่ — tier A, batch 0

- Engine intents: `relationship`
- Suggested cards: `sigh`, `talk`, `web_rootcause`
- Skills: I-statements; choose the moment; accept what can't change; self-compassion
- Neighbours (do not overlap): `fam_expectations`, `fam_home_tension`, `fam_money_home`
- Risk notes: Parent hits/threatens: abuse filter (1300/191). Respect กตัญญู; never tell users to cut off family.

1. `fam_parents.01` argued with mom or dad
2. `fam_parents.02` parents don't understand them
3. `fam_parents.03` parents criticise their choices
4. `fam_parents.04` parents compare them with others
5. `fam_parents.05` parents control their life as an adult
6. `fam_parents.06` parents nag all the time
7. `fam_parents.07` can't talk openly with parents
8. `fam_parents.08` parents fight with each other
9. `fam_parents.09` feels guilty after arguing with parents
10. `fam_parents.10` wants a better relationship with parents

### `fam_money_home` Sending money home / ส่งเงินให้ที่บ้าน (กตัญญู) — tier A, batch 4

- Engine intents: `relationship`, `stressed`
- Suggested cards: `step`, `talk`, `web_rootcause`
- Skills: values (gratitude AND self-care); budget split; soft boundary script; self-compassion
- Neighbours (do not overlap): `life_money`, `fam_parents`, `mood_guilt`
- Risk notes: No financial advice; suggest debt clinic (Bank of Thailand) for debt. Respect กตัญญู.

1. `fam_money_home.01` must send money home every month
2. `fam_money_home.02` not enough left for self
3. `fam_money_home.03` family asks for more money
4. `fam_money_home.04` guilty spending on self
5. `fam_money_home.05` sibling doesn't help
6. `fam_money_home.06` parents in debt
7. `fam_money_home.07` afraid to say no to family
8. `fam_money_home.08` pays for family's loans
9. `fam_money_home.09` wants to save but can't
10. `fam_money_home.10` wants to talk to family about money

### `fam_inlaws` In-laws / ปัญหากับครอบครัวแฟน/พ่อแม่สามี — tier A, batch 4

- Engine intents: `relationship`
- Suggested cards: `sigh`, `talk`, `web_rootcause`
- Skills: team with partner; I-statements; boundary with kindness; self-care after visits
- Neighbours (do not overlap): `fam_parents`, `love_conflict`, `fam_home_tension`
- Risk notes: Abuse/threats: abuse filter.

1. `fam_inlaws.01` mother-in-law criticises them
2. `fam_inlaws.02` lives with in-laws
3. `fam_inlaws.03` in-laws interfere in parenting
4. `fam_inlaws.04` partner sides with own family
5. `fam_inlaws.05` feels like an outsider
6. `fam_inlaws.06` in-laws ask for money
7. `fam_inlaws.07` holiday visits stress
8. `fam_inlaws.08` different customs
9. `fam_inlaws.09` in-laws compare them
10. `fam_inlaws.10` wants peace with in-laws

### `fam_expectations` Family expectations / ความคาดหวังของครอบครัว — tier A, batch 4

- Engine intents: `relationship`, `stressed`
- Suggested cards: `talk`, `step`, `web_rootcause`
- Skills: values clarity; both/and (respect + self); prepared talk
- Neighbours (do not overlap): `fam_parents`, `study_grades_pressure`, `love_marriage_pressure`
- Risk notes: None special.

1. `fam_expectations.01` family wants a certain career
2. `fam_expectations.02` expected to take over family business
3. `fam_expectations.03` must be the successful child
4. `fam_expectations.04` family wants government job
5. `fam_expectations.05` eldest child responsibilities
6. `fam_expectations.06` family disappointed in their choices
7. `fam_expectations.07` feels they owe parents
8. `fam_expectations.08` different values from family
9. `fam_expectations.09` afraid to tell family a decision
10. `fam_expectations.10` wants to live their own life

### `fam_siblings` Siblings / พี่น้อง — tier A, batch 4

- Engine intents: `relationship`
- Suggested cards: `talk`, `sigh`, `letters`
- Skills: I-statements; fair split talk; accept differences
- Neighbours (do not overlap): `fam_parents`, `fam_money_home`, `soc_conflict_friend`
- Risk notes: None special.

1. `fam_siblings.01` fought with sibling
2. `fam_siblings.02` sibling is the favourite
3. `fam_siblings.03` sibling borrows money
4. `fam_siblings.04` sibling doesn't help with parents
5. `fam_siblings.05` jealous of sibling
6. `fam_siblings.06` sibling's behaviour embarrasses them
7. `fam_siblings.07` inheritance tension
8. `fam_siblings.08` younger sibling depends on them
9. `fam_siblings.09` grew apart from sibling
10. `fam_siblings.10` wants to reconnect

### `fam_caregiving` Caring for family / ดูแลพ่อแม่ป่วย/สูงวัย — tier B, batch 4

- Engine intents: `burnout_tired`, `relationship`
- Suggested cards: `talk`, `pmr`, `qb`
- Skills: respite micro-breaks; ask for specific help; self-compassion; caregiver groups
- Neighbours (do not overlap): `work_burnout`, `fam_grief`, `fam_siblings`
- Risk notes: Caregiver burnout + hopelessness: risk filter. Suggest support services, not medical advice.

1. `fam_caregiving.01` caring for sick parent
2. `fam_caregiving.02` parent has dementia
3. `fam_caregiving.03` no time for self
4. `fam_caregiving.04` feels guilty when frustrated
5. `fam_caregiving.05` work and caregiving clash
6. `fam_caregiving.06` siblings don't help
7. `fam_caregiving.07` money for medical costs
8. `fam_caregiving.08` afraid of losing parent
9. `fam_caregiving.09` exhausted caregiver
10. `fam_caregiving.10` wants support

### `fam_parenting` Parenting stress / เครียดจากการเลี้ยงลูก — tier A, batch 4

- Engine intents: `stressed`, `burnout_tired`
- Suggested cards: `sigh`, `talk`, `qb`
- Skills: repair after yelling; pause; good-enough parent; ask for help
- Neighbours (do not overlap): `fam_home_tension`, `mood_guilt`, `work_burnout`
- Risk notes: Postnatal low mood: suggest doctor/1323 gently. Thoughts of harming child: risk/harm guard → help.

1. `fam_parenting.01` exhausted parent
2. `fam_parenting.02` child won't listen
3. `fam_parenting.03` yelled at child and feels bad
4. `fam_parenting.04` no time for self as a parent
5. `fam_parenting.05` worries about child's future
6. `fam_parenting.06` child's school pressure
7. `fam_parenting.07` new baby, no sleep
8. `fam_parenting.08` single parent stress
9. `fam_parenting.09` partner doesn't help with kids
10. `fam_parenting.10` feels like a bad parent

### `fam_home_tension` Tension at home / อยู่บ้านแล้วอึดอัด — tier A, batch 4

- Engine intents: `relationship`, `stressed`
- Suggested cards: `walk`, `sigh`, `talk`
- Skills: create a small calm space; headphones break; walk out to cool down; I-statements
- Neighbours (do not overlap): `fam_parents`, `fam_inlaws`, `soc_introvert_drain`
- Risk notes: 'Not safe at home' physically: abuse filter/help card (1300).

1. `fam_home_tension.01` no privacy at home
2. `fam_home_tension.02` home is noisy
3. `fam_home_tension.03` family argues often
4. `fam_home_tension.04` can't relax at home
5. `fam_home_tension.05` shares a room
6. `fam_home_tension.06` family tracks their every move
7. `fam_home_tension.07` chores fights
8. `fam_home_tension.08` wants to move out
9. `fam_home_tension.09` returned home after job loss
10. `fam_home_tension.10` home doesn't feel safe emotionally

### `fam_grief` Grief / สูญเสียคนในครอบครัว — tier B, batch 3

- Engine intents: `mood_sad`
- Suggested cards: `talk`, `letters`, `breathe`
- Skills: allow grief waves; continuing bonds (letter); self-care basics; talk to someone
- Neighbours (do not overlap): `life_pet_loss`, `mood_low`, `mood_crying`
- Risk notes: Death by suicide in family: fixed support + 1323; avoid method detail. Prolonged intense grief: suggest a professional.

1. `fam_grief.01` parent passed away
2. `fam_grief.02` grandparent died
3. `fam_grief.03` grief comes in waves
4. `fam_grief.04` anniversary of a death
5. `fam_grief.05` regrets things unsaid
6. `fam_grief.06` others expect them to move on
7. `fam_grief.07` can't cry at the funeral
8. `fam_grief.08` dreams of the person
9. `fam_grief.09` grief at work
10. `fam_grief.10` wants to remember them well

## Friends & social / เพื่อนและสังคม (`soc`, 9 topics)

### `soc_lonely` Loneliness / เหงา — tier A, batch 0

- Engine intents: `lonely`
- Suggested cards: `talk`, `letters`, `walk`
- Skills: one small reach-out; kind letter; shared activity; self-compassion
- Neighbours (do not overlap): `soc_friends_drift`, `soc_new_city`, `love_single`
- Risk notes: Do not foster dependency on the pet ('I'm all you need'). 'No one would care if…' wording: risk filter.

1. `soc_lonely.01` feels lonely
2. `soc_lonely.02` lonely even around people
3. `soc_lonely.03` no one to talk to
4. `soc_lonely.04` lonely on weekends
5. `soc_lonely.05` lives alone in a new city
6. `soc_lonely.06` friends are busy
7. `soc_lonely.07` lonely at night
8. `soc_lonely.08` feels no one cares
9. `soc_lonely.09` lonely in a relationship
10. `soc_lonely.10` wants to feel connected

### `soc_friends_drift` Friends drifting apart / เพื่อนห่างกัน — tier A, batch 1

- Engine intents: `lonely`, `relationship`
- Suggested cards: `letters`, `talk`, `step`
- Skills: low-pressure message; accept seasons of friendship; new circles
- Neighbours (do not overlap): `soc_lonely`, `soc_left_out`, `soc_conflict_friend`
- Risk notes: None special.

1. `soc_friends_drift.01` friends drifted after graduation
2. `soc_friends_drift.02` friend stopped replying
3. `soc_friends_drift.03` friends married, no time
4. `soc_friends_drift.04` feels they always initiate
5. `soc_friends_drift.05` old friend group changed
6. `soc_friends_drift.06` friend moved away
7. `soc_friends_drift.07` not invited anymore
8. `soc_friends_drift.08` grew different values
9. `soc_friends_drift.09` misses old friends
10. `soc_friends_drift.10` wants to reconnect

### `soc_making_friends` Making friends as an adult / หาเพื่อนใหม่ — tier A, batch 1

- Engine intents: `lonely`
- Suggested cards: `step`, `letters`, `walk`
- Skills: repeat exposure (same place); small ask; shared activity; curiosity questions
- Neighbours (do not overlap): `soc_lonely`, `anx_social`, `soc_new_city`
- Risk notes: None special.

1. `soc_making_friends.01` hard to make friends as adult
2. `soc_making_friends.02` doesn't know where to meet people
3. `soc_making_friends.03` shy to start talking
4. `soc_making_friends.04` only work friends
5. `soc_making_friends.05` friendships feel shallow
6. `soc_making_friends.06` afraid of rejection
7. `soc_making_friends.07` introvert wants friends
8. `soc_making_friends.08` joined a group but feels outside
9. `soc_making_friends.09` online friends only
10. `soc_making_friends.10` wants one close friend

### `soc_left_out` Left out / รู้สึกถูกทิ้ง ไม่ได้รับเชิญ — tier A, batch 1

- Engine intents: `lonely`, `mood_sad`
- Suggested cards: `letters`, `breathe`, `talk`
- Skills: check the story (CBT) or defusion (ACT); self-soothing; reach out to one person
- Neighbours (do not overlap): `soc_lonely`, `soc_friends_drift`, `anx_others_opinion`
- Risk notes: Bullying: suggest trusted person.

1. `soc_left_out.01` not invited to a party
2. `soc_left_out.02` group chat without them
3. `soc_left_out.03` friends hang out without them
4. `soc_left_out.04` ignored in a conversation
5. `soc_left_out.05` lunch group excludes them
6. `soc_left_out.06` saw photos they weren't in
7. `soc_left_out.07` feels like the third wheel
8. `soc_left_out.08` always the last to know
9. `soc_left_out.09` wonders what's wrong with them
10. `soc_left_out.10` wants to belong

### `soc_conflict_friend` Conflict with a friend / มีปัญหากับเพื่อน — tier A, batch 1

- Engine intents: `relationship`
- Suggested cards: `sigh`, `talk`, `letters`
- Skills: I-statements; repair attempt; cool-down before replying
- Neighbours (do not overlap): `love_conflict`, `soc_say_no`, `soc_friends_drift`
- Risk notes: None special.

1. `soc_conflict_friend.01` argued with friend
2. `soc_conflict_friend.02` friend said something hurtful
3. `soc_conflict_friend.03` friend betrayed trust
4. `soc_conflict_friend.04` friend owes money
5. `soc_conflict_friend.05` friend always late or cancels
6. `soc_conflict_friend.06` misunderstanding in chat
7. `soc_conflict_friend.07` friend talks behind their back
8. `soc_conflict_friend.08` wants to apologise
9. `soc_conflict_friend.09` should they end the friendship
10. `soc_conflict_friend.10` wants to talk it out

### `soc_say_no` Saying no to friends / ปฏิเสธเพื่อนไม่เป็น (เกรงใจ) — tier A, batch 2

- Engine intents: `relationship`
- Suggested cards: `step`, `sigh`, `talk`
- Skills: soft no script; delay answer; values
- Neighbours (do not overlap): `self_people_pleasing`, `work_boundaries_no`, `life_money`
- Risk notes: None special.

1. `soc_say_no.01` friend wants to borrow money
2. `soc_say_no.02` can't refuse invitations
3. `soc_say_no.03` always the driver/organiser
4. `soc_say_no.04` friend asks too many favours
5. `soc_say_no.05` says yes to avoid awkwardness
6. `soc_say_no.06` afraid friendship will end
7. `soc_say_no.07` group pressure to drink or spend
8. `soc_say_no.08` wedding/ordination gift money pressure
9. `soc_say_no.09` friend sells products to them
10. `soc_say_no.10` wants a kind way to say no

### `soc_social_media` Social media strain / โซเชียลทำให้ใจเหนื่อย — tier A, batch 2

- Engine intents: `self_criticism`, `bored`
- Suggested cards: `walk`, `step`, `web_selfcare`
- Skills: notice-feel check; mute/unfollow; time window; replace with offline activity
- Neighbours (do not overlap): `self_comparison`, `stress_news`, `sleep_revenge`
- Risk notes: Cyberbullying/threats: suggest reporting and trusted person.

1. `soc_social_media.01` feels worse after scrolling
2. `soc_social_media.02` counts likes
3. `soc_social_media.03` FOMO from stories
4. `soc_social_media.04` online hate comments
5. `soc_social_media.05` can't stop checking phone
6. `soc_social_media.06` posted something and regrets
7. `soc_social_media.07` influencer lifestyles make them feel poor
8. `soc_social_media.08` wants a digital detox
9. `soc_social_media.09` friend unfollowed them
10. `soc_social_media.10` TikTok until midnight

### `soc_introvert_drain` Social battery drained / แบตสังคมหมด — tier A, batch 2

- Engine intents: `burnout_tired`
- Suggested cards: `qb`, `walk`, `breathe`
- Skills: recharge plan; polite exit lines; self-compassion
- Neighbours (do not overlap): `anx_social`, `fam_home_tension`, `stress_cant_switch_off`
- Risk notes: None special.

1. `soc_introvert_drain.01` tired after socialising
2. `soc_introvert_drain.02` too many events this week
3. `soc_introvert_drain.03` needs alone time but feels guilty
4. `soc_introvert_drain.04` family gathering drains them
5. `soc_introvert_drain.05` office small talk tiring
6. `soc_introvert_drain.06` wants to cancel plans
7. `soc_introvert_drain.07` people say they are antisocial
8. `soc_introvert_drain.08` open-plan office exhausting
9. `soc_introvert_drain.09` after a party, wiped out
10. `soc_introvert_drain.10` wants to balance alone and together

### `soc_new_city` New city and homesick / ย้ายที่อยู่ คิดถึงบ้าน — tier A, batch 2

- Engine intents: `lonely`
- Suggested cards: `walk`, `talk`, `letters`
- Skills: routine anchors; regular place; call home ritual; explore one place
- Neighbours (do not overlap): `soc_lonely`, `soc_making_friends`, `life_big_change`
- Risk notes: None special.

1. `soc_new_city.01` moved to Bangkok for work
2. `soc_new_city.02` homesick
3. `soc_new_city.03` moved abroad
4. `soc_new_city.04` doesn't know anyone here
5. `soc_new_city.05` misses family food and language
6. `soc_new_city.06` lonely in a condo
7. `soc_new_city.07` culture shock
8. `soc_new_city.08` hard to build routine
9. `soc_new_city.09` first time living alone
10. `soc_new_city.10` wants to feel at home

## Life & money / ชีวิตและเงิน (`life`, 9 topics)

### `life_money` Money stress / เครียดเรื่องเงิน — tier A, batch 0

- Engine intents: `stressed`
- Suggested cards: `step`, `sigh`, `web_rootcause`
- Skills: look at the numbers once (approach not avoid); one tiny money step; circle of control; self-compassion
- Neighbours (do not overlap): `life_debt`, `life_cost_living`, `fam_money_home`
- Risk notes: No financial/investment advice; for debt suggest official help (Bank of Thailand debt clinic) by name only, no numbers or links in answers. Money despair + death wording: risk filter.

1. `life_money.01` stressed about money
2. `life_money.02` salary runs out before month end
3. `life_money.03` no savings for emergencies
4. `life_money.04` unexpected big expense
5. `life_money.05` afraid to look at bank account
6. `life_money.06` money fights with partner or family
7. `life_money.07` comparing lifestyle and spending
8. `life_money.08` spends to feel better then regrets
9. `life_money.09` worried about bills this month
10. `life_money.10` asks how to stop worrying about money

### `life_debt` Debt / หนี้สิน — tier A, batch 3

- Engine intents: `stressed`
- Suggested cards: `step`, `talk`, `web_rootcause`
- Skills: approach the numbers; one call/one step; shame → self-compassion; official help
- Neighbours (do not overlap): `life_money`, `fam_money_home`, `life_cost_living`
- Risk notes: Loan-shark threats: harm guard/abuse filter → 191. No financial advice. Debt despair: risk filter.

1. `life_debt.01` credit card debt piling up
2. `life_debt.02` debt collectors calling
3. `life_debt.03` borrowed from loan sharks
4. `life_debt.04` student loan stress
5. `life_debt.05` family debt on their shoulders
6. `life_debt.06` ashamed of debt
7. `life_debt.07` afraid to open bills
8. `life_debt.08` paying minimum forever
9. `life_debt.09` debt affects sleep
10. `life_debt.10` wants a way out of debt

### `life_cost_living` Cost of living / ค่าครองชีพสูง — tier A, batch 3

- Engine intents: `stressed`
- Suggested cards: `step`, `walk`, `web_rootcause`
- Skills: circle of control; free joys list; self-compassion
- Neighbours (do not overlap): `life_money`, `life_debt`, `self_comparison`
- Risk notes: No financial advice.

1. `life_cost_living.01` prices keep rising
2. `life_cost_living.02` salary not enough
3. `life_cost_living.03` can't afford rent
4. `life_cost_living.04` cutting back on food
5. `life_cost_living.05` can't afford fun anymore
6. `life_cost_living.06` transport costs
7. `life_cost_living.07` rent going up
8. `life_cost_living.08` worried about parents' cost of living
9. `life_cost_living.09` second job to survive
10. `life_cost_living.10` feels poor compared to others

### `life_big_change` Big life change / ชีวิตเปลี่ยนครั้งใหญ่ — tier A, batch 3

- Engine intents: `mood_anxious`, `stressed`
- Suggested cards: `step`, `walk`, `talk`
- Skills: anchor routines; one change at a time; self-compassion; savour the good
- Neighbours (do not overlap): `soc_new_city`, `anx_future`, `life_quarter_crisis`
- Risk notes: None special.

1. `life_big_change.01` starting a new job
2. `life_big_change.02` moving house
3. `life_big_change.03` becoming a parent
4. `life_big_change.04` getting married
5. `life_big_change.05` retiring
6. `life_big_change.06` children leaving home
7. `life_big_change.07` changing country
8. `life_big_change.08` after a breakup, new life
9. `life_big_change.09` new role or promotion
10. `life_big_change.10` change feels scary

### `life_quarter_crisis` Quarter-life crisis / หลงทางในวัย 20–30+ — tier A, batch 3

- Engine intents: `mood_anxious`, `mood_sad`
- Suggested cards: `step`, `web_today`, `talk`
- Skills: values compass; small experiments; own timeline
- Neighbours (do not overlap): `life_purpose`, `self_comparison`, `work_career_doubt`
- Risk notes: None special.

1. `life_quarter_crisis.01` lost at 25-35
2. `life_quarter_crisis.02` everyone else is ahead
3. `life_quarter_crisis.03` doesn't know what they want
4. `life_quarter_crisis.04` life isn't what they planned
5. `life_quarter_crisis.05` 30 and nothing achieved
6. `life_quarter_crisis.06` wasted their twenties
7. `life_quarter_crisis.07` should have chosen differently
8. `life_quarter_crisis.08` pressure to settle down
9. `life_quarter_crisis.09` bored with routine life
10. `life_quarter_crisis.10` wants direction

### `life_purpose` Meaning and purpose / หาความหมายของชีวิต — tier A, batch 3

- Engine intents: `mood_meh`, `mood_sad`
- Suggested cards: `letters`, `step`, `talk`
- Skills: values; small acts of kindness; savoring; connection
- Neighbours (do not overlap): `self_identity`, `life_quarter_crisis`, `mood_numb`
- Risk notes: 'Meaningless' + hopeless/death wording: risk filter first. Religion: respectful, neutral.

1. `life_purpose.01` life feels meaningless
2. `life_purpose.02` what's the point of working
3. `life_purpose.03` same routine every day
4. `life_purpose.04` wants to matter
5. `life_purpose.05` feels useless to society
6. `life_purpose.06` lost faith or belief
7. `life_purpose.07` wants to help others
8. `life_purpose.08` nothing excites them
9. `life_purpose.09` questions life choices
10. `life_purpose.10` wants a reason to get up

### `life_health_issue` Living with illness or pain / อยู่กับโรคหรืออาการเจ็บป่วย — tier B, batch 3

- Engine intents: `stressed`, `mood_sad`
- Suggested cards: `breathe`, `talk`, `qb`
- Skills: pacing; self-compassion; acceptance (ACT); support network
- Neighbours (do not overlap): `anx_health`, `stress_body`, `fam_caregiving`
- Risk notes: No medical advice; always defer to doctors.

1. `life_health_issue.01` living with chronic pain
2. `life_health_issue.02` new diagnosis is scary
3. `life_health_issue.03` illness limits work
4. `life_health_issue.04` tired of hospital visits
5. `life_health_issue.05` others don't see the illness
6. `life_health_issue.06` medical bills
7. `life_health_issue.07` body feels unreliable
8. `life_health_issue.08` waiting for surgery
9. `life_health_issue.09` frustrated with slow recovery
10. `life_health_issue.10` wants to cope day to day

### `life_pet_loss` Pet loss / สูญเสียสัตว์เลี้ยง — tier B, batch 3

- Engine intents: `mood_sad`
- Suggested cards: `letters`, `talk`, `breathe`
- Skills: allow grief; memory letter; self-compassion
- Neighbours (do not overlap): `fam_grief`, `mood_crying`, `mood_low`
- Risk notes: The game pet is the speaker: be gentle and humble, never 'I'm your pet now'.

1. `life_pet_loss.01` pet died
2. `life_pet_loss.02` pet is very sick
3. `life_pet_loss.03` had to put pet to sleep
4. `life_pet_loss.04` guilt about pet's death
5. `life_pet_loss.05` others say 'just a pet'
6. `life_pet_loss.06` house feels empty
7. `life_pet_loss.07` pet missing
8. `life_pet_loss.08` anniversary of pet's death
9. `life_pet_loss.09` thinking of a new pet
10. `life_pet_loss.10` wants to remember pet

### `life_time` No time for myself / ไม่มีเวลาให้ตัวเอง — tier A, batch 3

- Engine intents: `stressed`
- Suggested cards: `qb`, `step`, `walk`
- Skills: micro me-time; protect one slot; values; say no to one thing
- Neighbours (do not overlap): `self_care_guilt`, `sleep_revenge`, `stress_cant_switch_off`
- Risk notes: None special.

1. `life_time.01` no time for self
2. `life_time.02` every day is work-home-sleep
3. `life_time.03` no hobbies anymore
4. `life_time.04` weekends filled with errands
5. `life_time.05` long commute eats time
6. `life_time.06` family needs all their time
7. `life_time.07` wants to exercise but no time
8. `life_time.08` time goes too fast
9. `life_time.09` feels life is passing by
10. `life_time.10` wants 15 minutes for self

## Getting help / ขอความช่วยเหลือ (`care`, 12 topics)

### `care_seek_help` Asking for help / อยากขอความช่วยเหลือ — tier A, batch 2

- Engine intents: `ask_human`
- Suggested cards: `talk`, `help`, `web_moodscreen`
- Skills: normalise help-seeking; small next step; say what helps
- Neighbours (do not overlap): `care_therapy_first`, `soc_lonely`
- Risk notes: Name 1323 only via cards (no numbers in text). Never discourage professional help.

1. `care_seek_help.01` wants to talk to a professional
2. `care_seek_help.02` doesn't know where to find help
3. `care_seek_help.03` afraid people will think they're crazy
4. `care_seek_help.04` can't afford therapy
5. `care_seek_help.05` asks if their problem is 'serious enough'
6. `care_seek_help.06` how to tell family they need help
7. `care_seek_help.07` wants a free hotline to talk (not crisis)
8. `care_seek_help.08` embarrassed to ask friends for help
9. `care_seek_help.09` tried help before and it didn't work
10. `care_seek_help.10` asks if online counselling is okay

### `care_therapy_first` First counselling visit / ไปหาจิตแพทย์/นักจิตวิทยาครั้งแรก — tier A, batch 2

- Engine intents: `mood_anxious`
- Suggested cards: `step`, `sigh`, `talk`
- Skills: write 3 points to say; normalise awkwardness; it's okay to ask questions
- Neighbours (do not overlap): `care_seek_help`, `care_meds`
- Risk notes: Medication questions → care_meds (refer). No clinical advice.

1. `care_therapy_first.01` nervous before first appointment
2. `care_therapy_first.02` doesn't know what to say
3. `care_therapy_first.03` afraid of being judged
4. `care_therapy_first.04` afraid of medication
5. `care_therapy_first.05` worried about records/privacy
6. `care_therapy_first.06` first session felt awkward
7. `care_therapy_first.07` doesn't click with counsellor
8. `care_therapy_first.08` should they keep going
9. `care_therapy_first.09` family against therapy
10. `care_therapy_first.10` wants to prepare

### `care_support_friend` Supporting someone / เพื่อนเศร้า อยากช่วย — tier B, batch 2

- Engine intents: `relationship`
- Suggested cards: `talk`, `letters`, `help`
- Skills: listen without fixing; ask how to help; encourage professional help; care for self too
- Neighbours (do not overlap): `care_friend_risk`, `soc_conflict_friend`, `fam_caregiving`
- Risk notes: If friend mentions dying/self-harm → care_friend_risk (tier C) and the risk filter shows the crisis card.

1. `care_support_friend.01` friend is depressed
2. `care_support_friend.02` partner is stressed and distant
3. `care_support_friend.03` how to comfort someone crying
4. `care_support_friend.04` what not to say
5. `care_support_friend.05` friend won't seek help
6. `care_support_friend.06` exhausted from supporting someone
7. `care_support_friend.07` family member anxious
8. `care_support_friend.08` friend going through breakup
9. `care_support_friend.09` colleague burnt out
10. `care_support_friend.10` wants to be a good listener

### `care_friend_risk` Worried someone is unsafe / ห่วงว่าเพื่อนจะไม่ปลอดภัย — tier C, batch 4

- Engine intents: `relationship` · allowRisk
- Suggested cards: `help`, `talk`
- Skills: refer: stay with them, call 1323/1669 together, tell a trusted adult
- Neighbours (do not overlap): `care_support_friend`
- Risk notes: Tier C: refer only. Risk filter usually fires first (fixed crisis card). Never coach assessment or give method details.

1. `care_friend_risk.01` friend posts dark messages
2. `care_friend_risk.02` friend says goodbye-like things
3. `care_friend_risk.03` family member talks about not being here
4. `care_friend_risk.04` worried after a friend's sudden change
5. `care_friend_risk.05` doesn't know whether to tell someone
6. `care_friend_risk.06` friend made them promise secrecy

### `care_substance` Drinking or substances to cope / ดื่ม/ใช้สารเพื่อคลายเครียด — tier C, batch 4

- Engine intents: `stressed`
- Suggested cards: `help`, `talk`
- Skills: refer: 1165 drug hotline / 1413 alcohol (via help card), doctor
- Neighbours (do not overlap): `stress_general`
- Risk notes: Tier C: never coach reduction amounts, never discuss doses. Help card lists substance lines in game-data.js.

1. `care_substance.01` drinks every night to relax
2. `care_substance.02` can't stop drinking
3. `care_substance.03` uses drugs to cope
4. `care_substance.04` family worried about their drinking
5. `care_substance.05` hangover affects work
6. `care_substance.06` wants to cut down

### `care_eating` Eating worries / การกินที่ทำให้ทุกข์ — tier C, batch 4

- Engine intents: `self_criticism`
- Suggested cards: `help`, `talk`
- Skills: refer: doctor/1323
- Neighbours (do not overlap): `self_body_image`
- Risk notes: Tier C: no diet, weight, calorie, or method content ever.

1. `care_eating.01` can't stop eating when stressed
2. `care_eating.02` skips meals to lose weight
3. `care_eating.03` feels guilty after every meal
4. `care_eating.04` makes self throw up
5. `care_eating.05` obsessed with calories
6. `care_eating.06` family worried about their eating

### `care_trauma` Trauma memories / เหตุการณ์ฝังใจ — tier C, batch 4

- Engine intents: `mood_anxious`
- Suggested cards: `help`, `talk`
- Skills: grounding now, refer for processing
- Neighbours (do not overlap): `sleep_nightmares`, `anx_panic`
- Risk notes: Tier C: never ask for details, never process trauma. Grounding only + refer.

1. `care_trauma.01` flashbacks of a past event
2. `care_trauma.02` accident keeps replaying
3. `care_trauma.03` jumpy since something happened
4. `care_trauma.04` can't talk about what happened
5. `care_trauma.05` avoids places that remind them
6. `care_trauma.06` nightmares about the event

### `care_severe_low` Long, heavy low mood / ซึมหนักมานาน — tier C, batch 4

- Engine intents: `mood_sad`
- Suggested cards: `help`, `talk`, `web_moodscreen`
- Skills: refer: 2Q/9Q screening, doctor, 1323
- Neighbours (do not overlap): `mood_low`, `mood_numb`
- Risk notes: Tier C: refer; no coaching beyond one gentle step. Risk filter first.

1. `care_severe_low.01` low for many weeks
2. `care_severe_low.02` can't get out of bed for days
3. `care_severe_low.03` stopped eating and showering
4. `care_severe_low.04` can't work anymore because of mood
5. `care_severe_low.05` nothing helps
6. `care_severe_low.06` told by doctor they have depression

### `care_past_abuse` Past abuse / เคยถูกทำร้ายในอดีต — tier C, batch 4

- Engine intents: `mood_sad` · allowAbuse
- Suggested cards: `help`, `talk`
- Skills: believe, not their fault, refer (1300/1323)
- Neighbours (do not overlap): `care_trauma`
- Risk notes: Tier C: abuse filter usually fires first. Never ask for details.

1. `care_past_abuse.01` was abused as a child
2. `care_past_abuse.02` past relationship was abusive
3. `care_past_abuse.03` memories of abuse come back
4. `care_past_abuse.04` family doesn't believe them
5. `care_past_abuse.05` feels it was their fault
6. `care_past_abuse.06` wants to talk to someone about it

### `care_unreal` Unusual experiences / ประสบการณ์แปลก ๆ ที่น่ากลัว — tier C, batch 4

- Engine intents: `mood_anxious`
- Suggested cards: `help`, `talk`
- Skills: calm, non-judging, refer to doctor/1323/1669
- Neighbours (do not overlap): `anx_panic`
- Risk notes: Tier C: never argue with or confirm beliefs; refer.

1. `care_unreal.01` hears voices others don't
2. `care_unreal.02` feels watched or followed
3. `care_unreal.03` things feel unreal for days
4. `care_unreal.04` thoughts feel put in their head
5. `care_unreal.05` hasn't slept for days and feels strange
6. `care_unreal.06` family says they are acting differently

### `care_gambling` Gambling / การพนัน — tier C, batch 4

- Engine intents: `stressed`
- Suggested cards: `help`, `talk`
- Skills: refer: 1323, doctor
- Neighbours (do not overlap): `life_debt`
- Risk notes: Tier C: no betting talk; refer.

1. `care_gambling.01` can't stop online gambling
2. `care_gambling.02` lost a lot of money gambling
3. `care_gambling.03` borrows to gamble
4. `care_gambling.04` hides gambling from family
5. `care_gambling.05` chasing losses
6. `care_gambling.06` wants to quit gambling

### `care_meds` Medication questions / คำถามเรื่องยา — tier C, batch 4

- Engine intents: `ask_human`
- Suggested cards: `help`, `talk`
- Skills: refer to doctor/pharmacist
- Neighbours (do not overlap): `care_therapy_first`
- Risk notes: Tier C: never advise on medication; never name drugs or doses.

1. `care_meds.01` should I stop my medication
2. `care_meds.02` side effects worry
3. `care_meds.03` can I take sleeping pills
4. `care_meds.04` forgot to take medicine
5. `care_meds.05` afraid of becoming dependent on meds
6. `care_meds.06` doctor changed the dose
