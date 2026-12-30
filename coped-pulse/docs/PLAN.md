# Website plan for Dinos

Written 2026-12-28. For the demo and pilot in January 2027.

**The main job is the free trial.** Learners can try the first chapters of a course before they enrol:

| Course | Free chapters | After that |
|---|---|---|
| School maths (Tahun and Tingkatan) | 3 | Enrol, still free |
| CAPM | 2 | Enrol, RM 199 (sandbox) |

Today a learner who has not enrolled sees only chapter titles on the website. Abbas is adding the same rule to the app.

| # | Task | Issue |
|---|---|---|
| 1 | [Get the latest code](#1-get-the-latest-code) | - |
| 2 | [Build the free trial](#2-build-the-free-trial) | none yet |
| 3 | [Tell instructors about the trial](#3-tell-instructors-about-the-trial) | none yet |
| 4 | [Finish the older to-do list](#4-finish-the-older-to-do-list) | #5, #7, #10, #11 |

## 1. Get the latest code

- [ ] Pull `release/v2.9.6` after the certificate fix is merged.
- [ ] Do not fix the certificate bugs yourself. They are done: hidden modules no longer count, and the final assessment stays locked until every visible module is done.

## 2. Build the free trial

### Server

- [ ] In [Course.php](../app/Models/Course.php), add `trialModuleCount(): int`. Return 3 when `course_mode` is `school`, otherwise 2.
- [ ] In [web.php](../routes/web.php), add `GET catalog/{course}/try` to the `learner.` group, next to `catalog.show`. Name it `catalog.try`.
- [ ] In [CourseLearnController.php](../app/Http/Controllers/Learner/CourseLearnController.php), add a `trial` method:
  - A course that is not published gives 404.
  - A learner who is already enrolled goes to `learner.course.learn`.
  - Load only the first `trialModuleCount()` **visible** modules, in `order`, with their visible lessons and materials.
  - Render the same `design_v1/Learner/Course/Learn` page with `'preview' => true`, `'trial' => true` and `'enrollment' => null`. Copy the empty props from `preview()` in [Staff/ModuleController.php](../app/Http/Controllers/Staff/ModuleController.php).

`preview` already stops the page saving progress, and hides the final assessment, the certificate and the bundle download.

**The server must not send locked content.** Anyone can read the page data in the browser, so hiding it in React is not enough. Leave out:

- [ ] lessons and materials of later chapters
- [ ] every final assessment question (`module_id` is null) and the quizzes of later chapters
- [ ] `bundle_url`, because it links to the whole course

The mini-quizzes of the trial chapters still need their answers. Use `revealMiniQuizAnswers()` for those.

### Pages

- [ ] [Introduction.jsx](../resources/js/Pages/design_v1/Learner/Course/Introduction.jsx): add a "Try 3 chapters free" button beside "Enroll in Course". Use the real number, and do not show the button to enrolled learners.
- [ ] Same page, Syllabus tab: show a lock on chapters after the trial. Enrolled learners see no locks.
- [ ] [Learn.jsx](../resources/js/Pages/design_v1/Learner/Course/Learn.jsx): in trial, show "Free trial · 3 of 9 chapters" and an "Enroll in Course" button that goes back to the course page.
- [ ] Same page: on the last trial chapter, the main button says "Enroll to continue". Today it says "Proceed to Final Assessment" and does nothing in preview.
- [ ] Check that notes, chat, feedback and forum do not show an error in trial. Their requests need an enrolment, so hide them.

### Tests

- [ ] A school course opens 3 chapters, and CAPM opens 2.
- [ ] Locked lessons, final assessment questions and `bundle_url` are not in the page data.
- [ ] A hidden chapter is skipped, and the next visible one takes its place.
- [ ] A draft course gives 404. An enrolled learner is redirected.
- [ ] A learner who has not enrolled still cannot mark a chapter complete, take the final or open the certificate.

### Limits for now

- The trial needs a login, because the website catalogue does.
- Trial progress is not saved on the website. After enrolling, the learner starts at chapter 1.
- Vibe Coding is not on the website. Do not add it.

## 3. Tell instructors about the trial

- [ ] Course edit page ([Edit.jsx](../resources/js/Pages/design_v1/Staff/Courses/Edit.jsx)), near the course fee: "Learners can try the first 3 chapters free." The number is fixed, so there is no setting.
- [ ] Hiding or deleting a trial chapter makes the next visible chapter free. Say this in the "Delete topic?" dialog in [ModuleCard.jsx](../resources/js/Pages/design_v1/Staff/Courses/Partials/ModuleCard.jsx).

## 4. Finish the older to-do list

The details are in [DINOS_WEBSITE_TODO.md](DINOS_WEBSITE_TODO.md). Suggested order:

- [ ] Load the CAPM content and check the answers ([#10](https://github.com/sabba-san/CoPED-PULSE/issues/10)).
- [ ] Show only the demo courses ([#5](https://github.com/sabba-san/CoPED-PULSE/issues/5)).
- [ ] Open lessons without a video on their notes.
- [ ] Prepare the server ([#7](https://github.com/sabba-san/CoPED-PULSE/issues/7)).
- [ ] Final testing and user guides ([#11](https://github.com/sabba-san/CoPED-PULSE/issues/11)).

## After the demo

Not tasks now. Instructors use the website for the demo, because it has more of what they need.

**Website, already in the app:** assignments with grading, and announcements.

**App, already on the website:** final assessment editor, hiding chapters, and previewing a draft course.

**Neither has it:** reordering chapters.

**Known problems in the app's instructor screens:**
- Only one rating is kept per course on each phone, so a second learner's rating replaces the first.
- A learner who enrolled for free can show as "Paid" if a price is added later.
- The demo instructor does not own the Tingkatan courses, so cannot manage them.
- Courses and grades stay on one phone. Sharing them needs the [sync plan](ANDROID_WEB_SYNC_PLAN.md).

## Before you say a task is done

1. Run `php artisan test --compact`.
2. Try it in a real browser as a learner, and as an instructor for task 3.
3. Send Abbas a screenshot of anything that fails.
