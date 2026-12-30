# Lesson player

An enrolled learner opens a chapter. The 4-stage lesson has a Lesson | Tasks | Q&A switch above it.

## Sub-features

- `stages`: the lesson stages with Previous/Next in the footer. The names follow the website: Video (Guide / Panduan when the module has no video), Activity / Aktiviti, Notes / Nota, Quiz / Kuiz (Worksheet & Quiz / Latihan & Kuiz when the module has a Paper Scan). Tahun 1-3 have no Notes; a module without a lab has no Activity. `getLabForModule` in `android/web/src/config/learningConfig.js` decides the lab.
- `next-lesson`: on the first stage the main button says "Next Lesson" / "Pelajaran Seterusnya" until the last lesson, then "Go to Activity" (or the next stage). Each new lesson starts at the top. Previous walks back through the lessons.
- `kids-cards`: Tahun 1-3 only. The first stage shows one idea at a time (`[data-testid="kids-lesson-card"]` with `data-card` and `data-cards`). The main button says "More" / "Lagi" until the last card, then "Next Lesson". Previous and Android Back go back one card. The example has a picture (`[data-testid="lesson-picture"]`) that shows its answer on the last step. Every rule card has its own picture (`RULE_PICTURES`). Text splitting and pictures are in `android/web/src/data/lessonCards.js`.
- `swipe`: every course. A left or right swipe on the lesson does the same as the main button and Previous, inside the module's lessons only. It moves one card in Tahun 1-3 and one whole lesson (`[data-testid="lesson-article"]`, with its video) in the other courses. A short swipe springs back, and so do the module's first and last one (the next stage stays a button tap). A mostly vertical drag scrolls. The hint (`[data-testid="swipe-hint"]`) shows on the module's first lesson or card only. Code: `android/web/src/components/SwipeCard.jsx`.
- `demo-fill-quiz`: demo builds only. `[data-action="demo-fill-quiz"]` on the Quiz stage fills in every right answer and goes to the last question. Then press the main button to check, and again for the next module. The normal pass and certificate rules still decide. It must not be in a normal build.
- `kids-language`: Tahun 1-3 titles, cards, picture labels, Play, quizzes, final test and certificate title follow the app language. The English text is in `android/web/src/data/kssrEnglish.js`; `setContentLanguage` in `courseStore.js` switches it. Instructors and the saved copy always keep the Malay original. A lesson with any line that has no English stays fully Malay. Tingkatan courses are Malay only.
- `kids-listen`: "Listen" / "Dengar" (`[data-action="listen-card"]`) reads the card in the language it is written in. It is hidden when the phone has no voice for that language.
- `for-parents`: transcript and handout for Tahun 1-3, closed, on each lesson's last card (`[data-testid="for-parents"]`).
- `capm-labs`: each CAPM module has its own practice lab (`[data-testid="capm-lab"]`, data in `android/web/src/data/capmLabs.js`). Labs never block the quiz or certificate.
- `vibe-labs`: Vibe Coding modules use the same lab component (data in `android/web/src/data/vibeLabs.js`): a Scenarios tab, then a Project task tab with `[data-action="copy-prompt"]`. Module 3 has a Versions tab between them, proven on 2026-12-29 in `.verify-evidence/20261229-110948/` (m3-01 to m3-15). Module 4 (6 lessons, clips `start=20&end=90` and `start=19&end=216`, lab, 5-question quiz) proven on 2026-12-29 in `.verify-evidence/20261229-112918/` (m4-*). Content edits need `drive.mjs reset`: the browser keeps the lessons it saved first. A module without its lab yet shows no Lab stage, never the Python simulator.
- `mod-ceria`: the fun look (class `mod-ceria`, `[data-testid="mod-ceria-badge"]` on the course page, rounder cards, confetti on a full score or a passed quiz). The instructor sets it for each course (see `course-settings` in [instructor-courses.md](instructor-courses.md)); learners have no switch. Off in a school course: no Pulse & Owie, but the picture cards, activities and quiz hints stay. The mascots never show in other courses. Proven on 2026-12-30 in `.verify-evidence/20261230-191019/` (b1-*).
- `materials`: `[data-testid="materials"]` under the first step when the instructor uploaded files. A tap (`[data-action="open-material"]`) opens the file in another app through `CopedNative.writeMaterial` and `openMaterial`; a browser downloads it. Proven on 2026-12-30 with a stand-in for `CopedNative` (b3-06 to b3-08, b3-19). The real app chooser needs the phone.
- `paper-scan`: `[data-testid="paper-scan"]` above the quiz, closed at first (`$D click '[data-testid="paper-scan"] summary'`). Type in `#paper-answer`, add a picture or PDF with `$D upload '[data-testid="paper-photo"]' /abs/file.jpg`, then `[data-action="paper-submit"]`. `[data-testid="paper-result"]` has `data-correct`. Only the typed answer is checked; the photo is never stored, and progress does not change. Built-in tasks: `m-28`, `m-29`, `m-33`, `m-40`, `m-48`, `m-58` (`android/web/src/data/paperScan.js`). Proven on 2026-12-30 in `.verify-evidence/20261230-191019/` (b2-*). The camera itself needs the phone.
- `review-wrong`: after a failed quiz the score card is above the question dots, and `[data-action="review-wrong"]` jumps to the next wrong question.
- `school-activity`: the Activity stage of every school chapter shows its own activities (`[data-testid="school-activity"]`, data in `android/web/src/data/schoolActivities.js`). `m-40`, `m-48` and `m-49` keep the balance, quadratic and binary labs.
- `takeaways`: the Notes stage shows "Key Takeaways" only when a module has some. CAPM (`web-16`) has them on every module; other modules only when an instructor wrote some.
- `trial`: someone not enrolled opens the number of modules the instructor set (never set: 3 in a school course, 2 in the others; 0: none, and no trial card) (`trialModuleCount` and `canOpenModule` in `learningConfig.js`). The course page explains it (`[data-testid="trial-card"]`, button `[data-testid="start-trial"]`), and later modules show a lock. The player is where it is enforced, so the course page, module list, search and "Continue learning" all end at the locked page (`[data-testid="chapter-locked"]`). After the last free module the button says "Enroll to continue" and opens the locked page of the next one. Finished modules are saved, also for a guest, and are kept after enrolling. An instructor who uses "Preview as Learner" can open everything.
- `trial-start-over`: a guest who has opened a course gets "Start over" on the trial card (`[data-testid="trial-start-over"]`, then `[data-testid="confirm-dialog-confirm"]`). It clears that course and its CAPM labs for the guest only; typed notes stay. Signed-in learners do not see it. Guest progress is otherwise kept when the app closes, on purpose. Proven on 2026-12-29 in `.verify-evidence/20261229-091316/` (s01 to s06, u01).
- `redo-quiz`: the quiz of a finished module opens fresh. A worse second try keeps the best score, the finished module and the certificate (s03, u03 to u05). The next module's quiz must also open fresh, not as "Score 0%".
- `trial-enrol`: `[data-testid="locked-enroll"]` on the locked page. Free course: enrols at once (a guest signs in first) and opens that module. Paid course: "Confirm Enrollment" with the demo label, then the payment page (`[data-testid="demo-checkout-screen"]`); nobody is enrolled until they pay. The pathway button ("Enroll in Pathway") sends a paid course to its own page and never enrols without payment.
- `trial-coming-soon`: `web-25` opens no module to visitors while its lessons are unapproved (`UNAPPROVED_COURSE_IDS` in `learningConfig.js`). Its course page has no trial card, every module has a lock, and an opened module lists no lessons. Enrolled learners (`ai`) and instructors see everything. Proven on 2026-12-29 in `.verify-evidence/20261229-103917/` (01, 02, 17).
- `video-clip`: a video link with `start` and `end` opens at the start and pauses once when playback passes the end, also after dragging past it or in full screen. `[data-testid="clip-ended"]` then shows under the player with `[data-action="replay-clip"]` and `[data-action="clip-next"]` (same as the main button). Pressing play goes on; going back into the clip hides the panel and the pause works again. "Open in YouTube" opens at the start time. Module 1, lesson 1 of `web-25` has one. Proven on 2026-12-29 in `.verify-evidence/20261229-142844/` (d02 to d06, e01 to e03, g01, m01).
- `leave-rejoin`: ⋯ on a course card in My Courses → "Leave course" / "Tinggalkan kursus". A paid course keeps its payment and progress: its page then says "Already paid" / "Sudah dibayar" and "Rejoin Course" / "Sertai Semula", and rejoining never opens the payment page, also when a visitor signs in from "Enroll Now". A demo learner who never paid (`capm`) sees the price again. Finished courses have no ⋯ menu. Rules: `android/web/src/utils/enrollment.js`. Proof: `coped_pulse_learner_state_v2` → `enrolledIds`, and an unchanged `enrollmentMeta["web-16"].payment`. Proven on 2026-12-30 as `t4` and `capm`, English and Malay, in `.verify-evidence/20261230-100951/` (11 to 19). Also checked by hand by the user on a real phone the same day with test APK v12: pay, leave, rejoin free, and certificate PDF save as `t4`.
- **Trial proof:** 2026-12-28 in `.verify-evidence/20261228-220909/`: Year 1 guest then sign-in (02 to 09), CAPM with payment (10 to 17), Vibe Coding in Malay (20 to 23), search (24), Tingkatan 4 (26), instructor view (37).
- `sections`: Lesson / Tasks (assignments + topic discussion, with a count badge) / Q&A (`[data-testid="lesson-qna"]`).
- `back`: "Back to lesson" in the footer returns from Tasks or Q&A to the stage you were on.
- `cert-pending-pill`: the header pill opens Tasks when only required assignments are left.

## How to get to it (user POV)

- Courses tab → "Continue Learning" on the enrolled course card, which opens the player directly.
- Or Courses tab → a task row, which opens the Tasks section directly.

## Driving it with drive.mjs

Preconditions: signed in as `t1` (see sign-in.md). The seed data enrols `t1` in course `web-22`.

- Run `$D click-text '/^(Courses|Kursus)$/'`, then `$D click-text '/^Continue Learning$/'` on the enrolled course card. This opens the player directly, on the next unfinished chapter.
- **Other chapter:** run `$D click-text '/^\d+\/\d+ Modules$/'`, then click the chapter title, for example `'/^Modul 1: /'`.
- Run `$D click-text '/^(Tasks|Tugasan)/'`. Expect `[data-testid="assignment-card"]`, or the empty text from `lesson.noTasks` ("No tasks for this module."). Tasks lists **only the current chapter's** assignments.
- Run `$D click-text '/^(Q&A|S&J)$/'`, then `$D wait '[data-testid="lesson-qna"]'`.
- Run `$D click-text '/Back to lesson|Kembali ke pelajaran/'`. The stage tabs are visible again.
- **School activity:** close the first-open guide with `$D click-text '/Got it, Start Learning/'` (children's courses show a shorter "3 steps" text), then `$D click-text '/^(Activity|Aktiviti)$/'`. `$D click '[data-action="activity-check"]'` before answering shows "Not yet. Try again.". Answer with the steppers (`aria-label` "More: …" / "Less: …") or option buttons, check again, then `$D click '[data-action="activity-next"]'`.
- **Proof:** a screenshot of each section, plus `coped_pulse_learner_state_v2.completedNodeIds` before and after finishing a stage.

- **First launch:** a fresh profile shows the step-by-step intro first. See [first-launch.md](first-launch.md).
- **A chosen school course:** Catalog → level chip (for example `/^(Year|Tahun) 1–3$/`) → course card → `/Show all topics|Lihat semua topik/` → the chapter title. "Continue Learning" on the Courses tab opens the last active course, not a chosen one.
- **School courses:** Tahun 1-3 are `web-19` to `web-21` (9, 6 and 7 modules), Tingkatan 5 is `web-26` and `web-27` (`m-81` to `m-96`). Their content comes from `database/seeders/*_curriculum.php` through `php android/web/scripts/export-courses.php`; do not edit those courses in `webCourses.json` by hand.
- **CAPM** (`web-16`, sign in as `capm`): five modules from `database/seeders/capm_curriculum.php` through the same export script. The course final (10 questions) replaces the fifth module's own quiz.
- **CAPM labs** (sign in as `capm`, Activity stage). Module 1 `data-lab="triage"`, 2 `schedule`, 3 `agile`, 4 `analysis`, 5 `exam`.
  - Choose an answer with `[data-option="<text>"]`, go on with `[data-action="capm-next"]`, clear with `[data-action="capm-reset"]`. Critical path: `[data-node="A"]`, `B`, `D`, then `[data-action="capm-check"]`. Earned value: `[data-preset]` buttons and `[data-evm]` sliders.
  - Every item right shows `[data-testid="capm-completed"]`. It survives a reload and Reset, and is separate for each account.
  - Proof: `coped_pulse_capm_labs_v1` → `user:<email>` → module id → `completed`.
- **A module without a lab:** as `instructor`, edit the CAPM course → Modules → `[data-action="add-module"]` → `#mod-title` → Save. The form has no "Interactive activity" choice for CAPM.
- **Chapter quizzes under 5 questions** end as "Practice Completed", with no score.

- **Tahun 1-3 activities** (`web-19` to `web-21`) use the children's layout: mascot (Mod Ceria on), picture buttons, `[data-testid="activity-stars"]` with `data-stars`, and confetti on a right answer. The wrong-answer text is "Almost! Try again." / "Hampir betul! Cuba lagi.". The other school courses keep the plain layout.
- **Next module:** answer the quiz, press `[data-testid="lesson-primary-cta"]` to check, then press it again ("Next Module" / "Modul Seterusnya"). In Tahun 1-3, tapping an option checks it at once, so press the button once. The header must show the next module's title.

## Gotchas

- **YouTube does not play in the headless Chrome from `launch.sh`** (player error 5). Start a normal Chrome window with its own `--user-data-dir` and `--remote-debugging-port`, and put that port in `CDP_PORT` in `.verify-run/state`. Use a device scale factor of 1, or the video is drawn at half size.
- **Swipes need touch events** (`Input.dispatchTouchEvent`); `drive.mjs` has no swipe command. Start the drag on the lesson, not on the footer or the pills: Chrome reads a sideways drag anywhere else as "go back" and shows a white page.
- **Dark mode is the app's own setting** (Settings → "Soft Dark" / "Gelap Lembut"). Emulating `prefers-color-scheme` changes nothing unless "Follow Device" is chosen.

- **Listen needs a phone.** The APK uses the phone's own voice through `window.CopedNative` (`canSpeak`, `speak`, `stopSpeaking`), because WebView has no `speechSynthesis`. Headless Chrome has no Malay voice, so the button is hidden. To check the button only, set a stand-in: `$D eval 'window.CopedNative={canSpeak:()=>true,speak:()=>true,stopSpeaking(){}};1'`. It does not prove sound.
- If a source edit does not show, compare with `curl $APP_URL/src/...`: Vite can miss two saves made close together. `touch` the file.

- A course page slides in. A click on "Enroll Now" in the first second does nothing; wait 1 s.
- The switch only shows when the learner is signed in **and** enrolled.
- The player opens on the next unfinished chapter, so an assignment on an earlier chapter needs the chapter list (see above).
- The Android back button is native and can't be driven here. Use the footer button.

Proven on 2026-12-20 as `t1` (Lesson, Tasks, Q&A) and `ai` (Tasks with a card) in `.verify-evidence/20261220-084835/`.
School activities proven on 2026-12-23 as `t1`, all six school courses, in `.verify-evidence/20261223-145019/`.
Children's layout and the next-module step proven on 2026-12-23 as `t1` in `.verify-evidence/20261223-154108/`.
New Tahun 1 unit (Data picture lab, wrong then right answer) and Tingkatan 5 (Bab 1 finished, moved to Bab 2) proven on 2026-12-24 as `t1` in `.verify-evidence/20261224-081651/`.
Polished school pages (no dotted background, one language per screen, Malay and dark mode) proven on 2026-12-24 as `t1` in `.verify-evidence/20261224-091404/`.
CAPM content (notes, takeaways, a failed then passed module quiz, final assessment, certificate) proven on 2026-12-24 as `capm` in `.verify-evidence/20261224-122457/`.
CAPM labs (all five, wrong and right answers, reload, reset, second account, module without a lab, dark mode, Malay, 360 px), Next Lesson and Review wrong answers proven on 2026-12-28 as `capm`, `t4`, `t1` and `instructor` in `.verify-evidence/20261228-080458/`.
Tahun 1-3 cards (all 48 pictures, Back, a small 360x640 phone, Malay, dark mode, video stops, parents' section; Listen with a stand-in voice only) proven on 2026-12-28 as `t1` in `.verify-evidence/20261228-102107/`.
Tahun 1-3 swipe, one language and rule pictures (all 22 modules in English and Malay from Learn through Play and Quiz, `web-20` final test and certificate, search, language switch with a finished module, dark mode, 360x640, reduced motion, instructor's Malay titles) proven on 2026-12-28 as `t1`, `capm` and `instructor` in `.verify-evidence/20261228-114115/`. Swipe feel and the voices still need a real phone.
Swipe in CAPM, Tingkatan 1 and 4 (hint, next, back, both ends, vertical scroll, over the video, pills, Previous, Android Back), Tahun 1-3 again, the module list outline (light and dark, 412 and 360 px) and a certificate through `demo-fill-quiz` (`web-16` in English, `web-20` in Malay) proven on 2026-12-28 as `capm`, `t1` and `t4` in `.verify-evidence/20261228-142515/`.
