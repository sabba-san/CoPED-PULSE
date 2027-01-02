# Staff course studio

Staff manage courses from `/dashboard` and `/staff/courses`. In the UI, modules are called "Modules" (BM "Modul") and lessons are "Lessons" (BM "Pelajaran"), the same words as the Android app. These notes still say topic and subtopic for them.

## Sub-features

- `dashboard`: stat cards, course table, "+ Create new course", and "Open Studio" for each course. `/staff/courses` ("My Courses") lists the same courses; its search and tab counts cover every page.
- `create`: `/staff/courses/create`.
- `curriculum`: `/staff/courses/{course}/edit`. "+ Add module" creates a topic and opens `/staff/courses/{course}/modules/{module}/edit`. There is no module index or create page. "+ Add discussion forum chapter" adds a forum chapter.
- `hide`: per topic `[aria-label="Toggle visibility of <title>"]` (`modules.is_hidden`), per subtopic the same, plus a quiz switch (`quizzes_enabled`). The notes and quiz tabs can be switched off on the module edit page (`notes_enabled`, `quizzes_enabled`).
- `materials`: a subtopic can hold several links or files (`staff.courses.modules.lessons.materials.*`). Subtopic types are link, file or forum. The upload boxes take a click or a dropped file. Their size limit is 15 MB or PHP's own upload limit if that is lower (2 MB on a default PHP), so start PHP with `-d upload_max_filesize=20M -d post_max_size=25M` to test big files. Proven on 2027-01-01 in `.verify-evidence/web-20270101-122917/` (after-07).
- `topic-editor-list`: a topic's editor opened without a tab → `/^2\. Lessons/` lists its subtopics with Edit links, plus Add Video / File / Forum / Assignment. Assignments, video checkpoint questions (shown when editing a saved video) and a second quiz were driven from instructor to learner on 2027-01-01 in `.verify-evidence/web-20270101-app-activities/` of the old-design folder (lia0 to lia12). Uploaded files need `php artisan storage:link`.
- `delete-confirm`: every delete opens the in-app dialog (`div[role=alertdialog]`, focus on Cancel), never `window.confirm`.
- `learner-view`: "Switch to learner view" shows the topic in `iframe[title="Learner view"]` (`staff.courses.modules.preview`).
- `cover`: course header picture upload, adjust and remove (`staff.courses.cover.*`).
- `assessments`: `/staff/courses/{course}/assessments`.
- `mod-ceria`: Course Settings → General → "Mod Ceria" switch (`[aria-labelledby=mod-ceria-label]`) → `/^Save All Course Info$/`. Saved in `courses.mod_ceria`; null means nobody chose, so it is on for school courses and off for the rest. Learners have no setting: they get the "MOD CERIA" badge (My Courses, catalog, course page, lesson page), rounder cards, and `.confetti` only when a mini-quiz scores 100% or the final is passed. Proven on 2026-12-30 in the website-test folder's `.verify-evidence/web-20261230-185522/` (a1-*).
- `dates`: `/staff/courses/{course}/edit` → `/^Dates \(\d+\)$/`: `#course-date-title-new`, `#course-date-due_on-new` (a date field: press the digits, `type` cannot fill it), `/^Add date$/`, with Edit, Delete and a learner preview. Saved in `course_dates`. Learners see them on `/learner/courses/{course}/learn?tab=dates`, never in the free trial, which has no Dates page. They are reminders and lock nothing. Proven on 2026-12-31 in the website-test folder's `.verify-evidence/web-20261231-084248/` (d01 to d07).
- `save-course`: `/^Save All Course Info$/` goes to `/staff/courses`. When a field is refused, the page stays and opens the tab with the error. School courses keep a textbook path such as `/books/x.pdf` in `cert_url`; until 2026-12-30 that made every save of a school course fail without a message. An empty title shows "Please enter a course title." under `#title` and puts the cursor there, on the edit page and on `/staff/courses/create`. Proven on 2027-01-01 in `.verify-evidence/web-20270101-122917/` (after-06).

## How to get to it (user POV)

- Log in as staff → Dashboard → "+ Create new course", or "Open Studio" on a row.

## Driving it with drive.mjs

- Log in as `instructor@coped.org` (auth.md). The instructor owns course 4 ("Child Protection Fundamentals"); course 3 belongs to another instructor. Check with `$S/db.sh "select c.id, c.title from courses c join users u on u.id=c.instructor_id where u.email='instructor@coped.org'"`.
- `$D goto /staff/courses/<id>/edit`.
- **Hide a topic:** `$D click '[aria-label="Toggle visibility of <topic title>"]'`. Proof: `$S/db.sh "select id, is_hidden from modules where id=<m>"` shows 1. Then check the learner side (learn-certificate.md).
- **Delete dialog:** `$D click '[aria-label="Delete <topic title>"]'`, then `$D wait 'div[role=alertdialog]'`. Its text is "Delete module?", and `$D eval 'document.activeElement.innerText'` is "Cancel". Then `$D click-text '/^Cancel$/'`: the dialog closes and the row still exists in `modules`.
- **Learner view:** `$D click-text '/^Switch to learner view$/'`, then `$D wait 'iframe[title="Learner view"]'`. The iframe's curriculum leaves out hidden topics.

Proven on 2026-12-20 in `.verify-evidence/web-20261220-084522/` (w13–w16): hide, the delete dialog with Cancel, and the learner view. Create, materials, forum and cover have not been driven yet.

## Gotchas

- The module title input on `/staff/courses/{c}/modules/{m}/edit` has no id. Select it by its label ("Module Title").
- The Course Index on `/staff/courses/{c}/edit` adds "Module N:" in front of a title, except when the title already starts with "Topic N", "Topik N", "Module N", "Bab N" or "Unit N" (CAPM, course 15).
