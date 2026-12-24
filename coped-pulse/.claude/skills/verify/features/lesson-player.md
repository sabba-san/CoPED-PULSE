# Lesson player

An enrolled learner opens a chapter. The 4-stage lesson has a Lesson | Tasks | Q&A switch above it.

## Sub-features

- `stages`: the 4 lesson stages with Previous/Next in the footer.
- `school-activity`: the Lab stage ("Main" for Tahun 1-3) of every school chapter shows its own activities (`[data-testid="school-activity"]`, data in `android/web/src/data/schoolActivities.js`). `m-40`, `m-48` and `m-49` keep the balance, quadratic and binary labs.
- `sections`: Lesson / Tasks (assignments + topic discussion, with a count badge) / Q&A (`[data-testid="lesson-qna"]`).
- `back`: "Back to lesson" in the footer returns from Tasks or Q&A to the stage you were on.
- `cert-pending-pill`: the header pill opens Tasks when only required assignments are left.

## How to get to it (user POV)

- Courses tab → "Continue Learning" on the enrolled course card, which opens the player directly.
- Or Courses tab → a task row, which opens the Tasks section directly.

## Driving it with drive.mjs

Preconditions: signed in as `t1` (see sign-in.md). The seed data enrols `t1` in course `web-22`.

- Run `$D click-text '/^(Courses|Kursus)$/'`, then `$D click-text '/^Continue Learning$/'` on the enrolled course card. This opens the player directly, on the next unfinished chapter.
- **Other chapter:** run `$D click-text '/^\d+\/\d+ Chapters$/'`, then click the chapter title, for example `'/^Modul 1: /'`.
- Run `$D click-text '/^(Tasks|Tugasan)/'`. Expect `[data-testid="assignment-card"]`, or the empty text from `lesson.noTasks` ("No tasks for this chapter."). Tasks lists **only the current chapter's** assignments.
- Run `$D click-text '/^(Q&A|S&J)$/'`, then `$D wait '[data-testid="lesson-qna"]'`.
- Run `$D click-text '/Back to lesson|Kembali ke pelajaran/'`. The stage tabs are visible again.
- **School activity:** close the first-open guide with `$D click-text '/Got it, Start Learning/'`, then `$D click-text '/^(Lab|Main)$/'`. `$D click '[data-action="activity-check"]'` before answering shows "Not yet. Try again.". Answer with the steppers (`aria-label` "More: …" / "Less: …") or option buttons, check again, then `$D click '[data-action="activity-next"]'`.
- **Proof:** a screenshot of each section, plus `coped_pulse_learner_state_v2.completedNodeIds` before and after finishing a stage.

- **First launch:** a fresh profile may show "What are you learning for today?" first. Click `/Untuk sekolah/`, then `/KSSM Core Mathematics/`, then `/^Explore as guest$/`, then sign in.
- **A chosen school course:** Catalog → level chip (for example `/^Tahun 1–3$/`) → course card → `/Lihat semua topik/` → the chapter title. "Continue Learning" on the Courses tab opens the last active course, not a chosen one.
- **School courses:** Tahun 1-3 are `web-19` to `web-21` (9, 6 and 7 modules), Tingkatan 5 is `web-26` and `web-27` (`m-81` to `m-96`). Their content comes from `database/seeders/*_curriculum.php` through `php android/web/scripts/export-courses.php`; do not edit those courses in `webCourses.json` by hand.
- **Chapter quizzes under 5 questions** end as "Practice Completed", with no score.

- **Tahun 1-3 activities** (`web-19` to `web-21`) use the children's layout: mascot, picture buttons, `[data-testid="activity-stars"]` with `data-stars`, and confetti on a right answer. The wrong-answer text is "Almost! Try again." / "Hampir betul! Cuba lagi.". The other school courses keep the plain layout.
- **Next module:** answer the quiz, press `[data-testid="lesson-primary-cta"]` to check, then press it again ("Next Module" / "Modul Seterusnya"). The header must show the next module's title.

## Gotchas

- The switch only shows when the learner is signed in **and** enrolled.
- The player opens on the next unfinished chapter, so an assignment on an earlier chapter needs the chapter list (see above).
- The Android back button is native and can't be driven here. Use the footer button.

Proven on 2026-12-20 as `t1` (Lesson, Tasks, Q&A) and `ai` (Tasks with a card) in `.verify-evidence/20261220-084835/`.
School activities proven on 2026-12-23 as `t1`, all six school courses, in `.verify-evidence/20261223-145019/`.
Children's layout and the next-module step proven on 2026-12-23 as `t1` in `.verify-evidence/20261223-154108/`.
New Tahun 1 unit (Data picture lab, wrong then right answer) and Tingkatan 5 (Bab 1 finished, moved to Bab 2) proven on 2026-12-24 as `t1` in `.verify-evidence/20261224-081651/`.
