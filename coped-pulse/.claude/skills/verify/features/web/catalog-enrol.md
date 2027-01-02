# Catalog and enrolment

Learners browse published courses, open one, and enrol: free courses directly, paid ones through the payment page.

## Sub-features

- `catalog`: `/learner/catalog`, with course cards and group filters (it defaults to the learner's saved group).
- `course-intro`: `/learner/catalog/{course}`. If the learner is already enrolled, it shows "Enrolled" / "Continue Learning".
- `enrol-free`: "Enroll" POSTs `/learner/catalog/{course}/enroll` and opens `/learner/courses/{course}/learn` on the notes of the first unfinished lesson (once; a refresh starts normally). A free course shows no trial text at all.
- `enrol-paid`: a paid course with free topics has one button, "Try free modules". "Enroll to continue" (top of the trial and after the last free topic) opens a dialog with "Payment" (`/learner/catalog/{course}/payment`) and "Home" (`/portal`). After "Confirm & Pay" the receipt opens (`/learner/payments/{id}`: name, date, reference, method, total); its "Start Learning Now" opens the lesson page on its notes (`?notes=1`). My Courses → ⋯ → "View receipt" opens it again, on paid courses only. Proven on 2027-01-02 in `.verify-evidence/web-20270102-receipt/`. With 0 free topics the button is "Enroll" and opens the "Sandbox Checkout" dialog. Proven on 2027-01-01 in `.verify-evidence/web-20270101-122917/` (after-01 to after-04).

- `leave-rejoin`: My Courses → ⋯ → "Leave course". The pop-up says "Your payment and progress are kept." when the learner paid, otherwise "Your progress is kept." The enrolment row stays with `deleted_at` set, so progress, the passed final and the payment come back on rejoin. A paid course then shows "Already paid" and "Rejoin Course", and never charges twice. Proof: `deleted_at` is null again, `progress` is unchanged, and `course_payments` has the same number of rows. Proven on 2026-12-30 in `.verify-evidence/20261230-095114-vibe-website/`.
- `test-version`: a course with `is_test_version` (Vibe Coding, from `VibeCodingCourseSeeder`) shows "TEST VERSION" on its card and a note on its page and lessons. Anyone can enrol; the final assessment stays closed on the server, so there is no certificate.
- `guest-trial`: signed out, `/` lists every published course with free modules under "Try a course without logging in" (the section is absent when there are none). "Try free modules" opens `/learner/courses/{course}/trial` with a "Guest" header and no bell, menu or bottom bar. The last free module ends with "Sign in to continue →"; its "Log In" goes to `/login` and, after login or sign-up plus the group choice, back to `/learner/catalog/{course}`. Nothing is posted or kept in localStorage. A free course has no trial until the instructor sets a number; a signed-in learner on a free course is sent to the course page to enrol; 0 free modules sends a guest to `/login`. An instructor who logs in after a trial lands on `/dashboard`. Proven on 2027-01-02 in `.verify-evidence/web-20270102-guest-trial/`.
- `free-modules`: on a paid course, a learner who has not paid sees "Try free modules" on the course page and FREE or a lock on each module in Syllabus. It opens `/learner/courses/{course}/trial`: the lesson page in preview mode, with only the free modules' content (locked ones are titles; no final, no textbook link). The last free module ends with "Enroll to continue →". It never creates an enrolment or saves progress. The instructor sets the number in Course Settings → Enrollment & Access (`#free_modules`, column `courses.free_modules`; 0 = none, null = 3 for school and 2 for others). Proof: no new rows in `enrollments`, `module_completions` or `lesson_completions`. Proven on 2026-12-30 with CAPM in the website-test folder's `.verify-evidence/web-20261230-185522/` (a3-*).

## How to get to it (user POV)

- Log in as a learner → "Browse Catalog" → pick a course → "Enroll Now" or "Try free modules".

## Driving it with drive.mjs

- Log in as the learner (see auth.md), then run `$D click-text '/Browse Catalog/'`.
- The seeded learner is **already enrolled** in courses 4, 5 and 6. Pick a free course they aren't in:
  `$S/db.sh "select c.id, c.title from courses c where c.status='published' and c.price=0 and c.id not in (select course_id from enrollments e join users u on u.id=e.user_id where u.email='learner@coped.org')"` ("Intro to Ai", id 3, on a fresh seed).
- Run `$D goto /learner/catalog/<id>`, then `$D click-text '/^Enroll$/'`, then `$D wait-js "location.pathname.endsWith('/learn')" 15000`.
- **Proof:** `$S/db.sh "select e.course_id, e.progress from enrollments e join users u on u.id=e.user_id where u.email='learner@coped.org' and e.course_id=<id>"` returns the new row.

Proven on 2026-12-20 (a free course) in `.verify-evidence/web-20261220-084522/` (w02–w08). The paid checkout was proven on 2026-12-24 with CAPM (course 2) in `.verify-evidence/web-20261224-122748/` (w02–w05): Enroll in Course → `/^Continue to Payment/` → `/Confirm & Pay/` → the receipt at `/learner/payments/{id}`.

## Gotchas

- The courses table has no `published` column. Use `status='published'`, `price` and `billing_type`.
- Look users up by email, not by id.
