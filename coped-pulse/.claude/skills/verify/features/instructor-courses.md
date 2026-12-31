# Instructor course editing

The Courses tab lists the instructor's own courses. Edit opens the course editor with Details, Modules, Discussion Forum and Assignments.

## Sub-features

- `module-save`: saving a module keeps every quiz hint and answer explanation. An explanation goes only when its option text or the right answer changes (`android/web/src/data/quizForm.js`).
- `quiz-hint`: the open question has a "Hint (optional)" box (`[id^="quiz-hint-"]`). Learners open it from "Concept Hint" in the quiz. An empty box removes the hint and its button.
- `quiz-min-hint`: `[data-testid="quiz-min-hint"]` shows while a quiz has 1 to 4 questions and the course has no final assessment, because such a course can never give a certificate.
- `publish-empty`: a course without modules cannot be published, from the list switch or from the editor.
- `discussion-types`: Discussion Forum → `[data-action="add-forum"]` → `[data-forum-type="standard|qanda|single"]`, each with an explanation and an example. Q&A and Single post the question (`#forum-desc`) as the first topic. Learner (`capm`): Continue Learning → Assignments → "Topic discussion". Only Standard has `[data-action="start-topic"]`; Q&A shows `[data-testid="qanda-gate"]` until the learner answers. Proven on 2026-12-31 in `.verify-evidence/20261231-083335/` (20 to 33).
- `course-settings`: Details has "Free modules" (`#course-free-modules`, 0 = no free trial) and a "Mod Ceria" switch (`#course-mod-ceria`). Until the instructor changes them they show the starting value: 3 free modules and Mod Ceria on for school, 2 and off for the others. Saved as `freeModules` and `modCeria` on the course in `coped_pulse_courses_v3`. Proven on 2026-12-30 in `.verify-evidence/20261230-191019/` (b1-*).
- `upload-material`: Modules tab → "Upload Material" (`$D upload '[data-module-id]:first-child [data-testid="upload-material"]' /abs/file.pdf`). PDF, Word or PowerPoint up to 15 MB. The module keeps `materials: [{ id, fileName, size }]`; the file is in IndexedDB `coped_pulse_files`. `[data-action="delete-material"]` removes both. Proven on 2026-12-30 in `.verify-evidence/20261230-191019/` (b3-01 to b3-03, b3-15 to b3-17).
- `paper-task`: the module form has a "Paper Scan" tab (`[data-testid="paper-editor"]`): Automatic (the built-in task if the module has one), My own task (`#paper-instruction`, `#paper-answers` one per line up to 5, `#paper-placeholder`, `#paper-url`) or Off. Saved as `worksheet` on the module. Proven on 2026-12-30 in `.verify-evidence/20261230-191019/` (b2-05 to b2-08).
- `checkpoint-quiz`: the module form has a "Checkpoint quiz" tab (`[data-testid="checkpoint-editor"]`, `[data-action="add-checkpoint"]`, `[id^="checkpoint-time-"]`, `[id^="checkpoint-q-"]`). It needs a YouTube link in Details first. The time must be inside the part of the video the lesson plays. After the link changes, old questions say "Old video" and learners do not get them. Saved as `videoQuestions` on the module. Saving also keeps a video that is only on the first lesson (Vibe Coding). Proven on 2026-12-31 in `.verify-evidence/20261231-083335/` (40 to 43, 49, 52).
- `trial-note`: the Modules view says how many modules are free to try. Deleting one of those says which module becomes free next.

## Driving it with drive.mjs

- Sign in as `instructor`, then `$D click-text '/^(Courses|Kursus)$/'` and `$D click '[data-course-id="web-16"] [data-action="edit-course"]'`.
- **Module save:** open the Modules view, `$D click '[data-action="edit-module"]'`, then `$D click '[data-testid="module-form"] button[type=submit]'`. Proof: count `conceptHint` and `explanation` in `coped_pulse_courses_v3` before and after. Module 1 of `web-16` has 12 and 48.
- **Hint:** in the module form open "Quiz", then `$D click-text '/^Q1\s/'` (without `\s` it can match Q10 to Q12) and `$D type '[id^=quiz-hint-]' 'text'`. Save, sign out, and tap `[data-testid="quiz-concept-hint-btn"]` in the same quiz. Proven on 2026-12-29 in `.verify-evidence/20261229-091316/` (h02 to h04).
- **Empty course:** `[aria-label="Create Course"]`, `#course-title`, `#course-desc`, `#course-published`, submit. It must refuse.

Proven on 2026-12-28 in Malay in `.verify-evidence/20261228-220909/` (30 to 37).
