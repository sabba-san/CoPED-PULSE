# Learning and certificates

An enrolled learner works through chapters (`modules`) and subtopics (`lessons`) at `/learner/courses/{course}/learn` and `/learner/courses/{course}/modules/{module}/learn` (`Learner\CourseLearnController`).

## Sub-features

- `module-progress`: "Mark Complete" (BM "Tandakan Selesai") writes a `module_completions` row, or a `lesson_completions` row when a subtopic is selected, and updates `enrollments.progress`. Modules count for up to 80% when the course has a final assessment, otherwise 100%.
- `hidden-content`: topics and subtopics the instructor hid (`is_hidden`) are left out of the page, and their URLs return 404.
- `chapter-steps`: Watch / Interact (KSSR only) / Guide / Quiz tabs. Guide hides when `notes_enabled` is false, Quiz when `quizzes_enabled` is false. A forum chapter or subtopic (`content_type='forum'`) shows a discussion board instead.
- `assessment`: final-assessment questions (`module_id` null) never carry `correct_option` to the browser. Module mini-quizzes **do**, on purpose, because they are checked in the browser.
- `final-lock`: the final stays locked until every visible module is done (`Enrollment::canTakeFinalAssessment()`, sent to the page as `finalUnlocked`). The page shows "Finish every chapter to open the Final Assessment." and how many are left. The server also refuses early answers.
- `certificate-gate`: `/learner/courses/{course}/certificate` renders only when `enrollments.completed_at` is set or progress is 100. That needs every visible module done and the final assessment passed; hidden modules never count. Otherwise it redirects back to `/learn`. There is no certificates table. The page's button reads "Download Official Certificate (PDF)".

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
