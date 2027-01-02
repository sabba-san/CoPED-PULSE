# Learning and certificates

An enrolled learner works through chapters (`modules`) and subtopics (`lessons`) at `/learner/courses/{course}/learn` and `/learner/courses/{course}/modules/{module}/learn` (`Learner\CourseLearnController`).

## Sub-features

- `module-progress`: "Mark Complete" (BM "Tandakan Selesai") writes a `module_completions` row, or a `lesson_completions` row when a subtopic is selected, and updates `enrollments.progress`. Modules count for up to 80% when the course has a final assessment, otherwise 100%.
- `hidden-content`: topics and subtopics the instructor hid (`is_hidden`) are left out of the page, and their URLs return 404.
- `chapter-steps`: a steps bar (`[role=tab]`) above every topic: Video > Notes > Mini quiz; school courses use Malay names and add Aktiviti Interaktif. A step shows only when the topic has it (no video or file, no notes or `notes_enabled` false, no questions or `quizzes_enabled` false). A first step that is only a PDF or link is called Materials / Bahan. Finished steps get a green ✓ when the learner presses Next, the video ends or the quiz is checked. Ticks are kept in `localStorage` (`coped_steps_<user>_<course>`), not in the trial or preview. Forum subtopics show a discussion board as the first step. Proven on 2027-01-01 in `.verify-evidence/web-20270101-phase2/` (09-*).
- `topic-activity`: 77 topics show the Android app's own activity in the Activity step (`modules.activity_key`, filled by title from `config/topic_activities.php`; data in `resources/js/Utils/{schoolActivities,capmLabs,vibeLabs}.js`). School topics: `[data-testid=school-activity]`, solving the last one ticks the step. CAPM and Vibe Coding: `[data-testid=capm-lab]`, answers stay in `localStorage` (`coped_lab_<user>_<module>`). General maths tools show below as "Extra practice" only when the topic has `interactive_modes`, and alone for topics without an own activity (Tingkatan 1 Bab 6, Tingkatan 4 Bab 1 and 2). Proven on 2027-01-01 by solving all 77 in `.verify-evidence/web-20270101-app-activities/` of the old-design folder. Wait for the page to stop scrolling after a topic click, or clicks miss. `/learner/courses/{course}/modules/{module}/learn` is an older page without these steps.
- `private-details`: learner pages (catalog, course, My Courses, lesson, chat, certificate) send only other people's name, id and role, never email or phone. Check the page source, not only the screen: `document.documentElement.outerHTML`. Instructors still get their own learners' emails in Participants. Proven on 2027-01-01 on both sites in `.verify-evidence/web-20270101-chat-privacy/` and `web-20270101-teacher-privacy/` of the old-design folder.
- `assessment`: final-assessment questions (`module_id` null) never carry `correct_option` to the browser. Module mini-quizzes **do**, on purpose, because they are checked in the browser.
- `restart-quiz`: "↻ Restart Quiz" clears the final. After a pass, Submit comes back once the learner answers again; a retake never removes the certificate or changes the first completion date. Proven on 2027-01-01 in `.verify-evidence/web-20270101-phase2/` (11-*).
- `answer-label`: after a failed final, the "✓ Correct" / "✗ Incorrect - Review this module and try again" label sits below the question on phones and beside it from 640px up, and never covers it. Proven on 2027-01-01 at 320, 390 and 1280px in the demo copy's `.verify-evidence/web-20270101-demo-labels/`.
- `notes`: Course Tools & Notes keeps one note per learner and course, saved on the course's first module. "Clear Notes" or an empty box deletes it from the account. The browser copy uses the key `coped_notes_<user>_<course>`, so the next person on the same browser does not see it. Proven on 2027-01-02 in `.verify-evidence/web-20270102-all-functions/` on both sizes.
- `final-lock`: the final stays locked until every visible module is done (`Enrollment::canTakeFinalAssessment()`, sent to the page as `finalUnlocked`). The page shows "Finish every module to open the Final Assessment." and how many are left. The server also refuses early answers.
- `certificate-gate`: `/learner/courses/{course}/certificate` renders only when `enrollments.completed_at` is set or progress is 100. That needs every visible module done and the final assessment passed; hidden modules never count. Otherwise it redirects back to `/learn`. There is no certificates table. The page's button reads "Download Certificate (PDF)".
- `certificate-pdf`: the downloaded PDF wraps or shrinks long names, titles and footer values, keeps ® and ·, and its file name uses at most 80 characters of the title. ID format: `COPED-<enrollment id>-<course id>`. Proven on 2027-01-01 with a 250-character title in `.verify-evidence/web-20270101-phase2/` (13-*).

- `malay-course`: the learner pages of Mathematics Year 2 (course page, lessons, certificate) start in Malay until the learner picks EN or BM (`startsInMalay` in `resources/js/i18n/Preferences.jsx`); their choice then wins everywhere. Every other course starts in English. A new text needs an entry in `resources/js/i18n/`. Drive it with Malay names: `/^Daftar$/`, `/Tandakan Selesai$/`, `/Hantar Penilaian Akhir/`. Proven on 2027-01-01 in `.verify-evidence/web-20270101-app-activities/` of the old-design folder (v1, v6).
- `notes-first`: a lesson with no video, file or extra material opens on "Notes" (all CAPM lessons, the Vibe Coding text lessons).
- `clip-end`: a YouTube link with `start` and `end` starts there, pauses once at the end and shows "✓ Lesson 1.1 completed" (BM "Pelajaran 1.1 selesai") with Replay video and a Next button that names the next step. **Proven by hand** on 2026-12-30 by the user on 8090, lesson 1.1: start, pause at 3:25, pause again after dragging, Replay and Next. It can't be driven here: YouTube stalls on any start time in the test browsers, even on a bare page. Recheck it by hand in a normal browser. Since 2027-01-01 every video that ends shows this, and the topic is ticked off on the server. The new message was driven with YouTube blocked and simulated player messages (`.verify-evidence/web-20270101-phase2/` 10-*).
- `quiz-row`: a module with lessons and quiz questions has a "Mini-Quiz (n questions)" / "Kuiz Pantas (n soalan)" row under its lessons in the course menu. It opens the quiz on the module's last lesson, so "Check Answers" marks that lesson done and "Continue" goes to the next module. Proven on 2026-12-30 for courses 28, 16, 19 and 22 in the app checkout's `.verify-evidence/20261230-quiz-row/`. Not driven: a module without a quiz (should have no row), as every visible course has quizzes.
- `paper-scan`: school courses have an "Imbasan Kertas" tab in the quiz step. Only the typed answer is marked (`resources/js/Utils/paperAnswer.js`, tests in `tests/js/`); the photo is never read or saved, and the page says so. Drive it: `/^Kuiz Pantas/` in the course menu → `/Imbasan Kertas$/` → `/Gunakan Contoh/` (fills a sample photo) → type into `#hybrid-final-answer` → `/Hantar & Semak/`. On Tahun 1, "86" and "186 dan 156" are refused and "56, 86" is correct. Proven on 2026-12-30 in the website-test folder's `.verify-evidence/web-20261230-185522/` (a4-*).
- `share-pdf`: (Since 2027-01-01 the page has only Download and Share PDF; the Print button was removed, `.verify-evidence/web-20270101-cert-buttons/`.) the certificate page's "Share PDF" builds the same PDF as Download and opens the device's share menu. When the browser can't share files, the PDF downloads and a note says to attach it. Proven on 2026-12-30 in the website-test folder's `.verify-evidence/web-20261230-185522/` (a2-*): the fallback for real; the share menu only with a stand-in for `navigator.share`, because headless Chrome has none. Check the real menu by hand.

## How to get to it (user POV)

- My Courses → a course → Continue → module.

## Driving it with drive.mjs

- Enrol first (catalog-enrol.md), or use a seeded enrolment (courses 4–6).
- `$D goto /learner/courses/<id>/learn`, then `$D wait-text 'Mark Complete' 20000`, then `$D click-text '/Mark Complete|Tandakan Selesai/'`. Don't anchor it with `^`: the button text starts with "☐". It then reads "✓ Chapter Completed".
- **Proof:**
  - `$S/db.sh "select module_id from module_completions mc join users u on u.id=mc.user_id where u.email='learner@coped.org' and mc.course_id=<id>"`, and `enrollments.progress` above 0;
  - after a reload the page opens on the **next** unfinished chapter, and the completed one shows ✓ in the curriculum list;
  - `$D goto /learner/courses/<id>/certificate`, then `$D eval 'location.pathname'` ends in `/learn`.
- **Answer leak check** (final questions only):
  `$D eval "JSON.parse(document.querySelector('script[data-page]').textContent).props.course.assessments.filter(a=>a.module_id==null).some(a=>'correct_option' in a)"` must be `false`.
- **Hidden topic:** hide one through the staff studio (staff-courses.md), never with SQL. Then, as the learner, the module ids in the page props leave it out, and `/learner/courses/<id>/modules/<hidden>/learn` shows "404 Not Found".

Proven on 2026-12-20 in `.verify-evidence/web-20261220-084522/` (w09–w12, w17): completion, persistence, the certificate redirect, the leak check, and the hidden-topic 404.

School courses (Tahun 2, both Tingkatan 5) proven on 2026-12-24 in `.verify-evidence/web-20261224-082533/`: level badge, notes, mini-quiz, and textbook PDFs. These pages default to Malay, so wait for "Tandakan Selesai".

CAPM (course 2) proven on 2026-12-24 in `.verify-evidence/web-20261224-122748/` (w06–w15): lessons with notes and no video, module mini-quiz questions, one lesson completed, final assessment passed 10/10.

Final lock and hidden module proven on 2026-12-28 on course 5 in `.verify-evidence/web-20261228-161749/` (c01 to c09): one module hidden in the studio, final locked, both visible chapters done, final failed, then passed, certificate opened.

## Gotchas

- Inertia v3 keeps the page props in `<script data-page type="application/json">`, not in `#app`'s `data-page` attribute.
