# Learning and certificates

An enrolled learner works through chapters (`modules`) and subtopics (`lessons`) at `/learner/courses/{course}/learn` and `/learner/courses/{course}/modules/{module}/learn` (`Learner\CourseLearnController`).

## Sub-features

- `module-progress`: "Mark Complete" (BM "Tandakan Selesai") writes a `module_completions` row, or a `lesson_completions` row when a subtopic is selected, and updates `enrollments.progress`. Modules count for up to 80% when the course has a final assessment, otherwise 100%.
- `hidden-content`: topics and subtopics the instructor hid (`is_hidden`) are left out of the page, and their URLs return 404.
- `chapter-steps`: Watch / Interact (KSSR only) / Guide / Quiz tabs. Guide hides when `notes_enabled` is false, Quiz when `quizzes_enabled` is false. A forum chapter or subtopic (`content_type='forum'`) shows a discussion board instead.
- `assessment`: final-assessment questions (`module_id` null) never carry `correct_option` to the browser. Module mini-quizzes **do**, on purpose, because they are checked in the browser.
- `final-lock`: the final stays locked until every visible module is done (`Enrollment::canTakeFinalAssessment()`, sent to the page as `finalUnlocked`). The page shows "Finish every chapter to open the Final Assessment." and how many are left. The server also refuses early answers.
- `certificate-gate`: `/learner/courses/{course}/certificate` renders only when `enrollments.completed_at` is set or progress is 100. That needs every visible module done and the final assessment passed; hidden modules never count. Otherwise it redirects back to `/learn`. There is no certificates table. The page's button reads "Download Official Certificate (PDF)".

- `notes-first`: a lesson with no video, file or extra material opens on "Study Guide & Notes" (all CAPM lessons, the Vibe Coding text lessons).
- `clip-end`: a YouTube link with `start` and `end` starts there, pauses once at the end and shows "This lesson's clip has ended" with Replay clip and Next. **Proven by hand** on 2026-12-30 by the user on 8090, lesson 1.1: start, pause at 3:25, pause again after dragging, Replay and Next. It can't be driven here: YouTube stalls on any start time in the test browsers, even on a bare page. Recheck it by hand in a normal browser.
- `quiz-row`: a module with lessons and quiz questions has a "Mini-Quiz (n questions)" / "Kuiz Pantas (n soalan)" row under its lessons in the course menu. It opens the quiz on the module's last lesson, so "Check Answers" marks that lesson done and "Continue" goes to the next module. Proven on 2026-12-30 for courses 28, 16, 19 and 22 in the app checkout's `.verify-evidence/20261230-quiz-row/`. Not driven: a module without a quiz (should have no row), as every visible course has quizzes.
- `paper-scan`: school courses have an "Imbasan Kertas" tab in the quiz step. Only the typed answer is marked (`resources/js/Utils/paperAnswer.js`, tests in `tests/js/`); the photo is never read or saved, and the page says so. Drive it: `/^Kuiz Pantas/` in the course menu → `/Imbasan Kertas$/` → `/Gunakan Contoh/` (fills a sample photo) → type into `#hybrid-final-answer` → `/Hantar & Semak/`. On Tahun 1, "86" and "186 dan 156" are refused and "56, 86" is correct. Proven on 2026-12-30 in the website-test folder's `.verify-evidence/web-20261230-185522/` (a4-*).
- `share-pdf`: the certificate page's "Share PDF" builds the same PDF as Download and opens the device's share menu. When the browser can't share files, the PDF downloads and a note says to attach it. Proven on 2026-12-30 in the website-test folder's `.verify-evidence/web-20261230-185522/` (a2-*): the fallback for real; the share menu only with a stand-in for `navigator.share`, because headless Chrome has none. Check the real menu by hand.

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
