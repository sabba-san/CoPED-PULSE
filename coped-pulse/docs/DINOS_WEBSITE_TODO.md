# Website to-do for Dinos

Updated 2026-12-24. For the demo and pilot in January 2027.

The CAPM course now has real content: 5 modules, 39 lessons and 62 questions, in English. The website and the Android app read the same file, [capm_curriculum.php](../database/seeders/capm_curriculum.php). This list covers what is left on the website, most important first.

**Before you start:** pull the latest `release/v2.9.6`.

**App status:** Abbas tested CAPM on a real Android phone on 2026-12-24 (test APK v7) and all 6 phone checks passed: new content, demo sign-in, certificate PDF, back button, Google sign-in opens, and offline lessons and quizzes. What is left is on the website.

| # | Task | Issue |
|---|---|---|
| 1 | [Load the CAPM content](#1-load-the-capm-content) | [#10](https://github.com/sabba-san/CoPED-PULSE/issues/10) |
| 2 | [Check the CAPM answers](#2-check-the-capm-answers) | [#10](https://github.com/sabba-san/CoPED-PULSE/issues/10) |
| 3 | [Fix the two certificate bugs](#3-fix-the-two-certificate-bugs) | [#6](https://github.com/sabba-san/CoPED-PULSE/issues/6) |
| 4 | [Show only the demo courses](#4-show-only-the-demo-courses) | [#5](https://github.com/sabba-san/CoPED-PULSE/issues/5) |
| 5 | [Tidy lessons that have no video](#5-tidy-lessons-that-have-no-video) | none yet |
| 6 | [Show hints and explanations in quizzes](#6-show-hints-and-explanations-in-quizzes) | none yet |
| 7 | [Finish the browser checks](#7-finish-the-browser-checks) | [#11](https://github.com/sabba-san/CoPED-PULSE/issues/11) |

## 1. Load the CAPM content

- [ ] Back up your database first. The seeder overwrites the modules, lessons and mini-quizzes of every seeded course, including edits made in the instructor studio.
- [ ] Run `php artisan db:seed --class=CourseSeeder`.
- [ ] Open the CAPM course as a learner. You should see 5 modules with 10, 9, 6, 9 and 5 lessons, and a final assessment with 10 questions.
- [ ] Enrol through the Sandbox Checkout (RM 199, no real money) and open a lesson.

This path worked on a fresh test database on 2026-12-24.

## 2. Check the CAPM answers

The question bank we were given had no answer key, so we chose the answers. Learners need 100% to pass, so one wrong answer in the final assessment blocks the certificate.

Start with these six. The original questions had more than one possible answer, so we reworded them.

| OK? | Original question | Now asks | Marked answer | Line |
|---|---|---|---|---|
| ☐ | Governance 6 | You take over a project. What do you read first to learn why it exists? | B. The project charter | [178](../database/seeders/capm_curriculum.php#L178) |
| ☐ | Governance 8 | A deliverable has a confirmed defect at closing. What do you do? | A. Raise a change request to repair it | [334](../database/seeders/capm_curriculum.php#L334) |
| ☐ | Scope 3 | Which document traces a feature back to its requirement? | B. Requirements traceability matrix | [623](../database/seeders/capm_curriculum.php#L623) |
| ☐ | Scope 8 | The sprint has a goal but no list of selected work. What is missing? | B. Sprint backlog | [465](../database/seeders/capm_curriculum.php#L465) |
| ☐ | Schedule 9 | Velocity is below plan. What should the team do? | D. Show the Product Owner the data and update the forecast | [480](../database/seeders/capm_curriculum.php#L480) |
| ☐ | Cost 8 | Estimate a 240-metre fence at a fixed rate per metre. Which method? | C. Parametric estimating | [370](../database/seeders/capm_curriculum.php#L370) |

- [ ] Check the six above.
- [ ] Check the 10 final assessment questions, from [line 743](../database/seeders/capm_curriculum.php#L743).
- [ ] Check the other module questions.
- [ ] List any answer you are not sure about, so a CAPM or PMP certified trainer can decide.

**To correct an answer:**

1. Change it in `capm_curriculum.php`, not in the studio. Update the correct letter and the four explanations.
2. Run the seeder again. Module questions are replaced.
3. **Final assessment questions are not replaced** if the course already has some. Correct those in the studio as well.
4. Tell Abbas, because the app has to be rebuilt to get the change.

## 3. Fix the two certificate bugs

**A hidden module blocks the certificate.** `hasCompletedAllModules()` in [Enrollment.php](../app/Models/Enrollment.php#L45) counts every module, but learners cannot open or complete a hidden one. Count only visible modules, on both sides of the comparison.

**Passing the final assessment early is not saved.** If a learner passes before finishing all the modules, the page says "Certificate Unlocked", but the certificate page sends them back to the course. The pass is not stored ([AssessmentController.php](../app/Http/Controllers/Learner/AssessmentController.php)), so they have to take the final again after the last module. The page looks for `enrollment.passed_assessment` ([Learn.jsx](../resources/js/Pages/design_v1/Learner/Course/Learn.jsx#L706)), but the server never sends it.

Choose one fix:
- lock the final assessment until every visible module is done (simpler), or
- save the pass, and complete the course when the last module is done.

- [ ] A course with one hidden module still gives a certificate.
- [ ] The page says "Certificate Unlocked" only when the certificate page opens.
- [ ] Both cases have a test.

## 4. Show only the demo courses

Issue #5 has the full task. Some of its details are now out of date:

- CAPM has 5 modules with real content, not 4 placeholder modules. Keep them.
- Maths now has 8 courses: Tahun 1 to 3, and Mathematics and Additional Mathematics up to Tingkatan 5. The issue lists 6.
- The website seeder has no Vibe Coding course yet. **Ask Abbas before you add it:** issue #5 includes it, but the later demo scope is CAPM and maths only.

These seeded courses are still published and should not appear in the demo:

- Keselamatan Siber & Perlindungan Data Maritim Lanjutan (JLM)
- Intro to Ai
- Child Protection Fundamentals
- Psychosocial Support for Children
- Case Management in Child Protection
- Outcome-Based Education (OBE) & Digital Pedagogy
- Kecerdasan Buatan Generatif & Kejuruteraan Prompt untuk Profesional

- [ ] The catalogue and search show only the demo courses.

## 5. Tidy lessons that have no video

CAPM lessons are text only. The learner first sees an empty box that says "No external media URL attached to this chapter", and has to press Next to reach the notes ([Learn.jsx](../resources/js/Pages/design_v1/Learner/Course/Learn.jsx#L2102)).

- [ ] When a lesson has no video or other material, open it on the notes.
- [ ] Lessons with a video still open on the video.

## 6. Show hints and explanations in quizzes

Every CAPM question has a hint and an explanation for each option. The app shows them. The website cannot, because the `assessments` table has no columns for them and the seeder leaves them out.

- [ ] Agree with Abbas whether this is needed for the demo.
- [ ] If yes, add the columns, fill them in the seeder and show them after the learner answers.
- [ ] Do not send final assessment explanations to the browser before the learner passes. They give away the answers.

## 7. Finish the browser checks

These have not been ticked off in a real browser yet. Do them after tasks 1 to 4.

- [ ] The register page has no staff or instructor option.
- [ ] Passing the final before finishing the modules does not complete the course, and the page says to finish the modules. The "Certificate Unlocked" text in task 3 breaks this today.
- [ ] A course with no final assessment shows as completed once every lesson is ticked.
- [ ] A learner cannot unenrol from a paid course.
- [ ] The staff course chat does not show private messages between learners.
- [ ] The staff dashboard loads normally.

Write down anything that fails, with a screenshot, and send it to Abbas.

## Already written up elsewhere

- **Server setup** (PostgreSQL 17, HTTPS): [#7](https://github.com/sabba-san/CoPED-PULSE/issues/7)
- **Final testing and user guides:** [#11](https://github.com/sabba-san/CoPED-PULSE/issues/11)
- **School theme for the website:** [KIDS_THEME_WEB_HANDOFF.md](design/KIDS_THEME_WEB_HANDOFF.md)
- **App and website on one database:** [ANDROID_WEB_SYNC_PLAN.md](ANDROID_WEB_SYNC_PLAN.md)
